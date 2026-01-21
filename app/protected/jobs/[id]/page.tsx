import { createClient } from "@/lib/supabase/server"
import { notFound, redirect } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CheckCircle2, ChevronLeft, Clock } from "lucide-react"
import Link from "next/link"
import { JobStepList } from "@/components/job-step-list"

export default async function JobDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: job, error } = await supabase.from("jobs").select("*").eq("id", id).single()

  if (error || !job) {
    notFound()
  }

  const { data: steps } = await supabase
    .from("job_steps")
    .select("*")
    .eq("job_id", id)
    .order("created_at", { ascending: true })

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  const isAssigned = job.assigned_to === user.id
  const isAdmin = profile?.role === "admin" || profile?.role === "supervisor"

  return (
    <div className="flex flex-col min-h-svh bg-zinc-50 pb-20">
      <header className="sticky top-0 z-10 bg-white border-b border-zinc-200 p-4 flex items-center gap-4">
        <Button asChild variant="ghost" size="icon" className="h-8 w-8">
          <Link href="/protected/dashboard">
            <ChevronLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div className="flex-1 min-w-0">
          <h1 className="text-lg font-bold text-zinc-900 truncate">{job.title}</h1>
          <p className="text-xs text-zinc-500">REF: {job.id.slice(0, 8).toUpperCase()}</p>
        </div>
        <Badge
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
      </header>

      <main className="p-4 flex flex-col gap-6 max-w-2xl mx-auto w-full">
        {/* Job Info Section */}
        <section className="space-y-4">
          <Card className="border-zinc-200 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-zinc-500 uppercase tracking-wider">
                Scope of Work
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-zinc-900 whitespace-pre-wrap">{job.description}</p>
            </CardContent>
          </Card>

          <div className="grid grid-cols-2 gap-3">
            <Card className="border-zinc-200">
              <CardContent className="p-3 flex items-center gap-2">
                <Clock className="h-4 w-4 text-zinc-400" />
                <div className="flex flex-col">
                  <span className="text-[10px] text-zinc-500 uppercase font-bold">Started</span>
                  <span className="text-xs font-medium">
                    {job.status === "pending" ? "Not started" : new Date(job.updated_at).toLocaleDateString()}
                  </span>
                </div>
              </CardContent>
            </Card>
            <Card className="border-zinc-200">
              <CardContent className="p-3 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-zinc-400" />
                <div className="flex flex-col">
                  <span className="text-[10px] text-zinc-500 uppercase font-bold">Verification</span>
                  <span className="text-xs font-medium">{job.status === "verified" ? "Verified" : "Pending"}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Job Steps/Checklist Section */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-zinc-900">Task Checklist</h2>
            <span className="text-xs text-zinc-500 font-medium">
              {steps?.filter((s) => s.is_completed).length || 0} / {steps?.length || 0} COMPLETE
            </span>
          </div>

          <JobStepList jobId={job.id} initialSteps={steps || []} isEditable={isAssigned || isAdmin} />
        </section>
      </main>

      {/* Persistent Bottom Action Bar */}
      {isAssigned && job.status !== "completed" && job.status !== "verified" && (
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-zinc-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-20 flex gap-3 max-w-2xl mx-auto">
          {job.status === "pending" ? (
            <form action="/api/jobs/update-status" method="POST" className="w-full">
              <input type="hidden" name="jobId" value={job.id} />
              <input type="hidden" name="status" value="in_progress" />
              <Button type="submit" className="w-full bg-zinc-900 text-white hover:bg-zinc-800 h-12 text-base">
                Start Job Clock
              </Button>
            </form>
          ) : (
            <form action="/api/jobs/update-status" method="POST" className="w-full">
              <input type="hidden" name="jobId" value={job.id} />
              <input type="hidden" name="status" value="completed" />
              <Button
                type="submit"
                className="w-full bg-green-600 text-white hover:bg-green-700 h-12 text-base"
                disabled={steps?.some((s) => !s.is_completed)}
              >
                Complete Job Card
              </Button>
            </form>
          )}
        </div>
      )}
    </div>
  )
}
