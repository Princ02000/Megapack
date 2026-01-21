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
  Settings
} from "lucide-react"
import Link from "next/link"

export default async function WorkerMachinesPage() {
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

  // Fetch machines
  const { data: machines } = await supabase
    .from("machines")
    .select("*")
    .order("name", { ascending: true })

  return (
    <div className="flex flex-col gap-8 p-4 md:p-8 max-w-7xl mx-auto w-full">
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 flex items-center gap-3">
          <Wrench className="h-8 w-8 text-green-600" />
          Equipment Access
        </h1>
        <p className="text-zinc-500">
          View equipment status and maintenance information
        </p>
      </header>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-zinc-400 h-4 w-4" />
        <Input
          placeholder="Search equipment..."
          className="pl-10"
        />
      </div>

      {/* Machines List */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {machines && machines.length > 0 ? (
          machines.map((machine) => (
            <Card key={machine.id} className="border-zinc-200 hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{machine.name}</CardTitle>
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
                    {machine.status === "operational" && <CheckCircle className="h-3 w-3 mr-1" />}
                    {machine.status === "maintenance" && <AlertTriangle className="h-3 w-3 mr-1" />}
                    {machine.status === "down" && <XCircle className="h-3 w-3 mr-1" />}
                    {machine.status}
                  </Badge>
                </div>
                <CardDescription>
                  {machine.model || 'Equipment model not specified'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm text-zinc-600">
                  <div className="flex justify-between">
                    <span>Location:</span>
                    <span>{machine.location || 'Not specified'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Last Updated:</span>
                    <span>{new Date(machine.updated_at).toLocaleDateString()}</span>
                  </div>
                </div>
                <div className="flex gap-2 mt-4">
                  <Button variant="outline" size="sm" asChild className="flex-1">
                    <Link href={`/protected/machines/${machine.id}`}>
                      <Eye className="h-4 w-4 mr-1" />
                      View
                    </Link>
                  </Button>
                  {machine.status === "operational" && (
                    <Button size="sm" className="bg-green-600 hover:bg-green-700">
                      <Settings className="h-4 w-4 mr-1" />
                      Use
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <Card className="col-span-full border-dashed border-zinc-300 bg-zinc-50">
            <CardContent className="flex flex-col items-center justify-center py-12 gap-4">
              <div className="p-4 bg-white rounded-full shadow-sm">
                <Wrench className="h-8 w-8 text-zinc-400" />
              </div>
              <div className="text-center">
                <h3 className="font-semibold text-zinc-900">No equipment found</h3>
                <p className="text-sm text-zinc-500">Available equipment will appear here</p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}