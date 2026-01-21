"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import Link from "next/link"
import { motion } from "framer-motion"
import { Factory, Loader2, Shield, Hammer, BookOpen } from "lucide-react"
import { toast } from "sonner"

// Type definitions for login data
interface ProfileData {
  email: string | null
  approval_status: string
}

interface RpcLoginResult {
  user_email: string | null
  approval_status: string
  user_id: string
}

export default function LoginPage() {
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [jobCode, setJobCode] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [showJobCode, setShowJobCode] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    console.log('🔐 LOGIN ATTEMPT STARTED')
    console.log('👤 Username:', username)
    console.log('🔑 Password length:', password.length)
    console.log('📱 Job code provided:', jobCode || 'None')
    console.log('🌐 Supabase URL:', process.env.NEXT_PUBLIC_SUPABASE_URL)
    console.log('🔑 Supabase Key exists:', !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)

    try {
      // First, get the user's email from their username
      console.log('🔍 Looking up user by username...')
      console.log('📋 Query details:', {
        table: 'profiles',
        select: 'email, approval_status',
        filter: `username = ${username}`
      })
      
      // Try direct query first, fallback to RPC if RLS blocks it
      let profileData: ProfileData | null = null
      let profileError: any = null
      
      try {
        const result = await supabase
          .from("profiles")
          .select("email, approval_status")
          .eq("username", username)
          .single()
        
        profileData = result.data
        profileError = result.error
        
        // If we get RLS recursion error, try the RPC function
        if (profileError && profileError.code === '42P17') {
          console.log('🔄 RLS recursion detected, trying RPC function...')
          const rpcResult = await supabase
            .rpc('get_user_login_info', { lookup_username: username })
            .single()
          
          if (rpcResult.data && typeof rpcResult.data === 'object') {
            // Type-safe access to RPC result
            const rpcData = rpcResult.data as RpcLoginResult
            profileData = {
              email: rpcData.user_email || null,
              approval_status: rpcData.approval_status || 'pending'
            }
            profileError = rpcResult.error
          } else {
            console.error('RPC function returned unexpected data format:', rpcResult.data)
          }
        }
      } catch (err) {
        console.error('Error in profile lookup:', err)
        profileError = err
      }

      console.log('📊 Username lookup result:', { 
        profileData, 
        profileError: profileError?.message,
        profileErrorCode: profileError?.code,
        profileErrorDetails: profileError?.details,
        profileErrorHint: profileError?.hint
      })

      // Additional debugging for RLS issues
      if (profileError) {
        console.error('🚨 Profile lookup error details:', {
          message: profileError.message,
          code: profileError.code,
          details: profileError.details,
          hint: profileError.hint,
          fullError: profileError
        })
      }

      if (profileError || !profileData) {
        console.error('❌ Username not found')
        console.error('🔍 Detailed error analysis:', {
          hasError: !!profileError,
          hasData: !!profileData,
          errorType: profileError?.code,
          possibleCauses: [
            'User does not exist in profiles table',
            'RLS policy blocking access',
            'Database connection issue',
            'Username case sensitivity'
          ]
        })
        
        setError("Invalid username or password")
        toast.error("Login failed", { description: "Invalid username or password" })
        setLoading(false)
        return
      }

      console.log('✅ User found successfully')
      console.log('📧 User email:', profileData.email)
      console.log('✅ Approval status:', profileData.approval_status)

      // Check if user is approved
      if (profileData.approval_status !== 'approved') {
        console.error('❌ User not approved')
        console.log('📊 User approval details:', {
          currentStatus: profileData.approval_status,
          requiredStatus: 'approved',
          statusMatch: profileData.approval_status === 'approved'
        })
        
        let message = "Your account is pending approval"
        if (profileData.approval_status === 'rejected') {
          message = "Your account has been rejected. Please contact an administrator."
        }
        setError(message)
        toast.error("Account not approved", { description: message })
        setLoading(false)
        return
      }

      console.log('✅ User is approved, proceeding with authentication')
      console.log('🚀 Attempting Supabase authentication...')
      console.log('📧 Using email for auth:', profileData.email)
      
      const authStartTime = Date.now()
      const { data, error } = await supabase.auth.signInWithPassword({
        email: profileData.email!,
        password,
      })
      const authEndTime = Date.now()

      console.log('🔍 Auth response:', { 
        success: !error, 
        userId: data?.user?.id,
        userEmail: data?.user?.email,
        userMetadata: data?.user?.user_metadata,
        authDuration: `${authEndTime - authStartTime}ms`,
        error: error?.message,
        errorCode: error?.code || 'none'
      })

      if (error) {
        console.error('❌ Authentication failed:', error)
        console.error('🔍 Auth error details:', {
          message: error.message,
          code: error.code || 'unknown',
          status: error.status || 'unknown'
        })
        
        // Simple error handling - no email confirmation needed
        if (error.message.includes('Invalid login credentials') || error.message.includes('Email not confirmed')) {
          setError("Invalid username or password")
          toast.error("Login failed", { description: "Please check your credentials" })
        } else {
          setError("Login failed. Please try again.")
          toast.error("Login failed", { description: error.message })
        }
        
        setLoading(false)
        return
      }

      console.log('✅ Authentication successful!')
      console.log('👤 Authenticated user:', {
        id: data.user.id,
        email: data.user.email,
        emailConfirmed: data.user.email_confirmed_at,
        lastSignIn: data.user.last_sign_in_at
      })

      // Get user profile to determine role
      console.log('👤 PROFILE LOOKUP STARTED')
      console.log('🆔 User ID:', data.user.id)
      
      const profileLookupStart = Date.now()
      const { data: profile, error: profileLookupError } = await supabase
        .from("profiles")
        .select("role, username")
        .eq("id", data.user.id)
        .single()
      const profileLookupEnd = Date.now()

      console.log('📊 Profile lookup result:', { 
        profile, 
        profileLookupError: profileLookupError?.message,
        lookupDuration: `${profileLookupEnd - profileLookupStart}ms`,
        errorCode: profileLookupError?.code || 'none'
      })

      if (profileLookupError || !profile) {
        console.error('❌ Profile lookup failed')
        console.error('🔍 Profile error details:', {
          hasError: !!profileLookupError,
          hasProfile: !!profile,
          userId: data.user.id,
          errorMessage: profileLookupError?.message,
          errorCode: profileLookupError?.code
        })
        setError("Unable to access your profile. Please contact administrator.")
        toast.error("Profile access failed", { 
          description: "Please contact support" 
        })
        setLoading(false)
        return
      }

      console.log('✅ Profile lookup successful')
      console.log('🎯 ROLE-BASED PROCESSING STARTED')
      console.log('👤 User role:', profile.role)
      console.log('👤 Username:', profile.username)
      
      // For artisans, validate job code if provided
      if (profile.role === "artisan" && jobCode) {
        console.log('🔧 ARTISAN JOB CODE VALIDATION')
        console.log('📋 Job code to validate:', jobCode)
        console.log('🆔 Artisan ID:', data.user.id)
        
        const { data: jobData, error: jobError } = await supabase
          .from("jobs")
          .select("id, job_code, status, assigned_to")
          .eq("job_code", jobCode)
          .eq("assigned_to", data.user.id)
          .eq("status", "assigned")
          .single()

        console.log('📊 Job validation result:', { 
          jobData, 
          jobError: jobError?.message,
          errorCode: jobError?.code 
        })

        if (jobError || !jobData) {
          console.error('❌ Job code validation failed')
          setError("Invalid job code or job not assigned to you")
          toast.error("Job code validation failed", { 
            description: "Please check your job code and try again" 
          })
          setLoading(false)
          return
        }

        // Job code is valid, store it for the session
        console.log('✅ Job code validated successfully')
        sessionStorage.setItem("current_job_code", jobCode)
        toast.success("Job code validated successfully!")
      }

      // Role-based redirection
      console.log('🚀 REDIRECTING BASED ON ROLE:', profile.role)
      switch (profile.role) {
        case "admin":
          console.log('👑 Redirecting to admin dashboard')
          toast.success(`Welcome, ${profile.username}!`)
          router.push("/protected/admin")
          break
        case "production":
          console.log('🏭 Redirecting to production dashboard')
          toast.success(`Welcome, ${profile.username}!`)
          router.push("/protected/production")
          break
        case "artisan":
          console.log('🔧 Redirecting to artisan dashboard')
          toast.success(`Welcome, ${profile.username}!`)
          router.push("/protected/artisan")
          break
        case "engineering_clerk":
          console.log('📋 Redirecting to engineering clerk dashboard')
          toast.success(`Welcome, ${profile.username}!`)
          router.push("/protected/engineering_clerk")
          break
        default:
          console.log('❓ Unknown role, redirecting to default dashboard')
          router.push("/protected/dashboard")
      }
      router.refresh()
    } catch (err) {
      console.error('💥 UNEXPECTED LOGIN ERROR:', err)
      console.error('Error details:', {
        message: err instanceof Error ? err.message : 'Unknown error',
        stack: err instanceof Error ? err.stack : undefined,
        type: typeof err,
        name: err instanceof Error ? err.name : 'Unknown',
        fullError: err
      })
      
      // Additional debugging info
      console.log('🔍 Debug info at error:', {
        username,
        passwordLength: password.length,
        hasJobCode: !!jobCode,
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent,
        url: window.location.href
      })
      
      setError("An unexpected error occurred")
      setLoading(false)
    }

    console.log('🏁 LOGIN ATTEMPT COMPLETED')
  }

  const roleIcons = {
    admin: { icon: Shield, color: "text-red-600", bg: "bg-red-100" },
    production: { icon: Factory, color: "text-blue-600", bg: "bg-blue-100" },
    artisan: { icon: Hammer, color: "text-orange-600", bg: "bg-orange-100" },
    engineering_clerk: { icon: BookOpen, color: "text-purple-600", bg: "bg-purple-100" }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-6xl grid lg:grid-cols-2 gap-8 items-center">
        {/* Left Side - Branding */}
        <motion.div 
          initial={{ opacity: 0, x: -50 }} 
          animate={{ opacity: 1, x: 0 }} 
          transition={{ duration: 0.6 }}
          className="hidden lg:block space-y-8"
        >
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-zinc-900 to-zinc-700 rounded-2xl p-4 shadow-2xl">
                <Factory className="h-12 w-12 text-white" />
              </div>
              <div>
                <h1 className="text-5xl font-black text-zinc-900 tracking-tighter">MEGA PAK</h1>
                <p className="text-xl text-zinc-600 font-semibold">Zimbabwe Job Card System</p>
              </div>
            </div>
            <p className="text-lg text-zinc-700 leading-relaxed max-w-lg">
              Professional job card management for Mega Pak Zimbabwe production teams, artisans, and engineering departments.
            </p>
          </div>

          {/* Role Overview */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-zinc-900">System Roles</h3>
            <div className="grid grid-cols-2 gap-3">
              {Object.entries(roleIcons).map(([role, config]) => {
                const Icon = config.icon
                return (
                  <div key={role} className="flex items-center gap-3 p-3 rounded-xl bg-white/50 border border-zinc-200">
                    <div className={`p-2 rounded-lg ${config.bg}`}>
                      <Icon className={`h-5 w-5 ${config.color}`} />
                    </div>
                    <div>
                      <p className="font-semibold text-zinc-900 capitalize">
                        {role.replace('_', ' ')}
                      </p>
                      <p className="text-xs text-zinc-500">
                        {role === 'admin' && 'System Control'}
                        {role === 'production' && 'Job Creation'}
                        {role === 'artisan' && 'Field Work'}
                        {role === 'engineering_clerk' && 'Reporting'}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </motion.div>

        {/* Right Side - Login Form */}
        <motion.div 
          initial={{ opacity: 0, x: 50 }} 
          animate={{ opacity: 1, x: 0 }} 
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <Card className="w-full max-w-md mx-auto shadow-2xl border-zinc-200 overflow-hidden bg-white/80 backdrop-blur-sm">
            <CardHeader className="space-y-3 text-center pb-8 border-b border-zinc-100 bg-gradient-to-r from-zinc-50 to-zinc-100">
              <div className="flex justify-center mb-2">
                <div className="bg-gradient-to-br from-zinc-900 to-zinc-700 rounded-xl p-3 shadow-lg">
                  <Factory className="h-8 w-8 text-white" />
                </div>
              </div>
              <div>
                <CardTitle className="text-2xl font-black text-zinc-900 tracking-tight">SYSTEM LOGIN</CardTitle>
                <CardDescription className="text-zinc-600 font-medium">
                  Access your job management console
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="pt-8 space-y-6">
              <form onSubmit={handleLogin} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="username" className="text-zinc-700 font-semibold">
                    Username
                  </Label>
                  <Input
                    id="username"
                    type="text"
                    placeholder="your_username"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="bg-white/80 border-zinc-300 h-12 focus:ring-2 focus:ring-zinc-900 focus:border-zinc-900 transition-all"
                  />
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password" className="text-zinc-700 font-semibold">
                      Password
                    </Label>
                    <Link
                      href="/auth/forgot-password"
                      className="text-xs font-semibold text-zinc-500 hover:text-zinc-900 transition-colors"
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <Input
                    id="password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="bg-white/80 border-zinc-300 h-12 focus:ring-2 focus:ring-zinc-900 focus:border-zinc-900 transition-all"
                  />
                </div>

                {/* Job Code Section for Artisans */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-zinc-700 font-semibold">
                      Job Code (Optional)
                    </Label>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowJobCode(!showJobCode)}
                      className="text-xs font-semibold text-zinc-500 hover:text-zinc-900"
                    >
                      {showJobCode ? 'Hide' : 'Show'} Job Code
                    </Button>
                  </div>
                  
                  {showJobCode && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                    >
                      <Input
                        id="jobCode"
                        placeholder="JOB-XXXXXX-XXX"
                        value={jobCode}
                        onChange={(e) => setJobCode(e.target.value.toUpperCase())}
                        className="bg-orange-50 border-orange-200 h-12 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all"
                      />
                      <p className="text-xs text-orange-600 mt-1 font-medium">
                        Enter job code received via SMS (for artisans)
                      </p>
                    </motion.div>
                  )}
                </div>

                {error && (
                  <Alert
                    variant="destructive"
                    className="bg-red-50 text-red-900 border-red-200 animate-in fade-in slide-in-from-top-1"
                  >
                    <AlertDescription className="font-medium text-sm">{error}</AlertDescription>
                  </Alert>
                )}
                
                <Button
                  type="submit"
                  className="w-full bg-gradient-to-r from-zinc-900 to-zinc-700 text-white hover:from-zinc-800 hover:to-zinc-600 h-12 font-bold shadow-lg active:scale-[0.98] transition-all"
                  disabled={loading}
                >
                  {loading ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <>
                      <Shield className="h-5 w-5 mr-2" />
                      Access System
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
            <CardFooter className="flex flex-col space-y-4 pt-0 pb-8 text-center bg-zinc-50/50">
              <div className="text-sm text-zinc-600 font-medium">
                Need an account?{" "}
                <Link
                  href="/auth/sign-up"
                  className="text-zinc-900 font-bold hover:underline decoration-zinc-900 underline-offset-4"
                >
                  Register as Artisan
                </Link>
              </div>
              <div className="text-xs text-zinc-500">
                Admin and Production accounts are created by system administrators
              </div>
            </CardFooter>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}
