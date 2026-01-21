import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { 
  Clock, 
  MapPin, 
  Wrench, 
  User, 
  Calendar,
  CheckCircle,
  AlertTriangle,
  Play,
  Square,
  FileText,
  Phone,
  Mail
} from "lucide-react"
import Link from "next/link"

interface JobDetailPageProps {
  params: {
    id: string
  }
}

export default async function JobDetailPage({ params }: JobDetailPageProps) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect("/auth/login")

  // Get user profile
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single()

  if (!profile || profile.role !== "artisan") {
    redirect("/protected/dashboard")
  }

  // Get job details
  const { data: job, error } = await supabase
    .from("jobs")
    .select(`
      *,
      created_by_profile:profiles!jobs_created_by_fkey(username, full_name, email, phone),
      assigned_to_profile:profiles!jobs_assigned_to_fkey(username, full_name, email, phone),
      supervisor_profile:profiles!jobs_supervisor_id_fkey(username, full_name, email, phone)
    `)
    .eq("id", params.id)
    .single()

  if (error || !job) {
    return (
      <div className="container mx-auto p-6">
        <Alert className="border-red-200 bg-red-50">
          <AlertTriangle className="h-4 w-4 text-red-600" />
          <AlertDescription className="text-red-800">
            Job not found or you don't have permission to view it.
          </AlertDescription>
        </Alert>
      </div>
    )
  }

  // Check if this job is assigned to the current user
  const isAssignedToUser = job.assigned_to === user.id

  if (!isAssignedToUser) {
    return (
      <div className="container mx-auto p-6">
        <Alert className="border-amber-200 bg-amber-50">
          <AlertTriangle className="h-4 w-4 text-amber-600" />
          <AlertDescription className="text-amber-800">
            This job is not assigned to you.
          </AlertDescription>
        </Alert>
      </div>
    )
  }

  // Get job steps
  const { data: jobSteps } = await supabase
    .from("job_steps")
    .select("*")
    .eq("job_id", params.id)
    .order("step_order")

  function getPriorityColor(priority: string) {
    switch (priority) {
      case 'low': return 'bg-green-100 text-green-800 border-green-200'
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200'
      case 'urgent': return 'bg-red-100 text-red-800 border-red-200'
      case 'critical': return 'bg-red-200 text-red-900 border-red-300'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  function getStatusColor(status: string) {
    switch (status) {
      case 'pending': return 'bg-gray-100 text-gray-800 border-gray-200'
      case 'assigned': return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'in_progress': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'completed': return 'bg-green-100 text-green-800 border-green-200'
      case 'approved': return 'bg-green-200 text-green-900 border-green-300'
      case 'rejected': return 'bg-red-100 text-red-800 border-red-200'
      case 'cancelled': return 'bg-gray-200 text-gray-900 border-gray-300'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  function formatDate(dateString: string | null) {
    if (!dateString) return 'Not set'
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900">{job.title}</h1>
          <p className="text-zinc-600 mt-1">Job Code: {job.job_code}</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge className={getPriorityColor(job.priority)}>
            {job.priority.toUpperCase()} Priority
          </Badge>
          <Badge className={getStatusColor(job.status)}>
            {job.status.replace('_', ' ').toUpperCase()}
          </Badge>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Job Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Job Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Job Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-zinc-600">Machine</label>
                  <p className="text-zinc-900">{job.machine_name}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-zinc-600">Location</label>
                  <p className="text-zinc-900 flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    {job.location}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-zinc-600">Job Type</label>
                  <p className="text-zinc-900 capitalize">{job.job_type}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-zinc-600">Estimated Duration</label>
                  <p className="text-zinc-900 flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {job.estimated_duration_hours ? `${job.estimated_duration_hours} hours` : 'Not specified'}
                  </p>
                </div>
              </div>
              
              <Separator />
              
              <div>
                <label className="text-sm font-medium text-zinc-600">Problem Description</label>
                <p className="text-zinc-900 mt-1">{job.problem_description}</p>
              </div>
              
              {job.description && (
                <div>
                  <label className="text-sm font-medium text-zinc-600">Additional Instructions</label>
                  <p className="text-zinc-900 mt-1">{job.description}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Job Steps */}
          {jobSteps && jobSteps.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5" />
                  Job Steps
                </CardTitle>
                <CardDescription>
                  Follow these steps to complete the job
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {jobSteps.map((step, index) => (
                    <div key={step.id} className="flex items-start gap-3 p-3 border rounded-lg">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
                        step.is_completed 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        {step.is_completed ? '✓' : index + 1}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium text-zinc-900">{step.title}</h4>
                        {step.description && (
                          <p className="text-sm text-zinc-600 mt-1">{step.description}</p>
                        )}
                        {step.is_completed && step.completed_at && (
                          <p className="text-xs text-green-600 mt-1">
                            Completed on {formatDate(step.completed_at)}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {job.status === 'assigned' && (
                <Button className="w-full" asChild>
                  <Link href={`/protected/artisan/jobs/${job.id}/start`}>
                    <Play className="mr-2 h-4 w-4" />
                    Start Job
                  </Link>
                </Button>
              )}
              
              {job.status === 'in_progress' && (
                <Button className="w-full" variant="outline" asChild>
                  <Link href={`/protected/artisan/jobs/${job.id}/complete`}>
                    <Square className="mr-2 h-4 w-4" />
                    Mark Complete
                  </Link>
                </Button>
              )}
              
              <Button variant="outline" className="w-full" asChild>
                <Link href="/protected/artisan/jobs">
                  Back to Jobs
                </Link>
              </Button>
            </CardContent>
          </Card>

          {/* Timeline */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Timeline
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2">
                <div className="text-sm">
                  <span className="font-medium text-zinc-600">Created:</span>
                  <p className="text-zinc-900">{formatDate(job.created_at)}</p>
                </div>
                
                {job.scheduled_start_time && (
                  <div className="text-sm">
                    <span className="font-medium text-zinc-600">Scheduled Start:</span>
                    <p className="text-zinc-900">{formatDate(job.scheduled_start_time)}</p>
                  </div>
                )}
                
                {job.actual_start_time && (
                  <div className="text-sm">
                    <span className="font-medium text-zinc-600">Started:</span>
                    <p className="text-zinc-900">{formatDate(job.actual_start_time)}</p>
                  </div>
                )}
                
                {job.actual_end_time && (
                  <div className="text-sm">
                    <span className="font-medium text-zinc-600">Completed:</span>
                    <p className="text-zinc-900">{formatDate(job.actual_end_time)}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Contact Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Contact Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {job.created_by_profile && (
                <div>
                  <label className="text-sm font-medium text-zinc-600">Created By</label>
                  <p className="text-zinc-900">{job.created_by_profile.full_name || job.created_by_profile.username}</p>
                  {job.created_by_profile.phone && (
                    <p className="text-sm text-zinc-600 flex items-center gap-1">
                      <Phone className="h-3 w-3" />
                      {job.created_by_profile.phone}
                    </p>
                  )}
                </div>
              )}
              
              {job.supervisor_profile && (
                <div>
                  <label className="text-sm font-medium text-zinc-600">Supervisor</label>
                  <p className="text-zinc-900">{job.supervisor_profile.full_name || job.supervisor_profile.username}</p>
                  {job.supervisor_profile.phone && (
                    <p className="text-sm text-zinc-600 flex items-center gap-1">
                      <Phone className="h-3 w-3" />
                      {job.supervisor_profile.phone}
                    </p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}