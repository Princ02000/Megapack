import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { AlertTriangle, ArrowLeft, Mail } from "lucide-react"

export default function AuthCodeError() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-2xl border-zinc-200 text-center overflow-hidden bg-white/80 backdrop-blur-sm">
        <CardHeader className="space-y-4 pb-8 border-b border-zinc-100 bg-gradient-to-r from-red-50 to-orange-50">
          <div className="flex justify-center mb-2">
            <div className="bg-gradient-to-br from-red-500 to-orange-500 rounded-full p-4 shadow-2xl">
              <AlertTriangle className="h-12 w-12 text-white" />
            </div>
          </div>
          <div>
            <CardTitle className="text-2xl font-black text-zinc-900 tracking-tight">VERIFICATION ERROR</CardTitle>
            <CardDescription className="text-zinc-600 font-medium">
              There was a problem verifying your email
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="pt-8 pb-8 space-y-6">
          <div className="bg-red-50 rounded-xl p-4 border border-red-200">
            <p className="text-sm text-red-800 font-medium mb-2">
              Email verification failed
            </p>
            <p className="text-sm text-red-700">
              The verification link may have expired or been used already.
            </p>
          </div>

          <div className="bg-zinc-50 rounded-xl p-4 border border-zinc-200">
            <h4 className="font-bold text-zinc-900 mb-2">What to do next:</h4>
            <ul className="text-sm text-zinc-600 space-y-1 text-left">
              <li>• Try logging in with your credentials</li>
              <li>• Request a new verification email</li>
              <li>• Contact support if the problem persists</li>
            </ul>
          </div>

          <div className="space-y-3">
            <Button asChild className="w-full bg-gradient-to-r from-zinc-900 to-zinc-700 text-white hover:from-zinc-800 hover:to-zinc-600 h-12 font-bold shadow-lg">
              <Link href="/auth/login" className="flex items-center justify-center gap-2">
                <ArrowLeft className="h-4 w-4" />
                Back to Login
              </Link>
            </Button>
            
            <Button asChild variant="outline" className="w-full border-zinc-300 hover:bg-zinc-50 h-11 font-semibold">
              <Link href="/auth/sign-up" className="flex items-center justify-center gap-2">
                <Mail className="h-4 w-4" />
                Register Again
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}