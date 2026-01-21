import { createServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { 
  Briefcase, 
  Search,
  Clock,
  CheckCircle,
  AlertCircle,
  Eye,
  Play,
  Calendar,
  MapPin
} from "lucide-react"
import Link from "next/link"

export default async function WorkerJobsPage() {
  const supabase = await createServerClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  if (profile?.role !== "worker") {
    redirect("/protected/dashboard")
  }

  // Fetch worker's jobs
  const { data: myJobs } = await supabase
    .from("jobs")
    .select(`
      *,
      created_user:created_by(full_name, email)
    `)
    .eq("assigned_to", user.id)
    .order("created_at", { ascending: false })

  const totalJobs = myJobs?.length || 0
  const activeJobs = myJobs?.filter(job => job.status === 'in_progress').length || 0
  const completedJobs = myJobs?.filter(job => job.status === 'completed').length || 0
  const pendingJobs = myJobs?.filter(job => job.status === 'pending').length || 0

  return (
    <div className="flex flex-col gap-6 sm:gap-8 p-3 sm:p-4 md:p-8 max-w-7xl mx-auto w-full">
      <header className="flex flex-col gap-4 sm:gap-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 flex items-center gap-2 sm:gap-3">
            <Briefcase className="h-6 w-6 sm:h-8 sm:w-8 text-green-600 flex-shrink-0" />
            <span className="min-w-0">My Jobs</span>
          </h1>
          <p className="text-sm sm:text-base text-zinc-500 mt-1 sm:mt-2">
            View and manage your assigned work orders
          </p>
        </div>
      </header>

      {/* Job Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Jobs</CardTitle>
            <Briefcase className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-xl sm:text-2xl font-bold">{totalJobs}</div>
            <p className="text-xs text-zinc-500 mt-1">Assigned to me</p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active</CardTitle>
            <Clock className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeJobs}</div>
            <p className="text-xs text-zinc-500 mt-1">Currently working</p>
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
            <AlertCircle className="h-4 w-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingJobs}</div>
            <p className="text-xs text-zinc-500 mt-1">Not started</p>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-zinc-400 h-4 w-4" />
          <Input
            placeholder="Search my jobs..."
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <Button variant="outline">All Jobs</Button>
          <Button variant="outline">Active</Button>
          <Button variant="outline">This Week</Button>
        </div>
      </div>

      {/* Jobs List */}
      <Card className="border-zinc-200">
        <CardHeader>
          <CardTitle>My Work Orders</CardTitle>
          <CardDescription>
            All jobs assigned to you
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {myJobs && myJobs.length > 0 ? (
              myJobs.map((job) => (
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
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        Job #{job.id.slice(0, 8).toUpperCase()}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(job.created_at).toLocaleDateString()}
                      </span>
                      <span>By: {job.created_user?.full_name || job.created_user?.email}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm" asChild>
                      <Link href={`/protected/jobs/${job.id}`}>
                        <Eye className="h-4 w-4" />
                      </Link>
                    </Button>
                    {job.status === 'pending' && (
                      <Button size="sm" className="bg-green-600 hover:bg-green-700">
                        <Play className="h-4 w-4 mr-1" />
                        Start
                      </Button>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-zinc-500">
                <Briefcase className="h-12 w-12 mx-auto mb-4 text-zinc-300" />
                <p>No jobs assigned yet</p>
                <p className="text-sm">New assignments will appear here</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}