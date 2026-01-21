import { createServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Award, TrendingUp, Clock, CheckCircle2 } from "lucide-react"

export default async function AnalyticsPage() {
  const supabase = await createServerClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  // Fetch all technicians
  const { data: technicians } = await supabase
    .from("profiles")
    .select("id, full_name, email, role")
    .in("role", ["technician", "supervisor"])
    .order("full_name")

  // Fetch completed jobs with details
  const { data: jobs } = await supabase
    .from("jobs")
    .select(
      `
      id,
      title,
      status,
      assigned_to,
      created_at,
      updated_at,
      job_steps(id, is_completed, completed_at)
    `,
    )
    .eq("status", "completed")

  // Calculate metrics per technician
  const technicianMetrics = technicians?.map((tech) => {
    const techJobs = jobs?.filter((job: any) => job.assigned_to === tech.id) || []
    const completedJobs = techJobs.length

    // Calculate average completion time
    const completionTimes = techJobs
      .filter((job: any) => job.created_at && job.updated_at)
      .map((job: any) => {
        const start = new Date(job.created_at).getTime()
        const end = new Date(job.updated_at).getTime()
        return (end - start) / (1000 * 60 * 60) // Convert to hours
      })

    const avgCompletionTime =
      completionTimes.length > 0 ? completionTimes.reduce((a, b) => a + b, 0) / completionTimes.length : 0

    // Calculate task completion rate
    const allSteps = techJobs.flatMap((job: any) => job.job_steps || [])
    const completedSteps = allSteps.filter((step: any) => step.is_completed).length
    const completionRate = allSteps.length > 0 ? (completedSteps / allSteps.length) * 100 : 0

    return {
      ...tech,
      completedJobs,
      avgCompletionTime: Math.round(avgCompletionTime * 10) / 10,
      completionRate: Math.round(completionRate),
      totalSteps: allSteps.length,
    }
  })

  // Sort by completed jobs
  const sortedMetrics = technicianMetrics?.sort((a, b) => b.completedJobs - a.completedJobs) || []

  // Calculate overall stats
  const totalJobs = jobs?.length || 0
  const avgJobDuration =
    jobs && jobs.length > 0
      ? jobs
          .filter((job: any) => job.created_at && job.updated_at)
          .reduce((sum: number, job: any) => {
            const start = new Date(job.created_at).getTime()
            const end = new Date(job.updated_at).getTime()
            return sum + (end - start) / (1000 * 60 * 60)
          }, 0) / jobs.length
      : 0

  return (
    <div className="min-h-screen bg-zinc-50">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-balance text-3xl font-semibold tracking-tight text-zinc-900">
            Technician Performance Analytics
          </h1>
          <p className="text-pretty mt-2 text-sm text-zinc-600">
            Track productivity, completion rates, and efficiency metrics
          </p>
        </div>

        {/* Overall Stats */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="border-zinc-200 bg-white p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10">
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-sm text-zinc-600">Completed Jobs</p>
                <p className="text-2xl font-semibold text-zinc-900">{totalJobs}</p>
              </div>
            </div>
          </Card>
          <Card className="border-zinc-200 bg-white p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10">
                <Clock className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-zinc-600">Avg Duration</p>
                <p className="text-2xl font-semibold text-zinc-900">{Math.round(avgJobDuration * 10) / 10}h</p>
              </div>
            </div>
          </Card>
          <Card className="border-zinc-200 bg-white p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-500/10">
                <Award className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-zinc-600">Active Technicians</p>
                <p className="text-2xl font-semibold text-zinc-900">{technicians?.length || 0}</p>
              </div>
            </div>
          </Card>
          <Card className="border-zinc-200 bg-white p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/10">
                <TrendingUp className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-zinc-600">Avg Completion</p>
                <p className="text-2xl font-semibold text-zinc-900">
                  {sortedMetrics.length > 0
                    ? Math.round(sortedMetrics.reduce((sum, t) => sum + t.completionRate, 0) / sortedMetrics.length)
                    : 0}
                  %
                </p>
              </div>
            </div>
          </Card>
        </div>

        {/* Leaderboard */}
        <Card className="border-zinc-200 bg-white">
          <div className="border-b border-zinc-200 px-6 py-4">
            <h2 className="text-balance text-lg font-semibold text-zinc-900">Technician Leaderboard</h2>
            <p className="text-pretty mt-1 text-sm text-zinc-600">Ranked by completed jobs and efficiency</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-zinc-200 bg-zinc-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-zinc-600">Rank</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-zinc-600">Technician</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-zinc-600">Role</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-zinc-600">Jobs Completed</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-zinc-600">Avg Time (hrs)</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-zinc-600">Completion Rate</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-zinc-600">Total Steps</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200">
                {sortedMetrics.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center">
                      <Award className="mx-auto h-12 w-12 text-zinc-400" />
                      <h3 className="mt-4 text-balance text-lg font-medium text-zinc-900">No performance data yet</h3>
                      <p className="text-pretty mt-2 text-sm text-zinc-600">
                        Complete jobs to start tracking technician performance
                      </p>
                    </td>
                  </tr>
                ) : (
                  sortedMetrics.map((tech, index) => (
                    <tr key={tech.id} className="hover:bg-zinc-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          {index === 0 && <Award className="h-5 w-5 text-amber-500" />}
                          <span className="font-medium text-zinc-900">#{index + 1}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-medium text-zinc-900">{tech.full_name || "Unnamed"}</p>
                          <p className="text-sm text-zinc-500">{tech.email}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant="outline" className="border-zinc-200 capitalize text-zinc-600">
                          {tech.role}
                        </Badge>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-semibold text-zinc-900">{tech.completedJobs}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-zinc-900">{tech.avgCompletionTime || "-"}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-20 overflow-hidden rounded-full bg-zinc-200">
                            <div className="h-full bg-emerald-500" style={{ width: `${tech.completionRate}%` }} />
                          </div>
                          <span className="text-sm font-medium text-zinc-900">{tech.completionRate}%</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-zinc-600">{tech.totalSteps}</span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  )
}
