import { createServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { 
  CheckCircle, 
  Search,
  Calendar,
  Eye,
  Award,
  TrendingUp
} from "lucide-react"
import Link from "next/link"

export default async function WorkerCompletedPage() {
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

  // Fetch completed jobs
  const { data: completedJobs } = await supabase
    .from("jobs")
    .select(`
      *,
      created_user:created_by(full_name, email)
    `)
    .eq("assigned_to", user.id)
    .eq("status", "completed")
    .order("updated_at", { ascending: false })

  const totalCompleted = completedJobs?.length || 0
  const thisWeek = completedJobs?.filter(job => {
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
            <CheckCircle className="h-8 w-8 text-green-600" />
            Completed Work
          </h1>
          <p className="text-zinc-500">
            Review your finished jobs and achievements
          </p>
        </div>
      </header>

      {/* Completion Statistics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Completed</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCompleted}</div>
            <p className="text-xs text-zinc-500 mt-1">All time</p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">This Week</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{thisWeek}</div>
            <p className="text-xs text-zinc-500 mt-1">Recent completions</p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
            <Award className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">100%</div>
            <p className="text-xs text-zinc-500 mt-1">Completion rate</p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Time</CardTitle>
            <Calendar className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2.5d</div>
            <p className="text-xs text-zinc-500 mt-1">Per job</p>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-zinc-400 h-4 w-4" />
          <Input
            placeholder="Search completed jobs..."
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <Button variant="outline">All Time</Button>
          <Button variant="outline">This Month</Button>
          <Button variant="outline">This Week</Button>
        </div>
      </div>

      {/* Completed Jobs List */}
      <Card className="border-zinc-200">
        <CardHeader>
          <CardTitle>Work History</CardTitle>
          <CardDescription>
            All your successfully completed jobs
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {completedJobs && completedJobs.length > 0 ? (
              completedJobs.map((job) => (
                <div key={job.id} className="flex items-center justify-between p-4 border border-zinc-200 rounded-lg hover:shadow-sm transition-shadow bg-green-50/30">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                      <h3 className="font-semibold text-zinc-900">{job.title}</h3>
                      <Badge className="bg-green-100 text-green-700">Completed</Badge>
                    </div>
                    <p className="text-sm text-zinc-600 mb-2 line-clamp-2">{job.description}</p>
                    <div className="flex items-center gap-4 text-xs text-zinc-500">
                      <span>ID: {job.id.slice(0, 8).toUpperCase()}</span>
                      <span>Completed: {new Date(job.updated_at).toLocaleDateString()}</span>
                      <span>Assigned by: {job.created_user?.full_name || job.created_user?.email}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm" asChild>
                      <Link href={`/protected/jobs/${job.id}`}>
                        <Eye className="h-4 w-4" />
                      </Link>
                    </Button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-zinc-500">
                <CheckCircle className="h-12 w-12 mx-auto mb-4 text-zinc-300" />
                <p>No completed jobs yet</p>
                <p className="text-sm">Finished jobs will appear here</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}