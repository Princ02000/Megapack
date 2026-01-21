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
import { Loader2, Hammer, Factory, Phone, User, Mail, Lock, Shield } from "lucide-react"
import { toast } from "sonner"

import { UsernameChecker } from "@/components/username-checker"

export default function SignUpPage() {
  const [username, setUsername] = useState("")
  const [employeeId, setEmployeeId] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [fullName, setFullName] = useState("")
  const [phoneNumber, setPhoneNumber] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [usernameAvailable, setUsernameAvailable] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  async function handleSignUp(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    console.log('📝 SIGNUP ATTEMPT STARTED')
    console.log('👤 Username:', username)
    console.log('🆔 Employee ID:', employeeId)
    console.log('📧 Email:', email)
    console.log('👤 Full name:', fullName)
    console.log('📱 Phone:', phoneNumber)
    console.log('🔑 Password length:', password.length)

    // Validate passwords match
    if (password !== confirmPassword) {
      console.error('❌ Password validation failed: passwords do not match')
      setError("Passwords do not match")
      setLoading(false)
      return
    }

    // Validate password strength
    if (password.length < 8) {
      console.error('❌ Password validation failed: too short')
      setError("Password must be at least 8 characters long")
      setLoading(false)
      return
    }

    // Validate username format
    if (!username.match(/^[a-zA-Z0-9_]{3,20}$/)) {
      console.error('❌ Username validation failed: invalid format')
      setError("Username must be 3-20 characters and contain only letters, numbers, and underscores")
      setLoading(false)
      return
    }

    // Check if username is available
    if (!usernameAvailable) {
      console.error('❌ Username not available')
      setError("Please choose an available username")
      setLoading(false)
      return
    }

    console.log('✅ Client-side validation passed')
    console.log('🚀 Attempting Supabase signup...')

    // For username-based auth, we need to handle email properly
    // If no email provided, we'll use the company domain as placeholder
    let signupEmail = email;
    if (!email || email.trim() === '') {
      // Simple placeholder using company domain
      signupEmail = `${username}@megapak.co.zw`;
    }

    // For username-based auth, we don't need email confirmation
    // Admin approval is our security mechanism
    const signupData = {
      email: signupEmail,
      password,
      options: {
        emailRedirectTo: process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL || `${window.location.origin}/auth/callback`,
        data: {
          username: username,
          employee_id: employeeId,
          email: email || null, // Store the actual email (or null) in metadata
          full_name: fullName,
          phone_number: phoneNumber,
          role: "artisan",
        },
      },
    }

    console.log('📤 Signup data:', {
      email: signupData.email,
      passwordLength: signupData.password.length,
      redirectTo: signupData.options.emailRedirectTo,
      metadata: signupData.options.data,
      isTemporaryEmail: !email || email.trim() === ''
    })

    const { data, error } = await supabase.auth.signUp(signupData)

    console.log('📊 Signup response:', { 
      success: !error, 
      error: error?.message,
      errorCode: error?.code,
      user: data?.user?.id,
      session: !!data?.session
    })

    if (error) {
      console.error('❌ Signup failed:', error)
      
      // Provide more specific error messages
      let errorMessage = error.message;
      if (error.message.includes('Email address') && error.message.includes('invalid')) {
        errorMessage = `Email validation failed. ${!email ? 'Using temporary email format.' : 'Please check your email address.'} Error: ${error.message}`;
      }
      
      setError(errorMessage)
      toast.error("Registration failed", { description: errorMessage })
      setLoading(false)
    } else {
      console.log('✅ Signup successful!')
      
      // Check if profile was created
      if (data?.user?.id) {
        console.log('🔍 Checking if profile was created...')
        
        // Wait a moment for the trigger to execute
        setTimeout(async () => {
          const { data: profile, error: profileError } = await supabase
            .from('profiles')
            .select('id, username, approval_status')
            .eq('id', data.user.id)
            .single()
          
          console.log('👤 Profile check:', { profile, profileError })
        }, 1000)
      }
      
      toast.success("Account created successfully", { 
        description: "Your account is pending admin approval. You'll be notified once approved." 
      })
      router.push("/auth/sign-up-success")
    }

    console.log('🏁 SIGNUP ATTEMPT COMPLETED')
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
              <div className="bg-gradient-to-br from-orange-600 to-orange-500 rounded-2xl p-4 shadow-2xl">
                <Hammer className="h-12 w-12 text-white" />
              </div>
              <div>
                <h1 className="text-5xl font-black text-zinc-900 tracking-tighter">ARTISAN</h1>
                <p className="text-xl text-zinc-600 font-semibold">Registration Portal</p>
              </div>
            </div>
            <p className="text-lg text-zinc-700 leading-relaxed max-w-lg">
              Join the Mega Pak Zimbabwe workforce as a skilled artisan. Receive job assignments via SMS and manage your work through our digital platform.
            </p>
          </div>

          {/* Artisan Benefits */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-zinc-900">Artisan Benefits</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-orange-50 border border-orange-200">
                <div className="p-2 rounded-lg bg-orange-100">
                  <Phone className="h-5 w-5 text-orange-600" />
                </div>
                <div>
                  <p className="font-semibold text-zinc-900">SMS Job Notifications</p>
                  <p className="text-xs text-zinc-500">Receive job codes instantly</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-xl bg-blue-50 border border-blue-200">
                <div className="p-2 rounded-lg bg-blue-100">
                  <Factory className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="font-semibold text-zinc-900">Digital Work Logging</p>
                  <p className="text-xs text-zinc-500">Track time and document work</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-xl bg-green-50 border border-green-200">
                <div className="p-2 rounded-lg bg-green-100">
                  <Hammer className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="font-semibold text-zinc-900">Professional Growth</p>
                  <p className="text-xs text-zinc-500">Build your work history</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Right Side - Registration Form */}
        <motion.div 
          initial={{ opacity: 0, x: 50 }} 
          animate={{ opacity: 1, x: 0 }} 
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <Card className="w-full max-w-md mx-auto shadow-2xl border-zinc-200 overflow-hidden bg-white/80 backdrop-blur-sm">
            <CardHeader className="space-y-3 text-center pb-8 border-b border-zinc-100 bg-gradient-to-r from-orange-50 to-orange-100">
              <div className="flex justify-center mb-2">
                <div className="bg-gradient-to-br from-orange-600 to-orange-500 rounded-xl p-3 shadow-lg">
                  <Hammer className="h-8 w-8 text-white" />
                </div>
              </div>
              <div>
                <CardTitle className="text-2xl font-black text-zinc-900 tracking-tight">ARTISAN REGISTRATION</CardTitle>
                <CardDescription className="text-zinc-600 font-medium">
                  Create your professional account
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="pt-8 space-y-6">
              <form onSubmit={handleSignUp} className="space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="username" className="text-zinc-700 font-semibold flex items-center gap-2">
                      <User className="h-4 w-4" />
                      Username
                    </Label>
                    <Input
                      id="username"
                      placeholder="john_doe"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                      className="bg-white/80 border-zinc-300 h-11 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all"
                    />
                    <UsernameChecker 
                      username={username} 
                      onAvailabilityChange={setUsernameAvailable}
                    />
                    <p className="text-xs text-orange-600 font-medium">
                      3-20 characters, letters, numbers, and underscores only
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="employeeId" className="text-zinc-700 font-semibold">
                      Employee ID
                    </Label>
                    <Input
                      id="employeeId"
                      placeholder="EMP001"
                      required
                      value={employeeId}
                      onChange={(e) => setEmployeeId(e.target.value.toUpperCase())}
                      className="bg-white/80 border-zinc-300 h-11 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="fullName" className="text-zinc-700 font-semibold">
                    Full Name
                  </Label>
                  <Input
                    id="fullName"
                    placeholder="John Doe"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="bg-white/80 border-zinc-300 h-11 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email" className="text-zinc-700 font-semibold flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    Email (Optional)
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="john.doe@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="bg-white/80 border-zinc-300 h-11 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all"
                  />
                  <p className="text-xs text-zinc-500">
                    Email is completely optional. If not provided, a placeholder email will be used for account creation. Your username is your primary identifier.
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phoneNumber" className="text-zinc-700 font-semibold flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    Phone Number
                  </Label>
                  <Input
                    id="phoneNumber"
                    type="tel"
                    placeholder="+263 77 232 2363"
                    required
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="bg-white/80 border-zinc-300 h-11 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all"
                  />
                  <p className="text-xs text-orange-600 font-medium">
                    Used for SMS job notifications
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="password" className="text-zinc-700 font-semibold flex items-center gap-2">
                      <Lock className="h-4 w-4" />
                      Password
                    </Label>
                    <Input
                      id="password"
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="bg-white/80 border-zinc-300 h-11 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword" className="text-zinc-700 font-semibold">
                      Confirm
                    </Label>
                    <Input
                      id="confirmPassword"
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="bg-white/80 border-zinc-300 h-11 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all"
                    />
                  </div>
                </div>

                <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <div className="bg-orange-100 rounded-full p-1">
                      <Shield className="h-4 w-4 text-orange-600" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-orange-900">Admin Approval Required</p>
                      <p className="text-xs text-orange-700">
                        Your account will be reviewed by an administrator before you can access the system. 
                        You'll be notified once your account is approved.
                      </p>
                    </div>
                  </div>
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
                  className="w-full bg-gradient-to-r from-orange-600 to-orange-500 text-white hover:from-orange-700 hover:to-orange-600 h-12 font-bold shadow-lg active:scale-[0.98] transition-all"
                  disabled={loading || !usernameAvailable}
                >
                  {loading ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <>
                      <Hammer className="h-5 w-5 mr-2" />
                      Register as Artisan
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
            <CardFooter className="flex flex-col space-y-4 pt-0 pb-8 text-center bg-orange-50/50">
              <div className="text-sm text-zinc-600 font-medium">
                Already have an account?{" "}
                <Link
                  href="/auth/login"
                  className="text-orange-600 font-bold hover:underline decoration-orange-600 underline-offset-4"
                >
                  Sign in with username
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
