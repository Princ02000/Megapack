"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ClipboardCheck, Plus, Trash2, Clock, Save, Loader2 } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"

interface WorkDescription {
  id: string
  description: string
}

export default function WorkLogPage() {
  const [loading, setLoading] = useState(false)
  const [jobs, setJobs] = useState<any[]>([])
  const [selectedJob, setSelectedJob] = useState("")
  const [startTime, setStartTime] = useState("")
  const [endTime, setEndTime] = useState("")
  const [workDescriptions, setWorkDescriptions] = useState<WorkDescription[]>([
    { id: "1", description: "" }
  ])
  const router = useRouter()
  const supabase = createClient()

  // Load artisan's jobs on component mount
  useEffect(() => {
    async function loadJobs() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data } = await supabase
        .from("jobs")
        .select("*")
        .eq("assigned_to", user.id)
        .in("status", ["pending", "in_progress"])
        .order("created_at", { ascending: false })
      
      if (data) setJobs(data)
    }
    loadJobs()
  }, [supabase])

  // Add new work description row
  function addWorkDescription() {
    const newId = (workDescriptions.length + 1).toString()
    setWorkDescriptions([...workDescriptions, { id: newId, description: "" }])
  }

  // Remove work description row
  function removeWorkDescription(id: string) {
    if (workDescriptions.length > 1) {
      setWorkDescriptions(workDescriptions.filter(desc => desc.id !== id))
    }
  }

  // Update work description
  function updateWorkDescription(id: string, description: string) {
    setWorkDescriptions(workDescriptions.map(desc => 
      desc.id === id ? { ...desc, description } : desc
    ))
  }

  // Set current time for start/end time inputs
  function setCurrentTime(type: 'start' | 'end') {
    const now = new Date()
    const timeString = now.toISOString().slice(0, 16) // Format: YYYY-MM-DDTHH:MM
    
    if (type === 'start') {
      setStartTime(timeString)
    } else {
      setEndTime(timeString)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error("Not authenticated")

      if (!selectedJob) throw new Error("Please select a job")
      if (!startTime || !endTime) throw new Error("Please set start and end times")
      
      const workDone = workDescriptions
        .filter(desc => desc.description.trim())
        .map(desc => desc.description.trim())

      if (workDone.length === 0) throw new Error("Please add at least one work description")

      // Update job with work log
      const { error: jobError } = await supabase
        .from("jobs")
        .update({
          start_time: startTime,
          end_time: endTime,
          work_done: workDone,
          status: "completed", // Mark as completed when work is logged
          updated_at: new Date().toISOString()
        })
        .eq("id", selectedJob)

      if (jobError) throw jobError

      toast.success("Work log submitted successfully! Job marked as completed.")
      
      // Reset form
      setSelectedJob("")
      setStartTime("")
      setEndTime("")
      setWorkDescriptions([{ id: "1", description: "" }])
      
      // Refresh jobs list
      const { data } = await supabase
        .from("jobs")
        .select("*")
        .eq("assigned_to", user.id)
        .in("status", ["pending", "in_progress"])
        .order("created_at", { ascending: false })
      
      if (data) setJobs(data)

    } catch (error) {
      console.error("Error submitting work log:", error)
      toast.error(error instanceof Error ? error.message : "Failed to submit work log")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-8 p-4 md:p-8 max-w-4xl mx-auto w-full">
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 flex items-center gap-3">
          <ClipboardCheck className="h-8 w-8 text-orange-600" />
          Work Log Entry
        </h1>
        <p className="text-zinc-500 mt-2">
          Record your start and end times, and document the work completed for each job.
        </p>
      </header>

      <Card className="border-zinc-200">
        <CardHeader>
          <CardTitle>Log Your Work</CardTitle>
          <CardDescription>
            Select a job, record your working hours, and describe the work completed
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Job Selection */}
            <div className="space-y-2">
              <Label htmlFor="job">Select Job Card *</Label>
              <Select value={selectedJob} onValueChange={setSelectedJob}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a job to log work for" />
                </SelectTrigger>
                <SelectContent>
                  {jobs.map((job) => (
                    <SelectItem key={job.id} value={job.id}>
                      {job.job_code || job.id.slice(0, 8).toUpperCase()} - {job.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Time Tracking */}
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="start_time">Start Time *</Label>
                <div className="flex gap-2">
                  <Input
                    id="start_time"
                    type="datetime-local"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    required
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentTime('start')}
                  >
                    <Clock className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="end_time">End Time *</Label>
                <div className="flex gap-2">
                  <Input
                    id="end_time"
                    type="datetime-local"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    required
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentTime('end')}
                  >
                    <Clock className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Work Descriptions */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>Work Done Descriptions *</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addWorkDescription}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Row
                </Button>
              </div>
              
              <div className="space-y-3">
                {workDescriptions.map((desc, index) => (
                  <div key={desc.id} className="flex gap-2 items-start">
                    <div className="flex-1">
                      <Textarea
                        placeholder={`Work description ${index + 1}...`}
                        value={desc.description}
                        onChange={(e) => updateWorkDescription(desc.id, e.target.value)}
                        rows={2}
                      />
                    </div>
                    {workDescriptions.length > 1 && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => removeWorkDescription(desc.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <Button
                type="submit"
                disabled={loading}
                className="bg-orange-600 hover:bg-orange-700"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    Submit Work Log
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="border-orange-200 bg-orange-50">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <ClipboardCheck className="h-5 w-5 text-orange-600 mt-0.5" />
            <div>
              <h3 className="font-semibold text-orange-900">Work Log Instructions</h3>
              <ul className="text-sm text-orange-700 mt-2 space-y-1 ml-4">
                <li>• Select the job card you worked on</li>
                <li>• Record accurate start and end times</li>
                <li>• Add detailed descriptions of work completed</li>
                <li>• Use "Add Row" to create multiple work description entries</li>
                <li>• Submitting will mark the job as completed and send it for approval</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}