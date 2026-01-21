"use client"

import type React from "react"

import { useState } from "react"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, ArrowLeft, Mail, Factory, CheckCircle } from "lucide-react"
import { motion } from "framer-motion"
import { toast } from "sonner"

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isSent, setIsSent] = useState(false)
  const supabase = createClient()

  async function handleReset(e: React.FormEvent) {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/reset-password`,
    })

    if (error) {
      setError(error.message)
      toast.error("Request failed", { description: error.message })
      setIsLoading(false)
    } else {
      setIsSent(true)
      toast.success("Email sent", { description: "Check your inbox for reset instructions." })
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <Card className="w-full max-w-md shadow-2xl border-zinc-200 overflow-hidden bg-white/80 backdrop-blur-sm">
          <CardHeader className="space-y-3 text-center pb-8 border-b border-zinc-100 bg-gradient-to-r from-zinc-50 to-zinc-100">
            <div className="flex justify-center mb-2">
              <div className="bg-gradient-to-br from-zinc-900 to-zinc-700 rounded-xl p-3 shadow-lg">
                {isSent ? (
                  <CheckCircle className="h-8 w-8 text-white" />
                ) : (
                  <Mail className="h-8 w-8 text-white" />
                )}
              </div>
            </div>
            <div>
              <CardTitle className="text-2xl font-black text-zinc-900 tracking-tight">
                {isSent ? "EMAIL SENT" : "FORGOT PASSWORD"}
              </CardTitle>
              <CardDescription className="text-zinc-600 font-medium">
                {isSent ? "Check your inbox for instructions" : "Enter your email to receive a reset link"}
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="pt-8 pb-6">
            {!isSent ? (
              <form onSubmit={handleReset} className="space-y-5">
                {error && (
                  <Alert variant="destructive" className="bg-red-50 text-red-900 border-red-200">
                    <AlertDescription className="font-medium text-sm">{error}</AlertDescription>
                  </Alert>
                )}
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-zinc-700 font-semibold">
                    Email Address
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="your.email@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="bg-white/80 border-zinc-300 h-12 focus:ring-2 focus:ring-zinc-900 focus:border-zinc-900 transition-all"
                  />
                </div>
                <Button 
                  type="submit" 
                  className="w-full bg-gradient-to-r from-zinc-900 to-zinc-700 text-white hover:from-zinc-800 hover:to-zinc-600 h-12 font-bold shadow-lg active:scale-[0.98] transition-all" 
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <>
                      <Mail className="h-5 w-5 mr-2" />
                      Send Reset Link
                    </>
                  )}
                </Button>
              </form>
            ) : (
              <div className="text-center space-y-6">
                <div className="bg-green-50 rounded-xl p-4 border border-green-200">
                  <p className="text-sm text-green-800 font-medium mb-2">
                    Password reset link sent!
                  </p>
                  <p className="text-sm text-green-700">
                    We've sent a password reset link to <span className="font-semibold">{email}</span>.
                  </p>
                </div>
                <div className="bg-zinc-50 rounded-xl p-4 border border-zinc-200">
                  <h4 className="font-bold text-zinc-900 mb-2">What's Next?</h4>
                  <ul className="text-sm text-zinc-600 space-y-1 text-left">
                    <li>• Check your email inbox</li>
                    <li>• Click the reset link in the email</li>
                    <li>• Create a new secure password</li>
                    <li>• Return to login with new password</li>
                  </ul>
                </div>
                <Button 
                  variant="outline" 
                  onClick={() => setIsSent(false)} 
                  className="w-full border-zinc-300 hover:bg-zinc-50 h-11 font-semibold"
                >
                  Try Different Email
                </Button>
              </div>
            )}
          </CardContent>
          <CardFooter className="flex justify-center border-t border-zinc-100 bg-zinc-50/50 pt-6 pb-6">
            <Link
              href="/auth/login"
              className="flex items-center text-sm font-semibold text-zinc-600 hover:text-zinc-900 transition-colors"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Login
            </Link>
          </CardFooter>
        </Card>
      </motion.div>
    </div>
  )
}
