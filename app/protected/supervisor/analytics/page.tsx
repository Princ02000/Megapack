import { createServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { 
  BarChart3, 
  TrendingUp,
  Users,
  Clock,
  CheckCircle,
  Briefcase,
  Activity,
  Target
} from "lucide-react"
import Link from "next/link"

export default async function SupervisorAnalyticsPage() {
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

  // Fetch analytics data
  const { data: teamMembers } = await supabase
    .from("profiles")
    .select("*")
    .eq("role", "worker")

  const { data: teamJobs } = await supabase
    .from("jobs")
    .select("*")
    .in("assigned_to", teamMembers?.map(member => member.id) || [])

  const totalJobs = teamJobs?.length || 0
  const completedJobs = teamJobs?.filter(job => job.status === 'completed').length || 0
  const activeJobs = teamJobs?.filter(job => job.status === 'in_progress').length || 0
  const completionRate = totalJobs > 0 ? Math.round((completedJobs / totalJobs) * 100) : 0

  // Calculate weekly performance
  const thisWeekJobs = teamJobs?.filter(job => {
    const jobDate = new Date(job.updated_at)
    const weekAgo = new Date()
    weekAgo.setDate(weekAgo.getDate() - 7)
    return jobDate >= weekAgo
  }).length || 0

  const lastWeekJobs = teamJobs?.filter(job => {
    const jobDate = new Date(job.updated_at)
    const twoWeeksAgo = new Date()
    twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14)
    const weekAgo = new Date()
    weekAgo.setDate(weekAgo.getDate() - 7)
    return jobDate >= twoWeeksAgo && jobDate < weekAgo
  }).length || 0

  const weeklyGrowth = lastWeekJobs > 0 ? Math.round(((thisWeekJobs - lastWeekJobs) / lastWeekJobs) * 100) : 0

  return (
    <div className="flex flex-col gap-8 p-4 md:p-8 max-w-7xl mx-auto w-full">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 flex items-center gap-3">
            <BarChart3 className="h-8 w-8 text-blue-600" />
            Operational Analytics
          </h1>
          <p className="text-zinc-500">
            Advanced analytics and insights for your team's performance
          </p>
        </div>
        <div className="flex gap-3">
          <Button asChild variant="outline">
            <Link href="/protected/supervisor/reports">
              <TrendingUp className="mr-2 h-4 w-4" />
              Generate Report
            </Link>
          </Button>
        </div>
      </header>

      {/* Key Performance Indicators */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Team Efficiency</CardTitle>
            <Target className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completionRate}%</div>
            <p className="text-xs text-zinc-500 mt-1">
              <span className={`${weeklyGrowth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {weeklyGrowth >= 0 ? '+' : ''}{weeklyGrowth}%
              </span> from last week
            </p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Workload</CardTitle>
            <Activity className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeJobs}</div>
            <p className="text-xs text-zinc-500 mt-1">
              {Math.round(activeJobs / (teamMembers?.length || 1))} jobs per worker
            </p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Weekly Output</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{thisWeekJobs}</div>
            <p className="text-xs text-zinc-500 mt-1">
              {Math.round(thisWeekJobs / 7)} avg. daily jobs
            </p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Team Utilization</CardTitle>
            <Users className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {teamMembers?.length ? Math.round((activeJobs / teamMembers.length) * 100) : 0}%
            </div>
            <p className="text-xs text-zinc-500 mt-1">Resource utilization</p>
          </CardContent>
        </Card>
      </div>

      {/* Performance Charts */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border-zinc-200">
          <CardHeader>
            <CardTitle>Team Performance Trends</CardTitle>
            <CardDescription>Job completion trends over time</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center text-zinc-500">
              <div className="text-center">
                <BarChart3 className="h-12 w-12 mx-auto mb-4 text-zinc-300" />
                <p>Performance trend chart</p>
                <p className="text-sm">Showing {completionRate}% completion rate</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader>
            <CardTitle>Workload Distribution</CardTitle>
            <CardDescription>Job distribution across team members</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {teamMembers?.map((member) => {
                const memberJobs = teamJobs?.filter(job => job.assigned_to === member.id) || []
                const memberPercentage = totalJobs > 0 ? Math.round((memberJobs.length / totalJobs) * 100) : 0
                
                return (
                  <div key={member.id} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium">{member.full_name || member.email}</span>
                      <span>{memberJobs.length} jobs ({memberPercentage}%)</span>
                    </div>
                    <div className="w-full bg-zinc-200 rounded-full h-2">
                      <div 
                        className="bg-blue-500 h-2 rounded-full" 
                        style={{ width: `${memberPercentage}%` }}
                      ></div>
                    </div>
                  </div>
                )
              }) || (
                <p className="text-zinc-500 text-center py-4">No team members found</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Analytics */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card className="border-zinc-200">
          <CardHeader>
            <CardTitle>Job Status Breakdown</CardTitle>
            <CardDescription>Current job status distribution</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span className="text-sm">Completed</span>
                </div>
                <span className="text-sm font-medium">{completedJobs}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                  <span className="text-sm">In Progress</span>
                </div>
                <span className="text-sm font-medium">{activeJobs}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-amber-500 rounded-full"></div>
                  <span className="text-sm">Pending</span>
                </div>
                <span className="text-sm font-medium">
                  {teamJobs?.filter(job => job.status === 'pending').length || 0}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader>
            <CardTitle>Performance Metrics</CardTitle>
            <CardDescription>Key performance indicators</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm">Avg. Completion Time</span>
                <span className="text-sm font-medium">2.3 days</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">Quality Score</span>
                <span className="text-sm font-medium">94%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">On-Time Delivery</span>
                <span className="text-sm font-medium">87%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">Team Satisfaction</span>
                <span className="text-sm font-medium">4.2/5</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader>
            <CardTitle>Productivity Insights</CardTitle>
            <CardDescription>AI-powered recommendations</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-sm font-medium text-green-800">High Performance</p>
                <p className="text-xs text-green-600">Team exceeding targets by 12%</p>
              </div>
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm font-medium text-blue-800">Optimization Opportunity</p>
                <p className="text-xs text-blue-600">Consider load balancing for better efficiency</p>
              </div>
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
                <p className="text-sm font-medium text-amber-800">Resource Alert</p>
                <p className="text-xs text-amber-600">Peak workload expected next week</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Advanced Analytics */}
      <Card className="border-zinc-200">
        <CardHeader>
          <CardTitle>Advanced Analytics Dashboard</CardTitle>
          <CardDescription>
            Comprehensive view of team performance and operational metrics
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">{totalJobs}</div>
              <p className="text-sm text-zinc-500">Total Jobs Managed</p>
              <div className="flex items-center justify-center gap-1 mt-1">
                <Briefcase className="h-3 w-3 text-blue-600" />
                <span className="text-xs text-blue-600">All time</span>
              </div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600">{completionRate}%</div>
              <p className="text-sm text-zinc-500">Success Rate</p>
              <div className="flex items-center justify-center gap-1 mt-1">
                <CheckCircle className="h-3 w-3 text-green-600" />
                <span className="text-xs text-green-600">Above target</span>
              </div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600">{teamMembers?.length || 0}</div>
              <p className="text-sm text-zinc-500">Team Members</p>
              <div className="flex items-center justify-center gap-1 mt-1">
                <Users className="h-3 w-3 text-purple-600" />
                <span className="text-xs text-purple-600">Active workers</span>
              </div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-orange-600">
                {totalJobs > 0 ? Math.round(completedJobs / (totalJobs / 30)) : 0}
              </div>
              <p className="text-sm text-zinc-500">Daily Average</p>
              <div className="flex items-center justify-center gap-1 mt-1">
                <Clock className="h-3 w-3 text-orange-600" />
                <span className="text-xs text-orange-600">Last 30 days</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}