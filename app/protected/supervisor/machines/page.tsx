import { createServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { 
  Wrench, 
  Search,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Eye,
  Settings,
  Activity,
  Clock
} from "lucide-react"
import Link from "next/link"

export default async function SupervisorMachinesPage() {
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

  // Fetch all machines for equipment status monitoring
  const { data: machines } = await supabase
    .from("machines")
    .select("*")
    .order("name", { ascending: true })

  const totalMachines = machines?.length || 0
  const operationalMachines = machines?.filter(m => m.status === 'operational').length || 0
  const maintenanceMachines = machines?.filter(m => m.status === 'maintenance').length || 0
  const downMachines = machines?.filter(m => m.status === 'down').length || 0

  return (
    <div className="flex flex-col gap-8 p-4 md:p-8 max-w-7xl mx-auto w-full">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 flex items-center gap-3">
            <Wrench className="h-8 w-8 text-blue-600" />
            Equipment Status
          </h1>
          <p className="text-zinc-500">
            Monitor equipment status and coordinate maintenance for your team
          </p>
        </div>
        <div className="flex gap-3">
          <Button asChild variant="outline">
            <Link href="/protected/supervisor/reports">
              <Activity className="mr-2 h-4 w-4" />
              Equipment Report
            </Link>
          </Button>
        </div>
      </header>

      {/* Equipment Statistics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Equipment</CardTitle>
            <Wrench className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalMachines}</div>
            <p className="text-xs text-zinc-500 mt-1">Under supervision</p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Operational</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{operationalMachines}</div>
            <p className="text-xs text-zinc-500 mt-1">Ready for use</p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Maintenance</CardTitle>
            <AlertTriangle className="h-4 w-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{maintenanceMachines}</div>
            <p className="text-xs text-zinc-500 mt-1">Scheduled maintenance</p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Down</CardTitle>
            <XCircle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{downMachines}</div>
            <p className="text-xs text-zinc-500 mt-1">Needs attention</p>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-zinc-400 h-4 w-4" />
          <Input
            placeholder="Search equipment by name or location..."
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <Button variant="outline">All Status</Button>
          <Button variant="outline">Critical</Button>
          <Button variant="outline">Location</Button>
        </div>
      </div>

      {/* Equipment List */}
      <Card className="border-zinc-200">
        <CardHeader>
          <CardTitle>Equipment Overview</CardTitle>
          <CardDescription>
            Real-time status of all equipment under your supervision
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {machines && machines.length > 0 ? (
              machines.map((machine) => (
                <div key={machine.id} className="flex items-center justify-between p-4 border border-zinc-200 rounded-lg hover:shadow-sm transition-shadow">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      machine.status === 'operational' ? 'bg-green-100' :
                      machine.status === 'maintenance' ? 'bg-amber-100' : 'bg-red-100'
                    }`}>
                      {machine.status === 'operational' && <CheckCircle className="h-6 w-6 text-green-600" />}
                      {machine.status === 'maintenance' && <AlertTriangle className="h-6 w-6 text-amber-600" />}
                      {machine.status === 'down' && <XCircle className="h-6 w-6 text-red-600" />}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-zinc-900">{machine.name}</h3>
                      <p className="text-sm text-zinc-600">{machine.model || 'Model not specified'}</p>
                      <div className="flex items-center gap-4 mt-1 text-xs text-zinc-500">
                        <span>Location: {machine.location || 'Not specified'}</span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          Updated: {new Date(machine.updated_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge
                      variant="outline"
                      className={
                        machine.status === "operational"
                          ? "bg-green-50 text-green-700 border-green-200"
                          : machine.status === "maintenance"
                          ? "bg-amber-50 text-amber-700 border-amber-200"
                          : "bg-red-50 text-red-700 border-red-200"
                      }
                    >
                      {machine.status}
                    </Badge>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="sm" asChild>
                        <Link href={`/protected/machines/${machine.id}`}>
                          <Eye className="h-4 w-4" />
                        </Link>
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Settings className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-zinc-500">
                <Wrench className="h-12 w-12 mx-auto mb-4 text-zinc-300" />
                <p>No equipment found</p>
                <p className="text-sm">Equipment will appear here when available</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border-zinc-200">
          <CardHeader>
            <CardTitle>Maintenance Schedule</CardTitle>
            <CardDescription>Upcoming maintenance tasks</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center py-6 text-zinc-500">
              <Clock className="h-8 w-8 mx-auto mb-2 text-zinc-300" />
              <p className="text-sm">No scheduled maintenance</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader>
            <CardTitle>Equipment Alerts</CardTitle>
            <CardDescription>Critical equipment notifications</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center py-6 text-zinc-500">
              <AlertTriangle className="h-8 w-8 mx-auto mb-2 text-zinc-300" />
              <p className="text-sm">No critical alerts</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}