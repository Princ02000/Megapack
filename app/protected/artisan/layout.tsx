import { createServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { ArtisanSidebar } from "@/components/sidebars/artisan-sidebar"

export default async function ArtisanLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createServerClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: profile } = await supabase.from("profiles").select("role, approval_status").eq("id", user.id).single()

  if (profile?.role !== "artisan") {
    redirect("/protected/dashboard")
  }

  if (profile?.approval_status !== "approved") {
    redirect("/auth/pending-approval")
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      <ArtisanSidebar />
      <main className="lg:pl-72 w-full">
        {children}
      </main>
    </div>
  )
}