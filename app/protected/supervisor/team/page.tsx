import { createServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { 
  Users, 
  Search,
  Clock,
  CheckCircle,
  Briefcase,
  MessageSquare,
  Eye,
  UserCheck,
  Activity
} from "lucide-react"
import Link from "next/link"

export default async function SupervisorTeamPage() {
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

  // Fetch team members (workers)
  const { data: teamMembers } = await supabase
    .from("profiles")
    .select("*")
    .eq("role", "worker")
    .order("full_name", { ascending: true })

  // Fetch jobs for team performance metrics
  const { data: teamJobs } = await supabase
    .from("jobs")
    .select("*")
    .in("assigned_to", teamMembers?.map(member => member.id) || [])

  const totalTeamMembers = teamMembers?.length || 0
  const activeWorkers = teamMembers?.length || 0 // Assuming all are active for now
  const totalJobsAssigned = teamJobs?.length || 0
  const completedJobs = teamJobs?.filter(job => job.status === 'completed').length || 0

  return (
    <div className="flex flex-col gap-8 p-4 md:p-8 max-w-7xl mx-auto w-full">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 flex items-center gap-3">
            <Users className="h-8 w-8 text-blue-600" />
            Team Management
          </h1>
          <p className="text-zinc-500">
            Monitor your team members and their performance
          </p>
        </div>
        <div className="flex gap-3">
          <Button asChild className="bg-blue-600 text-white hover:bg-blue-700">
            <Link href="/protected/supervisor/jobs">
              <Briefcase className="mr-2 h-4 w-4" />
              Assign Jobs
            </Link>
          </Button>
        </div>
      </header>

      {/* Team Statistics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Team Size</CardTitle>
            <Users className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalTeamMembers}</div>
            <p className="text-xs text-zinc-500 mt-1">Field workers</p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Workers</CardTitle>
            <UserCheck className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeWorkers}</div>
            <p className="text-xs text-zinc-500 mt-1">Currently available</p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Jobs Assigned</CardTitle>
            <Briefcase className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalJobsAssigned}</div>
            <p className="text-xs text-zinc-500 mt-1">Total assignments</p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {totalJobsAssigned > 0 ? Math.round((completedJobs / totalJobsAssigned) * 100) : 0}%
            </div>
            <p className="text-xs text-zinc-500 mt-1">Team performance</p>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-zinc-400 h-4 w-4" />
          <Input
            placeholder="Search team members by name..."
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <Button variant="outline">All Members</Button>
          <Button variant="outline">Active</Button>
          <Button variant="outline">Performance</Button>
        </div>
      </div>

      {/* Team Members List */}
      <Card className="border-zinc-200">
        <CardHeader>
          <CardTitle>Team Members</CardTitle>
          <CardDescription>
            Overview of all field workers under your supervision
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {teamMembers && teamMembers.length > 0 ? (
              teamMembers.map((member) => {
                const memberJobs = teamJobs?.filter(job => job.assigned_to === member.id) || []
                const activeJobs = memberJobs.filter(job => job.status === 'in_progress').length
                const completedJobs = memberJobs.filter(job => job.status === 'completed').length
                const totalJobs = memberJobs.length
                
                return (
                  <div key={member.id} className="flex items-center justify-between p-4 border border-zinc-200 rounded-lg hover:shadow-sm transition-shadow">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                        <Users className="h-6 w-6 text-blue-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-zinc-900">
                          {member.full_name || 'No name provided'}
                        </h3>
                        <p className="text-sm text-zinc-500">{member.email}</p>
                        <div className="flex items-center gap-4 mt-1 text-xs text-zinc-500">
                          <span>Total Jobs: {totalJobs}</span>
                          <span>Active: {activeJobs}</span>
                          <span>Completed: {completedJobs}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <div className="text-sm font-medium text-zinc-900">
                          {totalJobs > 0 ? Math.round((completedJobs / totalJobs) * 100) : 0}%
                        </div>
                        <div className="text-xs text-zinc-500">Success Rate</div>
                      </div>
                      <Badge
                        variant="outline"
                        className="bg-green-50 text-green-700 border-green-200"
                      >
                        Active
                      </Badge>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <MessageSquare className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Activity className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                )
              })
            ) : (
              <div className="text-center py-8 text-zinc-500">
                <Users className="h-12 w-12 mx-auto mb-4 text-zinc-300" />
                <p>No team members found</p>
                <p className="text-sm">Workers will appear here when they join your team</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Team Performance Overview */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border-zinc-200">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest team member activities</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {teamJobs?.slice(0, 5).map((job) => {
                const worker = teamMembers?.find(member => member.id === job.assigned_to)
                return (
                  <div key={job.id} className="flex items-center gap-3 text-sm">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <span className="font-medium">{worker?.full_name || worker?.email}</span>
                    <span className="text-zinc-500">updated</span>
                    <span className="font-medium">{job.title}</span>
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
                )
              }) || (
                <p className="text-zinc-500 text-center py-4">No recent activity</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader>
            <CardTitle>Team Workload</CardTitle>
            <CardDescription>Current job distribution</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {teamMembers?.slice(0, 5).map((member) => {
                const memberJobs = teamJobs?.filter(job => job.assigned_to === member.id) || []
                const activeCount = memberJobs.filter(job => job.status === 'in_progress').length
                
                return (
                  <div key={member.id} className="flex items-center justify-between">
                    <span className="text-sm font-medium">{member.full_name || member.email}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-zinc-500">{activeCount} active</span>
                      <div className="w-16 h-2 bg-zinc-200 rounded-full">
                        <div 
                          className="h-2 bg-blue-500 rounded-full" 
                          style={{ width: `${Math.min((activeCount / 5) * 100, 100)}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                )
              }) || (
                <p className="text-zinc-500 text-center py-4">No workload data</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}