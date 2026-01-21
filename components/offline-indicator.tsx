"use client"

import { useEffect, useState } from "react"
import { WifiOff } from "lucide-react"
import { Badge } from "./ui/badge"

export function OfflineIndicator() {
  const [isOnline, setIsOnline] = useState(true)

  useEffect(() => {
    setIsOnline(navigator.onLine)

    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)

    window.addEventListener("online", handleOnline)
    window.addEventListener("offline", handleOffline)

    return () => {
      window.removeEventListener("online", handleOnline)
      window.removeEventListener("offline", handleOffline)
    }
  }, [])

  if (isOnline) return null

  return (
    <div className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 transform">
      <Badge className="flex items-center gap-2 border-rose-500 bg-rose-500/10 px-4 py-2 text-rose-700">
        <WifiOff className="h-4 w-4" />
        <span className="font-medium">Offline Mode</span>
      </Badge>
    </div>
  )
}
