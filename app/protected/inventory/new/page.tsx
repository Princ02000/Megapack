import { createServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { InventoryForm } from "@/components/inventory-form"

export default async function NewInventoryPage() {
  const supabase = await createServerClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  return (
    <div className="min-h-screen bg-zinc-50 py-8">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-balance text-3xl font-semibold tracking-tight text-zinc-900">Add Spare Part</h1>
          <p className="text-pretty mt-2 text-sm text-zinc-600">Add a new part to your inventory system</p>
        </div>

        <InventoryForm />
      </div>
    </div>
  )
}
