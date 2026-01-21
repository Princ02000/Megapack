"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  Briefcase,
  Wrench,
  Package,
  Calendar,
  BarChart3,
  Menu,
  X,
  Settings,
  LogOut,
  ChevronRight,
  ClipboardCheck,
  FileText,
  Bell,
} from "lucide-react"
import { NotificationBell } from "./notification-bell"
import { Button } from "./ui/button"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { toast } from "sonner"

import { useUserRole, type UserRole } from "@/hooks/use-user-role"

interface NavItem {
  href: string
  label: string
  icon: any
  roles: UserRole[]
}

export function MobileNav() {
  const [isOpen, setIsOpen] = useState(false)
  const { userRole, loading } = useUserRole()
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  // Define navigation items with role-based access
  const getNavItems = (): NavItem[] => {
    const baseItems: NavItem[] = []
    
    if (userRole === 'artisan') {
      return [
        { href: "/protected/artisan", label: "Dashboard", icon: LayoutDashboard, roles: ['artisan'] },
        { href: "/protected/artisan/jobs", label: "My Job Cards", icon: Briefcase, roles: ['artisan'] },
        { href: "/protected/artisan/tools", label: "Tools & Equipment", icon: Wrench, roles: ['artisan'] },
        { href: "/protected/artisan/work-log", label: "Work Log", icon: ClipboardCheck, roles: ['artisan'] },
        { href: "/protected/artisan/notifications", label: "Notifications", icon: Bell, roles: ['artisan'] },
      ]
    }
    
    if (userRole === 'admin') {
      return [
        { href: "/protected/admin", label: "Dashboard", icon: LayoutDashboard, roles: ['admin'] },
        { href: "/protected/admin/user-approvals", label: "User Approvals", icon: Briefcase, roles: ['admin'] },
        { href: "/protected/admin/jobs", label: "Job Management", icon: Briefcase, roles: ['admin'] },
        { href: "/protected/admin/machines", label: "Machines", icon: Wrench, roles: ['admin'] },
        { href: "/protected/admin/schedule", label: "Schedule", icon: Calendar, roles: ['admin'] },
        { href: "/protected/admin/inventory", label: "Inventory", icon: Package, roles: ['admin'] },
        { href: "/protected/admin/analytics", label: "Analytics", icon: BarChart3, roles: ['admin'] },
        { href: "/protected/admin/reports", label: "Reports", icon: FileText, roles: ['admin'] },
        { href: "/protected/admin/notifications", label: "Notifications", icon: Bell, roles: ['admin'] },
      ]
    }
    
    if (userRole === 'production') {
      return [
        { href: "/protected/production", label: "Dashboard", icon: LayoutDashboard, roles: ['production'] },
        { href: "/protected/production/create-job", label: "Create Job", icon: Briefcase, roles: ['production'] },
        { href: "/protected/production/jobs", label: "Job Management", icon: Briefcase, roles: ['production'] },
        { href: "/protected/production/machines", label: "Machines", icon: Wrench, roles: ['production'] },
        { href: "/protected/production/schedule", label: "Schedule", icon: Calendar, roles: ['production'] },
        { href: "/protected/production/inventory", label: "Inventory", icon: Package, roles: ['production'] },
        { href: "/protected/production/reports", label: "Reports", icon: FileText, roles: ['production'] },
        { href: "/protected/production/notifications", label: "Notifications", icon: Bell, roles: ['production'] },
      ]
    }
    
    if (userRole === 'supervisor') {
      return [
        { href: "/protected/supervisor", label: "Dashboard", icon: LayoutDashboard, roles: ['supervisor'] },
        { href: "/protected/supervisor/jobs", label: "Job Oversight", icon: Briefcase, roles: ['supervisor'] },
        { href: "/protected/supervisor/team", label: "Team Management", icon: Briefcase, roles: ['supervisor'] },
        { href: "/protected/supervisor/machines", label: "Equipment Status", icon: Wrench, roles: ['supervisor'] },
        { href: "/protected/supervisor/schedule", label: "Work Scheduling", icon: Calendar, roles: ['supervisor'] },
        { href: "/protected/supervisor/inspections", label: "Quality Inspections", icon: ClipboardCheck, roles: ['supervisor'] },
        { href: "/protected/supervisor/reports", label: "Team Reports", icon: FileText, roles: ['supervisor'] },
        { href: "/protected/supervisor/notifications", label: "Notifications", icon: Bell, roles: ['supervisor'] },
      ]
    }
    
    if (userRole === 'engineering_clerk') {
      return [
        { href: "/protected/engineering_clerk", label: "Dashboard", icon: LayoutDashboard, roles: ['engineering_clerk'] },
        { href: "/protected/engineering_clerk/reports", label: "Job Reports", icon: FileText, roles: ['engineering_clerk'] },
        { href: "/protected/engineering_clerk/analytics", label: "Performance Analytics", icon: BarChart3, roles: ['engineering_clerk'] },
        { href: "/protected/engineering_clerk/trends", label: "Trend Analysis", icon: BarChart3, roles: ['engineering_clerk'] },
        { href: "/protected/engineering_clerk/quality-review", label: "Quality Review", icon: ClipboardCheck, roles: ['engineering_clerk'] },
        { href: "/protected/engineering_clerk/notifications", label: "Notifications", icon: Bell, roles: ['engineering_clerk'] },
      ]
    }
    
    // Default worker navigation
    if (userRole === 'worker') {
      return [
        { href: "/protected/worker", label: "Dashboard", icon: LayoutDashboard, roles: ['worker'] },
        { href: "/protected/worker/jobs", label: "My Jobs", icon: Briefcase, roles: ['worker'] },
        { href: "/protected/worker/active", label: "Active Work", icon: ClipboardCheck, roles: ['worker'] },
        { href: "/protected/worker/completed", label: "Completed Jobs", icon: ClipboardCheck, roles: ['worker'] },
        { href: "/protected/worker/work-log", label: "Work Log", icon: ClipboardCheck, roles: ['worker'] },
        { href: "/protected/worker/notifications", label: "Notifications", icon: Bell, roles: ['worker'] },
      ]
    }
    
    // Fallback for unknown roles
    return [
      { href: "/protected/dashboard", label: "Dashboard", icon: LayoutDashboard, roles: [] },
      { href: "/protected/jobs", label: "Jobs", icon: Briefcase, roles: [] },
      { href: "/protected/notifications", label: "Notifications", icon: Bell, roles: [] },
    ]
  }

  const navItems = getNavItems()

  // Prevent scrolling when drawer is open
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

  // Show loading state while fetching user role
  if (loading) {
    return (
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-zinc-200 bg-white/80 backdrop-blur-md px-3 sm:px-4 py-2 sm:py-3 lg:hidden pt-safe">
        <div className="flex items-center gap-2 text-base sm:text-lg font-bold text-zinc-900 tracking-tight">
          <div className="bg-zinc-900 rounded p-1 animate-pulse">
            <Wrench className="h-3 w-3 sm:h-4 sm:w-4 text-white" />
          </div>
          <span className="hidden xs:inline">Loading...</span>
          <span className="xs:hidden">...</span>
        </div>
        <div className="flex items-center gap-1 sm:gap-2">
          <div className="w-5 h-5 sm:w-6 sm:h-6 bg-zinc-200 rounded animate-pulse" />
          <div className="w-5 h-5 sm:w-6 sm:h-6 bg-zinc-200 rounded animate-pulse" />
        </div>
      </div>
    )
  }

  return (
    <>
      {/* Mobile Header */}
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-zinc-200 bg-white/80 backdrop-blur-md px-3 sm:px-4 py-2 sm:py-3 lg:hidden pt-safe">
        <Link
          href="/protected/dashboard"
          className="flex items-center gap-2 text-base sm:text-lg font-bold text-zinc-900 tracking-tight"
        >
          <div className={`rounded p-1 ${
            userRole === 'artisan' ? 'bg-orange-600' : 
            userRole === 'supervisor' ? 'bg-blue-600' : 
            userRole === 'admin' ? 'bg-red-600' : 
            userRole === 'production' ? 'bg-blue-600' :
            userRole === 'engineering_clerk' ? 'bg-purple-600' :
            userRole === 'worker' ? 'bg-green-600' :
            'bg-zinc-900'
          }`}>
            <Wrench className="h-3 w-3 sm:h-4 sm:w-4 text-white" />
          </div>
          <span className="hidden xs:inline">
            {userRole === 'artisan' ? 'Artisan Portal' : 
             userRole === 'supervisor' ? 'Supervisor Portal' : 
             userRole === 'admin' ? 'Admin Portal' : 
             userRole === 'production' ? 'Production Dept' :
             userRole === 'engineering_clerk' ? 'Engineering Clerk' :
             userRole === 'worker' ? 'Worker Portal' :
             'Mega Pak Zimbabwe'}
          </span>
          <span className="xs:hidden">
            {userRole === 'artisan' ? 'Artisan' : 
             userRole === 'supervisor' ? 'Supervisor' : 
             userRole === 'admin' ? 'Admin' : 
             userRole === 'production' ? 'Production' :
             userRole === 'engineering_clerk' ? 'Engineering' :
             userRole === 'worker' ? 'Worker' :
             'Mega Pak'}
          </span>
        </Link>
        <div className="flex items-center gap-1 sm:gap-2">
          <NotificationBell />
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsOpen(true)}
            className="text-zinc-700 hover:bg-zinc-100 rounded-full touch-target"
          >
            <Menu className="h-5 w-5 sm:h-6 sm:w-6" />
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
              className="fixed inset-y-0 right-0 z-50 w-[90%] max-w-sm border-l border-zinc-200 bg-white lg:hidden shadow-2xl pr-safe"
            >
              <div className="flex h-full flex-col">
                <div className="flex items-center justify-between border-b border-zinc-100 px-4 sm:px-6 py-4 sm:py-5 pt-safe">
                  <div className="flex flex-col gap-1">
                    <span className="font-bold text-zinc-900 tracking-tight flex items-center gap-2 text-sm sm:text-base">
                      <div className={`rounded p-1 ${
                        userRole === 'artisan' ? 'bg-orange-600' : 
                        userRole === 'supervisor' ? 'bg-blue-600' : 
                        userRole === 'admin' ? 'bg-red-600' : 
                        userRole === 'production' ? 'bg-blue-600' :
                        userRole === 'engineering_clerk' ? 'bg-purple-600' :
                        userRole === 'worker' ? 'bg-green-600' :
                        'bg-zinc-900'
                      }`}>
                        <Wrench className="h-3 w-3 text-white" />
                      </div>
                      Navigation
                    </span>
                    {userRole && (
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                        userRole === 'admin' 
                          ? 'bg-red-100 text-red-700' 
                          : userRole === 'supervisor' 
                          ? 'bg-blue-100 text-blue-700' 
                          : userRole === 'artisan'
                          ? 'bg-orange-100 text-orange-700'
                          : userRole === 'production'
                          ? 'bg-blue-100 text-blue-700'
                          : userRole === 'engineering_clerk'
                          ? 'bg-purple-100 text-purple-700'
                          : userRole === 'worker'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-zinc-100 text-zinc-700'
                      }`}>
                        {userRole.charAt(0).toUpperCase() + userRole.slice(1)}
                      </span>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setIsOpen(false)}
                    className="text-zinc-500 rounded-full touch-target"
                  >
                    <X className="h-5 w-5" />
                  </Button>
                </div>
                <nav className="flex-1 space-y-1 overflow-y-auto p-3 sm:p-6 sm:space-y-2">
                  {navItems.map((item) => {
                    const Icon = item.icon
                    const active = isActive(item.href)
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setIsOpen(false)}
                        className={`flex items-center justify-between group rounded-xl px-3 sm:px-4 py-3 text-sm font-semibold transition-all touch-target ${
                          active
                            ? "bg-zinc-900 text-white shadow-lg shadow-zinc-200"
                            : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900"
                        }`}
                      >
                        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                          <Icon
                            className={`h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0 ${active ? "text-white" : "text-zinc-400 group-hover:text-zinc-900"}`}
                          />
                          <span className="truncate">{item.label}</span>
                        </div>
                        {active && <ChevronRight className="h-4 w-4 text-zinc-400 flex-shrink-0" />}
                      </Link>
                    )
                  })}
                </nav>
                <div className="mt-auto border-t border-zinc-100 p-3 sm:p-6 space-y-1 sm:space-y-2 pb-safe">
                  <Link
                    href="/protected/settings"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-3 sm:gap-4 rounded-xl px-3 sm:px-4 py-3 text-sm font-semibold text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 transition-all touch-target"
                  >
                    <Settings className="h-4 w-4 sm:h-5 sm:w-5 text-zinc-400 flex-shrink-0" />
                    <span>Settings</span>
                  </Link>
                  <Button
                    variant="ghost"
                    onClick={handleSignOut}
                    className="w-full flex items-center justify-start gap-3 sm:gap-4 rounded-xl px-3 sm:px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 hover:text-red-700 transition-all touch-target"
                  >
                    <LogOut className="h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0" />
                    <span>Sign Out</span>
                  </Button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

    </>
  )
}
