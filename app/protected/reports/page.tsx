import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { FileText, Download, PieChart, BarChart3, ArrowUpRight } from "lucide-react"

export default async function ReportsPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()
  if (!["admin", "manager"].includes(profile?.role || "")) {
    redirect("/protected/dashboard")
  }

  return (
    <div className="flex flex-col gap-8 p-4 md:p-8 max-w-7xl mx-auto">
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Enterprise Reports</h1>
        <p className="text-zinc-500">Generate professional summaries and audit-ready documents.</p>
      </header>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="border-zinc-200">
          <CardHeader>
            <div className="p-2 bg-zinc-100 w-fit rounded-lg mb-2">
              <FileText className="h-5 w-5 text-zinc-600" />
            </div>
            <CardTitle className="text-lg">Monthly Audit Report</CardTitle>
            <CardDescription>Comprehensive log of all jobs and inspections for the current month.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full bg-zinc-900 text-white hover:bg-zinc-800">
              <Download className="mr-2 h-4 w-4" />
              Download PDF
            </Button>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader>
            <div className="p-2 bg-zinc-100 w-fit rounded-lg mb-2">
              <PieChart className="h-5 w-5 text-zinc-600" />
            </div>
            <CardTitle className="text-lg">Efficiency Summary</CardTitle>
            <CardDescription>Technician performance and job completion rate analytics.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" className="w-full border-zinc-200 bg-transparent">
              View Analytics
              <ArrowUpRight className="ml-2 h-4 w-4" />
            </Button>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader>
            <div className="p-2 bg-zinc-100 w-fit rounded-lg mb-2">
              <BarChart3 className="h-5 w-5 text-zinc-600" />
            </div>
            <CardTitle className="text-lg">Machine Downtime</CardTitle>
            <CardDescription>Analysis of machine failures and maintenance frequency.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" className="w-full border-zinc-200 bg-transparent">
              Generate Report
              <Download className="ml-2 h-4 w-4" />
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8 space-y-6">
        <h2 className="text-xl font-semibold text-zinc-900">Recent Exports</h2>
        <Card className="border-zinc-200">
          <CardContent className="p-0">
            <div className="divide-y divide-zinc-100">
              {[
                { name: "Safety_Audit_Q3_2025.pdf", date: "2025-12-28", type: "Audit" },
                { name: "Machine_Health_Summary.xlsx", date: "2025-12-25", type: "Asset" },
                { name: "Worker_Activity_Log.pdf", date: "2025-12-20", type: "Activity" },
              ].map((report, i) => (
                <div key={i} className="flex items-center justify-between p-4 hover:bg-zinc-50 transition-colors">
                  <div className="flex items-center gap-3">
                    <FileText className="h-4 w-4 text-zinc-400" />
                    <div>
                      <p className="text-sm font-medium text-zinc-900">{report.name}</p>
                      <p className="text-[10px] text-zinc-500 uppercase tracking-tight">
                        {report.type} • Generated on {report.date}
                      </p>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" className="text-zinc-500 hover:text-zinc-900">
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
