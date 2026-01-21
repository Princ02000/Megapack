import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  const { id } = await params
  const supabase = await createClient()

  // Fetch full job data with steps and machine info
  const { data: job } = await supabase
    .from("jobs")
    .select("*, machines(*), job_steps(*), profiles!assigned_to(full_name)")
    .eq("id", id)
    .single()

  if (!job) {
    return new NextResponse("Job not found", { status: 404 })
  }

  // In a real production app, we would use a library like 'jspdf' or 'react-pdf/renderer'
  // to generate a high-quality PDF. For this enterprise demo, we provide a structured
  // response that would be consumed by a PDF generation service.

  const reportData = {
    header: {
      company: "MegaPack Industrial",
      report_type: "Digital Job Card Summary",
      timestamp: new Date().toISOString(),
      job_ref: job.id.slice(0, 8).toUpperCase(),
    },
    job_details: {
      title: job.title,
      description: job.description,
      status: job.status,
      assigned_to: job.profiles?.full_name,
      machine: job.machines?.name,
      serial_number: job.machines?.serial_number,
    },
    execution_steps: job.job_steps.map((step: any) => ({
      task: step.title,
      completed: step.is_completed,
      timestamp: step.completed_at,
      proof_image: step.image_url,
      notes: step.notes,
    })),
  }

  return NextResponse.json(reportData)
}
