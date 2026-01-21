import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { revalidateTag } from "next/cache"
import { 
  Plus, 
  Send, 
  User, 
  MapPin, 
  Wrench, 
  AlertTriangle, 
  Clock, 
  Phone,
  Mail,
  IdCard,
  Hammer,
  CheckCircle,
  Info
} from "lucide-react"

export default async function NewJobPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect("/auth/login")

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()
  if (profile?.role === "worker") redirect("/protected/dashboard")

  // Fetch approved artisans to assign jobs to
  const { data: artisans, error: artisansError } = await supabase
    .from("profiles")
    .select("id, username, full_name, email, employee_id, role, approval_status, phone")
    .eq("role", "artisan")
    .eq("approval_status", "approved")
    .order("full_name")

  // Debug: Also fetch all profiles to see what's in the database
  const { data: allProfiles } = await supabase
    .from("profiles")
    .select("id, username, full_name, role, approval_status")
    .order("created_at", { ascending: false })

  // Fetch machines for better job context
  const { data: machines } = await supabase
    .from("machines")
    .select("id, name, machine_code, location, status")
    .eq("status", "operational")
    .order("name")

  async function createJob(formData: FormData) {
    "use server"
    const supabase = await createClient()
    
    // Generate unique job code
    const generateJobCode = () => {
      const prefix = "JOB"
      const timestamp = Date.now().toString().slice(-6)
      const random = Math.random().toString(36).substring(2, 5).toUpperCase()
      return `${prefix}-${timestamp}-${random}`
    }

    const title = formData.get("title") as string
    const description = formData.get("description") as string
    const assignedTo = formData.get("assignedTo") as string
    const machineId = formData.get("machineId") as string
    const machineName = formData.get("machineName") as string
    const location = formData.get("location") as string
    const priority = formData.get("priority") as string
    const jobType = formData.get("jobType") as string
    const estimatedHours = formData.get("estimatedHours") as string

    const jobCode = generateJobCode()

    const { data: job, error } = await supabase
      .from("jobs")
      .insert({
        job_code: jobCode,
        title,
        description,
        problem_description: description,
        machine_id: machineId || null,
        machine_name: machineName || "General",
        location: location || "To be determined",
        priority: priority || "medium",
        job_type: jobType || "maintenance",
        estimated_duration_hours: estimatedHours ? parseFloat(estimatedHours) : null,
        assigned_to: assignedTo,
        created_by: user!.id,
        status: "assigned"
      })
      .select()
      .single()

    if (!error && job) {
      revalidateTag("jobs")
      redirect(`/protected/jobs/${job.id}`)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <div className="bg-gradient-to-br from-blue-600 to-blue-500 rounded-2xl p-4 shadow-2xl">
              <Plus className="h-12 w-12 text-white" />
            </div>
          </div>
          <div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight">Create Digital Job Card</h1>
            <p className="text-lg text-slate-600 mt-2">Assign maintenance tasks to skilled artisans with SMS notifications</p>
          </div>
        </div>

        {/* Debug Info (only show if no artisans) */}
        {(!artisans || artisans.length === 0) && (
          <Alert className="border-amber-200 bg-amber-50">
            <Info className="h-4 w-4 text-amber-600" />
            <AlertDescription className="text-amber-800">
              <strong>Debug Info:</strong> Found {allProfiles?.length || 0} total users. 
              Artisans available: {artisans?.length || 0}. 
              {artisansError && `Error: ${artisansError.message}`}
            </AlertDescription>
          </Alert>
        )}

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Form */}
          <div className="lg:col-span-2">
            <Card className="border-slate-200 shadow-xl bg-white/80 backdrop-blur-sm">
              <CardHeader className="bg-gradient-to-r from-blue-50 to-slate-50 border-b border-slate-100">
                <CardTitle className="text-2xl font-bold text-slate-900 flex items-center gap-3">
                  <Hammer className="h-6 w-6 text-blue-600" />
                  Job Details
                </CardTitle>
                <CardDescription className="text-slate-600">
                  Fill in the job information and assign to an available artisan
                </CardDescription>
              </CardHeader>
              <CardContent className="p-8">
                <form action={createJob} className="space-y-8">
                  {/* Basic Job Info */}
                  <div className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="title" className="text-slate-700 font-semibold flex items-center gap-2">
                          <Wrench className="h-4 w-4" />
                          Job Title *
                        </Label>
                        <Input 
                          id="title" 
                          name="title" 
                          placeholder="e.g. Repair conveyor belt motor" 
                          required 
                          className="h-12 bg-white border-slate-300 focus:border-blue-500 focus:ring-blue-500"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="jobType" className="text-slate-700 font-semibold">
                          Job Type
                        </Label>
                        <Select name="jobType" defaultValue="maintenance">
                          <SelectTrigger className="h-12 bg-white border-slate-300">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="maintenance">Maintenance</SelectItem>
                            <SelectItem value="repair">Repair</SelectItem>
                            <SelectItem value="inspection">Inspection</SelectItem>
                            <SelectItem value="installation">Installation</SelectItem>
                            <SelectItem value="calibration">Calibration</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="description" className="text-slate-700 font-semibold">
                        Detailed Instructions *
                      </Label>
                      <Textarea
                        id="description"
                        name="description"
                        placeholder="Describe the scope of work, specific requirements, safety considerations, and expected outcomes..."
                        className="min-h-[120px] bg-white border-slate-300 focus:border-blue-500 focus:ring-blue-500"
                        required
                      />
                    </div>
                  </div>

                  {/* Machine & Location */}
                  <div className="space-y-6 border-t border-slate-100 pt-6">
                    <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                      <MapPin className="h-5 w-5 text-blue-600" />
                      Location & Equipment
                    </h3>
                    
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="machineId" className="text-slate-700 font-semibold">
                          Machine (Optional)
                        </Label>
                        <Select name="machineId">
                          <SelectTrigger className="h-12 bg-white border-slate-300">
                            <SelectValue placeholder="Select a machine" />
                          </SelectTrigger>
                          <SelectContent>
                            {machines?.map((machine) => (
                              <SelectItem key={machine.id} value={machine.id}>
                                {machine.name} - {machine.machine_code} ({machine.location})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="machineName" className="text-slate-700 font-semibold">
                          Machine Name *
                        </Label>
                        <Input 
                          id="machineName" 
                          name="machineName" 
                          placeholder="e.g. Conveyor Belt #3" 
                          required 
                          className="h-12 bg-white border-slate-300 focus:border-blue-500 focus:ring-blue-500"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="location" className="text-slate-700 font-semibold">
                        Location *
                      </Label>
                      <Input 
                        id="location" 
                        name="location" 
                        placeholder="e.g. Production Floor A, Section 2" 
                        required 
                        className="h-12 bg-white border-slate-300 focus:border-blue-500 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  {/* Priority & Timing */}
                  <div className="space-y-6 border-t border-slate-100 pt-6">
                    <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                      <Clock className="h-5 w-5 text-blue-600" />
                      Priority & Timing
                    </h3>
                    
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="priority" className="text-slate-700 font-semibold">
                          Priority Level
                        </Label>
                        <Select name="priority" defaultValue="medium">
                          <SelectTrigger className="h-12 bg-white border-slate-300">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="low">
                              <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-green-500"></div>
                                Low Priority
                              </div>
                            </SelectItem>
                            <SelectItem value="medium">
                              <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                                Medium Priority
                              </div>
                            </SelectItem>
                            <SelectItem value="high">
                              <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-orange-500"></div>
                                High Priority
                              </div>
                            </SelectItem>
                            <SelectItem value="urgent">
                              <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-red-500"></div>
                                Urgent
                              </div>
                            </SelectItem>
                            <SelectItem value="critical">
                              <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-red-700"></div>
                                Critical
                              </div>
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="estimatedHours" className="text-slate-700 font-semibold">
                          Estimated Hours
                        </Label>
                        <Input 
                          id="estimatedHours" 
                          name="estimatedHours" 
                          type="number" 
                          step="0.5" 
                          min="0.5" 
                          max="24" 
                          placeholder="e.g. 2.5" 
                          className="h-12 bg-white border-slate-300 focus:border-blue-500 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Artisan Assignment */}
                  <div className="space-y-6 border-t border-slate-100 pt-6">
                    <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                      <User className="h-5 w-5 text-blue-600" />
                      Artisan Assignment
                    </h3>
                    
                    <div className="space-y-2">
                      <Label htmlFor="assignedTo" className="text-slate-700 font-semibold">
                        Assign to Artisan *
                      </Label>
                      <Select name="assignedTo" required>
                        <SelectTrigger className="h-12 bg-white border-slate-300">
                          <SelectValue placeholder={artisans && artisans.length > 0 ? "Select an artisan" : "No approved artisans available"} />
                        </SelectTrigger>
                        <SelectContent>
                          {artisans && artisans.length > 0 ? (
                            artisans.map((artisan) => (
                              <SelectItem key={artisan.id} value={artisan.id}>
                                <div className="flex items-center gap-3 py-1">
                                  <div className="bg-blue-100 rounded-full p-1">
                                    <User className="h-3 w-3 text-blue-600" />
                                  </div>
                                  <div>
                                    <div className="font-medium">{artisan.full_name || artisan.username}</div>
                                    <div className="text-xs text-slate-500 flex items-center gap-2">
                                      {artisan.employee_id && (
                                        <span className="flex items-center gap-1">
                                          <IdCard className="h-3 w-3" />
                                          {artisan.employee_id}
                                        </span>
                                      )}
                                      {artisan.phone && (
                                        <span className="flex items-center gap-1">
                                          <Phone className="h-3 w-3" />
                                          {artisan.phone}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </SelectItem>
                            ))
                          ) : (
                            <SelectItem value="" disabled>
                              No approved artisans available
                            </SelectItem>
                          )}
                        </SelectContent>
                      </Select>
                      {(!artisans || artisans.length === 0) && (
                        <Alert className="border-red-200 bg-red-50">
                          <AlertTriangle className="h-4 w-4 text-red-600" />
                          <AlertDescription className="text-red-800">
                            No approved artisans found. Please ensure artisans are registered and approved by an administrator.
                          </AlertDescription>
                        </Alert>
                      )}
                    </div>
                  </div>

                  {/* Submit Buttons */}
                  <div className="flex gap-4 pt-6 border-t border-slate-100">
                    <Button 
                      type="submit" 
                      className="flex-1 h-12 bg-gradient-to-r from-blue-600 to-blue-500 text-white hover:from-blue-700 hover:to-blue-600 font-semibold shadow-lg"
                      disabled={!artisans || artisans.length === 0}
                    >
                      <Send className="mr-2 h-5 w-5" />
                      Create Job & Send SMS
                    </Button>
                    <Button asChild variant="outline" className="flex-1 h-12 border-slate-300 hover:bg-slate-50">
                      <Link href="/protected/jobs">
                        Cancel
                      </Link>
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar Info */}
          <div className="space-y-6">
            {/* SMS Notification Info */}
            <Card className="border-blue-200 bg-gradient-to-br from-blue-50 to-blue-100 shadow-lg">
              <CardHeader>
                <CardTitle className="text-lg font-bold text-blue-900 flex items-center gap-2">
                  <Send className="h-5 w-5" />
                  SMS Notification
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-blue-800">
                  When you create this job card, an SMS will be automatically sent to the assigned artisan with:
                </p>
                <ul className="text-sm text-blue-700 space-y-2">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-blue-600" />
                    Unique Job Code for authentication
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-blue-600" />
                    Job title and priority level
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-blue-600" />
                    Location and machine details
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-blue-600" />
                    Instructions to log in and view details
                  </li>
                </ul>
              </CardContent>
            </Card>

            {/* Available Artisans */}
            {artisans && artisans.length > 0 && (
              <Card className="border-green-200 bg-gradient-to-br from-green-50 to-green-100 shadow-lg">
                <CardHeader>
                  <CardTitle className="text-lg font-bold text-green-900 flex items-center gap-2">
                    <User className="h-5 w-5" />
                    Available Artisans
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <Badge variant="secondary" className="bg-green-200 text-green-800">
                      {artisans.length} Approved Artisan{artisans.length !== 1 ? 's' : ''}
                    </Badge>
                    <div className="space-y-2">
                      {artisans.slice(0, 3).map((artisan) => (
                        <div key={artisan.id} className="flex items-center gap-2 text-sm text-green-700">
                          <div className="w-2 h-2 rounded-full bg-green-500"></div>
                          <span className="font-medium">{artisan.full_name || artisan.username}</span>
                          {artisan.employee_id && (
                            <Badge variant="outline" className="text-xs border-green-300 text-green-600">
                              {artisan.employee_id}
                            </Badge>
                          )}
                        </div>
                      ))}
                      {artisans.length > 3 && (
                        <p className="text-xs text-green-600">
                          +{artisans.length - 3} more available
                        </p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Quick Tips */}
            <Card className="border-slate-200 shadow-lg">
              <CardHeader>
                <CardTitle className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Info className="h-5 w-5 text-slate-600" />
                  Quick Tips
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <ul className="text-sm text-slate-600 space-y-2">
                  <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-slate-400 mt-2"></div>
                    <span>Be specific in job descriptions for better results</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-slate-400 mt-2"></div>
                    <span>Include safety requirements and PPE needed</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-slate-400 mt-2"></div>
                    <span>Set realistic time estimates for planning</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-slate-400 mt-2"></div>
                    <span>Higher priority jobs are processed first</span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
