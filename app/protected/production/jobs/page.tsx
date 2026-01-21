"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Briefcase, Plus, Search, Filter, Calendar, User, CheckCircle, XCircle, Clock, AlertTriangle, Edit, Trash2, Eye } from "lucide-react"
import Link from "next/link"
import { format } from "date-fns"
import { toast } from "sonner"

interface Job {
  id: string
  job_code: string
  title: string
  machine_name: string
  location: string
  problem_description: string
  priority: 'low' | 'medium' | 'high' | 'urgent'
  status: 'pending' | 'assigned' | 'in_progress' | 'completed' | 'approved' | 'rejected'
  assigned_to_name?: string
  created_by_name?: string
  start_time?: string
  end_time?: string
  created_at: string
}

export default function ProductionJobsPage() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [priorityFilter, setPriorityFilter] = useState<string>("all")
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [selectedJob, setSelectedJob] = useState<Job | null>(null)
  const supabase = createClient()

  useEffect(() => {
    fetchJobs()
  }, [])

  async function fetchJobs() {
    try {
      const { data, error } = await supabase
        .from("jobs")
        .select(`
          *,
          assigned_to_profile:profiles!jobs_assigned_to_fkey(full_name),
          created_by_profile:profiles!jobs_created_by_fkey(full_name)
        `)
        .order("created_at", { ascending: false })

      if (error) throw error

      const formattedJobs = data?.map(job => ({
        ...job,
        assigned_to_name: job.assigned_to_profile?.full_name || "Unassigned",
        created_by_name: job.created_by_profile?.full_name || "Unknown"
      })) || []

      setJobs(formattedJobs)
    } catch (error) {
      console.error("Error fetching jobs:", error)
    } finally {
      setLoading(false)
    }
  }

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         job.job_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         job.machine_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         job.location.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === "all" || job.status === statusFilter
    const matchesPriority = priorityFilter === "all" || job.priority === priorityFilter
    
    return matchesSearch && matchesStatus && matchesPriority
  })

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-4 w-4 text-green-600" />
      case 'approved': return <CheckCircle className="h-4 w-4 text-green-600" />
      case 'rejected': return <XCircle className="h-4 w-4 text-red-600" />
      case 'in_progress': return <Clock className="h-4 w-4 text-blue-600" />
      case 'assigned': return <User className="h-4 w-4 text-orange-600" />
      default: return <Clock className="h-4 w-4 text-gray-600" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800'
      case 'approved': return 'bg-green-100 text-green-800'
      case 'rejected': return 'bg-red-100 text-red-800'
      case 'in_progress': return 'bg-blue-100 text-blue-800'
      case 'assigned': return 'bg-orange-100 text-orange-800'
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

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'urgent': return <AlertTriangle className="h-4 w-4 text-red-600" />
      case 'high': return <AlertTriangle className="h-4 w-4 text-orange-600" />
      default: return null
    }
  }

  const getJobsByStatus = (status: string) => {
    return filteredJobs.filter(job => job.status === status)
  }

  async function handleDeleteJob(jobId: string) {
    if (!confirm("Are you sure you want to delete this job? This action cannot be undone.")) {
      return
    }

    try {
      const { error } = await supabase
        .from("jobs")
        .delete()
        .eq("id", jobId)

      if (error) throw error

      setJobs(jobs.filter(job => job.id !== jobId))
      toast.success("Job deleted successfully")
    } catch (error) {
      console.error("Error deleting job:", error)
      toast.error("Failed to delete job")
    }
  }

  async function handleUpdateJobStatus(jobId: string, newStatus: string) {
    try {
      const { error } = await supabase
        .from("jobs")
        .update({ status: newStatus })
        .eq("id", jobId)

      if (error) throw error

      setJobs(jobs.map(job => 
        job.id === jobId ? { ...job, status: newStatus as any } : job
      ))
      toast.success("Job status updated successfully")
    } catch (error) {
      console.error("Error updating job status:", error)
      toast.error("Failed to update job status")
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-zinc-900"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 flex items-center gap-3">
            <Briefcase className="h-8 w-8 text-blue-600" />
            Job Management
          </h1>
          <p className="text-zinc-500 mt-1">
            Manage all job cards and assignments
          </p>
        </div>
        <Button asChild className="bg-blue-600 hover:bg-blue-700">
          <Link href="/protected/production/create-job">
            <Plus className="h-4 w-4 mr-2" />
            Create New Job
          </Link>
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-zinc-600">Total Jobs</p>
                <p className="text-2xl font-bold text-zinc-900">{jobs.length}</p>
              </div>
              <Briefcase className="h-8 w-8 text-zinc-400" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-zinc-600">Pending</p>
                <p className="text-2xl font-bold text-gray-600">
                  {getJobsByStatus('pending').length}
                </p>
              </div>
              <Clock className="h-8 w-8 text-gray-400" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-zinc-600">In Progress</p>
                <p className="text-2xl font-bold text-blue-600">
                  {getJobsByStatus('in_progress').length}
                </p>
              </div>
              <Clock className="h-8 w-8 text-blue-400" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-zinc-600">Completed</p>
                <p className="text-2xl font-bold text-green-600">
                  {getJobsByStatus('completed').length}
                </p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-400" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-zinc-600">Urgent</p>
                <p className="text-2xl font-bold text-red-600">
                  {jobs.filter(job => job.priority === 'urgent').length}
                </p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-zinc-400 h-4 w-4" />
                <Input
                  placeholder="Search jobs by title, code, machine, or location..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="assigned">Assigned</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Filter by priority" />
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
        </CardContent>
      </Card>

      {/* Jobs Tabs */}
      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all">All Jobs</TabsTrigger>
          <TabsTrigger value="pending">Pending Assignment</TabsTrigger>
          <TabsTrigger value="active">Active Jobs</TabsTrigger>
          <TabsTrigger value="completed">Completed</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          {filteredJobs.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Briefcase className="h-12 w-12 text-zinc-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-zinc-900 mb-2">No jobs found</h3>
                <p className="text-zinc-500 mb-4">Get started by creating your first job card.</p>
                <Button asChild>
                  <Link href="/protected/production/create-job">
                    <Plus className="h-4 w-4 mr-2" />
                    Create Job Card
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {filteredJobs.map((job) => (
                <Card key={job.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          {getStatusIcon(job.status)}
                          <h3 className="text-lg font-semibold text-zinc-900">
                            {job.title}
                          </h3>
                          <Badge variant="outline" className="font-mono text-xs">
                            {job.job_code}
                          </Badge>
                          <Badge className={getStatusColor(job.status)}>
                            {job.status.replace('_', ' ')}
                          </Badge>
                          <div className="flex items-center gap-1">
                            {getPriorityIcon(job.priority)}
                            <Badge className={getPriorityColor(job.priority)}>
                              {job.priority}
                            </Badge>
                          </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm text-zinc-600 mb-3">
                          <div>
                            <span className="font-medium">Machine:</span> {job.machine_name}
                          </div>
                          <div>
                            <span className="font-medium">Location:</span> {job.location}
                          </div>
                          <div>
                            <span className="font-medium">Assigned to:</span> {job.assigned_to_name}
                          </div>
                          <div>
                            <span className="font-medium">Created:</span> {format(new Date(job.created_at), 'MMM dd, yyyy')}
                          </div>
                        </div>
                        <p className="text-zinc-700 text-sm line-clamp-2">
                          <span className="font-medium">Problem:</span> {job.problem_description}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" asChild>
                          <Link href={`/protected/jobs/${job.id}`}>
                            <Eye className="h-4 w-4 mr-1" />
                            View
                          </Link>
                        </Button>
                        <Select onValueChange={(value) => handleUpdateJobStatus(job.id, value)}>
                          <SelectTrigger className="w-[120px] h-8">
                            <SelectValue placeholder="Actions" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pending">Set Pending</SelectItem>
                            <SelectItem value="assigned">Set Assigned</SelectItem>
                            <SelectItem value="in_progress">Set In Progress</SelectItem>
                            <SelectItem value="completed">Set Completed</SelectItem>
                            <SelectItem value="approved">Approve</SelectItem>
                            <SelectItem value="rejected">Reject</SelectItem>
                          </SelectContent>
                        </Select>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => handleDeleteJob(job.id)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="pending">
          <div className="grid gap-4">
            {getJobsByStatus('pending').map((job) => (
              <Card key={job.id} className="hover:shadow-md transition-shadow border-orange-200">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <Clock className="h-4 w-4 text-orange-600" />
                        <h3 className="text-lg font-semibold text-zinc-900">
                          {job.title}
                        </h3>
                        <Badge className="bg-orange-100 text-orange-800">Pending Assignment</Badge>
                      </div>
                      <p className="text-zinc-700 text-sm">
                        <span className="font-medium">Machine:</span> {job.machine_name} - {job.location}
                      </p>
                      <p className="text-zinc-600 text-sm mt-1">{job.problem_description}</p>
                    </div>
                    <Button size="sm" onClick={() => handleUpdateJobStatus(job.id, 'assigned')}>
                      Assign Artisan
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="active">
          <div className="grid gap-4">
            {[...getJobsByStatus('assigned'), ...getJobsByStatus('in_progress')].map((job) => (
              <Card key={job.id} className="hover:shadow-md transition-shadow border-blue-200">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        {getStatusIcon(job.status)}
                        <h3 className="text-lg font-semibold text-zinc-900">
                          {job.title}
                        </h3>
                        <Badge className={getStatusColor(job.status)}>
                          {job.status.replace('_', ' ')}
                        </Badge>
                      </div>
                      <p className="text-zinc-700 text-sm">
                        <span className="font-medium">Assigned to:</span> {job.assigned_to_name}
                      </p>
                      <p className="text-zinc-600 text-sm mt-1">
                        <span className="font-medium">Machine:</span> {job.machine_name} - {job.location}
                      </p>
                    </div>
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/protected/jobs/${job.id}`}>
                        Monitor Progress
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="completed">
          <div className="grid gap-4">
            {[...getJobsByStatus('completed'), ...getJobsByStatus('approved')].map((job) => (
              <Card key={job.id} className="hover:shadow-md transition-shadow border-green-200">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        <h3 className="text-lg font-semibold text-zinc-900">
                          {job.title}
                        </h3>
                        <Badge className="bg-green-100 text-green-800">
                          {job.status === 'approved' ? 'Approved' : 'Completed'}
                        </Badge>
                      </div>
                      <p className="text-zinc-700 text-sm">
                        <span className="font-medium">Completed by:</span> {job.assigned_to_name}
                      </p>
                      {job.end_time && (
                        <p className="text-zinc-600 text-sm mt-1">
                          <span className="font-medium">Completed:</span> {format(new Date(job.end_time), 'MMM dd, yyyy HH:mm')}
                        </p>
                      )}
                    </div>
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/protected/jobs/${job.id}`}>
                        View Report
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}