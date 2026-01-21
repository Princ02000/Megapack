import { createServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { 
  Hammer,
  Briefcase,
  Clock,
  CheckCircle,
  AlertCircle,
  ClipboardCheck,
  Camera,
  Wrench,
  Calendar,
  MapPin
} from "lucide-react"
import Link from "next/link"

export default async function ArtisanDashboard() {
  const supabase = await createServerClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  if (profile?.role !== "artisan") {
    redirect("/protected/dashboard")
  }

  // Fetch artisan's jobs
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
    <div className="flex flex-col gap-4 sm:gap-6 lg:gap-8 p-3 sm:p-4 md:p-6 lg:p-8 max-w-7xl mx-auto w-full min-h-screen">
      <header className="flex flex-col gap-3 sm:gap-4">
        <div className="space-y-1 sm:space-y-2">
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight text-zinc-900 flex items-center gap-2 sm:gap-3">
            <Hammer className="h-5 w-5 sm:h-6 sm:w-6 lg:h-8 lg:w-8 text-orange-600 flex-shrink-0" />
            <span className="min-w-0 break-words">Artisan Dashboard</span>
          </h1>
          <p className="text-xs sm:text-sm lg:text-base text-zinc-500 leading-relaxed">
            Welcome back, {profile?.full_name || 'Artisan'}! Here are your assigned job cards.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
          <Button asChild className="bg-orange-600 text-white hover:bg-orange-700 touch-target text-sm">
            <Link href="/protected/artisan/jobs">
              <Briefcase className="mr-2 h-4 w-4 flex-shrink-0" />
              <span>View Job Cards</span>
            </Link>
          </Button>
          <Button asChild variant="outline" className="touch-target text-sm">
            <Link href="/protected/artisan/work-log">
              <ClipboardCheck className="mr-2 h-4 w-4 flex-shrink-0" />
              <span>Log Work</span>
            </Link>
          </Button>
        </div>
      </header>

      {/* Work Status Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium leading-tight">Total Job Cards</CardTitle>
            <Briefcase className="h-4 w-4 text-orange-600 flex-shrink-0" />
          </CardHeader>
          <CardContent>
            <div className="text-xl sm:text-2xl font-bold">{totalJobs}</div>
            <p className="text-xs text-zinc-500 mt-1 leading-tight">
              Assigned to me
            </p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium leading-tight">Active Work</CardTitle>
            <Clock className="h-4 w-4 text-blue-600 flex-shrink-0" />
          </CardHeader>
          <CardContent>
            <div className="text-xl sm:text-2xl font-bold">{activeJobs}</div>
            <p className="text-xs text-zinc-500 mt-1 leading-tight">
              Currently working on
            </p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium leading-tight">Completed</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
          </CardHeader>
          <CardContent>
            <div className="text-xl sm:text-2xl font-bold">{completedJobs}</div>
            <p className="text-xs text-zinc-500 mt-1 leading-tight">
              Jobs finished
            </p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium leading-tight">Pending</CardTitle>
            <AlertCircle className="h-4 w-4 text-amber-600 flex-shrink-0" />
          </CardHeader>
          <CardContent>
            <div className="text-xl sm:text-2xl font-bold">{pendingJobs}</div>
            <p className="text-xs text-zinc-500 mt-1 leading-tight">
              Not started yet
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-6">
        <Card className="border-zinc-200 hover:shadow-md transition-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm sm:text-base">
              <Briefcase className="h-4 w-4 sm:h-5 sm:w-5 text-orange-600 flex-shrink-0" />
              <span className="min-w-0 truncate">My Job Cards</span>
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm leading-relaxed">
              View all assigned job cards and their details
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <Button asChild className="w-full bg-orange-600 hover:bg-orange-700 touch-target text-sm">
              <Link href="/protected/artisan/jobs">View Job Cards</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="border-zinc-200 hover:shadow-md transition-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm sm:text-base">
              <ClipboardCheck className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600 flex-shrink-0" />
              <span className="min-w-0 truncate">Work Log Entry</span>
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm leading-relaxed">
              Record start/end times and work descriptions
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <Button asChild className="w-full touch-target text-sm">
              <Link href="/protected/artisan/work-log">Log Work</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="border-zinc-200 hover:shadow-md transition-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm sm:text-base">
              <Camera className="h-4 w-4 sm:h-5 sm:w-5 text-purple-600 flex-shrink-0" />
              <span className="min-w-0 truncate">Work Documentation</span>
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm leading-relaxed">
              Upload photos and document your progress
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <Button asChild className="w-full touch-target text-sm">
              <Link href="/protected/artisan/photos">Upload Photos</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="border-zinc-200 hover:shadow-md transition-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm sm:text-base">
              <Wrench className="h-4 w-4 sm:h-5 sm:w-5 text-green-600 flex-shrink-0" />
              <span className="min-w-0 truncate">Tools & Equipment</span>
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm leading-relaxed">
              Check tool availability and equipment status
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <Button asChild className="w-full touch-target text-sm">
              <Link href="/protected/artisan/tools">View Tools</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="border-zinc-200 hover:shadow-md transition-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm sm:text-base">
              <Clock className="h-4 w-4 sm:h-5 sm:w-5 text-indigo-600 flex-shrink-0" />
              <span className="min-w-0 truncate">Active Work</span>
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm leading-relaxed">
              Continue working on in-progress jobs
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <Button asChild className="w-full touch-target text-sm">
              <Link href="/protected/artisan/active">
                <span className="truncate">Active Jobs ({activeJobs})</span>
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="border-zinc-200 hover:shadow-md transition-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm sm:text-base">
              <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-green-600 flex-shrink-0" />
              <span className="min-w-0 truncate">Completed Work</span>
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm leading-relaxed">
              Review your completed job history
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <Button asChild className="w-full touch-target text-sm">
              <Link href="/protected/artisan/completed">View History</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Current Job Cards */}
      <div className="space-y-3 sm:space-y-4 lg:space-y-6">
        <h2 className="text-lg sm:text-xl font-semibold text-zinc-900">My Current Job Cards</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {myJobs && myJobs.length > 0 ? (
            myJobs.slice(0, 6).map((job) => (
              <Link key={job.id} href={`/protected/artisan/jobs/${job.id}`}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer border-zinc-200 h-full flex flex-col">
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start gap-2">
                      <CardTitle className="text-sm sm:text-base lg:text-lg font-bold leading-tight line-clamp-2 min-w-0">
                        {job.title}
                      </CardTitle>
                      <Badge
                        variant="outline"
                        className={`flex-shrink-0 text-xs ${
                          job.status === "completed"
                            ? "bg-green-50 text-green-700 border-green-200"
                            : job.status === "in_progress"
                              ? "bg-blue-50 text-blue-700 border-blue-200"
                              : "bg-amber-50 text-amber-700 border-amber-200"
                        }`}
                      >
                        {job.status.replace("_", " ")}
                      </Badge>
                    </div>
                    <CardDescription className="line-clamp-2 text-xs sm:text-sm leading-relaxed">
                      {job.problem_description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="mt-auto pt-3 border-t border-zinc-100">
                    <div className="space-y-2 text-xs text-zinc-500">
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1 min-w-0">
                          <MapPin className="h-3 w-3 flex-shrink-0" />
                          <span className="truncate">{job.job_code || job.id.slice(0, 8).toUpperCase()}</span>
                        </span>
                        <span className="flex items-center gap-1 flex-shrink-0">
                          <Calendar className="h-3 w-3" />
                          <span>{new Date(job.created_at).toLocaleDateString()}</span>
                        </span>
                      </div>
                      <div className="flex items-center gap-1 min-w-0">
                        <span className="font-medium">Machine:</span>
                        <span className="truncate">{job.machine_name}</span>
                      </div>
                      <div className="flex items-center gap-1 min-w-0">
                        <span className="font-medium">Location:</span>
                        <span className="truncate">{job.location}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))
          ) : (
            <Card className="col-span-full border-dashed border-zinc-300 bg-zinc-50">
              <CardContent className="flex flex-col items-center justify-center py-8 sm:py-12 gap-3 sm:gap-4">
                <div className="p-3 sm:p-4 bg-white rounded-full shadow-sm">
                  <Briefcase className="h-6 w-6 sm:h-8 sm:w-8 text-zinc-400" />
                </div>
                <div className="text-center space-y-1 sm:space-y-2">
                  <h3 className="text-sm sm:text-base font-semibold text-zinc-900">No job cards assigned yet</h3>
                  <p className="text-xs sm:text-sm text-zinc-500 leading-relaxed">
                    New job assignments will appear here when available.
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}