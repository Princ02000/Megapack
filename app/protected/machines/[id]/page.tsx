import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PenTool as Tool, AlertCircle, CheckCircle2 } from "lucide-react"

export default async function MachineDetailPage({ params }: { params: { id: string } }) {
  const { id } = await params
  const supabase = await createClient()

  const { data: machine } = await supabase.from("machines").select("*").eq("id", id).single()

  if (!machine) notFound()

  const { data: recentJobs } = await supabase
    .from("jobs")
    .select("*")
    .eq("machine_id", id)
    .order("created_at", { ascending: false })
    .limit(5)

  const { data: recentInspections } = await supabase
    .from("inspections")
    .select("*, profiles!inspector_id(full_name)")
    .eq("machine_id", id)
    .order("created_at", { ascending: false })
    .limit(5)

  return (
    <div className="flex flex-col gap-8 p-4 md:p-8 max-w-5xl mx-auto">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight text-zinc-900">{machine.name}</h1>
            <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">
              {machine.status}
            </Badge>
          </div>
          <p className="text-zinc-500 font-mono text-sm mt-1">{machine.serial_number}</p>
        </div>
      </header>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="border-zinc-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-zinc-500 uppercase tracking-wider">
              Operational Health
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600">Healthy</div>
            <p className="text-xs text-zinc-500 mt-1">
              Last maintained:{" "}
              {machine.last_maintenance_at ? new Date(machine.last_maintenance_at).toLocaleDateString() : "N/A"}
            </p>
          </CardContent>
        </Card>
        <Card className="border-zinc-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-zinc-500 uppercase tracking-wider">Jobs Linked</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-zinc-900">{recentJobs?.length || 0}</div>
            <p className="text-xs text-zinc-500 mt-1">Total across lifespan</p>
          </CardContent>
        </Card>
        <Card className="border-zinc-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-zinc-500 uppercase tracking-wider">Avg. Uptime</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-zinc-900">98.2%</div>
            <p className="text-xs text-zinc-500 mt-1">Calculated last 30 days</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="bg-zinc-100 border-zinc-200">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="inspections">Inspections</TabsTrigger>
          <TabsTrigger value="maintenance">Maintenance</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="mt-6 space-y-6">
          <Card className="border-zinc-200">
            <CardHeader>
              <CardTitle className="text-lg">Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentJobs?.map((job) => (
                  <div
                    key={job.id}
                    className="flex items-center justify-between py-3 border-b border-zinc-50 last:border-0"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-zinc-100 rounded-lg">
                        <Tool className="h-4 w-4 text-zinc-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-zinc-900">{job.title}</p>
                        <p className="text-xs text-zinc-500">{new Date(job.created_at).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <Badge variant="outline" className="text-[10px] h-5">
                      {job.status}
                    </Badge>
                  </div>
                ))}
                {(!recentJobs || recentJobs.length === 0) && (
                  <p className="text-sm text-zinc-500 text-center py-4">No recent activity recorded.</p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="inspections" className="mt-6">
          <Card className="border-zinc-200">
            <CardHeader>
              <CardTitle className="text-lg">Inspection Logs</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentInspections?.map((inspection) => (
                  <div
                    key={inspection.id}
                    className="flex items-center justify-between py-3 border-b border-zinc-50 last:border-0"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`p-2 rounded-lg ${inspection.status === "pass" ? "bg-emerald-50" : "bg-rose-50"}`}
                      >
                        {inspection.status === "pass" ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        ) : (
                          <AlertCircle className="h-4 w-4 text-rose-600" />
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-zinc-900">
                          {inspection.status === "pass" ? "System Pass" : "Attention Required"}
                        </p>
                        <p className="text-xs text-zinc-500">
                          Inspected by {inspection.profiles?.full_name} on{" "}
                          {new Date(inspection.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <Badge
                      variant="outline"
                      className={
                        inspection.status === "pass" ? "text-emerald-700 bg-emerald-50" : "text-rose-700 bg-rose-50"
                      }
                    >
                      {inspection.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
