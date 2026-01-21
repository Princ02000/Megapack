"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { RefreshCw, User, Database, Shield, AlertTriangle } from "lucide-react"

interface AuthDebugInfo {
  user: any
  session: any
  profile: any
  authError: string | null
  profileError: string | null
  timestamp: string
}

export default function AuthDebugPage() {
  const [debugInfo, setDebugInfo] = useState<AuthDebugInfo | null>(null)
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  const fetchDebugInfo = async () => {
    setLoading(true)
    console.log('🔍 DEBUG: Starting auth debug check...')
    
    const info: AuthDebugInfo = {
      user: null,
      session: null,
      profile: null,
      authError: null,
      profileError: null,
      timestamp: new Date().toISOString()
    }

    try {
      // Get current session
      console.log('🔐 DEBUG: Checking current session...')
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession()
      
      console.log('📊 DEBUG: Session result:', { 
        hasSession: !!sessionData.session,
        hasUser: !!sessionData.session?.user,
        userId: sessionData.session?.user?.id,
        userEmail: sessionData.session?.user?.email,
        sessionError: sessionError?.message
      })

      if (sessionError) {
        info.authError = sessionError.message
      } else {
        info.session = sessionData.session
        info.user = sessionData.session?.user
      }

      // If we have a user, try to get their profile
      if (info.user) {
        console.log('👤 DEBUG: Fetching user profile...')
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', info.user.id)
          .single()

        console.log('📊 DEBUG: Profile result:', { 
          profileData,
          profileError: profileError?.message,
          errorCode: profileError?.code
        })

        if (profileError) {
          info.profileError = profileError.message
        } else {
          info.profile = profileData
        }
      }

    } catch (error) {
      console.error('💥 DEBUG: Unexpected error:', error)
      info.authError = error instanceof Error ? error.message : 'Unknown error'
    }

    console.log('🏁 DEBUG: Auth debug check completed:', info)
    setDebugInfo(info)
    setLoading(false)
  }

  const createTestProfile = async () => {
    if (!debugInfo?.user) return

    console.log('🔧 DEBUG: Creating test profile...')
    
    try {
      const response = await fetch('/api/auth/create-profile', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: debugInfo.user.id,
          email: debugInfo.user.email,
          full_name: debugInfo.user.user_metadata?.full_name || 'Test User',
          phone: debugInfo.user.user_metadata?.phone || null,
          role: debugInfo.user.user_metadata?.role || 'artisan'
        })
      })

      const result = await response.json()
      console.log('📊 DEBUG: Test profile creation result:', result)
      
      // Refresh debug info
      await fetchDebugInfo()
    } catch (error) {
      console.error('💥 DEBUG: Test profile creation failed:', error)
    }
  }

  useEffect(() => {
    fetchDebugInfo()
  }, [])

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Authentication Debug</h1>
            <p className="text-muted-foreground">
              Debug authentication and profile issues
            </p>
          </div>
          <Button onClick={fetchDebugInfo} disabled={loading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        {debugInfo && (
          <div className="grid gap-6">
            {/* Session Info */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Session Information
                </CardTitle>
                <CardDescription>
                  Current authentication session details
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-2">
                  <Badge variant={debugInfo.session ? "default" : "destructive"}>
                    {debugInfo.session ? "Active Session" : "No Session"}
                  </Badge>
                  {debugInfo.authError && (
                    <Badge variant="destructive">
                      <AlertTriangle className="h-3 w-3 mr-1" />
                      Auth Error
                    </Badge>
                  )}
                </div>
                
                {debugInfo.authError && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                    <p className="text-red-800 text-sm font-medium">Auth Error:</p>
                    <p className="text-red-700 text-sm">{debugInfo.authError}</p>
                  </div>
                )}

                {debugInfo.session && (
                  <div className="space-y-2">
                    <p><strong>Access Token:</strong> {debugInfo.session.access_token ? '✅ Present' : '❌ Missing'}</p>
                    <p><strong>Expires At:</strong> {debugInfo.session.expires_at ? new Date(debugInfo.session.expires_at * 1000).toLocaleString() : 'N/A'}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* User Info */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  User Information
                </CardTitle>
                <CardDescription>
                  Current user details from authentication
                </CardDescription>
              </CardHeader>
              <CardContent>
                {debugInfo.user ? (
                  <div className="space-y-2">
                    <p><strong>ID:</strong> <code className="bg-gray-100 px-2 py-1 rounded text-sm">{debugInfo.user.id}</code></p>
                    <p><strong>Email:</strong> {debugInfo.user.email}</p>
                    <p><strong>Email Confirmed:</strong> {debugInfo.user.email_confirmed_at ? '✅ Yes' : '❌ No'}</p>
                    <p><strong>Created:</strong> {new Date(debugInfo.user.created_at).toLocaleString()}</p>
                    
                    <Separator className="my-3" />
                    
                    <p><strong>User Metadata:</strong></p>
                    <pre className="bg-gray-100 p-3 rounded text-sm overflow-auto">
                      {JSON.stringify(debugInfo.user.user_metadata, null, 2)}
                    </pre>
                  </div>
                ) : (
                  <p className="text-muted-foreground">No user data available</p>
                )}
              </CardContent>
            </Card>

            {/* Profile Info */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="h-5 w-5" />
                  Profile Information
                </CardTitle>
                <CardDescription>
                  User profile from database
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-2">
                  <Badge variant={debugInfo.profile ? "default" : "destructive"}>
                    {debugInfo.profile ? "Profile Found" : "No Profile"}
                  </Badge>
                  {debugInfo.profileError && (
                    <Badge variant="destructive">
                      <AlertTriangle className="h-3 w-3 mr-1" />
                      Profile Error
                    </Badge>
                  )}
                </div>

                {debugInfo.profileError && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                    <p className="text-red-800 text-sm font-medium">Profile Error:</p>
                    <p className="text-red-700 text-sm">{debugInfo.profileError}</p>
                  </div>
                )}

                {debugInfo.profile ? (
                  <div className="space-y-2">
                    <p><strong>ID:</strong> <code className="bg-gray-100 px-2 py-1 rounded text-sm">{debugInfo.profile.id}</code></p>
                    <p><strong>Email:</strong> {debugInfo.profile.email}</p>
                    <p><strong>Full Name:</strong> {debugInfo.profile.full_name || 'Not set'}</p>
                    <p><strong>Phone:</strong> {debugInfo.profile.phone || 'Not set'}</p>
                    <p><strong>Role:</strong> <Badge>{debugInfo.profile.role}</Badge></p>
                    <p><strong>Created:</strong> {new Date(debugInfo.profile.created_at).toLocaleString()}</p>
                    <p><strong>Updated:</strong> {new Date(debugInfo.profile.updated_at).toLocaleString()}</p>
                  </div>
                ) : debugInfo.user ? (
                  <div className="space-y-3">
                    <p className="text-muted-foreground">No profile found in database</p>
                    <Button onClick={createTestProfile} variant="outline">
                      Create Test Profile
                    </Button>
                  </div>
                ) : (
                  <p className="text-muted-foreground">No user logged in</p>
                )}
              </CardContent>
            </Card>

            {/* Debug Timestamp */}
            <Card>
              <CardContent className="pt-6">
                <p className="text-sm text-muted-foreground">
                  Last updated: {new Date(debugInfo.timestamp).toLocaleString()}
                </p>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}