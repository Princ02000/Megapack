"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Bell } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { createClient } from "@/lib/supabase/client"

export function NotificationBell() {
  const [unreadCount, setUnreadCount] = useState(0)
  const supabase = createClient()

  useEffect(() => {
    const fetchUnreadCount = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return

      // Count unread user approval notifications
      const { count: approvalCount } = await supabase
        .from("user_approval_notifications")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id)
        .eq("is_read", false)

      // Count unread system notifications (for user's role)
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single()

      let systemCount = 0
      if (profile?.role) {
        const { count } = await supabase
          .from("system_notifications")
          .select("*", { count: "exact", head: true })
          .contains("target_roles", [profile.role])
          .eq("is_active", true)
          .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`)

        systemCount = count || 0
      }

      setUnreadCount((approvalCount || 0) + systemCount)
    }

    fetchUnreadCount()

    // Subscribe to new notifications
    const approvalChannel = supabase
      .channel("user_approval_notifications")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "user_approval_notifications",
        },
        () => {
          fetchUnreadCount()
        },
      )
      .subscribe()

    const systemChannel = supabase
      .channel("system_notifications")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "system_notifications",
        },
        () => {
          fetchUnreadCount()
        },
      )
      .subscribe()

    return () => {
      supabase.removeChannel(approvalChannel)
      supabase.removeChannel(systemChannel)
    }
  }, [supabase])

  return (
    <Link href="/protected/notifications" className="relative">
      <button
        type="button"
        className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 transition-colors hover:bg-zinc-50"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <Badge className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-xs text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </Badge>
        )}
      </button>
    </Link>
  )
}
