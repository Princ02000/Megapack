import { createServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Bell, CheckCircle2, AlertCircle, Info, CheckCheck } from "lucide-react"
import Link from "next/link"

export default async function NotificationsPage() {
  const supabase = await createServerClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: notifications } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50)

  const unreadCount = notifications?.filter((n) => !n.is_read).length || 0

  const getIcon = (type: string) => {
    switch (type) {
      case "success":
        return <CheckCircle2 className="h-5 w-5 text-emerald-600" />
      case "warning":
        return <AlertCircle className="h-5 w-5 text-amber-600" />
      case "error":
        return <AlertCircle className="h-5 w-5 text-rose-600" />
      default:
        return <Info className="h-5 w-5 text-blue-600" />
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case "success":
        return "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
      case "warning":
        return "bg-amber-500/10 text-amber-600 border-amber-500/20"
      case "error":
        return "bg-rose-500/10 text-rose-600 border-rose-500/20"
      default:
        return "bg-blue-500/10 text-blue-600 border-blue-500/20"
    }
  }

  const getEntityLink = (entityType: string | null, entityId: string | null) => {
    if (!entityType || !entityId) return null
    switch (entityType) {
      case "job":
        return `/protected/jobs/${entityId}`
      case "maintenance":
        return `/protected/schedule`
      case "inventory":
        return `/protected/inventory`
      case "inspection":
        return `/protected/machines`
      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-balance text-3xl font-semibold tracking-tight text-zinc-900">Notifications</h1>
            <p className="text-pretty mt-2 text-sm text-zinc-600">
              {unreadCount > 0
                ? `You have ${unreadCount} unread notification${unreadCount > 1 ? "s" : ""}`
                : "All caught up!"}
            </p>
          </div>
          {unreadCount > 0 && (
            <form action="/api/notifications/mark-all-read" method="POST">
              <Button variant="outline" className="gap-2 bg-transparent">
                <CheckCheck className="h-4 w-4" />
                Mark All Read
              </Button>
            </form>
          )}
        </div>

        {/* Notifications List */}
        <div className="space-y-3">
          {!notifications || notifications.length === 0 ? (
            <Card className="border-zinc-200 bg-white p-12 text-center">
              <Bell className="mx-auto h-12 w-12 text-zinc-400" />
              <h3 className="mt-4 text-balance text-lg font-medium text-zinc-900">No notifications</h3>
              <p className="text-pretty mt-2 text-sm text-zinc-600">You're all caught up!</p>
            </Card>
          ) : (
            notifications.map((notification) => {
              const link = getEntityLink(notification.entity_type, notification.entity_id)
              const CardComponent = link ? Link : "div"
              const cardProps = link ? { href: link } : {}

              return (
                <CardComponent key={notification.id} {...cardProps}>
                  <Card
                    className={`border-zinc-200 bg-white p-4 transition-all ${
                      link ? "hover:shadow-md" : ""
                    } ${!notification.is_read ? "border-l-4 border-l-blue-500" : ""}`}
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-zinc-50">
                        {getIcon(notification.type)}
                      </div>
                      <div className="flex-1">
                        <div className="mb-2 flex items-center gap-2">
                          <h3 className="text-balance font-medium text-zinc-900">{notification.title}</h3>
                          {!notification.is_read && (
                            <Badge variant="outline" className="border-blue-500 text-blue-600">
                              New
                            </Badge>
                          )}
                          <Badge className={getTypeColor(notification.type)}>{notification.type}</Badge>
                        </div>
                        <p className="text-pretty text-sm text-zinc-600">{notification.message}</p>
                        <p className="mt-2 text-xs text-zinc-500">
                          {new Date(notification.created_at).toLocaleString("en-US", {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                    </div>
                  </Card>
                </CardComponent>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
