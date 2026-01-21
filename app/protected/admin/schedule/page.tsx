import { createServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { 
  Calendar, 
  Plus,
  Clock,
  Users,
  Briefcase
} from "lucide-react"

export default async function AdminSchedulePage() {
  const supabase = await createServerClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  if (profile?.role !== "admin") {
    redirect("/protected/dashboard")
  }

  return (
    <div className="flex flex-col gap-8 p-4 md:p-8 max-w-7xl mx-auto w-full">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 flex items-center gap-3">
            <Calendar className="h-8 w-8 text-red-600" />
            Master Schedule
          </h1>
          <p className="text-zinc-500">
            System-wide scheduling and resource planning
          </p>
        </div>
        <Button className="bg-red-600 hover:bg-red-700">
          <Plus className="mr-2 h-4 w-4" />
          Create Schedule
        </Button>
      </header>

      <Card className="border-zinc-200">
        <CardContent className="flex flex-col items-center justify-center py-12 gap-4">
          <div className="p-4 bg-red-100 rounded-full">
            <Calendar className="h-8 w-8 text-red-600" />
          </div>
          <div className="text-center">
            <h3 className="font-semibold text-zinc-900">Master Schedule</h3>
            <p className="text-sm text-zinc-500 mt-1">Advanced scheduling features coming soon</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}