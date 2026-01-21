import type React from "react"
import { createServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { WorkerSidebar } from "@/components/sidebars/worker-sidebar"

export default async function WorkerLayout({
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

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, approval_status")
    .eq("id", user.id)
    .single()

  if (profile?.role !== "worker") {
    redirect("/protected/dashboard")
  }

  if (profile?.approval_status !== "approved") {
    redirect("/auth/pending-approval")
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      <WorkerSidebar />
      <main className="lg:pl-72 w-full">
        {children}
      </main>
    </div>
  )
}