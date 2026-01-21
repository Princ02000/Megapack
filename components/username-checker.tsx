"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { CheckCircle, XCircle, Loader2 } from "lucide-react"

interface UsernameCheckerProps {
  username: string
  onAvailabilityChange?: (available: boolean) => void
}

export function UsernameChecker({ username, onAvailabilityChange }: UsernameCheckerProps) {
  const [checking, setChecking] = useState(false)
  const [available, setAvailable] = useState<boolean | null>(null)
  const [error, setError] = useState<string | null>(null)
  const supabase = createClient()

  useEffect(() => {
    if (!username || username.length < 3) {
      setAvailable(null)
      setError(null)
      onAvailabilityChange?.(false)
      return
    }

    // Validate username format
    if (!username.match(/^[a-zA-Z0-9_]{3,20}$/)) {
      setAvailable(false)
      setError("Username must be 3-20 characters and contain only letters, numbers, and underscores")
      onAvailabilityChange?.(false)
      return
    }

    const checkUsername = async () => {
      setChecking(true)
      setError(null)

      try {
        const { data, error } = await supabase
          .from("profiles")
          .select("username")
          .eq("username", username)
          .single()

        if (error && error.code === 'PGRST116') {
          // No rows returned - username is available
          setAvailable(true)
          onAvailabilityChange?.(true)
        } else if (data) {
          // Username exists
          setAvailable(false)
          setError("Username is already taken")
          onAvailabilityChange?.(false)
        } else if (error) {
          // Other error
          setError("Unable to check username availability")
          setAvailable(false)
          onAvailabilityChange?.(false)
        }
      } catch (err) {
        setError("Unable to check username availability")
        setAvailable(false)
        onAvailabilityChange?.(false)
      } finally {
        setChecking(false)
      }
    }

    // Debounce the check
    const timeoutId = setTimeout(checkUsername, 500)
    return () => clearTimeout(timeoutId)
  }, [username, onAvailabilityChange, supabase])

  if (!username || username.length < 3) {
    return null
  }

  return (
    <div className="flex items-center gap-2 text-sm mt-1">
      {checking ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin text-zinc-500" />
          <span className="text-zinc-500">Checking availability...</span>
        </>
      ) : available === true ? (
        <>
          <CheckCircle className="h-4 w-4 text-green-600" />
          <span className="text-green-600 font-medium">Username available</span>
        </>
      ) : available === false ? (
        <>
          <XCircle className="h-4 w-4 text-red-600" />
          <span className="text-red-600 font-medium">
            {error || "Username not available"}
          </span>
        </>
      ) : null}
    </div>
  )
}