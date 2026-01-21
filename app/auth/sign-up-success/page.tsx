"use client"

import { motion } from "framer-motion"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { CheckCircle, Clock, Shield, ArrowLeft } from "lucide-react"
import Link from "next/link"

export default function SignUpSuccessPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ duration: 0.6 }}
        className="w-full max-w-md"
      >
        <Card className="shadow-2xl border-zinc-200 overflow-hidden bg-white/90 backdrop-blur-sm">
          <CardHeader className="text-center pb-8 border-b border-zinc-100 bg-gradient-to-r from-green-50 to-emerald-50">
            <div className="flex justify-center mb-4">
              <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-full p-4 shadow-lg">
                <CheckCircle className="h-12 w-12 text-white" />
              </div>
            </div>
            <CardTitle className="text-2xl font-black text-zinc-900 tracking-tight">
              Registration Successful!
            </CardTitle>
            <CardDescription className="text-zinc-600 font-medium">
              Your account has been created and is pending approval
            </CardDescription>
          </CardHeader>
          
          <CardContent className="pt-8 space-y-6">
            <div className="space-y-4">
              <div className="flex items-start gap-4 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                <div className="bg-amber-100 rounded-full p-2 mt-1">
                  <Clock className="h-5 w-5 text-amber-600" />
                </div>
                <div className="space-y-2">
                  <h3 className="font-bold text-amber-900">Awaiting Admin Approval</h3>
                  <p className="text-sm text-amber-800">
                    Your account is currently under review by our administrators. This process typically takes 1-2 business days.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="bg-blue-100 rounded-full p-2 mt-1">
                  <Shield className="h-5 w-5 text-blue-600" />
                </div>
                <div className="space-y-2">
                  <h3 className="font-bold text-blue-900">Security Review Process</h3>
                  <p className="text-sm text-blue-800">
                    Our administrators will verify your employee ID and contact information to ensure system security.
                  </p>
                </div>
              </div>

              <div className="bg-zinc-50 border border-zinc-200 rounded-lg p-4">
                <h3 className="font-bold text-zinc-900 mb-3">What happens next?</h3>
                <ul className="space-y-2 text-sm text-zinc-700">
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-zinc-400 rounded-full"></div>
                    Admin reviews your registration details
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-zinc-400 rounded-full"></div>
                    Employee ID and information verification
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-zinc-400 rounded-full"></div>
                    Account approval or request for additional info
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-zinc-400 rounded-full"></div>
                    Notification sent when account is ready
                  </li>
                </ul>
              </div>

              <div className="text-center space-y-4">
                <p className="text-sm text-zinc-600">
                  You'll receive a notification once your account is approved and ready to use.
                </p>
                
                <div className="space-y-3">
                  <Link href="/auth/login">
                    <Button 
                      variant="outline" 
                      className="w-full border-zinc-300 hover:bg-zinc-50"
                    >
                      <ArrowLeft className="h-4 w-4 mr-2" />
                      Back to Login
                    </Button>
                  </Link>
                  
                  <p className="text-xs text-zinc-500">
                    Questions? Contact your supervisor or system administrator
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}