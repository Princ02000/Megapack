"use client"

import type React from "react"
import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Button } from "@/components/ui/button"
import { Camera, Loader2, Plus } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Image from "next/image"

interface JobStep {
  id: string
  title: string
  is_completed: boolean
  image_url?: string | null
}

export function JobStepList({
  jobId,
  initialSteps,
  isEditable,
}: {
  jobId: string
  initialSteps: JobStep[]
  isEditable: boolean
}) {
  const [steps, setSteps] = useState<JobStep[]>(initialSteps)
  const [newStepTitle, setNewStepTitle] = useState("")
  const [isAdding, setIsAdding] = useState(false)
  const [loadingStepId, setLoadingStepId] = useState<string | null>(null)
  const [uploadingStepId, setUploadingStepId] = useState<string | null>(null)
  const supabase = createClient()

  async function handleImageUpload(stepId: string, e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file || !isEditable) return

    setUploadingStepId(stepId)
    const fileExt = file.name.split(".").pop()
    const fileName = `${jobId}/${stepId}-${Math.random()}.${fileExt}`
    const filePath = `uploads/${fileName}`

    try {
      // Upload image to Supabase Storage
      const { error: uploadError } = await supabase.storage.from("proof-of-work").upload(filePath, file)

      if (uploadError) throw uploadError

      // Get Public URL
      const {
        data: { publicUrl },
      } = supabase.storage.from("proof-of-work").getPublicUrl(filePath)

      // Update Database
      const { error: dbError } = await supabase.from("job_steps").update({ image_url: publicUrl }).eq("id", stepId)

      if (dbError) throw dbError

      setSteps(steps.map((s) => (s.id === stepId ? { ...s, image_url: publicUrl } : s)))
    } catch (error) {
      console.error("Upload error:", error)
    } finally {
      setUploadingStepId(null)
    }
  }

  async function toggleStep(stepId: string, currentStatus: boolean) {
    if (!isEditable) return
    setLoadingStepId(stepId)

    const { error } = await supabase
      .from("job_steps")
      .update({ 
        is_completed: !currentStatus, 
        completed_at: !currentStatus ? new Date().toISOString() : null 
      })
      .eq("id", stepId)

    if (!error) {
      setSteps(steps.map((s) => (s.id === stepId ? { ...s, is_completed: !currentStatus } : s)))
    }
    setLoadingStepId(null)
  }

  async function addNewStep(e: React.FormEvent) {
    e.preventDefault()
    if (!newStepTitle.trim() || !isEditable) return
    setIsAdding(true)

    const { data, error } = await supabase
      .from("job_steps")
      .insert({ job_id: jobId, title: newStepTitle })
      .select()
      .single()

    if (!error && data) {
      setSteps([...steps, data])
      setNewStepTitle("")
    }
    setIsAdding(false)
  }

  return (
    <div className="space-y-3">
      {steps.map((step) => (
        <Card
          key={step.id}
          className={`border-zinc-200 transition-colors ${step.is_completed ? "bg-zinc-50" : "bg-white"}`}
        >
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-start sm:items-center gap-3 sm:gap-4">
              <Checkbox
                checked={step.is_completed}
                onCheckedChange={() => toggleStep(step.id, step.is_completed)}
                disabled={!isEditable || loadingStepId === step.id}
                className="h-5 w-5 sm:h-6 sm:w-6 rounded-full border-zinc-300 data-[state=checked]:bg-zinc-900 data-[state=checked]:border-zinc-900 flex-shrink-0 mt-0.5 sm:mt-0"
              />
              <div className="flex-1 min-w-0">
                <span
                  className={`text-sm font-medium block ${step.is_completed ? "text-zinc-400 line-through" : "text-zinc-900"}`}
                >
                  {step.title}
                </span>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                {uploadingStepId === step.id ? (
                  <Loader2 className="h-4 w-4 animate-spin text-zinc-400" />
                ) : step.image_url ? (
                  <div className="relative group h-8 w-8 sm:h-10 sm:w-10 border border-zinc-200 rounded overflow-hidden">
                    <Image src={step.image_url} alt="Proof" fill className="object-cover" />
                  </div>
                ) : step.is_completed ? (
                  <div className="relative">
                    <input
                      type="file"
                      id={`image-${step.id}`}
                      className="sr-only"
                      accept="image/*"
                      capture="environment"
                      onChange={(e) => handleImageUpload(step.id, e)}
                      disabled={!isEditable}
                    />
                    <Label
                      htmlFor={`image-${step.id}`}
                      className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-500 hover:text-zinc-900 cursor-pointer transition-colors touch-target"
                    >
                      <Camera className="h-3 w-3 sm:h-4 sm:w-4" />
                    </Label>
                  </div>
                ) : null}
                {loadingStepId === step.id && <Loader2 className="h-4 w-4 animate-spin text-zinc-400" />}
              </div>
            </div>
          </CardContent>
        </Card>
      ))}

      {isEditable && (
        <Card className="border-zinc-200 border-dashed">
          <CardContent className="p-3 sm:p-4">
            <form onSubmit={addNewStep} className="flex flex-col sm:flex-row gap-2 sm:gap-3">
              <Input
                value={newStepTitle}
                onChange={(e) => setNewStepTitle(e.target.value)}
                placeholder="Add new step..."
                disabled={isAdding}
                className="flex-1 text-sm"
              />
              <Button 
                type="submit" 
                disabled={isAdding || !newStepTitle.trim()}
                size="sm"
                className="touch-target"
              >
                {isAdding ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
                <span className="ml-2">Add Step</span>
              </Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
