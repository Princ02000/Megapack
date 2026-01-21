import { createServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { ProductionSidebar } from "@/components/sidebars/production-sidebar"

export default async function ProductionLayout({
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

  if (profile?.role !== "production") {
    redirect("/protected/dashboard")
  }

  if (profile?.approval_status !== "approved") {
    redirect("/auth/pending-approval")
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      <ProductionSidebar />
      <main className="lg:pl-72 w-full">
        {children}
      </main>
    </div>
  )
}