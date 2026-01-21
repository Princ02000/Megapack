import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Search, Filter, ShieldCheck } from "lucide-react"
import { Input } from "@/components/ui/input"

export default async function AuditLogPage(props: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const searchParams = await props.searchParams
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  // Check if user is admin/manager
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()
  if (!["admin", "manager"].includes(profile?.role || "")) {
    redirect("/protected/dashboard")
  }

  const { data: auditLogs } = await supabase
    .from("audit_log")
    .select("*, profiles!user_id(full_name, email)")
    .order("created_at", { ascending: false })
    .limit(100)

  return (
    <div className="flex flex-col gap-8 p-4 md:p-8 max-w-7xl mx-auto">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-zinc-900" />
            <h1 className="text-3xl font-bold tracking-tight text-zinc-900">System Audit Log</h1>
          </div>
          <p className="text-zinc-500">Immutable record of all system activity and data changes.</p>
        </div>
      </header>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
          <Input placeholder="Search logs by action, entity, or user..." className="pl-10 border-zinc-200" />
        </div>
        <Button variant="outline" className="border-zinc-200 bg-transparent">
          <Filter className="mr-2 h-4 w-4" />
          Advanced Filters
        </Button>
      </div>

      <Card className="border-zinc-200 overflow-hidden">
        <CardHeader className="bg-zinc-50 border-b border-zinc-200">
          <CardTitle className="text-sm font-semibold text-zinc-700">Recent Activity</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent border-zinc-100">
                <TableHead className="w-[180px]">Timestamp</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Entity</TableHead>
                <TableHead className="text-right">Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {auditLogs?.map((log) => (
                <TableRow key={log.id} className="border-zinc-50 hover:bg-zinc-50/50 transition-colors">
                  <TableCell className="font-mono text-[10px] text-zinc-500">
                    {new Date(log.created_at).toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-zinc-900">{log.profiles?.full_name}</span>
                      <span className="text-[10px] text-zinc-400">{log.profiles?.email}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={`capitalize text-[10px] ${
                        log.action === "created"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                          : log.action === "status_changed"
                            ? "bg-blue-50 text-blue-700 border-blue-100"
                            : "bg-zinc-100 text-zinc-600 border-zinc-200"
                      }`}
                    >
                      {log.action.replace("_", " ")}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-zinc-700 uppercase">{log.entity_type}</span>
                      <span className="text-[10px] text-zinc-400 font-mono">{log.entity_id.slice(0, 8)}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" className="h-8 text-zinc-500 hover:text-zinc-900">
                      View JSON
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {(!auditLogs || auditLogs.length === 0) && (
                <TableRow>
                  <TableCell colSpan={5} className="h-32 text-center text-zinc-500">
                    No audit records found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
