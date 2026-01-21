import { createServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { 
  Briefcase, 
  Plus, 
  Search,
  Clock,
  CheckCircle,
  AlertTriangle,
  Eye,
  Edit,
  Users
} from "lucide-react"
import Link from "next/link"

export default async function SupervisorJobsPage() {
  const supabase = await createServerClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  if (profile?.role !== "supervisor") {
    redirect("/protected/dashboard")
  }

  // Fetch jobs created by this supervisor or assigned to workers
  const { data: supervisedJobs } = await supabase
    .from("jobs")
    .select(`
      *,
      assigned_user:assigned_to(full_name, email, role),
      created_user:created_by(full_name, email)
    `)
    .or(`created_by.eq.${user.id},assigned_to.in.(select id from profiles where role = 'worker')`)
    .order("created_at", { ascending: false })

  // Get team members (workers)
  const { data: teamMembers } = await supabase
    .from("profiles")
    .select("*")
    .eq("role", "worker")

  const totalJobs = supervisedJobs?.length || 0
  const activeJobs = supervisedJobs?.filter(job => job.status === 'in_progress').length || 0
  const completedJobs = supervisedJobs?.filter(job => job.status === 'completed').length || 0
  const pendingJobs = supervisedJobs?.filter(job => job.status === 'pending').length || 0

  return (
    <div className="flex flex-col gap-8 p-4 md:p-8 max-w-7xl mx-auto w-full">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 flex items-center gap-3">
            <Briefcase className="h-8 w-8 text-blue-600" />
            Job Oversight
          </h1>
          <p className="text-zinc-500">
            Manage and monitor jobs for your team
          </p>
        </div>
        <div className="flex gap-3">
          <Button asChild className="bg-blue-600 text-white hover:bg-blue-700">
            <Link href="/protected/jobs/new">
              <Plus className="mr-2 h-4 w-4" />
              Create Job
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/protected/supervisor/team">
              <Users className="mr-2 h-4 w-4" />
              Team Status
            </Link>
          </Button>
        </div>
      </header>

      {/* Job Statistics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Team Jobs</CardTitle>
            <Briefcase className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalJobs}</div>
            <p className="text-xs text-zinc-500 mt-1">Under supervision</p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active</CardTitle>
            <Clock className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeJobs}</div>
            <p className="text-xs text-zinc-500 mt-1">In progress</p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedJobs}</div>
            <p className="text-xs text-zinc-500 mt-1">Finished</p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <AlertTriangle className="h-4 w-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingJobs}</div>
            <p className="text-xs text-zinc-500 mt-1">Need assignment</p>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-zinc-400 h-4 w-4" />
          <Input
            placeholder="Search jobs by title or worker..."
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <Button variant="outline">All Status</Button>
          <Button variant="outline">My Team</Button>
          <Button variant="outline">This Week</Button>
        </div>
      </div>

      {/* Jobs List */}
      <Card className="border-zinc-200">
        <CardHeader>
          <CardTitle>Team Jobs</CardTitle>
          <CardDescription>
            Jobs assigned to your team members and created by you
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {supervisedJobs && supervisedJobs.length > 0 ? (
              supervisedJobs.map((job) => (
                <div key={job.id} className="flex items-center justify-between p-4 border border-zinc-200 rounded-lg hover:shadow-sm transition-shadow">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-zinc-900">{job.title}</h3>
                      <Badge
                        variant="outline"
                        className={
                          job.status === "completed"
                            ? "bg-green-50 text-green-700 border-green-200"
                            : job.status === "in_progress"
                            ? "bg-blue-50 text-blue-700 border-blue-200"
                            : "bg-amber-50 text-amber-700 border-amber-200"
                        }
                      >
                        {job.status.replace("_", " ")}
                      </Badge>
                    </div>
                    <p className="text-sm text-zinc-600 mb-2 line-clamp-2">{job.description}</p>
                    <div className="flex items-center gap-4 text-xs text-zinc-500">
                      <span>ID: {job.id.slice(0, 8).toUpperCase()}</span>
                      <span>Worker: {job.assigned_user?.full_name || job.assigned_user?.email || 'Unassigned'}</span>
                      <span>Created: {new Date(job.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm" asChild>
                      <Link href={`/protected/jobs/${job.id}`}>
                        <Eye className="h-4 w-4" />
                      </Link>
                    </Button>
                    <Button variant="ghost" size="sm">
                      <Edit className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-zinc-500">
                <Briefcase className="h-12 w-12 mx-auto mb-4 text-zinc-300" />
                <p>No jobs found</p>
                <p className="text-sm">Create your first job for your team</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Team Quick View */}
      <Card className="border-zinc-200">
        <CardHeader>
          <CardTitle>Team Members</CardTitle>
          <CardDescription>
            Quick overview of your team workers
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {teamMembers && teamMembers.length > 0 ? (
              teamMembers.map((member) => {
                const memberJobs = supervisedJobs?.filter(job => job.assigned_to === member.id) || []
                const activeCount = memberJobs.filter(job => job.status === 'in_progress').length
                
                return (
                  <div key={member.id} className="flex items-center justify-between p-3 border border-zinc-200 rounded-lg">
                    <div>
                      <h4 className="font-medium text-zinc-900">{member.full_name || member.email}</h4>
                      <p className="text-xs text-zinc-500">{activeCount} active jobs</p>
                    </div>
                    <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                      Available
                    </Badge>
                  </div>
                )
              })
            ) : (
              <div className="col-span-full text-center py-4 text-zinc-500">
                <Users className="h-8 w-8 mx-auto mb-2 text-zinc-300" />
                <p className="text-sm">No team members found</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}