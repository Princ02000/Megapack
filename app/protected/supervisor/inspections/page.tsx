import { createServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { 
  ClipboardCheck, 
  Search,
  Plus,
  CheckCircle,
  Clock,
  AlertTriangle,
  Eye,
  FileText
} from "lucide-react"
import Link from "next/link"

export default async function SupervisorInspectionsPage() {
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

  // Fetch team members
  const { data: teamMembers } = await supabase
    .from("profiles")
    .select("*")
    .eq("role", "worker")

  // Fetch inspections for the team
  const { data: inspections } = await supabase
    .from("inspections")
    .select(`
      *,
      assigned_user:assigned_to(full_name, email)
    `)
    .in("assigned_to", teamMembers?.map(member => member.id) || [])
    .order("created_at", { ascending: false })

  const totalInspections = inspections?.length || 0
  const completedInspections = inspections?.filter(i => i.status === 'completed').length || 0
  const pendingInspections = inspections?.filter(i => i.status === 'pending').length || 0
  const overdueInspections = inspections?.filter(i => {
    if (!i.due_date) return false
    return new Date(i.due_date) < new Date() && i.status !== 'completed'
  }).length || 0

  return (
    <div className="flex flex-col gap-8 p-4 md:p-8 max-w-7xl mx-auto w-full">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 flex items-center gap-3">
            <ClipboardCheck className="h-8 w-8 text-blue-600" />
            Quality Inspections
          </h1>
          <p className="text-zinc-500">
            Oversee quality control and inspection processes for your team
          </p>
        </div>
        <div className="flex gap-3">
          <Button asChild variant="outline">
            <Link href="/protected/supervisor/reports">
              <FileText className="mr-2 h-4 w-4" />
              Quality Report
            </Link>
          </Button>
          <Button asChild className="bg-blue-600 hover:bg-blue-700">
            <Link href="/protected/inspections/new">
              <Plus className="mr-2 h-4 w-4" />
              New Inspection
            </Link>
          </Button>
        </div>
      </header>

      {/* Inspection Statistics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Inspections</CardTitle>
            <ClipboardCheck className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalInspections}</div>
            <p className="text-xs text-zinc-500 mt-1">Team inspections</p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedInspections}</div>
            <p className="text-xs text-zinc-500 mt-1">Finished</p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingInspections}</div>
            <p className="text-xs text-zinc-500 mt-1">In progress</p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overdue</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overdueInspections}</div>
            <p className="text-xs text-zinc-500 mt-1">Need attention</p>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-zinc-400 h-4 w-4" />
          <Input
            placeholder="Search inspections..."
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <Button variant="outline">All Status</Button>
          <Button variant="outline">Overdue</Button>
          <Button variant="outline">This Week</Button>
        </div>
      </div>

      {/* Inspections List */}
      <Card className="border-zinc-200">
        <CardHeader>
          <CardTitle>Team Inspections</CardTitle>
          <CardDescription>
            Quality control inspections assigned to your team members
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {inspections && inspections.length > 0 ? (
              inspections.map((inspection) => {
                const isOverdue = inspection.due_date && 
                  new Date(inspection.due_date) < new Date() && 
                  inspection.status !== 'completed'
                
                return (
                  <div key={inspection.id} className="flex items-center justify-between p-4 border border-zinc-200 rounded-lg hover:shadow-sm transition-shadow">
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                        inspection.status === 'completed' ? 'bg-green-100' :
                        isOverdue ? 'bg-red-100' : 'bg-blue-100'
                      }`}>
                        {inspection.status === 'completed' ? (
                          <CheckCircle className="h-6 w-6 text-green-600" />
                        ) : isOverdue ? (
                          <AlertTriangle className="h-6 w-6 text-red-600" />
                        ) : (
                          <ClipboardCheck className="h-6 w-6 text-blue-600" />
                        )}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-zinc-900">{inspection.title}</h3>
                        <p className="text-sm text-zinc-600">{inspection.description || 'No description'}</p>
                        <div className="flex items-center gap-4 mt-1 text-xs text-zinc-500">
                          <span>Type: {inspection.inspection_type || 'General'}</span>
                          <span>Assigned: {inspection.assigned_user?.full_name || inspection.assigned_user?.email}</span>
                          <span>Due: {inspection.due_date ? new Date(inspection.due_date).toLocaleDateString() : 'No due date'}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge
                        variant="outline"
                        className={
                          inspection.status === "completed"
                            ? "bg-green-50 text-green-700 border-green-200"
                            : isOverdue
                            ? "bg-red-50 text-red-700 border-red-200"
                            : inspection.status === "in_progress"
                            ? "bg-blue-50 text-blue-700 border-blue-200"
                            : "bg-amber-50 text-amber-700 border-amber-200"
                        }
                      >
                        {isOverdue ? 'Overdue' : inspection.status.replace("_", " ")}
                      </Badge>
                      <Button variant="ghost" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )
              })
            ) : (
              <div className="text-center py-8 text-zinc-500">
                <ClipboardCheck className="h-12 w-12 mx-auto mb-4 text-zinc-300" />
                <p>No inspections found</p>
                <p className="text-sm">Team inspections will appear here</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Quality Overview */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border-zinc-200">
          <CardHeader>
            <CardTitle>Quality Metrics</CardTitle>
            <CardDescription>Team quality performance indicators</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Completion Rate</span>
                <span className="text-sm text-zinc-600">
                  {totalInspections > 0 ? Math.round((completedInspections / totalInspections) * 100) : 0}%
                </span>
              </div>
              <div className="w-full bg-zinc-200 rounded-full h-2">
                <div 
                  className="bg-green-500 h-2 rounded-full" 
                  style={{ 
                    width: `${totalInspections > 0 ? (completedInspections / totalInspections) * 100 : 0}%` 
                  }}
                ></div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">On-Time Rate</span>
                <span className="text-sm text-zinc-600">
                  {totalInspections > 0 ? Math.round(((totalInspections - overdueInspections) / totalInspections) * 100) : 100}%
                </span>
              </div>
              <div className="w-full bg-zinc-200 rounded-full h-2">
                <div 
                  className="bg-blue-500 h-2 rounded-full" 
                  style={{ 
                    width: `${totalInspections > 0 ? ((totalInspections - overdueInspections) / totalInspections) * 100 : 100}%` 
                  }}
                ></div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader>
            <CardTitle>Team Performance</CardTitle>
            <CardDescription>Individual inspector performance</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {teamMembers?.map((member) => {
                const memberInspections = inspections?.filter(i => i.assigned_to === member.id) || []
                const memberCompleted = memberInspections.filter(i => i.status === 'completed').length
                
                return (
                  <div key={member.id} className="flex items-center justify-between text-sm">
                    <span className="font-medium">{member.full_name || member.email}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-zinc-600">{memberCompleted}/{memberInspections.length}</span>
                      <div className="w-12 h-2 bg-zinc-200 rounded-full">
                        <div 
                          className="h-2 bg-blue-500 rounded-full" 
                          style={{ 
                            width: `${memberInspections.length > 0 ? (memberCompleted / memberInspections.length) * 100 : 0}%` 
                          }}
                        ></div>
                      </div>
                    </div>
                  </div>
                )
              }) || (
                <p className="text-zinc-500 text-center py-4">No team members found</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}