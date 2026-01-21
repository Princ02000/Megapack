import { createServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { 
  Settings, 
  User,
  Bell,
  Shield,
  Users,
  Clock,
  Save
} from "lucide-react"

export default async function SupervisorSettingsPage() {
  const supabase = await createServerClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  if (profile?.role !== "supervisor") {
    redirect("/protected/dashboard")
  }

  return (
    <div className="flex flex-col gap-8 p-4 md:p-8 max-w-4xl mx-auto w-full">
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 flex items-center gap-3">
          <Settings className="h-8 w-8 text-blue-600" />
          Team Settings
        </h1>
        <p className="text-zinc-500">
          Configure your supervisor preferences and team management settings
        </p>
      </header>

      {/* Profile Settings */}
      <Card className="border-zinc-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5 text-blue-600" />
            Profile Information
          </CardTitle>
          <CardDescription>
            Update your personal information and supervisor profile
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name</Label>
              <Input
                id="fullName"
                defaultValue={profile?.full_name || ''}
                placeholder="Enter your full name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                defaultValue={profile?.email || ''}
                disabled
                className="bg-zinc-50"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="title">Job Title</Label>
            <Input
              id="title"
              defaultValue="Team Supervisor"
              placeholder="Enter your job title"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="department">Department</Label>
            <Input
              id="department"
              placeholder="Enter your department"
            />
          </div>
          <Button className="bg-blue-600 hover:bg-blue-700">
            <Save className="mr-2 h-4 w-4" />
            Save Profile
          </Button>
        </CardContent>
      </Card>

      {/* Notification Preferences */}
      <Card className="border-zinc-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-blue-600" />
            Notification Preferences
          </CardTitle>
          <CardDescription>
            Configure how you receive team alerts and notifications
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Job Completion Alerts</Label>
              <p className="text-sm text-zinc-500">Get notified when team members complete jobs</p>
            </div>
            <Switch defaultChecked />
          </div>
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Overdue Job Alerts</Label>
              <p className="text-sm text-zinc-500">Receive alerts for jobs that are overdue</p>
            </div>
            <Switch defaultChecked />
          </div>
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Team Status Updates</Label>
              <p className="text-sm text-zinc-500">Get updates on team member availability and status</p>
            </div>
            <Switch defaultChecked />
          </div>
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Quality Issues</Label>
              <p className="text-sm text-zinc-500">Immediate alerts for quality control issues</p>
            </div>
            <Switch defaultChecked />
          </div>
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Equipment Alerts</Label>
              <p className="text-sm text-zinc-500">Notifications for equipment maintenance and issues</p>
            </div>
            <Switch />
          </div>
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Email Notifications</Label>
              <p className="text-sm text-zinc-500">Receive notifications via email</p>
            </div>
            <Switch />
          </div>
        </CardContent>
      </Card>

      {/* Team Management Settings */}
      <Card className="border-zinc-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-blue-600" />
            Team Management
          </CardTitle>
          <CardDescription>
            Configure team supervision and management preferences
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Auto-assign Jobs</Label>
              <p className="text-sm text-zinc-500">Automatically assign jobs based on workload</p>
            </div>
            <Switch />
          </div>
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Require Job Approval</Label>
              <p className="text-sm text-zinc-500">Jobs need supervisor approval before completion</p>
            </div>
            <Switch defaultChecked />
          </div>
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Track Work Hours</Label>
              <p className="text-sm text-zinc-500">Monitor team member work hours and productivity</p>
            </div>
            <Switch defaultChecked />
          </div>
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Photo Requirements</Label>
              <p className="text-sm text-zinc-500">Require photo documentation for job completion</p>
            </div>
            <Switch defaultChecked />
          </div>
          <div className="space-y-2">
            <Label htmlFor="maxJobs">Maximum Jobs per Worker</Label>
            <Input
              id="maxJobs"
              type="number"
              defaultValue="5"
              min="1"
              max="20"
              className="w-32"
            />
          </div>
        </CardContent>
      </Card>

      {/* Security Settings */}
      <Card className="border-zinc-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-blue-600" />
            Security & Privacy
          </CardTitle>
          <CardDescription>
            Manage your account security and privacy settings
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="currentPassword">Current Password</Label>
            <Input
              id="currentPassword"
              type="password"
              placeholder="Enter current password"
            />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="newPassword">New Password</Label>
              <Input
                id="newPassword"
                type="password"
                placeholder="Enter new password"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="Confirm new password"
              />
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Two-Factor Authentication</Label>
              <p className="text-sm text-zinc-500">Add an extra layer of security to your account</p>
            </div>
            <Button variant="outline">
              Enable 2FA
            </Button>
          </div>
          <Button className="bg-blue-600 hover:bg-blue-700">
            <Save className="mr-2 h-4 w-4" />
            Update Security Settings
          </Button>
        </CardContent>
      </Card>

      {/* Work Schedule Settings */}
      <Card className="border-zinc-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-blue-600" />
            Work Schedule
          </CardTitle>
          <CardDescription>
            Configure your work schedule and availability
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="startTime">Work Start Time</Label>
              <Input
                id="startTime"
                type="time"
                defaultValue="08:00"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="endTime">Work End Time</Label>
              <Input
                id="endTime"
                type="time"
                defaultValue="17:00"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Work Days</Label>
            <div className="flex gap-2 flex-wrap">
              {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day) => (
                <div key={day} className="flex items-center space-x-2">
                  <Switch defaultChecked={!['Saturday', 'Sunday'].includes(day)} />
                  <Label className="text-sm">{day}</Label>
                </div>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="timezone">Timezone</Label>
            <Input
              id="timezone"
              defaultValue="UTC-5 (Eastern Time)"
              disabled
              className="bg-zinc-50"
            />
          </div>
        </CardContent>
      </Card>

      {/* Save All Settings */}
      <div className="flex justify-end gap-3">
        <Button variant="outline">
          Reset to Defaults
        </Button>
        <Button className="bg-blue-600 hover:bg-blue-700">
          <Save className="mr-2 h-4 w-4" />
          Save All Settings
        </Button>
      </div>
    </div>
  )
}