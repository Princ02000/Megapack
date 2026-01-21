import { createServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { 
  Eye, 
  TrendingUp,
  Users,
  Clock,
  CheckCircle,
  AlertTriangle,
  Activity,
  BarChart3
} from "lucide-react"
import Link from "next/link"

export default async function SupervisorMonitoringPage() {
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

  // Fetch team members
  const { data: teamMembers } = await supabase
    .from("profiles")
    .select("*")
    .eq("role", "worker")

  // Fetch team jobs for performance monitoring
  const { data: teamJobs } = await supabase
    .from("jobs")
    .select(`
      *,
      assigned_user:assigned_to(full_name, email)
    `)
    .in("assigned_to", teamMembers?.map(member => member.id) || [])
    .order("updated_at", { ascending: false })

  const totalJobs = teamJobs?.length || 0
  const completedJobs = teamJobs?.filter(job => job.status === 'completed').length || 0
  const activeJobs = teamJobs?.filter(job => job.status === 'in_progress').length || 0
  const avgCompletionRate = totalJobs > 0 ? Math.round((completedJobs / totalJobs) * 100) : 0

  // Calculate team productivity metrics
  const thisWeekJobs = teamJobs?.filter(job => {
    const jobDate = new Date(job.updated_at)
    const weekAgo = new Date()
    weekAgo.setDate(weekAgo.getDate() - 7)
    return jobDate >= weekAgo
  }).length || 0

  return (
    <div className="flex flex-col gap-8 p-4 md:p-8 max-w-7xl mx-auto w-full">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 flex items-center gap-3">
            <Eye className="h-8 w-8 text-blue-600" />
            Performance Monitor
          </h1>
          <p className="text-zinc-500">
            Real-time monitoring of team performance and productivity metrics
          </p>
        </div>
        <div className="flex gap-3">
          <Button asChild variant="outline">
            <Link href="/protected/supervisor/analytics">
              <BarChart3 className="mr-2 h-4 w-4" />
              Detailed Analytics
            </Link>
          </Button>
        </div>
      </header>

      {/* Performance Overview */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Team Size</CardTitle>
            <Users className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{teamMembers?.length || 0}</div>
            <p className="text-xs text-zinc-500 mt-1">Active workers</p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgCompletionRate}%</div>
            <p className="text-xs text-zinc-500 mt-1">Team average</p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Jobs</CardTitle>
            <Clock className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeJobs}</div>
            <p className="text-xs text-zinc-500 mt-1">In progress</p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Weekly Output</CardTitle>
            <TrendingUp className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{thisWeekJobs}</div>
            <p className="text-xs text-zinc-500 mt-1">Jobs this week</p>
          </CardContent>
        </Card>
      </div>

      {/* Team Performance Dashboard */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border-zinc-200">
          <CardHeader>
            <CardTitle>Individual Performance</CardTitle>
            <CardDescription>Worker productivity and completion rates</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {teamMembers?.map((member) => {
                const memberJobs = teamJobs?.filter(job => job.assigned_to === member.id) || []
                const memberCompleted = memberJobs.filter(job => job.status === 'completed').length
                const memberActive = memberJobs.filter(job => job.status === 'in_progress').length
                const memberRate = memberJobs.length > 0 ? Math.round((memberCompleted / memberJobs.length) * 100) : 0
                
                return (
                  <div key={member.id} className="flex items-center justify-between p-3 border border-zinc-200 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <Users className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <h4 className="font-medium text-zinc-900">{member.full_name || member.email}</h4>
                        <p className="text-xs text-zinc-500">
                          {memberCompleted} completed, {memberActive} active
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <div className="text-sm font-medium">{memberRate}%</div>
                        <div className="w-16 h-2 bg-zinc-200 rounded-full">
                          <div 
                            className="h-2 bg-blue-500 rounded-full" 
                            style={{ width: `${memberRate}%` }}
                          ></div>
                        </div>
                      </div>
                      <Badge
                        variant="outline"
                        className={
                          memberRate >= 80 ? "bg-green-50 text-green-700 border-green-200" :
                          memberRate >= 60 ? "bg-blue-50 text-blue-700 border-blue-200" :
                          "bg-amber-50 text-amber-700 border-amber-200"
                        }
                      >
                        {memberRate >= 80 ? 'Excellent' : memberRate >= 60 ? 'Good' : 'Needs Focus'}
                      </Badge>
                    </div>
                  </div>
                )
              }) || (
                <p className="text-zinc-500 text-center py-4">No team members found</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader>
            <CardTitle>Real-Time Activity</CardTitle>
            <CardDescription>Current team activity and status</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {teamJobs?.filter(job => job.status === 'in_progress').slice(0, 6).map((job) => (
                <div key={job.id} className="flex items-center gap-3 text-sm">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <div className="flex-1">
                    <span className="font-medium">{job.assigned_user?.full_name || job.assigned_user?.email}</span>
                    <span className="text-zinc-500 ml-2">working on</span>
                    <span className="font-medium ml-1">{job.title}</span>
                  </div>
                  <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                    Active
                  </Badge>
                </div>
              )) || (
                <div className="text-center py-6 text-zinc-500">
                  <Activity className="h-8 w-8 mx-auto mb-2 text-zinc-300" />
                  <p className="text-sm">No active work sessions</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Performance Trends */}
      <Card className="border-zinc-200">
        <CardHeader>
          <CardTitle>Performance Trends</CardTitle>
          <CardDescription>
            Team productivity trends and key performance indicators
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-3">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{completedJobs}</div>
              <p className="text-sm text-zinc-500">Total Completed</p>
              <div className="flex items-center justify-center gap-1 mt-1">
                <TrendingUp className="h-3 w-3 text-green-600" />
                <span className="text-xs text-green-600">+12% this month</span>
              </div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{activeJobs}</div>
              <p className="text-sm text-zinc-500">Currently Active</p>
              <div className="flex items-center justify-center gap-1 mt-1">
                <Activity className="h-3 w-3 text-blue-600" />
                <span className="text-xs text-blue-600">Real-time</span>
              </div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {totalJobs > 0 ? Math.round(completedJobs / (totalJobs / 30)) : 0}
              </div>
              <p className="text-sm text-zinc-500">Avg. Daily Output</p>
              <div className="flex items-center justify-center gap-1 mt-1">
                <BarChart3 className="h-3 w-3 text-purple-600" />
                <span className="text-xs text-purple-600">Last 30 days</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Alerts and Notifications */}
      <Card className="border-zinc-200">
        <CardHeader>
          <CardTitle>Performance Alerts</CardTitle>
          <CardDescription>
            Automated alerts for performance issues and achievements
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {teamMembers?.filter(member => {
              const memberJobs = teamJobs?.filter(job => job.assigned_to === member.id) || []
              const memberRate = memberJobs.length > 0 ? (memberJobs.filter(job => job.status === 'completed').length / memberJobs.length) * 100 : 0
              return memberRate < 60 && memberJobs.length > 0
            }).map((member) => (
              <div key={member.id} className="flex items-center gap-3 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                <AlertTriangle className="h-5 w-5 text-amber-600" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-amber-800">
                    Performance Alert: {member.full_name || member.email}
                  </p>
                  <p className="text-xs text-amber-600">
                    Completion rate below target. Consider providing additional support.
                  </p>
                </div>
                <Button size="sm" variant="outline">
                  Review
                </Button>
              </div>
            )) || (
              <div className="text-center py-6 text-zinc-500">
                <CheckCircle className="h-8 w-8 mx-auto mb-2 text-zinc-300" />
                <p className="text-sm">No performance alerts</p>
                <p className="text-xs">Team is performing well</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}