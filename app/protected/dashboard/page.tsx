import { createServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"

export default async function DashboardPage() {
  const supabase = await createServerClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()

  // Redirect to role-specific dashboard
  if (profile?.role === "admin") {
    redirect("/protected/admin")
  } else if (profile?.role === "production") {
    redirect("/protected/production")
  } else if (profile?.role === "artisan") {
    redirect("/protected/artisan")
  } else if (profile?.role === "engineering_clerk") {
    redirect("/protected/engineering_clerk")
  } else {
    // Fallback for unknown roles
    redirect("/auth/login")
  }
}
