import { createServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { 
  Factory,
  Plus,
  Briefcase,
  CheckSquare,
  Users,
  Clock,
  CheckCircle,
  AlertTriangle,
  TrendingUp
} from "lucide-react"
import Link from "next/link"

export default async function ProductionDashboard() {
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

  // Fetch production statistics
  const { data: allJobs } = await supabase.from("jobs").select("*")
  const { data: artisans } = await supabase.from("profiles").select("*").eq("role", "artisan")
  const { data: pendingApprovals } = await supabase.from("jobs").select("*").eq("status", "completed")

  const totalJobs = allJobs?.length || 0
  const activeJobs = allJobs?.filter(job => job.status === 'in_progress').length || 0
  const completedJobs = allJobs?.filter(job => job.status === 'completed').length || 0
  const pendingJobs = allJobs?.filter(job => job.status === 'pending').length || 0
  const totalArtisans = artisans?.length || 0
  const pendingApprovalsCount = pendingApprovals?.length || 0

  return (
    <div className="flex flex-col gap-8 p-4 md:p-8 max-w-7xl mx-auto w-full">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 flex items-center gap-3">
            <Factory className="h-8 w-8 text-blue-600" />
            Production Department
          </h1>
          <p className="text-zinc-500">
            Create and manage job cards, assign work to artisans
          </p>
        </div>
        <div className="flex gap-3">
          <Button asChild className="bg-blue-600 text-white hover:bg-blue-700">
            <Link href="/protected/production/create-job">
              <Plus className="mr-2 h-4 w-4" />
              Create Job Card
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/protected/production/approvals">
              <CheckSquare className="mr-2 h-4 w-4" />
              Approvals ({pendingApprovalsCount})
            </Link>
          </Button>
        </div>
      </header>

      {/* Production Overview Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Jobs</CardTitle>
            <Briefcase className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalJobs}</div>
            <p className="text-xs text-zinc-500 mt-1">
              All job cards created
            </p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Jobs</CardTitle>
            <Clock className="h-4 w-4 text-orange-600" />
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
            <CardTitle className="text-sm font-medium">Pending Approval</CardTitle>
            <AlertTriangle className="h-4 w-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingApprovalsCount}</div>
            <p className="text-xs text-zinc-500 mt-1">
              Awaiting your approval
            </p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Available Artisans</CardTitle>
            <Users className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalArtisans}</div>
            <p className="text-xs text-zinc-500 mt-1">
              Registered artisans
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="border-zinc-200 hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5 text-blue-600" />
              Create New Job Card
            </CardTitle>
            <CardDescription>
              Create and assign new job cards to artisans
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full bg-blue-600 hover:bg-blue-700">
              <Link href="/protected/production/create-job">Create Job Card</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="border-zinc-200 hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckSquare className="h-5 w-5 text-green-600" />
              Job Approvals
            </CardTitle>
            <CardDescription>
              Review and approve completed work from artisans
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link href="/protected/production/approvals">
                Review Approvals ({pendingApprovalsCount})
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="border-zinc-200 hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-purple-600" />
              Job Management
            </CardTitle>
            <CardDescription>
              Monitor all job cards and their progress
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link href="/protected/production/jobs">Manage Jobs</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="border-zinc-200 hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-indigo-600" />
              Artisan Management
            </CardTitle>
            <CardDescription>
              View artisan availability and performance
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link href="/protected/production/artisans">View Artisans</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="border-zinc-200 hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-red-600" />
              Production Reports
            </CardTitle>
            <CardDescription>
              Generate production performance reports
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link href="/protected/production/reports">View Reports</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <div className="grid gap-6">
        <h2 className="text-xl font-semibold text-zinc-900">Recent Job Activity</h2>
        <Card className="border-zinc-200">
          <CardContent className="pt-6">
            <div className="space-y-4">
              {allJobs && allJobs.length > 0 ? (
                allJobs.slice(0, 5).map((job) => (
                  <div key={job.id} className="flex items-center justify-between p-3 border border-zinc-100 rounded-lg">
                    <div className="flex-1">
                      <h4 className="font-medium text-zinc-900">{job.title}</h4>
                      <p className="text-sm text-zinc-500">Job #{job.job_code || job.id.slice(0, 8).toUpperCase()}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        job.status === 'completed' ? 'bg-green-100 text-green-700' :
                        job.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
                        'bg-amber-100 text-amber-700'
                      }`}>
                        {job.status.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-zinc-500">
                  <Factory className="h-12 w-12 mx-auto mb-4 text-zinc-300" />
                  <p>No jobs created yet</p>
                  <p className="text-sm">Create your first job card to get started</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}