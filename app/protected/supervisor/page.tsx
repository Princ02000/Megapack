import { createServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { 
  Users, 
  Briefcase, 
  Wrench, 
  Calendar, 
  TrendingUp, 
  AlertTriangle,
  CheckCircle,
  Clock,
  Eye,
  BarChart3,
  ClipboardCheck
} from "lucide-react"
import Link from "next/link"

export default async function SupervisorDashboard() {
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

  // Fetch team and job statistics
  const { data: teamJobs } = await supabase
    .from("jobs")
    .select("*")
    .or(`created_by.eq.${user.id},assigned_to.in.(select id from profiles where role = 'worker')`)

  const { data: teamMembers } = await supabase
    .from("profiles")
    .select("*")
    .eq("role", "worker")

  const activeJobs = teamJobs?.filter(job => job.status === 'in_progress').length || 0
  const completedJobs = teamJobs?.filter(job => job.status === 'completed').length || 0
  const pendingJobs = teamJobs?.filter(job => job.status === 'pending').length || 0
  const totalTeamMembers = teamMembers?.length || 0

  return (
    <div className="flex flex-col gap-4 sm:gap-6 lg:gap-8 p-3 sm:p-4 md:p-6 lg:p-8 max-w-7xl mx-auto w-full min-h-screen">
        <header className="flex flex-col gap-3 sm:gap-4">
          <div className="space-y-1 sm:space-y-2">
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight text-zinc-900 flex items-center gap-2 sm:gap-3">
              <Eye className="h-5 w-5 sm:h-6 sm:w-6 lg:h-8 lg:w-8 text-blue-600 flex-shrink-0" />
              <span className="min-w-0 break-words">Team Supervision</span>
            </h1>
            <p className="text-xs sm:text-sm lg:text-base text-zinc-500 leading-relaxed">
              Monitor team performance and coordinate field operations
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
            <Button asChild className="bg-blue-600 text-white hover:bg-blue-700 touch-target text-sm">
              <Link href="/protected/supervisor/jobs">
                <Briefcase className="mr-2 h-4 w-4 flex-shrink-0" />
                <span>Assign Jobs</span>
              </Link>
            </Button>
            <Button asChild variant="outline" className="touch-target text-sm">
              <Link href="/protected/supervisor/team">
                <Users className="mr-2 h-4 w-4 flex-shrink-0" />
                <span>Team Status</span>
              </Link>
            </Button>
          </div>
        </header>

        {/* Team Overview Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <Card className="border-zinc-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs sm:text-sm font-medium leading-tight">Team Members</CardTitle>
              <Users className="h-4 w-4 text-blue-600 flex-shrink-0" />
            </CardHeader>
            <CardContent>
              <div className="text-xl sm:text-2xl font-bold">{totalTeamMembers}</div>
              <p className="text-xs text-zinc-500 mt-1 leading-tight">
                Active field workers
              </p>
            </CardContent>
          </Card>

          <Card className="border-zinc-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs sm:text-sm font-medium leading-tight">Active Jobs</CardTitle>
              <Clock className="h-4 w-4 text-orange-600 flex-shrink-0" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{activeJobs}</div>
              <p className="text-xs text-zinc-500 mt-1">
                Currently in progress
              </p>
            </CardContent>
          </Card>

          <Card className="border-zinc-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completed Today</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{completedJobs}</div>
              <p className="text-xs text-zinc-500 mt-1">
                Jobs finished
              </p>
            </CardContent>
          </Card>

          <Card className="border-zinc-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Review</CardTitle>
              <AlertTriangle className="h-4 w-4 text-amber-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{pendingJobs}</div>
              <p className="text-xs text-zinc-500 mt-1">
                Awaiting approval
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Supervisor Tools */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card className="border-zinc-200 hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-blue-600" />
                Team Management
              </CardTitle>
              <CardDescription>
                Monitor worker status and performance
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className="w-full bg-blue-600 hover:bg-blue-700">
                <Link href="/protected/supervisor/team">View Team</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="border-zinc-200 hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-green-600" />
                Job Assignment
              </CardTitle>
              <CardDescription>
                Create and assign work orders
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className="w-full">
                <Link href="/protected/supervisor/jobs">Manage Jobs</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="border-zinc-200 hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-purple-600" />
                Work Scheduling
              </CardTitle>
              <CardDescription>
                Plan and coordinate team schedules
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className="w-full">
                <Link href="/protected/supervisor/schedule">Schedule Work</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="border-zinc-200 hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ClipboardCheck className="h-5 w-5 text-orange-600" />
                Quality Control
              </CardTitle>
              <CardDescription>
                Review inspections and quality checks
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className="w-full">
                <Link href="/protected/supervisor/inspections">Quality Review</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="border-zinc-200 hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="h-5 w-5 text-indigo-600" />
                Performance Monitor
              </CardTitle>
              <CardDescription>
                Track team productivity and metrics
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className="w-full">
                <Link href="/protected/supervisor/monitoring">View Metrics</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="border-zinc-200 hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-red-600" />
                Team Reports
              </CardTitle>
              <CardDescription>
                Generate performance and progress reports
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className="w-full">
                <Link href="/protected/supervisor/reports">Generate Reports</Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Recent Team Activity */}
        <div className="grid gap-6">
          <h2 className="text-xl font-semibold text-zinc-900">Team Activity Overview</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <Card className="border-zinc-200">
              <CardHeader>
                <CardTitle className="text-lg">Active Workers</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {teamMembers?.slice(0, 5).map((member) => (
                    <div key={member.id} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <span className="font-medium">{member.full_name || member.email}</span>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        Active
                      </Badge>
                    </div>
                  )) || (
                    <p className="text-zinc-500 text-center py-4">No team members found</p>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="border-zinc-200">
              <CardHeader>
                <CardTitle className="text-lg">Recent Job Updates</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-zinc-500">
                  <Clock className="h-12 w-12 mx-auto mb-4 text-zinc-300" />
                  <p>Recent job activity will appear here</p>
                  <p className="text-sm">Real-time team updates</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
  )
}