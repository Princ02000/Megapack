import { createServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { 
  ClipboardCheck, 
  Plus,
  CheckCircle,
  Clock,
  AlertTriangle,
  Eye
} from "lucide-react"
import Link from "next/link"

export default async function WorkerInspectionsPage() {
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

  // Fetch inspections assigned to this worker
  const { data: inspections } = await supabase
    .from("inspections")
    .select("*")
    .eq("assigned_to", user.id)
    .order("created_at", { ascending: false })

  return (
    <div className="flex flex-col gap-8 p-4 md:p-8 max-w-7xl mx-auto w-full">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 flex items-center gap-3">
            <ClipboardCheck className="h-8 w-8 text-green-600" />
            Quality Checks
          </h1>
          <p className="text-zinc-500">
            Complete quality inspections and safety checks
          </p>
        </div>
        <Button asChild className="bg-green-600 hover:bg-green-700">
          <Link href="/protected/inspections/new">
            <Plus className="mr-2 h-4 w-4" />
            New Inspection
          </Link>
        </Button>
      </header>

      {/* Inspection Statistics */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Inspections</CardTitle>
            <ClipboardCheck className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{inspections?.length || 0}</div>
            <p className="text-xs text-zinc-500 mt-1">Assigned to me</p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {inspections?.filter(i => i.status === 'completed').length || 0}
            </div>
            <p className="text-xs text-zinc-500 mt-1">Finished</p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {inspections?.filter(i => i.status === 'pending').length || 0}
            </div>
            <p className="text-xs text-zinc-500 mt-1">To complete</p>
          </CardContent>
        </Card>
      </div>

      {/* Inspections List */}
      <Card className="border-zinc-200">
        <CardHeader>
          <CardTitle>My Inspections</CardTitle>
          <CardDescription>
            Quality checks and inspections assigned to you
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {inspections && inspections.length > 0 ? (
              inspections.map((inspection) => (
                <div key={inspection.id} className="flex items-center justify-between p-4 border border-zinc-200 rounded-lg hover:shadow-sm transition-shadow">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-zinc-900">{inspection.title}</h3>
                      <Badge
                        variant="outline"
                        className={
                          inspection.status === "completed"
                            ? "bg-green-50 text-green-700 border-green-200"
                            : inspection.status === "in_progress"
                            ? "bg-blue-50 text-blue-700 border-blue-200"
                            : "bg-amber-50 text-amber-700 border-amber-200"
                        }
                      >
                        {inspection.status.replace("_", " ")}
                      </Badge>
                    </div>
                    <p className="text-sm text-zinc-600 mb-2">{inspection.description || 'No description'}</p>
                    <div className="flex items-center gap-4 text-xs text-zinc-500">
                      <span>Type: {inspection.inspection_type || 'General'}</span>
                      <span>Due: {inspection.due_date ? new Date(inspection.due_date).toLocaleDateString() : 'No due date'}</span>
                      <span>Created: {new Date(inspection.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm">
                      <Eye className="h-4 w-4" />
                    </Button>
                    {inspection.status === 'pending' && (
                      <Button size="sm" className="bg-green-600 hover:bg-green-700">
                        Start Inspection
                      </Button>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-zinc-500">
                <ClipboardCheck className="h-12 w-12 mx-auto mb-4 text-zinc-300" />
                <p>No inspections assigned</p>
                <p className="text-sm">Quality checks will appear here when assigned</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}