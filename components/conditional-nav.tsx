"use client"

import { usePathname } from "next/navigation"
import { useUserRole } from "@/hooks/use-user-role"
import { MobileNav } from "./mobile-nav"

export function ConditionalNav() {
  const pathname = usePathname()
  const { userRole, loading } = useUserRole()
  
  // Don't show navigation on auth pages
  if (pathname.startsWith("/auth")) {
    return null
  }

  // Show MobileNav for all protected routes - it handles role-based navigation internally
  if (pathname.startsWith("/protected")) {
    return <MobileNav />
  }
  
  return null
}