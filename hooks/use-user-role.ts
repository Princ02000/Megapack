"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"

export type UserRole = 'admin' | 'production' | 'artisan' | 'engineering_clerk' | 'supervisor' | 'worker'

export function useUserRole() {
  const [userRole, setUserRole] = useState<UserRole | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const supabase = createClient()

  useEffect(() => {
    async function fetchUserRole() {
      try {
        setLoading(true)
        setError(null)
        
        const { data: { user } } = await supabase.auth.getUser()
        if (user) {
          const { data: profile, error: profileError } = await supabase
            .from('profiles')
            .select('role')
            .eq('id', user.id)
            .single()
          
          if (profileError) {
            setError(profileError.message)
          } else if (profile) {
            setUserRole(profile.role as UserRole)
          }
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch user role')
      } finally {
        setLoading(false)
      }
    }

    fetchUserRole()

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      fetchUserRole()
    })

    return () => subscription.unsubscribe()
  }, [supabase])

  const hasRole = (roles: UserRole | UserRole[]) => {
    if (!userRole) return false
    const roleArray = Array.isArray(roles) ? roles : [roles]
    return roleArray.includes(userRole)
  }

  const isAdmin = userRole === 'admin'
  const isProduction = userRole === 'production'
  const isArtisan = userRole === 'artisan'
  const isEngineeringClerk = userRole === 'engineering_clerk'
  const isSupervisor = userRole === 'supervisor'
  const isWorker = userRole === 'worker'
  const isAdminOrProduction = userRole === 'admin' || userRole === 'production'
  const isManagement = userRole === 'admin' || userRole === 'production' || userRole === 'supervisor'

  return {
    userRole,
    loading,
    error,
    hasRole,
    isAdmin,
    isProduction,
    isArtisan,
    isEngineeringClerk,
    isSupervisor,
    isWorker,
    isAdminOrProduction,
    isManagement,
  }
}