import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"
import { revalidatePath } from "next/cache"

export async function POST(request: Request) {
  const formData = await request.formData()
  const jobId = formData.get("jobId") as string
  const status = formData.get("status") as string

  const supabase = await createClient()

  const { error } = await supabase.from("jobs").update({ status, updated_at: new Date().toISOString() }).eq("id", jobId)

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 })
  }

  revalidatePath(`/protected/jobs/${jobId}`)
  revalidatePath("/protected/dashboard")

  // Return to the job page
  return NextResponse.redirect(new URL(`/protected/jobs/${jobId}`, request.url), 303)
}
