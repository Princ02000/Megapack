import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { InspectionForm } from "@/components/inspection-form"

export default async function NewInspectionPage() {
  const supabase = await createClient()

  const { data: machines } = await supabase.from("machines").select("id, name, serial_number")

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  return (
    <div className="flex flex-col gap-8 p-4 md:p-8 max-w-3xl mx-auto">
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900">New Inspection</h1>
        <p className="text-zinc-500">Perform a checklist-based safety or maintenance inspection.</p>
      </header>

      <InspectionForm machines={machines || []} userId={user.id} />
    </div>
  )
}
