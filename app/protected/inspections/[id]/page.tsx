"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Separator } from "@/components/ui/separator"
import { ClipboardCheck, ArrowLeft, Save, CheckCircle, XCircle, Camera, Upload } from "lucide-react"
import Link from "next/link"
import { format } from "date-fns"
import { toast } from "sonner"

interface InspectionItem {
  id: string
  description: string
  is_passed: boolean | null
  notes?: string
  photo_url?: string
}

interface Inspection {
  id: string
  title: string
  machine_name: string
  inspector_name: string
  status: 'pending' | 'in_progress' | 'completed' | 'failed'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  scheduled_date: string
  completed_date?: string
  overall_result?: 'passed' | 'failed'
  inspector_notes?: string
  items: InspectionItem[]
}

export default function InspectionDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [inspection, setInspection] = useState<Inspection | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    if (params.id) {
      fetchInspection(params.id as string)
    }
  }, [params.id])

  async function fetchInspection(id: string) {
    try {
      // In a real implementation, this would fetch from the database
      // For now, we'll use sample data
      const sampleInspection: Inspection = {
        id,
        title: "Monthly Safety Inspection",
        machine_name: "Conveyor Belt A",
        inspector_name: "Current User",
        status: "in_progress",
        priority: "high",
        scheduled_date: new Date().toISOString(),
        inspector_notes: "",
        items: [
          {
            id: "1",
            description: "Check belt tension and alignment",
            is_passed: null,
            notes: ""
          },
          {
            id: "2",
            description: "Inspect safety guards and barriers",
            is_passed: null,
            notes: ""
          },
          {
            id: "3",
            description: "Test emergency stop functionality",
            is_passed: null,
            notes: ""
          },
          {
            id: "4",
            description: "Check lubrication points",
            is_passed: null,
            notes: ""
          },
          {
            id: "5",
            description: "Verify electrical connections",
            is_passed: null,
            notes: ""
          }
        ]
      }
      setInspection(sampleInspection)
    } catch (error) {
      console.error("Error fetching inspection:", error)
      toast.error("Failed to load inspection")
    } finally {
      setLoading(false)
    }
  }

  async function updateInspectionItem(itemId: string, updates: Partial<InspectionItem>) {
    if (!inspection) return

    const updatedItems = inspection.items.map(item =>
      item.id === itemId ? { ...item, ...updates } : item
    )

    setInspection({
      ...inspection,
      items: updatedItems
    })
  }

  async function saveInspection() {
    if (!inspection) return

    setSaving(true)
    try {
      // In a real implementation, this would save to the database
      console.log("Saving inspection:", inspection)
      toast.success("Inspection saved successfully")
    } catch (error) {
      console.error("Error saving inspection:", error)
      toast.error("Failed to save inspection")
    } finally {
      setSaving(false)
    }
  }

  async function completeInspection() {
    if (!inspection) return

    // Check if all items have been inspected
    const uninspectedItems = inspection.items.filter(item => item.is_passed === null)
    if (uninspectedItems.length > 0) {
      toast.error(`Please complete all inspection items. ${uninspectedItems.length} items remaining.`)
      return
    }

    setSaving(true)
    try {
      const allPassed = inspection.items.every(item => item.is_passed === true)
      const updatedInspection = {
        ...inspection,
        status: 'completed' as const,
        completed_date: new Date().toISOString(),
        overall_result: allPassed ? 'passed' as const : 'failed' as const
      }

      setInspection(updatedInspection)
      toast.success(`Inspection completed - ${allPassed ? 'PASSED' : 'FAILED'}`)
      
      // Redirect back to inspections list after a delay
      setTimeout(() => {
        router.push('/protected/inspections')
      }, 2000)
    } catch (error) {
      console.error("Error completing inspection:", error)
      toast.error("Failed to complete inspection")
    } finally {
      setSaving(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800'
      case 'failed': return 'bg-red-100 text-red-800'
      case 'in_progress': return 'bg-blue-100 text-blue-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-100 text-red-800'
      case 'high': return 'bg-orange-100 text-orange-800'
      case 'medium': return 'bg-yellow-100 text-yellow-800'
      default: return 'bg-green-100 text-green-800'
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-zinc-900"></div>
      </div>
    )
  }

  if (!inspection) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-zinc-900 mb-4">Inspection not found</h2>
        <Button asChild>
          <Link href="/protected/inspections">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Inspections
          </Link>
        </Button>
      </div>
    )
  }

  const completedItems = inspection.items.filter(item => item.is_passed !== null).length
  const totalItems = inspection.items.length
  const progressPercentage = (completedItems / totalItems) * 100

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" asChild>
            <Link href="/protected/inspections">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-zinc-900 flex items-center gap-3">
              <ClipboardCheck className="h-8 w-8 text-blue-600" />
              {inspection.title}
            </h1>
            <p className="text-zinc-500 mt-1">
              Machine: {inspection.machine_name}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={saveInspection} disabled={saving}>
            <Save className="h-4 w-4 mr-2" />
            Save Progress
          </Button>
          {inspection.status !== 'completed' && (
            <Button onClick={completeInspection} disabled={saving}>
              <CheckCircle className="h-4 w-4 mr-2" />
              Complete Inspection
            </Button>
          )}
        </div>
      </div>

      {/* Inspection Info */}
      <Card>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Label className="text-sm font-medium text-zinc-600">Status</Label>
              <Badge className={getStatusColor(inspection.status)}>
                {inspection.status.replace('_', ' ')}
              </Badge>
            </div>
            <div>
              <Label className="text-sm font-medium text-zinc-600">Priority</Label>
              <Badge className={getPriorityColor(inspection.priority)}>
                {inspection.priority}
              </Badge>
            </div>
            <div>
              <Label className="text-sm font-medium text-zinc-600">Scheduled Date</Label>
              <p className="text-sm text-zinc-900">
                {format(new Date(inspection.scheduled_date), 'MMM dd, yyyy')}
              </p>
            </div>
            <div>
              <Label className="text-sm font-medium text-zinc-600">Progress</Label>
              <div className="flex items-center gap-2">
                <div className="flex-1 bg-zinc-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${progressPercentage}%` }}
                  />
                </div>
                <span className="text-sm font-medium text-zinc-900">
                  {completedItems}/{totalItems}
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Inspection Items */}
      <Card>
        <CardHeader>
          <CardTitle>Inspection Checklist</CardTitle>
          <CardDescription>
            Complete each inspection item and mark as passed or failed
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {inspection.items.map((item, index) => (
            <div key={item.id} className="border rounded-lg p-4">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-zinc-100 rounded-full flex items-center justify-center text-sm font-medium text-zinc-600">
                  {index + 1}
                </div>
                <div className="flex-1 space-y-4">
                  <div>
                    <h3 className="font-medium text-zinc-900 mb-2">{item.description}</h3>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <Checkbox
                          id={`pass-${item.id}`}
                          checked={item.is_passed === true}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              updateInspectionItem(item.id, { is_passed: true })
                            }
                          }}
                        />
                        <Label htmlFor={`pass-${item.id}`} className="text-green-700 font-medium">
                          Pass
                        </Label>
                      </div>
                      <div className="flex items-center gap-2">
                        <Checkbox
                          id={`fail-${item.id}`}
                          checked={item.is_passed === false}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              updateInspectionItem(item.id, { is_passed: false })
                            }
                          }}
                        />
                        <Label htmlFor={`fail-${item.id}`} className="text-red-700 font-medium">
                          Fail
                        </Label>
                      </div>
                      {item.is_passed === true && (
                        <CheckCircle className="h-5 w-5 text-green-600" />
                      )}
                      {item.is_passed === false && (
                        <XCircle className="h-5 w-5 text-red-600" />
                      )}
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor={`notes-${item.id}`} className="text-sm font-medium text-zinc-600">
                      Notes (Optional)
                    </Label>
                    <Textarea
                      id={`notes-${item.id}`}
                      placeholder="Add any observations or notes..."
                      value={item.notes || ""}
                      onChange={(e) => updateInspectionItem(item.id, { notes: e.target.value })}
                      className="mt-1"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm">
                      <Camera className="h-4 w-4 mr-2" />
                      Take Photo
                    </Button>
                    <Button variant="outline" size="sm">
                      <Upload className="h-4 w-4 mr-2" />
                      Upload File
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Inspector Notes */}
      <Card>
        <CardHeader>
          <CardTitle>Inspector Notes</CardTitle>
          <CardDescription>
            Add any additional observations or recommendations
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="Add overall inspection notes, recommendations, or observations..."
            value={inspection.inspector_notes || ""}
            onChange={(e) => setInspection({ ...inspection, inspector_notes: e.target.value })}
            className="min-h-[120px]"
          />
        </CardContent>
      </Card>

      {/* Completion Summary */}
      {inspection.status === 'completed' && (
        <Card className={inspection.overall_result === 'passed' ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              {inspection.overall_result === 'passed' ? (
                <CheckCircle className="h-8 w-8 text-green-600" />
              ) : (
                <XCircle className="h-8 w-8 text-red-600" />
              )}
              <div>
                <h3 className={`text-lg font-semibold ${inspection.overall_result === 'passed' ? 'text-green-900' : 'text-red-900'}`}>
                  Inspection {inspection.overall_result === 'passed' ? 'PASSED' : 'FAILED'}
                </h3>
                <p className={`text-sm ${inspection.overall_result === 'passed' ? 'text-green-700' : 'text-red-700'}`}>
                  Completed on {inspection.completed_date && format(new Date(inspection.completed_date), 'MMM dd, yyyy HH:mm')}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}