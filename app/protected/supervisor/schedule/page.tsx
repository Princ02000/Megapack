import { createServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { 
  Calendar, 
  Plus,
  Clock,
  Users,
  Briefcase,
  ChevronLeft,
  ChevronRight
} from "lucide-react"
import Link from "next/link"

export default async function SupervisorSchedulePage() {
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

  // Fetch team members for scheduling
  const { data: teamMembers } = await supabase
    .from("profiles")
    .select("*")
    .eq("role", "worker")

  // Fetch scheduled jobs for the team
  const { data: scheduledJobs } = await supabase
    .from("jobs")
    .select(`
      *,
      assigned_user:assigned_to(full_name, email)
    `)
    .in("assigned_to", teamMembers?.map(member => member.id) || [])
    .order("created_at", { ascending: false })

  const todayJobs = scheduledJobs?.filter(job => {
    const jobDate = new Date(job.created_at)
    const today = new Date()
    return jobDate.toDateString() === today.toDateString()
  }).length || 0

  const thisWeekJobs = scheduledJobs?.filter(job => {
    const jobDate = new Date(job.created_at)
    const weekStart = new Date()
    weekStart.setDate(weekStart.getDate() - weekStart.getDay())
    const weekEnd = new Date(weekStart)
    weekEnd.setDate(weekEnd.getDate() + 6)
    return jobDate >= weekStart && jobDate <= weekEnd
  }).length || 0

  return (
    <div className="flex flex-col gap-8 p-4 md:p-8 max-w-7xl mx-auto w-full">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 flex items-center gap-3">
            <Calendar className="h-8 w-8 text-blue-600" />
            Work Scheduling
          </h1>
          <p className="text-zinc-500">
            Plan and coordinate work schedules for your team
          </p>
        </div>
        <div className="flex gap-3">
          <Button asChild className="bg-blue-600 hover:bg-blue-700">
            <Link href="/protected/jobs/new">
              <Plus className="mr-2 h-4 w-4" />
              Schedule Job
            </Link>
          </Button>
        </div>
      </header>

      {/* Schedule Statistics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Team Size</CardTitle>
            <Users className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{teamMembers?.length || 0}</div>
            <p className="text-xs text-zinc-500 mt-1">Available workers</p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Jobs</CardTitle>
            <Clock className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{todayJobs}</div>
            <p className="text-xs text-zinc-500 mt-1">Scheduled today</p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">This Week</CardTitle>
            <Calendar className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{thisWeekJobs}</div>
            <p className="text-xs text-zinc-500 mt-1">Weekly schedule</p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Jobs</CardTitle>
            <Briefcase className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{scheduledJobs?.length || 0}</div>
            <p className="text-xs text-zinc-500 mt-1">All scheduled</p>
          </CardContent>
        </Card>
      </div>

      {/* Calendar View */}
      <Card className="border-zinc-200">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Team Schedule</CardTitle>
              <CardDescription>
                Weekly view of team assignments and availability
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm">
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-sm font-medium px-3">
                {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </span>
              <Button variant="outline" size="sm">
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-7 gap-2 mb-4">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
              <div key={day} className="text-center text-sm font-medium text-zinc-500 py-2">
                {day}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-2">
            {Array.from({ length: 35 }, (_, i) => {
              const date = new Date()
              date.setDate(date.getDate() - date.getDay() + i)
              const isToday = date.toDateString() === new Date().toDateString()
              const dayJobs = scheduledJobs?.filter(job => {
                const jobDate = new Date(job.created_at)
                return jobDate.toDateString() === date.toDateString()
              }) || []

              return (
                <div
                  key={i}
                  className={`min-h-[80px] p-2 border border-zinc-200 rounded-lg ${
                    isToday ? 'bg-blue-50 border-blue-200' : 'bg-white'
                  }`}
                >
                  <div className={`text-sm font-medium mb-1 ${
                    isToday ? 'text-blue-600' : 'text-zinc-900'
                  }`}>
                    {date.getDate()}
                  </div>
                  <div className="space-y-1">
                    {dayJobs.slice(0, 2).map((job) => (
                      <div
                        key={job.id}
                        className="text-xs p-1 bg-blue-100 text-blue-700 rounded truncate"
                        title={job.title}
                      >
                        {job.title}
                      </div>
                    ))}
                    {dayJobs.length > 2 && (
                      <div className="text-xs text-zinc-500">
                        +{dayJobs.length - 2} more
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Team Workload */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border-zinc-200">
          <CardHeader>
            <CardTitle>Team Workload</CardTitle>
            <CardDescription>Current assignment distribution</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {teamMembers?.map((member) => {
                const memberJobs = scheduledJobs?.filter(job => job.assigned_to === member.id) || []
                const activeJobs = memberJobs.filter(job => job.status === 'in_progress').length
                const pendingJobs = memberJobs.filter(job => job.status === 'pending').length
                
                return (
                  <div key={member.id} className="flex items-center justify-between p-3 border border-zinc-200 rounded-lg">
                    <div>
                      <h4 className="font-medium text-zinc-900">{member.full_name || member.email}</h4>
                      <p className="text-xs text-zinc-500">
                        {activeJobs} active, {pendingJobs} pending
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-2 bg-zinc-200 rounded-full">
                        <div 
                          className="h-2 bg-blue-500 rounded-full" 
                          style={{ width: `${Math.min((activeJobs / 5) * 100, 100)}%` }}
                        ></div>
                      </div>
                      <Badge
                        variant="outline"
                        className={
                          activeJobs === 0 ? "bg-green-50 text-green-700 border-green-200" :
                          activeJobs <= 2 ? "bg-blue-50 text-blue-700 border-blue-200" :
                          "bg-amber-50 text-amber-700 border-amber-200"
                        }
                      >
                        {activeJobs === 0 ? 'Available' : activeJobs <= 2 ? 'Busy' : 'Overloaded'}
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
            <CardTitle>Upcoming Deadlines</CardTitle>
            <CardDescription>Jobs with approaching due dates</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {scheduledJobs?.slice(0, 5).map((job) => (
                <div key={job.id} className="flex items-center justify-between text-sm">
                  <div>
                    <span className="font-medium">{job.title}</span>
                    <p className="text-xs text-zinc-500">
                      Assigned to: {job.assigned_user?.full_name || job.assigned_user?.email}
                    </p>
                  </div>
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
              )) || (
                <p className="text-zinc-500 text-center py-4">No upcoming deadlines</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}