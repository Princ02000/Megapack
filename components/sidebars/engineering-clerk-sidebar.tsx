"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  FileText,
  BarChart3,
  TrendingUp,
  Users,
  Wrench,
  Calendar,
  ClipboardCheck,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Bell,
  BookOpen,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { toast } from "sonner"
import { NotificationBell } from "@/components/notification-bell"

const engineeringClerkNavItems = [
  { href: "/protected/engineering_clerk", label: "Engineering Dashboard", icon: LayoutDashboard },
  { href: "/protected/engineering_clerk/reports", label: "Job Reports", icon: FileText },
  { href: "/protected/engineering_clerk/analytics", label: "Performance Analytics", icon: BarChart3 },
  { href: "/protected/engineering_clerk/trends", label: "Trend Analysis", icon: TrendingUp },
  { href: "/protected/engineering_clerk/artisan-performance", label: "Artisan Performance", icon: Users },
  { href: "/protected/engineering_clerk/machine-analysis", label: "Machine Analysis", icon: Wrench },
  { href: "/protected/engineering_clerk/time-analysis", label: "Time Analysis", icon: Calendar },
  { href: "/protected/engineering_clerk/quality-review", label: "Quality Review", icon: ClipboardCheck },
  { href: "/protected/engineering_clerk/documentation", label: "Documentation", icon: BookOpen },
  { href: "/protected/engineering_clerk/notifications", label: "Notifications", icon: Bell },
]

export function EngineeringClerkSidebar() {
  const [isOpen, setIsOpen] = useState(false)
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = "unset"
    }
  }, [isOpen])

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/")

  async function handleSignOut() {
    const { error } = await supabase.auth.signOut()
    if (error) {
      toast.error("Sign out failed")
    } else {
      toast.success("Signed out successfully")
      router.push("/auth/login")
      router.refresh()
    }
  }

  return (
    <>
      {/* Mobile Header */}
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-zinc-200 bg-white/80 backdrop-blur-md px-4 py-3 lg:hidden">
        <Link
          href="/protected/engineering_clerk"
          className="flex items-center gap-2 text-lg font-bold text-zinc-900 tracking-tight"
        >
          <div className="bg-purple-600 rounded p-1">
            <BookOpen className="h-4 w-4 text-white" />
          </div>
          Engineering Clerk
        </Link>
        <div className="flex items-center gap-2">
          <NotificationBell />
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsOpen(true)}
            className="text-zinc-700 hover:bg-zinc-100 rounded-full"
          >
            <Menu className="h-6 w-6" />
          </Button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-zinc-900/40 backdrop-blur-sm lg:hidden"
              onClick={() => setIsOpen(false)}
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 right-0 z-50 w-[85%] max-w-sm border-l border-zinc-200 bg-white lg:hidden shadow-2xl"
            >
              <div className="flex h-full flex-col">
                <div className="flex items-center justify-between border-b border-zinc-100 px-6 py-5">
                  <div className="flex flex-col gap-1">
                    <span className="font-bold text-zinc-900 tracking-tight flex items-center gap-2">
                      <div className="bg-purple-600 rounded p-1">
                        <BookOpen className="h-3 w-3 text-white" />
                      </div>
                      Engineering Clerk
                    </span>
                    <span className="text-xs px-2 py-1 rounded-full font-medium bg-purple-100 text-purple-700">
                      Engineering Clerk
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setIsOpen(false)}
                    className="text-zinc-500 rounded-full"
                  >
                    <X className="h-5 w-5" />
                  </Button>
                </div>
                <nav className="flex-1 space-y-2 overflow-y-auto p-6">
                  {engineeringClerkNavItems.map((item) => {
                    const Icon = item.icon
                    const active = isActive(item.href)
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setIsOpen(false)}
                        className={`flex items-center justify-between group rounded-xl px-4 py-3 text-sm font-semibold transition-all ${
                          active
                            ? "bg-purple-600 text-white shadow-lg shadow-purple-200"
                            : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900"
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <Icon
                            className={`h-5 w-5 ${active ? "text-white" : "text-zinc-400 group-hover:text-zinc-900"}`}
                          />
                          {item.label}
                        </div>
                        {active && <ChevronRight className="h-4 w-4 text-zinc-400" />}
                      </Link>
                    )
                  })}
                </nav>
                <div className="mt-auto border-t border-zinc-100 p-6 space-y-2">
                  <Link
                    href="/protected/engineering_clerk/settings"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-4 rounded-xl px-4 py-3 text-sm font-semibold text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 transition-all"
                  >
                    <Settings className="h-5 w-5 text-zinc-400" />
                    Settings
                  </Link>
                  <Button
                    variant="ghost"
                    onClick={handleSignOut}
                    className="w-full flex items-center justify-start gap-4 rounded-xl px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 hover:text-red-700 transition-all"
                  >
                    <LogOut className="h-5 w-5" />
                    Sign Out
                  </Button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Desktop Sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-72 lg:flex-col z-30">
        <div className="flex min-h-0 flex-1 flex-col border-r border-zinc-100 bg-white shadow-sm">
          <div className="flex flex-1 flex-col overflow-y-auto pt-8 pb-4">
            <div className="flex flex-shrink-0 items-center px-8 mb-10">
              <div className="flex flex-col gap-3">
                <Link
                  href="/protected/engineering_clerk"
                  className="flex items-center gap-3 text-2xl font-black text-zinc-900 tracking-tighter"
                >
                  <div className="bg-purple-600 rounded-lg p-2 shadow-lg shadow-purple-200">
                    <BookOpen className="h-6 w-6 text-white" />
                  </div>
                  ENGINEERING CLERK
                </Link>
                <div className="self-start px-3 py-1 rounded-full text-xs font-bold bg-purple-100 text-purple-700">
                  Engineering Clerk
                </div>
              </div>
            </div>
            <nav className="flex-1 space-y-2 px-4">
              {engineeringClerkNavItems.map((item) => {
                const Icon = item.icon
                const active = isActive(item.href)
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`group flex items-center justify-between rounded-xl px-4 py-3 text-sm font-bold transition-all duration-200 ${
                      active
                        ? "bg-purple-600 text-white shadow-xl shadow-purple-200"
                        : "text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900"
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <Icon
                        className={`h-5 w-5 transition-colors ${active ? "text-white" : "text-zinc-400 group-hover:text-zinc-900"}`}
                      />
                      {item.label}
                    </div>
                    {active && <motion.div layoutId="activeEngineeringClerkNav" className="h-1.5 w-1.5 rounded-full bg-white" />}
                  </Link>
                )
              })}
            </nav>
          </div>
          <div className="flex flex-col flex-shrink-0 border-t border-zinc-100 p-6 gap-2">
            <Link
              href="/protected/engineering_clerk/settings"
              className={`group flex items-center gap-4 rounded-xl px-4 py-3 text-sm font-bold transition-all ${
                pathname === "/protected/engineering_clerk/settings"
                  ? "bg-purple-600 text-white shadow-xl shadow-purple-200"
                  : "text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900"
              }`}
            >
              <Settings
                className={`h-5 w-5 ${pathname === "/protected/engineering_clerk/settings" ? "text-white" : "text-zinc-400 group-hover:text-zinc-900"}`}
              />
              Settings
            </Link>
            <Button
              variant="ghost"
              onClick={handleSignOut}
              className="w-full flex items-center justify-start gap-4 rounded-xl px-4 py-3 text-sm font-bold text-red-500 hover:bg-red-50 hover:text-red-600 transition-all"
            >
              <LogOut className="h-5 w-5" />
              Sign Out
            </Button>
          </div>
        </div>
      </div>
    </>
  )
}