import { createServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { 
  CheckSquare,
  Clock,
  User,
  MapPin,
  Calendar,
  CheckCircle,
  XCircle,
  Eye
} from "lucide-react"
import Link from "next/link"

export default async function ApprovalsPage() {
  const supabase = await createServerClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  if (profile?.role !== "production") {
    redirect("/protected/dashboard")
  }

  // Fetch jobs pending approval (completed by artisans)
  const { data: pendingApprovals } = await supabase
    .from("jobs")
    .select(`
      *,
      assigned_user:assigned_to(full_name, email)
    `)
    .eq("status", "completed")
    .order("updated_at", { ascending: false })

  const totalPending = pendingApprovals?.length || 0

  return (
    <div className="flex flex-col gap-8 p-4 md:p-8 max-w-7xl mx-auto w-full">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 flex items-center gap-3">
            <CheckSquare className="h-8 w-8 text-blue-600" />
            Job Approvals
          </h1>
          <p className="text-zinc-500">
            Review and approve completed work from artisans
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-sm">
            {totalPending} Pending Approval
          </Badge>
        </div>
      </header>

      {/* Approval Statistics */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Approvals</CardTitle>
            <Clock className="h-4 w-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalPending}</div>
            <p className="text-xs text-zinc-500 mt-1">
              Awaiting your review
            </p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Review Time</CardTitle>
            <Clock className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2.5h</div>
            <p className="text-xs text-zinc-500 mt-1">
              Average approval time
            </p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Approval Rate</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">94%</div>
            <p className="text-xs text-zinc-500 mt-1">
              Jobs approved on first review
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Pending Approvals List */}
      <Card className="border-zinc-200">
        <CardHeader>
          <CardTitle>Jobs Pending Approval</CardTitle>
          <CardDescription>
            Review completed work and approve or request revisions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {pendingApprovals && pendingApprovals.length > 0 ? (
              pendingApprovals.map((job) => (
                <div key={job.id} className="border border-zinc-200 rounded-lg p-6 hover:shadow-sm transition-shadow">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <h3 className="text-lg font-semibold text-zinc-900">{job.title}</h3>
                        <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">
                          Pending Approval
                        </Badge>
                      </div>
                      
                      <div className="grid gap-3 md:grid-cols-2 mb-4">
                        <div className="flex items-center gap-2 text-sm text-zinc-600">
                          <MapPin className="h-4 w-4" />
                          <span>Job Code: {job.job_code || job.id.slice(0, 8).toUpperCase()}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-zinc-600">
                          <User className="h-4 w-4" />
                          <span>Artisan: {job.assigned_user?.full_name || job.assigned_user?.email}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-zinc-600">
                          <Calendar className="h-4 w-4" />
                          <span>Completed: {new Date(job.updated_at).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-zinc-600">
                          <Clock className="h-4 w-4" />
                          <span>
                            Duration: {job.start_time && job.end_time 
                              ? `${Math.round((new Date(job.end_time).getTime() - new Date(job.start_time).getTime()) / (1000 * 60 * 60 * 100)) / 10}h`
                              : 'Not recorded'
                            }
                          </span>
                        </div>
                      </div>

                      <div className="mb-4">
                        <h4 className="font-medium text-zinc-900 mb-2">Machine & Location:</h4>
                        <p className="text-sm text-zinc-600">{job.machine_name} - {job.location}</p>
                      </div>

                      <div className="mb-4">
                        <h4 className="font-medium text-zinc-900 mb-2">Problem Description:</h4>
                        <p className="text-sm text-zinc-600">{job.problem_description}</p>
                      </div>

                      {job.work_done && job.work_done.length > 0 && (
                        <div className="mb-4">
                          <h4 className="font-medium text-zinc-900 mb-2">Work Completed:</h4>
                          <div className="space-y-2">
                            {job.work_done.map((work: string, index: number) => (
                              <div key={index} className="flex items-start gap-2">
                                <div className="w-1.5 h-1.5 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
                                <p className="text-sm text-zinc-600">{work}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {job.start_time && job.end_time && (
                        <div className="mb-4">
                          <h4 className="font-medium text-zinc-900 mb-2">Time Log:</h4>
                          <div className="grid gap-2 md:grid-cols-2 text-sm text-zinc-600">
                            <div>Start: {new Date(job.start_time).toLocaleString()}</div>
                            <div>End: {new Date(job.end_time).toLocaleString()}</div>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col gap-2">
                      <Button size="sm" asChild>
                        <Link href={`/protected/production/approvals/${job.id}`}>
                          <Eye className="h-4 w-4 mr-1" />
                          Review
                        </Link>
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12 text-zinc-500">
                <CheckSquare className="h-12 w-12 mx-auto mb-4 text-zinc-300" />
                <h3 className="font-semibold text-zinc-900 mb-2">No pending approvals</h3>
                <p className="text-sm">All completed jobs have been reviewed</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border-green-200 bg-green-50">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <CheckCircle className="h-8 w-8 text-green-600" />
              <div>
                <h3 className="font-semibold text-green-900">Bulk Approve</h3>
                <p className="text-sm text-green-700">Approve multiple jobs at once</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Eye className="h-8 w-8 text-blue-600" />
              <div>
                <h3 className="font-semibold text-blue-900">Approval History</h3>
                <p className="text-sm text-blue-700">View previously approved jobs</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}