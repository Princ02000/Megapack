"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Send, Loader2 } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"

export default function CreateJobPage() {
  const [loading, setLoading] = useState(false)
  const [artisans, setArtisans] = useState<any[]>([])
  const [formData, setFormData] = useState({
    title: "",
    machine_name: "",
    location: "",
    problem_description: "",
    priority: "medium",
    assigned_to: "",
  })
  const router = useRouter()
  const supabase = createClient()

  // Function to create test artisans for development
  async function createTestWorkers() {
    try {
      setLoading(true)
      console.log('🔧 Creating test artisans...')
      
      const testArtisans = [
        {
          username: 'john_artisan',
          full_name: 'John Smith',
          employee_id: 'EMP001',
          email: 'john.smith@megapak.co.zw',
          phone: '+263 77 123 4567',
          role: 'artisan',
          approval_status: 'approved'
        },
        {
          username: 'mary_artisan',
          full_name: 'Mary Johnson',
          employee_id: 'EMP002',
          email: 'mary.johnson@megapak.co.zw',
          phone: '+263 77 234 5678',
          role: 'artisan',
          approval_status: 'approved'
        },
        {
          username: 'peter_artisan',
          full_name: 'Peter Moyo',
          employee_id: 'EMP003',
          email: 'peter.moyo@megapak.co.zw',
          phone: '+263 77 345 6789',
          role: 'artisan',
          approval_status: 'approved'
        },
        {
          username: 'david_artisan',
          full_name: 'David Chikwanha',
          employee_id: 'EMP004',
          email: 'david.artisan@megapak.co.zw',
          phone: '+263 77 456 7890',
          role: 'artisan',
          approval_status: 'approved'
        }
      ]

      // Insert test artisans directly into profiles table
      const { data, error } = await supabase
        .from('profiles')
        .insert(testArtisans.map(artisan => ({
          id: crypto.randomUUID(),
          ...artisan,
          created_at: new Date().toISOString()
        })))
        .select()

      if (error) {
        console.error('Error creating test artisans:', error)
        toast.error('Failed to create test artisans', { description: error.message })
      } else {
        console.log('✅ Test artisans created:', data)
        toast.success('Test artisans created successfully!')
        
        // Reload artisans
        const { data: artisans } = await supabase
          .from("profiles")
          .select("id, username, full_name, email, role, approval_status")
          .eq("role", "artisan")
          .eq("approval_status", "approved")
        
        if (artisans) setArtisans(artisans)
      }
    } catch (error) {
      console.error('Unexpected error:', error)
      toast.error('Failed to create test artisans')
    } finally {
      setLoading(false)
    }
  }

  // Load artisans on component mount
  useState(() => {
    async function loadArtisans() {
      console.log('🔍 Loading artisans...')
      
      // Get current user info for debugging
      const { data: { user } } = await supabase.auth.getUser()
      console.log('👤 Current user:', user?.id)
      
      // Check current user's profile
      const { data: currentProfile } = await supabase
        .from("profiles")
        .select("id, username, role, approval_status")
        .eq("id", user?.id)
        .single()
      
      console.log('👤 Current user profile:', currentProfile)
      
      // First, let's see all users and their roles (for debugging)
      const { data: allUsers, error: allError } = await supabase
        .from("profiles")
        .select("id, username, full_name, email, role, approval_status")
        .order("created_at", { ascending: false })
      
      console.log('👥 All users:', allUsers)
      console.log('❌ All users error:', allError)
      
      // Now get specifically ARTISANS who are approved
      const { data: artisans, error: artisansError } = await supabase
        .from("profiles")
        .select("id, username, full_name, email, role, approval_status")
        .eq("role", "artisan")
        .eq("approval_status", "approved")
      
      console.log('🔧 Available artisans:', artisans)
      console.log('❌ Artisans error:', artisansError)
      console.log('📊 Artisans count:', artisans?.length || 0)
      
      // Also try without approval filter to see if that's the issue
      const { data: allArtisans, error: allArtisansError } = await supabase
        .from("profiles")
        .select("id, username, full_name, email, role, approval_status")
        .eq("role", "artisan")
      
      console.log('🔧 All artisans (any status):', allArtisans)
      console.log('❌ All artisans error:', allArtisansError)
      
      if (artisans && artisans.length > 0) {
        setArtisans(artisans)
        console.log('✅ Set artisans in state:', artisans.length)
      } else {
        console.log('⚠️ No approved artisans found')
        console.log('🔍 Debug info:', {
          hasArtisans: !!artisans,
          artisansLength: artisans?.length,
          hasError: !!artisansError,
          errorMessage: artisansError?.message
        })
        toast.error("No approved artisans available", { 
          description: "Check console for debug info" 
        })
      }
    }
    loadArtisans()
  })

  // Generate unique job code
  function generateJobCode() {
    const prefix = "JOB"
    const timestamp = Date.now().toString().slice(-6)
    const random = Math.random().toString(36).substring(2, 5).toUpperCase()
    return `${prefix}-${timestamp}-${random}`
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error("Not authenticated")

      const jobCode = generateJobCode()
      
      // Create job card
      const { data: job, error: jobError } = await supabase
        .from("jobs")
        .insert({
          ...formData,
          job_code: jobCode,
          status: "pending",
          created_by: user.id,
        })
        .select()
        .single()

      if (jobError) throw jobError

      // Get assigned artisan details for SMS
      const { data: artisan } = await supabase
        .from("profiles")
        .select("full_name, email, phone")
        .eq("id", formData.assigned_to)
        .single()

      // TODO: Send SMS to artisan with job code and details
      // For now, we'll show a success message with the job code
      
      toast.success(`Job Card Created Successfully! Job Code: ${jobCode}`)
      
      // Simulate SMS sending (replace with actual SMS service)
      console.log("SMS would be sent to artisan:", {
        artisan: artisan?.full_name || artisan?.email,
        jobCode,
        message: `New job assigned: ${formData.title}. Job Code: ${jobCode}. Login to view details.`
      })

      router.push("/protected/production/jobs")
    } catch (error) {
      console.error("Error creating job:", error)
      toast.error("Failed to create job card")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-8 p-4 md:p-8 max-w-4xl mx-auto w-full">
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 flex items-center gap-3">
          <Plus className="h-8 w-8 text-blue-600" />
          Create New Job Card
        </h1>
        <p className="text-zinc-500 mt-2">
          Create a new job card and assign it to an artisan. An SMS will be sent with the job code.
        </p>
      </header>

      <Card className="border-zinc-200">
        <CardHeader>
          <CardTitle>Job Card Details</CardTitle>
          <CardDescription>
            Fill in the job details and assign to an available artisan
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="title">Job Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="e.g., Repair conveyor belt motor"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="machine_name">Machine Name *</Label>
                <Input
                  id="machine_name"
                  value={formData.machine_name}
                  onChange={(e) => setFormData(prev => ({ ...prev, machine_name: e.target.value }))}
                  placeholder="e.g., Conveyor Belt #3"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="location">Location *</Label>
                <Input
                  id="location"
                  value={formData.location}
                  onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                  placeholder="e.g., Production Floor A, Section 2"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="priority">Priority Level</Label>
                <Select value={formData.priority} onValueChange={(value) => setFormData(prev => ({ ...prev, priority: value }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low Priority</SelectItem>
                    <SelectItem value="medium">Medium Priority</SelectItem>
                    <SelectItem value="high">High Priority</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="problem_description">Problem Description *</Label>
              <Textarea
                id="problem_description"
                value={formData.problem_description}
                onChange={(e) => setFormData(prev => ({ ...prev, problem_description: e.target.value }))}
                placeholder="Describe the problem in detail..."
                rows={4}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="assigned_to">Assign to Artisan *</Label>
              <Select value={formData.assigned_to} onValueChange={(value) => setFormData(prev => ({ ...prev, assigned_to: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder={artisans.length > 0 ? "Select an artisan" : "No approved artisans available"} />
                </SelectTrigger>
                <SelectContent>
                  {artisans.length > 0 ? (
                    artisans.map((artisan) => (
                      <SelectItem key={artisan.id} value={artisan.id}>
                        {artisan.full_name || artisan.username} - {artisan.employee_id}
                      </SelectItem>
                    ))
                  ) : (
                    <SelectItem value="" disabled>
                      No approved artisans available
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
              {artisans.length === 0 && (
                <div className="space-y-3">
                  <p className="text-sm text-red-600">
                    No approved artisans found. Please ensure artisans are registered and approved by an administrator.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={createTestWorkers}
                    className="text-blue-600 border-blue-200 hover:bg-blue-50"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Create Test Artisans
                  </Button>
                </div>
              )}
            </div>

            <div className="flex gap-4 pt-4">
              <Button
                type="submit"
                disabled={loading || artisans.length === 0 || !formData.assigned_to}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating Job...
                  </>
                ) : (
                  <>
                    <Send className="mr-2 h-4 w-4" />
                    Create Job & Send SMS
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="border-blue-200 bg-blue-50">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <Send className="h-5 w-5 text-blue-600 mt-0.5" />
            <div>
              <h3 className="font-semibold text-blue-900">SMS Notification</h3>
              <p className="text-sm text-blue-700 mt-1">
                When you create this job card, an SMS will be automatically sent to the assigned artisan with:
              </p>
              <ul className="text-sm text-blue-700 mt-2 space-y-1 ml-4">
                <li>• Unique Job Code for authentication</li>
                <li>• Job title and basic details</li>
                <li>• Instructions to log in and view full details</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}