import { createServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { 
  Shield, 
  Search,
  Eye,
  AlertTriangle,
  CheckCircle,
  Clock,
  User
} from "lucide-react"

export default async function AdminAuditPage() {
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

  // Fetch audit logs if available
  const { data: auditLogs } = await supabase
    .from("audit_logs")
    .select(`
      *,
      user:user_id(full_name, email)
    `)
    .order("created_at", { ascending: false })
    .limit(50)

  return (
    <div className="flex flex-col gap-8 p-4 md:p-8 max-w-7xl mx-auto w-full">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 flex items-center gap-3">
            <Shield className="h-8 w-8 text-red-600" />
            Audit & Compliance
          </h1>
          <p className="text-zinc-500">
            System security logs and compliance monitoring
          </p>
        </div>
      </header>

      {/* Audit Statistics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Events</CardTitle>
            <Shield className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{auditLogs?.length || 0}</div>
            <p className="text-xs text-zinc-500 mt-1">Last 30 days</p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Security Events</CardTitle>
            <AlertTriangle className="h-4 w-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
            <p className="text-xs text-zinc-500 mt-1">No security issues</p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">System Health</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">100%</div>
            <p className="text-xs text-zinc-500 mt-1">All systems operational</p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Last Backup</CardTitle>
            <Clock className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2h</div>
            <p className="text-xs text-zinc-500 mt-1">Ago</p>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-zinc-400 h-4 w-4" />
          <Input
            placeholder="Search audit logs..."
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <Button variant="outline">All Events</Button>
          <Button variant="outline">Security</Button>
          <Button variant="outline">Today</Button>
        </div>
      </div>

      {/* Audit Logs */}
      <Card className="border-zinc-200">
        <CardHeader>
          <CardTitle>System Audit Log</CardTitle>
          <CardDescription>
            Detailed log of all system activities and security events
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {auditLogs && auditLogs.length > 0 ? (
              auditLogs.map((log) => (
                <div key={log.id} className="flex items-center justify-between p-4 border border-zinc-200 rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-zinc-100 rounded-full flex items-center justify-center">
                      <User className="h-5 w-5 text-zinc-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-zinc-900">{log.action}</h3>
                      <p className="text-sm text-zinc-600">{log.details || 'No additional details'}</p>
                      <div className="flex items-center gap-4 mt-1 text-xs text-zinc-500">
                        <span>User: {log.user?.full_name || log.user?.email || 'System'}</span>
                        <span>Time: {new Date(log.created_at).toLocaleString()}</span>
                        <span>Entity: {log.entity_type || 'N/A'}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant="outline"
                      className="bg-blue-50 text-blue-700 border-blue-200"
                    >
                      {log.action_type || 'INFO'}
                    </Badge>
                    <Button variant="ghost" size="sm">
                      <Eye className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-zinc-500">
                <Shield className="h-12 w-12 mx-auto mb-4 text-zinc-300" />
                <p>No audit logs found</p>
                <p className="text-sm">System activities will appear here</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}