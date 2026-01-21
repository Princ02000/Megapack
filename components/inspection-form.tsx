"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Check, X, AlertTriangle, Camera, Loader2 } from "lucide-react"
import { createClient } from "@/lib/supabase/client"

interface Machine {
  id: string
  name: string
  serial_number: string
}

export function InspectionForm({ machines, userId }: { machines: Machine[]; userId: string }) {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [selectedMachine, setSelectedMachine] = useState<string>("")

  const [items, setItems] = useState([
    { id: 1, title: "Physical Damage Check", status: "pending", notes: "", image: null as File | null },
    { id: 2, title: "Oil/Fluid Levels", status: "pending", notes: "", image: null as File | null },
    { id: 3, title: "Emergency Stop Functional", status: "pending", notes: "", image: null as File | null },
    { id: 4, title: "Safety Guards in Place", status: "pending", notes: "", image: null as File | null },
  ])

  const handleStatusChange = (id: number, status: string) => {
    setItems(items.map((item) => (item.id === id ? { ...item, status } : item)))
  }

  const handleSubmit = async () => {
    if (!selectedMachine) return alert("Please select a machine")
    setLoading(true)

    try {
      const { data: inspection, error: inspError } = await supabase
        .from("inspections")
        .insert({
          machine_id: selectedMachine,
          inspector_id: userId,
          status: items.some((i) => i.status === "fail") ? "fail" : "pass",
          started_at: new Date().toISOString(),
          completed_at: new Date().toISOString(),
        })
        .select()
        .single()

      if (inspError) throw inspError

      // Process items
      for (const item of items) {
        let imageUrl = ""
        if (item.image) {
          const fileExt = item.image.name.split(".").pop()
          const fileName = `${inspection.id}/${item.id}-${Math.random()}.${fileExt}`
          const { error: uploadError } = await supabase.storage.from("proof-of-work").upload(fileName, item.image)
          if (!uploadError) {
            const {
              data: { publicUrl },
            } = supabase.storage.from("proof-of-work").getPublicUrl(fileName)
            imageUrl = publicUrl
          }
        }

        await supabase.from("inspection_items").insert({
          inspection_id: inspection.id,
          title: item.title,
          status: item.status,
          notes: item.notes,
          image_url: imageUrl,
          completed_at: new Date().toISOString(),
        })
      }

      router.push(`/protected/machines/${selectedMachine}`)
    } catch (error) {
      console.error("[v0] Inspection error:", error)
      alert("Failed to submit inspection")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <Card className="border-zinc-200">
        <CardHeader className="pb-3 sm:pb-4">
          <CardTitle className="text-sm font-medium">Select Asset</CardTitle>
        </CardHeader>
        <CardContent>
          <Select onValueChange={setSelectedMachine} value={selectedMachine}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Choose a machine to inspect..." />
            </SelectTrigger>
            <SelectContent>
              {machines.map((m) => (
                <SelectItem key={m.id} value={m.id}>
                  {m.name} ({m.serial_number})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <div className="space-y-3 sm:space-y-4">
        {items.map((item) => (
          <Card key={item.id} className="border-zinc-200 overflow-hidden">
            <CardContent className="p-0">
              <div className="p-3 sm:p-4 flex flex-col gap-3 sm:gap-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <span className="font-semibold text-zinc-900 text-sm sm:text-base">{item.title}</span>
                  <div className="flex gap-1 sm:gap-2">
                    <Button
                      size="sm"
                      variant={item.status === "pass" ? "default" : "outline"}
                      className={`touch-target ${item.status === "pass" ? "bg-emerald-600 hover:bg-emerald-700" : ""}`}
                      onClick={() => handleStatusChange(item.id, "pass")}
                    >
                      <Check className="h-3 w-3 sm:h-4 sm:w-4" />
                      <span className="ml-1 sm:ml-2 text-xs sm:text-sm">Pass</span>
                    </Button>
                    <Button
                      size="sm"
                      variant={item.status === "fail" ? "default" : "outline"}
                      className={`touch-target ${item.status === "fail" ? "bg-rose-600 hover:bg-rose-700" : ""}`}
                      onClick={() => handleStatusChange(item.id, "fail")}
                    >
                      <X className="h-3 w-3 sm:h-4 sm:w-4" />
                      <span className="ml-1 sm:ml-2 text-xs sm:text-sm">Fail</span>
                    </Button>
                    <Button
                      size="sm"
                      variant={item.status === "needs_attention" ? "default" : "outline"}
                      className={`touch-target ${item.status === "needs_attention" ? "bg-amber-600 hover:bg-amber-700" : ""}`}
                      onClick={() => handleStatusChange(item.id, "needs_attention")}
                    >
                      <AlertTriangle className="h-3 w-3 sm:h-4 sm:w-4" />
                      <span className="ml-1 sm:ml-2 text-xs sm:text-sm hidden sm:inline">Alert</span>
                    </Button>
                  </div>
                </div>

                {(item.status === "fail" || item.status === "needs_attention") && (
                  <div className="space-y-3 animate-in fade-in slide-in-from-top-2 duration-200">
                    <Label className="text-rose-600 text-xs font-bold uppercase">Mandatory Proof Required</Label>
                    <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                      <div className="flex-1">
                        <Input
                          placeholder="Add notes explaining the issue..."
                          value={item.notes}
                          onChange={(e) =>
                            setItems(items.map((i) => (i.id === item.id ? { ...i, notes: e.target.value } : i)))
                          }
                          className="border-zinc-200 text-sm"
                        />
                      </div>
                      <label className="flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 border-2 border-dashed border-zinc-200 rounded-lg cursor-pointer hover:bg-zinc-50 transition-colors touch-target flex-shrink-0">
                        <Camera className="h-4 w-4 sm:h-5 sm:w-5 text-zinc-400" />
                        <input
                          type="file"
                          className="hidden"
                          accept="image/*"
                          capture="environment"
                          onChange={(e) => {
                            const file = e.target.files?.[0]
                            if (file) {
                              setItems(items.map((i) => (i.id === item.id ? { ...i, image: file } : i)))
                            }
                          }}
                        />
                      </label>
                    </div>
                    {item.image && (
                      <p className="text-xs text-emerald-600 font-medium">Image attached: {item.image.name}</p>
                    )}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Button
        className="w-full bg-zinc-900 text-white hover:bg-zinc-800 py-4 sm:py-6 touch-target"
        disabled={loading || !selectedMachine || items.some((i) => i.status === "pending")}
        onClick={handleSubmit}
      >
        {loading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Submitting Inspection...
          </>
        ) : (
          "Submit Final Inspection"
        )}
      </Button>
    </div>
  )
}
