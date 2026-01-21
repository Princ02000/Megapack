import { createServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { 
  Bell, 
  Search,
  AlertTriangle,
  CheckCircle,
  Clock,
  Users,
  Settings,
  Filter
} from "lucide-react"

export default async function SupervisorNotificationsPage() {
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

  // Fetch notifications for supervisor
  const { data: notifications } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })

  const totalNotifications = notifications?.length || 0
  const unreadNotifications = notifications?.filter(n => !n.read).length || 0
  const criticalNotifications = notifications?.filter(n => n.type === 'critical').length || 0

  return (
    <div className="flex flex-col gap-8 p-4 md:p-8 max-w-7xl mx-auto w-full">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 flex items-center gap-3">
            <Bell className="h-8 w-8 text-blue-600" />
            Team Alerts
          </h1>
          <p className="text-zinc-500">
            Stay informed about team activities, alerts, and important updates
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline">
            <Settings className="mr-2 h-4 w-4" />
            Notification Settings
          </Button>
          <Button className="bg-blue-600 hover:bg-blue-700">
            Mark All Read
          </Button>
        </div>
      </header>

      {/* Notification Statistics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Alerts</CardTitle>
            <Bell className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalNotifications}</div>
            <p className="text-xs text-zinc-500 mt-1">All notifications</p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Unread</CardTitle>
            <AlertTriangle className="h-4 w-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{unreadNotifications}</div>
            <p className="text-xs text-zinc-500 mt-1">Need attention</p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Critical</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{criticalNotifications}</div>
            <p className="text-xs text-zinc-500 mt-1">High priority</p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today</CardTitle>
            <Clock className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {notifications?.filter(n => {
                const notifDate = new Date(n.created_at)
                const today = new Date()
                return notifDate.toDateString() === today.toDateString()
              }).length || 0}
            </div>
            <p className="text-xs text-zinc-500 mt-1">Recent alerts</p>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-zinc-400 h-4 w-4" />
          <Input
            placeholder="Search notifications..."
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Filter className="mr-2 h-4 w-4" />
            All Types
          </Button>
          <Button variant="outline">Unread</Button>
          <Button variant="outline">Critical</Button>
        </div>
      </div>

      {/* Notifications List */}
      <Card className="border-zinc-200">
        <CardHeader>
          <CardTitle>Team Notifications</CardTitle>
          <CardDescription>
            Important alerts and updates for your team supervision
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {notifications && notifications.length > 0 ? (
              notifications.map((notification) => (
                <div key={notification.id} className={`flex items-start gap-4 p-4 border rounded-lg hover:shadow-sm transition-shadow ${
                  !notification.read ? 'border-blue-200 bg-blue-50/30' : 'border-zinc-200'
                }`}>
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    notification.type === 'critical' ? 'bg-red-100' :
                    notification.type === 'warning' ? 'bg-amber-100' :
                    notification.type === 'info' ? 'bg-blue-100' : 'bg-green-100'
                  }`}>
                    {notification.type === 'critical' ? (
                      <AlertTriangle className="h-5 w-5 text-red-600" />
                    ) : notification.type === 'warning' ? (
                      <AlertTriangle className="h-5 w-5 text-amber-600" />
                    ) : notification.type === 'info' ? (
                      <Bell className="h-5 w-5 text-blue-600" />
                    ) : (
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold text-zinc-900">{notification.title}</h3>
                      <div className="flex items-center gap-2">
                        {!notification.read && (
                          <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                        )}
                        <Badge
                          variant="outline"
                          className={
                            notification.type === 'critical'
                              ? "bg-red-50 text-red-700 border-red-200"
                              : notification.type === 'warning'
                              ? "bg-amber-50 text-amber-700 border-amber-200"
                              : notification.type === 'info'
                              ? "bg-blue-50 text-blue-700 border-blue-200"
                              : "bg-green-50 text-green-700 border-green-200"
                          }
                        >
                          {notification.type}
                        </Badge>
                      </div>
                    </div>
                    <p className="text-sm text-zinc-600 mt-1">{notification.message}</p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-zinc-500">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {new Date(notification.created_at).toLocaleString()}
                      </span>
                      {notification.entity_type && (
                        <span>Related to: {notification.entity_type}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-1">
                    {!notification.read && (
                      <Button variant="ghost" size="sm">
                        Mark Read
                      </Button>
                    )}
                    <Button variant="ghost" size="sm">
                      View Details
                    </Button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-zinc-500">
                <Bell className="h-12 w-12 mx-auto mb-4 text-zinc-300" />
                <p>No notifications yet</p>
                <p className="text-sm">Team alerts and updates will appear here</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Notification Categories */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="border-zinc-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-blue-600" />
              Team Updates
            </CardTitle>
            <CardDescription>Worker status and activity notifications</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {notifications?.filter(n => n.type === 'info').slice(0, 3).map((notification) => (
                <div key={notification.id} className="text-sm">
                  <p className="font-medium">{notification.title}</p>
                  <p className="text-xs text-zinc-500">{new Date(notification.created_at).toLocaleDateString()}</p>
                </div>
              )) || (
                <p className="text-zinc-500 text-sm">No team updates</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-600" />
              System Alerts
            </CardTitle>
            <CardDescription>Important system and operational alerts</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {notifications?.filter(n => n.type === 'warning' || n.type === 'critical').slice(0, 3).map((notification) => (
                <div key={notification.id} className="text-sm">
                  <p className="font-medium">{notification.title}</p>
                  <p className="text-xs text-zinc-500">{new Date(notification.created_at).toLocaleDateString()}</p>
                </div>
              )) || (
                <p className="text-zinc-500 text-sm">No system alerts</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              Achievements
            </CardTitle>
            <CardDescription>Team accomplishments and milestones</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {notifications?.filter(n => n.type === 'success').slice(0, 3).map((notification) => (
                <div key={notification.id} className="text-sm">
                  <p className="font-medium">{notification.title}</p>
                  <p className="text-xs text-zinc-500">{new Date(notification.created_at).toLocaleDateString()}</p>
                </div>
              )) || (
                <p className="text-zinc-500 text-sm">No recent achievements</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}