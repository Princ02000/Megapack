import { createServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { 
  FileText, 
  Download,
  BarChart3,
  Users,
  Briefcase,
  ClipboardCheck,
  Calendar,
  TrendingUp
} from "lucide-react"

export default async function SupervisorReportsPage() {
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

  // Fetch data for report generation
  const { data: teamMembers } = await supabase
    .from("profiles")
    .select("*")
    .eq("role", "worker")

  const { data: teamJobs } = await supabase
    .from("jobs")
    .select("*")
    .in("assigned_to", teamMembers?.map(member => member.id) || [])

  const { data: inspections } = await supabase
    .from("inspections")
    .select("*")
    .in("assigned_to", teamMembers?.map(member => member.id) || [])

  return (
    <div className="flex flex-col gap-8 p-4 md:p-8 max-w-7xl mx-auto w-full">
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 flex items-center gap-3">
          <FileText className="h-8 w-8 text-blue-600" />
          Team Reports
        </h1>
        <p className="text-zinc-500">
          Generate comprehensive reports for your team's performance and activities
        </p>
      </header>

      {/* Report Categories */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="border-zinc-200 hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-blue-600" />
              Team Performance Report
            </CardTitle>
            <CardDescription>
              Comprehensive analysis of team productivity and efficiency
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span>Team Members:</span>
                <span className="font-medium">{teamMembers?.length || 0}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Total Jobs:</span>
                <span className="font-medium">{teamJobs?.length || 0}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Completion Rate:</span>
                <span className="font-medium">
                  {teamJobs?.length ? Math.round((teamJobs.filter(j => j.status === 'completed').length / teamJobs.length) * 100) : 0}%
                </span>
              </div>
            </div>
            <Button className="w-full mt-4">
              <Download className="mr-2 h-4 w-4" />
              Generate Report
            </Button>
          </CardContent>
        </Card>

        <Card className="border-zinc-200 hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-green-600" />
              Job Completion Report
            </CardTitle>
            <CardDescription>
              Detailed breakdown of job completion rates and timelines
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span>Completed:</span>
                <span className="font-medium">{teamJobs?.filter(j => j.status === 'completed').length || 0}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>In Progress:</span>
                <span className="font-medium">{teamJobs?.filter(j => j.status === 'in_progress').length || 0}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Pending:</span>
                <span className="font-medium">{teamJobs?.filter(j => j.status === 'pending').length || 0}</span>
              </div>
            </div>
            <Button className="w-full mt-4">
              <Download className="mr-2 h-4 w-4" />
              Generate Report
            </Button>
          </CardContent>
        </Card>

        <Card className="border-zinc-200 hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ClipboardCheck className="h-5 w-5 text-purple-600" />
              Quality Assurance Report
            </CardTitle>
            <CardDescription>
              Quality control metrics and inspection results
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span>Total Inspections:</span>
                <span className="font-medium">{inspections?.length || 0}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Completed:</span>
                <span className="font-medium">{inspections?.filter(i => i.status === 'completed').length || 0}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Pass Rate:</span>
                <span className="font-medium">
                  {inspections?.length ? Math.round((inspections.filter(i => i.status === 'completed').length / inspections.length) * 100) : 0}%
                </span>
              </div>
            </div>
            <Button className="w-full mt-4">
              <Download className="mr-2 h-4 w-4" />
              Generate Report
            </Button>
          </CardContent>
        </Card>

        <Card className="border-zinc-200 hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-orange-600" />
              Weekly Summary Report
            </CardTitle>
            <CardDescription>
              Weekly team activity and productivity summary
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span>This Week:</span>
                <span className="font-medium">
                  {teamJobs?.filter(job => {
                    const jobDate = new Date(job.updated_at)
                    const weekAgo = new Date()
                    weekAgo.setDate(weekAgo.getDate() - 7)
                    return jobDate >= weekAgo
                  }).length || 0} jobs
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Avg. Daily:</span>
                <span className="font-medium">
                  {Math.round((teamJobs?.filter(job => {
                    const jobDate = new Date(job.updated_at)
                    const weekAgo = new Date()
                    weekAgo.setDate(weekAgo.getDate() - 7)
                    return jobDate >= weekAgo
                  }).length || 0) / 7)} jobs
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Trend:</span>
                <span className="font-medium text-green-600 flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" />
                  +5%
                </span>
              </div>
            </div>
            <Button className="w-full mt-4">
              <Download className="mr-2 h-4 w-4" />
              Generate Report
            </Button>
          </CardContent>
        </Card>

        <Card className="border-zinc-200 hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-indigo-600" />
              Productivity Analytics
            </CardTitle>
            <CardDescription>
              Advanced analytics and performance insights
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span>Efficiency Score:</span>
                <span className="font-medium">87%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Utilization Rate:</span>
                <span className="font-medium">92%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Quality Score:</span>
                <span className="font-medium">94%</span>
              </div>
            </div>
            <Button className="w-full mt-4">
              <Download className="mr-2 h-4 w-4" />
              Generate Report
            </Button>
          </CardContent>
        </Card>

        <Card className="border-zinc-200 hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-gray-600" />
              Custom Report Builder
            </CardTitle>
            <CardDescription>
              Create custom reports with specific metrics and timeframes
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="text-sm text-zinc-600">
                Build custom reports with:
              </div>
              <ul className="text-xs text-zinc-500 space-y-1">
                <li>• Custom date ranges</li>
                <li>• Specific team members</li>
                <li>• Selected metrics</li>
                <li>• Multiple formats</li>
              </ul>
            </div>
            <Button className="w-full mt-4" variant="outline">
              <BarChart3 className="mr-2 h-4 w-4" />
              Build Custom Report
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Recent Reports */}
      <Card className="border-zinc-200">
        <CardHeader>
          <CardTitle>Recent Reports</CardTitle>
          <CardDescription>
            Previously generated reports and scheduled reports
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-zinc-500">
            <FileText className="h-12 w-12 mx-auto mb-4 text-zinc-300" />
            <p>No reports generated yet</p>
            <p className="text-sm">Generated reports will appear here for easy access</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}