import { createServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { 
  Users, 
  Briefcase, 
  Wrench, 
  Package, 
  TrendingUp, 
  AlertTriangle,
  CheckCircle,
  Clock,
  Shield,
  BarChart3
} from "lucide-react"
import Link from "next/link"

export default async function AdminDashboard() {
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

  // Fetch system-wide statistics
  const { data: allJobs } = await supabase.from("jobs").select("*")
  const { data: allUsers } = await supabase.from("profiles").select("*")
  const { data: machines } = await supabase.from("machines").select("*")
  const { data: inventory } = await supabase.from("inventory").select("*")

  const totalUsers = allUsers?.length || 0
  const activeJobs = allJobs?.filter(job => job.status === 'in_progress').length || 0
  const completedJobs = allJobs?.filter(job => job.status === 'completed').length || 0
  const pendingJobs = allJobs?.filter(job => job.status === 'pending').length || 0

  return (
    <div className="flex flex-col gap-4 sm:gap-6 lg:gap-8 p-3 sm:p-4 md:p-6 lg:p-8 max-w-7xl mx-auto w-full min-h-screen">
        <header className="flex flex-col gap-3 sm:gap-4">
          <div className="space-y-1 sm:space-y-2">
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight text-zinc-900 flex items-center gap-2 sm:gap-3">
              <Shield className="h-5 w-5 sm:h-6 sm:w-6 lg:h-8 lg:w-8 text-red-600 flex-shrink-0" />
              <span className="min-w-0 break-words">System Administration</span>
            </h1>
            <p className="text-xs sm:text-sm lg:text-base text-zinc-500 leading-relaxed">
              Complete oversight and control of the Mega Pak Zimbabwe system
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
            <Button asChild className="bg-red-600 text-white hover:bg-red-700 touch-target text-sm">
              <Link href="/protected/admin/users">
                <Users className="mr-2 h-4 w-4 flex-shrink-0" />
                <span>Manage Users</span>
              </Link>
            </Button>
            <Button asChild variant="outline" className="touch-target text-sm">
              <Link href="/protected/admin/reports">
                <BarChart3 className="mr-2 h-4 w-4 flex-shrink-0" />
                <span>System Reports</span>
              </Link>
            </Button>
          </div>
        </header>

        {/* System Overview Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <Card className="border-zinc-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs sm:text-sm font-medium leading-tight">Total Users</CardTitle>
              <Users className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalUsers}</div>
              <p className="text-xs text-zinc-500 mt-1">
                System-wide user accounts
              </p>
            </CardContent>
          </Card>

          <Card className="border-zinc-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Jobs</CardTitle>
              <Clock className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{activeJobs}</div>
              <p className="text-xs text-zinc-500 mt-1">
                Currently in progress
              </p>
            </CardContent>
          </Card>

          <Card className="border-zinc-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completed Jobs</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{completedJobs}</div>
              <p className="text-xs text-zinc-500 mt-1">
                Successfully finished
              </p>
            </CardContent>
          </Card>

          <Card className="border-zinc-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Jobs</CardTitle>
              <AlertTriangle className="h-4 w-4 text-amber-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{pendingJobs}</div>
              <p className="text-xs text-zinc-500 mt-1">
                Awaiting assignment
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card className="border-zinc-200 hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-red-600" />
                User Management
              </CardTitle>
              <CardDescription>
                Manage user accounts, roles, and permissions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Button asChild className="w-full bg-red-600 hover:bg-red-700">
                  <Link href="/protected/admin/users">Access User Panel</Link>
                </Button>
                <Button asChild variant="outline" className="w-full">
                  <Link href="/protected/admin/user-approvals">
                    <Shield className="h-4 w-4 mr-2" />
                    Approve New Users
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="border-zinc-200 hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-blue-600" />
                Job Oversight
              </CardTitle>
              <CardDescription>
                Monitor and manage all system jobs
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className="w-full">
                <Link href="/protected/admin/jobs">View All Jobs</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="border-zinc-200 hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-purple-600" />
                Security & Audit
              </CardTitle>
              <CardDescription>
                Review system logs and security events
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className="w-full">
                <Link href="/protected/admin/audit">Security Center</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="border-zinc-200 hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Wrench className="h-5 w-5 text-orange-600" />
                Equipment Control
              </CardTitle>
              <CardDescription>
                Manage machines and equipment status
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className="w-full">
                <Link href="/protected/admin/machines">Equipment Panel</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="border-zinc-200 hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5 text-green-600" />
                Inventory Control
              </CardTitle>
              <CardDescription>
                Monitor stock levels and supply chain
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className="w-full">
                <Link href="/protected/admin/inventory">Inventory System</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="border-zinc-200 hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-indigo-600" />
                System Analytics
              </CardTitle>
              <CardDescription>
                Performance metrics and insights
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className="w-full">
                <Link href="/protected/admin/analytics">View Analytics</Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <div className="grid gap-6">
          <h2 className="text-xl font-semibold text-zinc-900">Recent System Activity</h2>
          <Card className="border-zinc-200">
            <CardContent className="pt-6">
              <div className="text-center py-8 text-zinc-500">
                <Shield className="h-12 w-12 mx-auto mb-4 text-zinc-300" />
                <p>System activity monitoring will appear here</p>
                <p className="text-sm">Real-time updates and alerts</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
  )
}