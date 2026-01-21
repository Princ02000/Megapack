"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Briefcase, Search, Filter, Clock, MapPin, AlertTriangle, CheckCircle, Play, Pause } from "lucide-react"
import Link from "next/link"
import { toast } from "sonner"

interface Job {
  id: string
  job_code: string
  title: string
  description: string
  machine_name: string
  location: string
  problem_description: string
  priority: 'low' | 'medium' | 'high' | 'urgent'
  status: 'pending' | 'assigned' | 'in_progress' | 'completed' | 'approved' | 'rejected'
  created_at: string
  start_time?: string
  end_time?: string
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

const statusColors = {
  pending: "bg-gray-100 text-gray-800",
  assigned: "bg-blue-100 text-blue-800",
  in_progress: "bg-orange-100 text-orange-800",
  completed: "bg-green-100 text-green-800",
  approved: "bg-emerald-100 text-emerald-800",
  rejected: "bg-red-100 text-red-800"
}

export default function ArtisanJobsPage() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [priorityFilter, setPriorityFilter] = useState("all")
  const supabase = createClient()

  useEffect(() => {
    fetchJobs()
  }, [])

  async function fetchJobs() {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      let query = supabase
        .from('jobs')
        .select(`
          id,
          job_code,
          title,
          description,
          machine_name,
          location,
          problem_description,
          priority,
          status,
          created_at,
          start_time,
          end_time,
          created_by:profiles!jobs_created_by_fkey(full_name)
        `)
        .eq('assigned_to', user.id)
        .order('created_at', { ascending: false })

      const { data, error } = await query

      if (error) {
        toast.error("Failed to fetch jobs")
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

  async function startJob(jobId: string) {
    try {
      const { error } = await supabase
        .from('jobs')
        .update({ 
          status: 'in_progress',
          start_time: new Date().toISOString()
        })
        .eq('id', jobId)

      if (error) {
        toast.error("Failed to start job")
      } else {
        toast.success("Job started successfully")
        fetchJobs()
      }
    } catch (error) {
      toast.error("An error occurred")
    }
  }

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = job.job_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         job.machine_name.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = statusFilter === "all" || job.status === statusFilter
    const matchesPriority = priorityFilter === "all" || job.priority === priorityFilter
    
    return matchesSearch && matchesStatus && matchesPriority
  })

  if (loading) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="grid gap-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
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
              <Briefcase className="h-6 w-6 text-white" />
            </div>
            My Job Cards
          </h1>
          <p className="text-zinc-500 mt-1">
            View and manage all your assigned job cards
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
            placeholder="Search by job code, title, or machine..."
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
              <SelectItem value="assigned">Assigned</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
            </SelectContent>
          </Select>
          <Select value={priorityFilter} onValueChange={setPriorityFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="All Priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Priority</SelectItem>
              <SelectItem value="low">Low</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="urgent">Urgent</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Jobs Grid */}
      {filteredJobs.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <Briefcase className="h-12 w-12 text-zinc-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-zinc-900 mb-2">No jobs found</h3>
            <p className="text-zinc-500">
              {jobs.length === 0 
                ? "You don't have any assigned jobs yet." 
                : "No jobs match your current filters."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredJobs.map((job) => (
            <Card key={job.id} className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg font-bold text-zinc-900">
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
                      {job.status.replace('_', ' ').toUpperCase()}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-zinc-600">
                    <MapPin className="h-4 w-4" />
                    <span>{job.machine_name} - {job.location}</span>
                  </div>
                  <div className="flex items-start gap-2 text-sm text-zinc-600">
                    <AlertTriangle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                    <span className="line-clamp-2">{job.problem_description}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-zinc-500">
                    <Clock className="h-4 w-4" />
                    <span>Created {new Date(job.created_at).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  {job.status === 'assigned' && (
                    <Button 
                      onClick={() => startJob(job.id)}
                      className="flex-1 bg-orange-600 hover:bg-orange-700"
                      size="sm"
                    >
                      <Play className="h-4 w-4 mr-2" />
                      Start Work
                    </Button>
                  )}
                  {job.status === 'in_progress' && (
                    <Button asChild className="flex-1" size="sm">
                      <Link href={`/protected/artisan/work-log?job=${job.id}`}>
                        <Pause className="h-4 w-4 mr-2" />
                        Continue Work
                      </Link>
                    </Button>
                  )}
                  <Button asChild variant="outline" className="flex-1" size="sm">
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