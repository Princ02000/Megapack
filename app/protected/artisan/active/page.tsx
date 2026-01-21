"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Clock, MapPin, AlertTriangle, Play, Pause, CheckCircle, Timer } from "lucide-react"
import Link from "next/link"
import { toast } from "sonner"

interface ActiveJob {
  id: string
  job_code: string
  title: string
  machine_name: string
  location: string
  problem_description: string
  priority: 'low' | 'medium' | 'high' | 'urgent'
  start_time: string
  work_done: string[]
  created_by: {
    full_name: string
  }
}

const priorityColors = {
  low: "bg-green-100 text-green-800",
  medium: "bg-yellow-100 text-yellow-800", 
  high: "bg-orange-100 text-orange-800",
  urgent: "bg-red-100 text-red-800"
}

export default function ActiveWorkPage() {
  const [activeJobs, setActiveJobs] = useState<ActiveJob[]>([])
  const [loading, setLoading] = useState(true)
  const [workTimes, setWorkTimes] = useState<Record<string, number>>({})
  const supabase = createClient()

  useEffect(() => {
    fetchActiveJobs()
    const interval = setInterval(updateWorkTimes, 1000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    updateWorkTimes()
  }, [activeJobs])

  async function fetchActiveJobs() {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data, error } = await supabase
        .from('jobs')
        .select(`
          id,
          job_code,
          title,
          machine_name,
          location,
          problem_description,
          priority,
          start_time,
          work_done,
          created_by:profiles!jobs_created_by_fkey(full_name)
        `)
        .eq('assigned_to', user.id)
        .eq('status', 'in_progress')
        .order('start_time', { ascending: true })

      if (error) {
        toast.error("Failed to fetch active jobs")
        console.error(error)
      } else {
        setActiveJobs(data || [])
      }
    } catch (error) {
      toast.error("An error occurred")
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  function updateWorkTimes() {
    const now = new Date().getTime()
    const newWorkTimes: Record<string, number> = {}
    
    activeJobs.forEach(job => {
      if (job.start_time) {
        const startTime = new Date(job.start_time).getTime()
        const elapsed = Math.floor((now - startTime) / 1000)
        newWorkTimes[job.id] = elapsed
      }
    })
    
    setWorkTimes(newWorkTimes)
  }

  function formatDuration(seconds: number): string {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    
    if (hours > 0) {
      return `${hours}h ${minutes}m ${secs}s`
    } else if (minutes > 0) {
      return `${minutes}m ${secs}s`
    } else {
      return `${secs}s`
    }
  }

  async function completeJob(jobId: string) {
    try {
      const { error } = await supabase
        .from('jobs')
        .update({ 
          status: 'completed',
          end_time: new Date().toISOString()
        })
        .eq('id', jobId)

      if (error) {
        toast.error("Failed to complete job")
      } else {
        toast.success("Job marked as completed")
        fetchActiveJobs()
      }
    } catch (error) {
      toast.error("An error occurred")
    }
  }

  if (loading) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="grid gap-4">
            {[1, 2].map(i => (
              <div key={i} className="h-48 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-black text-zinc-900 tracking-tight flex items-center gap-3">
            <div className="bg-orange-600 rounded-xl p-2">
              <Clock className="h-6 w-6 text-white" />
            </div>
            Active Work
          </h1>
          <p className="text-zinc-500 mt-1">
            Jobs currently in progress
          </p>
        </div>
        <div className="text-sm text-zinc-500">
          {activeJobs.length} active job{activeJobs.length !== 1 ? 's' : ''}
        </div>
      </div>

      {/* Active Jobs */}
      {activeJobs.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <Clock className="h-12 w-12 text-zinc-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-zinc-900 mb-2">No active work</h3>
            <p className="text-zinc-500 mb-4">
              You don't have any jobs in progress right now.
            </p>
            <Button asChild>
              <Link href="/protected/artisan/jobs">
                View Available Jobs
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {activeJobs.map((job) => (
            <Card key={job.id} className="border-l-4 border-l-orange-500">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-xl font-bold text-zinc-900 flex items-center gap-2">
                      <Timer className="h-5 w-5 text-orange-600" />
                      {job.job_code}
                    </CardTitle>
                    <CardDescription className="font-medium text-base">
                      {job.title}
                    </CardDescription>
                  </div>
                  <Badge className={priorityColors[job.priority]}>
                    {job.priority.toUpperCase()}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Work Timer */}
                <div className="bg-orange-50 rounded-lg p-4 border border-orange-200">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-orange-800">Work Duration</span>
                    <span className="text-lg font-bold text-orange-900">
                      {formatDuration(workTimes[job.id] || 0)}
                    </span>
                  </div>
                  <div className="text-xs text-orange-600">
                    Started: {new Date(job.start_time).toLocaleString()}
                  </div>
                </div>

                {/* Job Details */}
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm text-zinc-600">
                      <MapPin className="h-4 w-4" />
                      <span>{job.machine_name} - {job.location}</span>
                    </div>
                    <div className="flex items-start gap-2 text-sm text-zinc-600">
                      <AlertTriangle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                      <span>{job.problem_description}</span>
                    </div>
                  </div>
                  
                  {/* Work Progress */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-zinc-700">Work Progress</span>
                      <span className="text-sm text-zinc-500">
                        {job.work_done?.length || 0} steps completed
                      </span>
                    </div>
                    <Progress 
                      value={job.work_done?.length ? Math.min((job.work_done.length / 5) * 100, 100) : 0} 
                      className="h-2"
                    />
                    {job.work_done && job.work_done.length > 0 && (
                      <div className="text-xs text-zinc-500">
                        Latest: {job.work_done[job.work_done.length - 1]}
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-4 border-t border-zinc-100">
                  <Button asChild className="flex-1">
                    <Link href={`/protected/artisan/work-log?job=${job.id}`}>
                      <Pause className="h-4 w-4 mr-2" />
                      Update Work Log
                    </Link>
                  </Button>
                  <Button 
                    onClick={() => completeJob(job.id)}
                    variant="outline"
                    className="flex-1 border-green-200 text-green-700 hover:bg-green-50"
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Mark Complete
                  </Button>
                  <Button asChild variant="outline">
                    <Link href={`/protected/artisan/jobs/${job.id}`}>
                      View Details
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}