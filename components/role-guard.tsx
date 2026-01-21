"use client"

import { useUserRole, type UserRole } from "@/hooks/use-user-role"

interface RoleGuardProps {
  allowedRoles: UserRole | UserRole[]
  children: React.ReactNode
  fallback?: React.ReactNode
  loading?: React.ReactNode
}

export function RoleGuard({ 
  allowedRoles, 
  children, 
  fallback = null, 
  loading = null 
}: RoleGuardProps) {
  const { userRole, loading: isLoading, hasRole } = useUserRole()

  if (isLoading) {
    return loading || <div className="animate-pulse bg-zinc-200 rounded h-4 w-20" />
  }

  if (!userRole || !hasRole(allowedRoles)) {
    return fallback
  }

  return <>{children}</>
}

// Convenience components for common role checks
export function AdminOnly({ children, fallback }: { children: React.ReactNode, fallback?: React.ReactNode }) {
  return <RoleGuard allowedRoles="admin" fallback={fallback}>{children}</RoleGuard>
}

export function ProductionOnly({ children, fallback }: { children: React.ReactNode, fallback?: React.ReactNode }) {
  return <RoleGuard allowedRoles="production" fallback={fallback}>{children}</RoleGuard>
}

export function ArtisanOnly({ children, fallback }: { children: React.ReactNode, fallback?: React.ReactNode }) {
  return <RoleGuard allowedRoles="artisan" fallback={fallback}>{children}</RoleGuard>
}

export function EngineeringClerkOnly({ children, fallback }: { children: React.ReactNode, fallback?: React.ReactNode }) {
  return <RoleGuard allowedRoles="engineering_clerk" fallback={fallback}>{children}</RoleGuard>
}

export function AdminOrProduction({ children, fallback }: { children: React.ReactNode, fallback?: React.ReactNode }) {
  return <RoleGuard allowedRoles={['admin', 'production']} fallback={fallback}>{children}</RoleGuard>
}