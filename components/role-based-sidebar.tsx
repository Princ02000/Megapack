"use client"

import { useUserRole } from "@/hooks/use-user-role"
import { AdminSidebar } from "./sidebars/admin-sidebar"
import { ArtisanSidebar } from "./sidebars/artisan-sidebar"
import { ProductionSidebar } from "./sidebars/production-sidebar"
import { SupervisorSidebar } from "./sidebars/supervisor-sidebar"
import { EngineeringClerkSidebar } from "./sidebars/engineering-clerk-sidebar"
import { WorkerSidebar } from "./sidebars/worker-sidebar"

export function RoleBasedSidebar() {
  const { userRole, loading } = useUserRole()

  if (loading) {
    return (
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-72 lg:flex-col z-30">
        <div className="flex min-h-0 flex-1 flex-col border-r border-zinc-100 bg-white shadow-sm">
          <div className="flex flex-1 flex-col overflow-y-auto pt-8 pb-4">
            <div className="flex flex-shrink-0 items-center px-8 mb-10">
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-3 text-2xl font-black text-zinc-900 tracking-tighter">
                  <div className="bg-zinc-300 rounded-lg p-2 animate-pulse">
                    <div className="h-6 w-6 bg-zinc-400 rounded" />
                  </div>
                  <div className="h-8 w-48 bg-zinc-300 rounded animate-pulse" />
                </div>
                <div className="h-6 w-32 bg-zinc-200 rounded animate-pulse" />
              </div>
            </div>
            <nav className="flex-1 space-y-2 px-4">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="h-12 bg-zinc-100 rounded-xl animate-pulse" />
              ))}
            </nav>
          </div>
        </div>
      </div>
    )
  }

  switch (userRole) {
    case 'admin':
      return <AdminSidebar />
    case 'artisan':
      return <ArtisanSidebar />
    case 'production':
      return <ProductionSidebar />
    case 'supervisor':
      return <SupervisorSidebar />
    case 'engineering_clerk':
      return <EngineeringClerkSidebar />
    case 'worker':
      return <WorkerSidebar />
    default:
      return <WorkerSidebar /> // Default fallback
  }
}