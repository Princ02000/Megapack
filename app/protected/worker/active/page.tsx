import { createServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { 
  Clock, 
  Play,
  Pause,
  CheckCircle,
  Camera,
  MessageSquare,
  AlertCircle
} from "lucide-react"
import Link from "next/link"

export default async function WorkerActivePage() {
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

  // Fetch active jobs
  const { data: activeJobs } = await supabase
    .from("jobs")
    .select(`
      *,
      created_user:created_by(full_name, email)
    `)
    .eq("assigned_to", user.id)
    .eq("status", "in_progress")
    .order("updated_at", { ascending: false })

  return (
    <div className="flex flex-col gap-8 p-4 md:p-8 max-w-7xl mx-auto w-full">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 flex items-center gap-3">
            <Clock className="h-8 w-8 text-green-600" />
            Active Tasks
          </h1>
          <p className="text-zinc-500">
            Jobs currently in progress
          </p>
        </div>
        <div className="flex gap-3">
          <Button asChild variant="outline">
            <Link href="/protected/worker/photos">
              <Camera className="mr-2 h-4 w-4" />
              Upload Photos
            </Link>
          </Button>
        </div>
      </header>

      {/* Active Jobs */}
      {activeJobs && activeJobs.length > 0 ? (
        <div className="grid gap-6">
          {activeJobs.map((job) => (
            <Card key={job.id} className="border-zinc-200 border-l-4 border-l-blue-500">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      {job.title}
                      <Badge className="bg-blue-100 text-blue-700">In Progress</Badge>
                    </CardTitle>
                    <CardDescription className="mt-2">
                      {job.description}
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline">
                      <Pause className="h-4 w-4 mr-1" />
                      Pause
                    </Button>
                    <Button size="sm" className="bg-green-600 hover:bg-green-700">
                      <CheckCircle className="h-4 w-4 mr-1" />
                      Complete
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="space-y-2">
                    <h4 className="font-medium text-zinc-900">Job Details</h4>
                    <div className="text-sm text-zinc-600 space-y-1">
                      <p>ID: {job.id.slice(0, 8).toUpperCase()}</p>
                      <p>Started: {new Date(job.updated_at).toLocaleDateString()}</p>
                      <p>Assigned by: {job.created_user?.full_name || job.created_user?.email}</p>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <h4 className="font-medium text-zinc-900">Quick Actions</h4>
                    <div className="flex flex-col gap-2">
                      <Button variant="outline" size="sm" asChild>
                        <Link href="/protected/worker/photos">
                          <Camera className="h-4 w-4 mr-2" />
                          Add Photos
                        </Link>
                      </Button>
                      <Button variant="outline" size="sm">
                        <MessageSquare className="h-4 w-4 mr-2" />
                        Add Notes
                      </Button>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <h4 className="font-medium text-zinc-900">Progress</h4>
                    <div className="space-y-2">
                      <div className="w-full bg-zinc-200 rounded-full h-2">
                        <div className="bg-blue-500 h-2 rounded-full" style={{ width: '60%' }}></div>
                      </div>
                      <p className="text-sm text-zinc-600">60% Complete</p>
                    </div>
                  </div>
                </div>
                
                <div className="mt-4 pt-4 border-t border-zinc-200">
                  <Button asChild className="w-full bg-green-600 hover:bg-green-700">
                    <Link href={`/protected/jobs/${job.id}`}>
                      View Full Details
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="border-zinc-200 border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12 gap-4">
            <div className="p-4 bg-zinc-100 rounded-full">
              <Clock className="h-8 w-8 text-zinc-400" />
            </div>
            <div className="text-center">
              <h3 className="font-semibold text-zinc-900">No active tasks</h3>
              <p className="text-sm text-zinc-500 mt-1">Start working on a job to see it here</p>
            </div>
            <Button asChild className="bg-green-600 hover:bg-green-700">
              <Link href="/protected/worker/jobs">
                View Available Jobs
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}