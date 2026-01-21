"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { CheckCircle, Search, Clock, MapPin, AlertTriangle, Calendar, User, Timer } from "lucide-react"
import Link from "next/link"
import { toast } from "sonner"

interface CompletedJob {
  id: string
  job_code: string
  title: string
  machine_name: string
  location: string
  problem_description: string
  priority: 'low' | 'medium' | 'high' | 'urgent'
  status: 'completed' | 'approved' | 'rejected'
  start_time: string
  end_time: string
  work_done: string[]
  approval_notes?: string
  created_at: string
  created_by: {
    full_name: string
  }
  approved_by?: {
    full_name: string
  }
}

const priorityColors = {
  low: "bg-green-100 text-green-800",
  medium: "bg-yellow-100 text-yellow-800", 
  high: "bg-orange-100 text-orange-800",
  urgent: "bg-red-100 text-red-800"
}

const statusColors = {
  completed: "bg-blue-100 text-blue-800",
  approved: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800"
}

export default function CompletedJobsPage() {
  const [jobs, setJobs] = useState<CompletedJob[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [timeFilter, setTimeFilter] = useState("all")
  const supabase = createClient()

  useEffect(() => {
    fetchCompletedJobs()
  }, [])

  async function fetchCompletedJobs() {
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
          status,
          start_time,
          end_time,
          work_done,
          approval_notes,
          created_at,
          created_by:profiles!jobs_created_by_fkey(full_name),
          approved_by:profiles!jobs_approved_by_fkey(full_name)
        `)
        .eq('assigned_to', user.id)
        .in('status', ['completed', 'approved', 'rejected'])
        .order('end_time', { ascending: false })

      if (error) {
        toast.error("Failed to fetch completed jobs")
        console.error(error)
      } else {
        setJobs(data || [])
      }
    } catch (error) {
      toast.error("An error occurred")
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  function calculateWorkDuration(startTime: string, endTime: string): string {
    const start = new Date(startTime).getTime()
    const end = new Date(endTime).getTime()
    const duration = Math.floor((end - start) / 1000)
    
    const hours = Math.floor(duration / 3600)
    const minutes = Math.floor((duration % 3600) / 60)
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`
    } else {
      return `${minutes}m`
    }
  }

  function filterByTime(job: CompletedJob): boolean {
    if (timeFilter === "all") return true
    
    const endDate = new Date(job.end_time)
    const now = new Date()
    const daysDiff = Math.floor((now.getTime() - endDate.getTime()) / (1000 * 60 * 60 * 24))
    
    switch (timeFilter) {
      case "today":
        return daysDiff === 0
      case "week":
        return daysDiff <= 7
      case "month":
        return daysDiff <= 30
      default:
        return true
    }
  }

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = job.job_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         job.machine_name.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = statusFilter === "all" || job.status === statusFilter
    const matchesTime = filterByTime(job)
    
    return matchesSearch && matchesStatus && matchesTime
  })

  if (loading) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="grid gap-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-40 bg-gray-200 rounded"></div>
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
            <div className="bg-green-600 rounded-xl p-2">
              <CheckCircle className="h-6 w-6 text-white" />
            </div>
            Completed Jobs
          </h1>
          <p className="text-zinc-500 mt-1">
            View your completed work history and performance
          </p>
        </div>
        <div className="text-sm text-zinc-500">
          {filteredJobs.length} of {jobs.length} jobs
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-zinc-400" />
          <Input
            placeholder="Search completed jobs..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
          <Select value={timeFilter} onValueChange={setTimeFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="All Time" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Time</SelectItem>
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="week">This Week</SelectItem>
              <SelectItem value="month">This Month</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Jobs List */}
      {filteredJobs.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <CheckCircle className="h-12 w-12 text-zinc-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-zinc-900 mb-2">No completed jobs found</h3>
            <p className="text-zinc-500">
              {jobs.length === 0 
                ? "You haven't completed any jobs yet." 
                : "No jobs match your current filters."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredJobs.map((job) => (
            <Card key={job.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-4">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg font-bold text-zinc-900 flex items-center gap-2">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                      {job.job_code}
                    </CardTitle>
                    <CardDescription className="font-medium">
                      {job.title}
                    </CardDescription>
                  </div>
                  <div className="flex flex-col gap-2">
                    <Badge className={priorityColors[job.priority]}>
                      {job.priority.toUpperCase()}
                    </Badge>
                    <Badge className={statusColors[job.status]}>
                      {job.status.toUpperCase()}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-zinc-600">
                      <MapPin className="h-4 w-4" />
                      <span>{job.machine_name} - {job.location}</span>
                    </div>
                    <div className="flex items-start gap-2 text-sm text-zinc-600">
                      <AlertTriangle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                      <span className="line-clamp-2">{job.problem_description}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-zinc-600">
                      <User className="h-4 w-4" />
                      <span>Assigned by {job.created_by?.full_name}</span>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-zinc-600">
                      <Timer className="h-4 w-4" />
                      <span>Duration: {calculateWorkDuration(job.start_time, job.end_time)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-zinc-600">
                      <Calendar className="h-4 w-4" />
                      <span>Completed: {new Date(job.end_time).toLocaleDateString()}</span>
                    </div>
                    {job.approved_by && (
                      <div className="flex items-center gap-2 text-sm text-zinc-600">
                        <CheckCircle className="h-4 w-4" />
                        <span>Approved by {job.approved_by.full_name}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Work Summary */}
                <div className="bg-zinc-50 rounded-lg p-3 border">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-zinc-700">Work Completed</span>
                    <span className="text-sm text-zinc-500">
                      {job.work_done?.length || 0} steps
                    </span>
                  </div>
                  {job.work_done && job.work_done.length > 0 ? (
                    <div className="text-sm text-zinc-600">
                      {job.work_done.slice(0, 2).map((work, index) => (
                        <div key={index} className="flex items-start gap-2">
                          <span className="text-zinc-400">•</span>
                          <span>{work}</span>
                        </div>
                      ))}
                      {job.work_done.length > 2 && (
                        <div className="text-xs text-zinc-500 mt-1">
                          +{job.work_done.length - 2} more steps
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-sm text-zinc-500">No work details recorded</div>
                  )}
                </div>

                {/* Approval Notes */}
                {job.approval_notes && (
                  <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
                    <div className="text-sm font-medium text-blue-800 mb-1">Approval Notes</div>
                    <div className="text-sm text-blue-700">{job.approval_notes}</div>
                  </div>
                )}

                <div className="flex gap-2 pt-2">
                  <Button asChild variant="outline" className="flex-1">
                    <Link href={`/protected/artisan/jobs/${job.id}`}>
                      View Full Details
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