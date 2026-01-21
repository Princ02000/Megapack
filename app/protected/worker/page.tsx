import { createServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { 
  Briefcase, 
  Wrench, 
  Clock, 
  CheckCircle,
  Camera,
  ClipboardCheck,
  MessageSquare,
  AlertCircle,
  Calendar,
  MapPin
} from "lucide-react"
import Link from "next/link"

export default async function WorkerDashboard() {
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
    .select("*")
    .eq("assigned_to", user.id)
    .order("created_at", { ascending: false })

  const activeJobs = myJobs?.filter(job => job.status === 'in_progress').length || 0
  const completedJobs = myJobs?.filter(job => job.status === 'completed').length || 0
  const pendingJobs = myJobs?.filter(job => job.status === 'pending').length || 0
  const totalJobs = myJobs?.length || 0

  return (
    <div className="flex flex-col gap-6 sm:gap-8 p-3 sm:p-4 md:p-8 max-w-7xl mx-auto w-full">
        <header className="flex flex-col gap-4 sm:gap-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 flex items-center gap-2 sm:gap-3">
              <Wrench className="h-6 w-6 sm:h-8 sm:w-8 text-green-600 flex-shrink-0" />
              <span className="min-w-0">My Work Dashboard</span>
            </h1>
            <p className="text-sm sm:text-base text-zinc-500 mt-1 sm:mt-2">
              Welcome back, {profile?.full_name || 'Field Worker'}! Here are your current assignments.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
            <Button asChild className="bg-green-600 text-white hover:bg-green-700 touch-target">
              <Link href="/protected/worker/jobs">
                <Briefcase className="mr-2 h-4 w-4" />
                View My Jobs
              </Link>
            </Button>
            <Button asChild variant="outline" className="touch-target">
              <Link href="/protected/worker/photos">
                <Camera className="mr-2 h-4 w-4" />
                Upload Photos
              </Link>
            </Button>
          </div>
        </header>

        {/* Work Status Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <Card className="border-zinc-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Jobs</CardTitle>
              <Briefcase className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-xl sm:text-2xl font-bold">{totalJobs}</div>
              <p className="text-xs text-zinc-500 mt-1">
                Assigned to me
              </p>
            </CardContent>
          </Card>

          <Card className="border-zinc-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Tasks</CardTitle>
              <Clock className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-xl sm:text-2xl font-bold">{activeJobs}</div>
              <p className="text-xs text-zinc-500 mt-1">
                Currently working on
              </p>
            </CardContent>
          </Card>

          <Card className="border-zinc-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completed</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-xl sm:text-2xl font-bold">{completedJobs}</div>
              <p className="text-xs text-zinc-500 mt-1">
                Jobs finished
              </p>
            </CardContent>
          </Card>

          <Card className="border-zinc-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending</CardTitle>
              <AlertCircle className="h-4 w-4 text-amber-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{pendingJobs}</div>
              <p className="text-xs text-zinc-500 mt-1">
                Awaiting start
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card className="border-zinc-200 hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-green-600" />
                My Active Jobs
              </CardTitle>
              <CardDescription>
                View and update your current work assignments
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className="w-full bg-green-600 hover:bg-green-700">
                <Link href="/protected/worker/jobs">View Jobs</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="border-zinc-200 hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Camera className="h-5 w-5 text-blue-600" />
                Work Documentation
              </CardTitle>
              <CardDescription>
                Upload photos and document your progress
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className="w-full">
                <Link href="/protected/worker/photos">Upload Photos</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="border-zinc-200 hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ClipboardCheck className="h-5 w-5 text-purple-600" />
                Quality Checks
              </CardTitle>
              <CardDescription>
                Complete inspections and quality reports
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className="w-full">
                <Link href="/protected/worker/inspections">Start Inspection</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="border-zinc-200 hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Wrench className="h-5 w-5 text-orange-600" />
                Equipment Access
              </CardTitle>
              <CardDescription>
                Check equipment status and maintenance logs
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className="w-full">
                <Link href="/protected/worker/machines">View Equipment</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="border-zinc-200 hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-indigo-600" />
                Team Communication
              </CardTitle>
              <CardDescription>
                Messages and updates from supervisors
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className="w-full">
                <Link href="/protected/worker/messages">View Messages</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="border-zinc-200 hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
                Completed Work
              </CardTitle>
              <CardDescription>
                Review your finished jobs and achievements
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className="w-full">
                <Link href="/protected/worker/completed">View History</Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Current Jobs */}
        <div className="grid gap-6">
          <h2 className="text-xl font-semibold text-zinc-900">Today's Assignments</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {myJobs && myJobs.length > 0 ? (
              myJobs.slice(0, 6).map((job) => (
                <Link key={job.id} href={`/protected/worker/jobs/${job.id}`}>
                  <Card className="hover:shadow-md transition-shadow cursor-pointer border-zinc-200 h-full flex flex-col">
                    <CardHeader>
                      <div className="flex justify-between items-start gap-2">
                        <CardTitle className="text-lg font-bold leading-tight line-clamp-2">{job.title}</CardTitle>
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
                      <CardDescription className="line-clamp-2">{job.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="mt-auto pt-4 border-t border-zinc-100">
                      <div className="flex items-center justify-between text-xs text-zinc-500">
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          Job #{job.id.slice(0, 8).toUpperCase()}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(job.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))
            ) : (
              <Card className="col-span-full border-dashed border-zinc-300 bg-zinc-50">
                <CardContent className="flex flex-col items-center justify-center py-12 gap-4">
                  <div className="p-4 bg-white rounded-full shadow-sm">
                    <Briefcase className="h-8 w-8 text-zinc-400" />
                  </div>
                  <div className="text-center">
                    <h3 className="font-semibold text-zinc-900">No jobs assigned yet</h3>
                    <p className="text-sm text-zinc-500">New assignments will appear here when available.</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
  )
}