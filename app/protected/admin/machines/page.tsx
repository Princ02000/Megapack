import { createServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { 
  Wrench, 
  Plus, 
  Search,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Settings,
  Eye,
  Edit
} from "lucide-react"
import Link from "next/link"

export default async function AdminMachinesPage() {
  const supabase = await createServerClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  if (profile?.role !== "admin") {
    redirect("/protected/dashboard")
  }

  // Fetch all machines
  const { data: machines } = await supabase
    .from("machines")
    .select("*")
    .order("created_at", { ascending: false })

  const totalMachines = machines?.length || 0
  const operationalMachines = machines?.filter(m => m.status === 'operational').length || 0
  const maintenanceMachines = machines?.filter(m => m.status === 'maintenance').length || 0
  const downMachines = machines?.filter(m => m.status === 'down').length || 0

  return (
    <div className="flex flex-col gap-8 p-4 md:p-8 max-w-7xl mx-auto w-full">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 flex items-center gap-3">
            <Wrench className="h-8 w-8 text-red-600" />
            Machine Management
          </h1>
          <p className="text-zinc-500">
            Monitor and control all equipment across the facility
          </p>
        </div>
        <div className="flex gap-3">
          <Button asChild className="bg-red-600 text-white hover:bg-red-700">
            <Link href="/protected/admin/machines/new">
              <Plus className="mr-2 h-4 w-4" />
              Add Machine
            </Link>
          </Button>
        </div>
      </header>

      {/* Machine Statistics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Machines</CardTitle>
            <Wrench className="h-4 w-4 text-zinc-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalMachines}</div>
            <p className="text-xs text-zinc-500 mt-1">Registered equipment</p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Operational</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{operationalMachines}</div>
            <p className="text-xs text-zinc-500 mt-1">Running normally</p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Maintenance</CardTitle>
            <AlertTriangle className="h-4 w-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{maintenanceMachines}</div>
            <p className="text-xs text-zinc-500 mt-1">Under maintenance</p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Down</CardTitle>
            <XCircle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{downMachines}</div>
            <p className="text-xs text-zinc-500 mt-1">Not operational</p>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-zinc-400 h-4 w-4" />
          <Input
            placeholder="Search machines by name or model..."
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <Button variant="outline">All Status</Button>
          <Button variant="outline">Location</Button>
        </div>
      </div>

      {/* Machines List */}
      <Card className="border-zinc-200">
        <CardHeader>
          <CardTitle>Equipment Inventory</CardTitle>
          <CardDescription>
            Complete overview of all machines and their current status
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {machines && machines.length > 0 ? (
              machines.map((machine) => (
                <div key={machine.id} className="flex items-center justify-between p-4 border border-zinc-200 rounded-lg hover:shadow-sm transition-shadow">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-zinc-900">{machine.name}</h3>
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
                    </div>
                    <p className="text-sm text-zinc-600 mb-2">{machine.model || 'No model specified'}</p>
                    <div className="flex items-center gap-4 text-xs text-zinc-500">
                      <span>ID: {machine.id.slice(0, 8).toUpperCase()}</span>
                      <span>Location: {machine.location || 'Not specified'}</span>
                      <span>Last Updated: {new Date(machine.updated_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm" asChild>
                      <Link href={`/protected/machines/${machine.id}`}>
                        <Eye className="h-4 w-4" />
                      </Link>
                    </Button>
                    <Button variant="ghost" size="sm">
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm">
                      <Settings className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-zinc-500">
                <Wrench className="h-12 w-12 mx-auto mb-4 text-zinc-300" />
                <p>No machines found</p>
                <p className="text-sm">Add your first machine to get started</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}