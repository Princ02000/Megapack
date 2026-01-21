import { createServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { 
  BookOpen,
  FileText,
  BarChart3,
  TrendingUp,
  Users,
  Wrench,
  Calendar,
  CheckCircle,
  Clock,
  AlertTriangle
} from "lucide-react"
import Link from "next/link"

export default async function EngineeringClerkDashboard() {
  const supabase = await createServerClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  if (profile?.role !== "engineering_clerk") {
    redirect("/protected/dashboard")
  }

  // Fetch comprehensive job statistics for reporting
  const { data: allJobs } = await supabase
    .from("jobs")
    .select(`
      *,
      created_user:created_by(full_name, email),
      assigned_user:assigned_to(full_name, email)
    `)
    .order("created_at", { ascending: false })

  const { data: artisans } = await supabase
    .from("profiles")
    .select("*")
    .eq("role", "artisan")

  const { data: machines } = await supabase.from("machines").select("*")

  const totalJobs = allJobs?.length || 0
  const completedJobs = allJobs?.filter(job => job.status === 'completed').length || 0
  const activeJobs = allJobs?.filter(job => job.status === 'in_progress').length || 0
  const pendingJobs = allJobs?.filter(job => job.status === 'pending').length || 0
  const totalArtisans = artisans?.length || 0
  const totalMachines = machines?.length || 0

  // Calculate average completion time for completed jobs
  const completedJobsWithTimes = allJobs?.filter(job => 
    job.status === 'completed' && job.start_time && job.end_time
  ) || []
  
  const avgCompletionTime = completedJobsWithTimes.length > 0 
    ? completedJobsWithTimes.reduce((acc, job) => {
        const start = new Date(job.start_time).getTime()
        const end = new Date(job.end_time).getTime()
        return acc + (end - start)
      }, 0) / completedJobsWithTimes.length / (1000 * 60 * 60) // Convert to hours
    : 0

  return (
    <div className="flex flex-col gap-8 p-4 md:p-8 max-w-7xl mx-auto w-full">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 flex items-center gap-3">
            <BookOpen className="h-8 w-8 text-purple-600" />
            Engineering Clerk Dashboard
          </h1>
          <p className="text-zinc-500">
            Comprehensive reporting and analysis of all engineering activities
          </p>
        </div>
        <div className="flex gap-3">
          <Button asChild className="bg-purple-600 text-white hover:bg-purple-700">
            <Link href="/protected/engineering_clerk/reports">
              <FileText className="mr-2 h-4 w-4" />
              Generate Reports
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/protected/engineering_clerk/analytics">
              <BarChart3 className="mr-2 h-4 w-4" />
              View Analytics
            </Link>
          </Button>
        </div>
      </header>

      {/* System Overview Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Jobs</CardTitle>
            <FileText className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalJobs}</div>
            <p className="text-xs text-zinc-500 mt-1">
              All job cards in system
            </p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {totalJobs > 0 ? Math.round((completedJobs / totalJobs) * 100) : 0}%
            </div>
            <p className="text-xs text-zinc-500 mt-1">
              Jobs completed successfully
            </p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Completion Time</CardTitle>
            <Clock className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgCompletionTime.toFixed(1)}h</div>
            <p className="text-xs text-zinc-500 mt-1">
              Average time per job
            </p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Artisans</CardTitle>
            <Users className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalArtisans}</div>
            <p className="text-xs text-zinc-500 mt-1">
              Registered artisans
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Reporting Tools */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="border-zinc-200 hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-purple-600" />
              Daily Job Summaries
            </CardTitle>
            <CardDescription>
              Generate daily, weekly, and monthly job reports
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full bg-purple-600 hover:bg-purple-700">
              <Link href="/protected/engineering_clerk/reports">Generate Reports</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="border-zinc-200 hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-orange-600" />
              Artisan Performance
            </CardTitle>
            <CardDescription>
              Analyze individual artisan productivity and performance
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link href="/protected/engineering_clerk/artisan-performance">View Performance</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="border-zinc-200 hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wrench className="h-5 w-5 text-blue-600" />
              Machine Analysis
            </CardTitle>
            <CardDescription>
              Track machine breakdown frequency and maintenance
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link href="/protected/engineering_clerk/machine-analysis">Machine Reports</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="border-zinc-200 hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-green-600" />
              Time Analysis
            </CardTitle>
            <CardDescription>
              Analyze time taken per job and efficiency metrics
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link href="/protected/engineering_clerk/time-analysis">Time Reports</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="border-zinc-200 hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-indigo-600" />
              Performance Charts
            </CardTitle>
            <CardDescription>
              Visual charts and trend analysis
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link href="/protected/engineering_clerk/analytics">View Charts</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="border-zinc-200 hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-red-600" />
              Trend Analysis
            </CardTitle>
            <CardDescription>
              Job completion trends and workload analysis
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link href="/protected/engineering_clerk/trends">Analyze Trends</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Recent Job Activity Overview */}
      <div className="grid gap-6">
        <h2 className="text-xl font-semibold text-zinc-900">Recent Job Activity Overview</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="border-zinc-200">
            <CardHeader>
              <CardTitle className="text-lg">Job Status Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    Completed
                  </span>
                  <span className="font-semibold">{completedJobs}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                    In Progress
                  </span>
                  <span className="font-semibold">{activeJobs}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-amber-500 rounded-full"></div>
                    Pending
                  </span>
                  <span className="font-semibold">{pendingJobs}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-zinc-200">
            <CardHeader>
              <CardTitle className="text-lg">System Health</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span>Total Machines</span>
                  <span className="font-semibold">{totalMachines}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Active Artisans</span>
                  <span className="font-semibold">{totalArtisans}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>System Efficiency</span>
                  <span className="font-semibold text-green-600">
                    {totalJobs > 0 ? Math.round((completedJobs / totalJobs) * 100) : 0}%
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}