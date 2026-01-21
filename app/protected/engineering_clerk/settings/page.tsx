"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { 
  Settings, 
  User, 
  Bell, 
  Shield, 
  Save,
  RefreshCw,
  Mail,
  Smartphone,
  Clock,
  FileText,
  BarChart3
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"

interface UserSettings {
  // Profile Settings
  full_name: string
  email: string
  phone: string
  department: string
  position: string
  employee_id: string
  
  // Notification Preferences
  email_notifications: boolean
  sms_notifications: boolean
  push_notifications: boolean
  quality_alerts: boolean
  job_completion_alerts: boolean
  system_alerts: boolean
  maintenance_alerts: boolean
  deadline_reminders: boolean
  
  // Display Preferences
  theme: 'light' | 'dark' | 'system'
  language: string
  timezone: string
  date_format: string
  time_format: '12h' | '24h'
  
  // Report Settings
  default_report_format: 'pdf' | 'excel' | 'csv'
  auto_generate_reports: boolean
  report_frequency: 'daily' | 'weekly' | 'monthly'
  include_charts: boolean
  
  // Privacy Settings
  profile_visibility: 'public' | 'team' | 'private'
  activity_tracking: boolean
  data_sharing: boolean
}

export default function EngineeringClerkSettingsPage() {
  const [settings, setSettings] = useState<UserSettings>({
    // Profile Settings
    full_name: "Engineering Clerk",
    email: "clerk@megapakzimbabwe.com",
    phone: "+263-xxx-xxxx",
    department: "Engineering",
    position: "Engineering Clerk",
    employee_id: "ENG001",
    
    // Notification Preferences
    email_notifications: true,
    sms_notifications: false,
    push_notifications: true,
    quality_alerts: true,
    job_completion_alerts: true,
    system_alerts: true,
    maintenance_alerts: true,
    deadline_reminders: true,
    
    // Display Preferences
    theme: 'light',
    language: 'en',
    timezone: 'Africa/Harare',
    date_format: 'DD/MM/YYYY',
    time_format: '24h',
    
    // Report Settings
    default_report_format: 'pdf',
    auto_generate_reports: true,
    report_frequency: 'weekly',
    include_charts: true,
    
    // Privacy Settings
    profile_visibility: 'team',
    activity_tracking: true,
    data_sharing: false
  })
  
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState("profile")
  const supabase = createClient()

  useEffect(() => {
    fetchUserSettings()
  }, [])

  async function fetchUserSettings() {
    try {
      // Mock data - in real app, fetch from database
      // Settings are already initialized in state
    } catch (error) {
      console.error("Error fetching user settings:", error)
      toast.error("Failed to load settings")
    }
  }

  async function saveSettings() {
    setLoading(true)
    try {
      // In real app, save to database
      await new Promise(resolve => setTimeout(resolve, 1000)) // Simulate API call
      toast.success("Settings saved successfully")
    } catch (error) {
      console.error("Error saving settings:", error)
      toast.error("Failed to save settings")
    } finally {
      setLoading(false)
    }
  }

  const updateSetting = (key: keyof UserSettings, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }))
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
          <p className="text-gray-600 mt-1">Manage your account preferences and configurations</p>
        </div>
        <Button onClick={saveSettings} disabled={loading} className="bg-purple-600 hover:bg-purple-700">
          {loading ? (
            <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <Save className="h-4 w-4 mr-2" />
          )}
          Save Changes
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="display">Display</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
          <TabsTrigger value="privacy">Privacy</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Profile Information
              </CardTitle>
              <CardDescription>
                Update your personal information and contact details
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="full_name">Full Name</Label>
                  <Input
                    id="full_name"
                    value={settings.full_name}
                    onChange={(e) => updateSetting('full_name', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="employee_id">Employee ID</Label>
                  <Input
                    id="employee_id"
                    value={settings.employee_id}
                    onChange={(e) => updateSetting('employee_id', e.target.value)}
                    disabled
                  />
                </div>
                <div>
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    value={settings.email}
                    onChange={(e) => updateSetting('email', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    value={settings.phone}
                    onChange={(e) => updateSetting('phone', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="department">Department</Label>
                  <Input
                    id="department"
                    value={settings.department}
                    onChange={(e) => updateSetting('department', e.target.value)}
                    disabled
                  />
                </div>
                <div>
                  <Label htmlFor="position">Position</Label>
                  <Input
                    id="position"
                    value={settings.position}
                    onChange={(e) => updateSetting('position', e.target.value)}
                    disabled
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="h-5 w-5" />
                  Notification Channels
                </CardTitle>
                <CardDescription>
                  Choose how you want to receive notifications
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-gray-600" />
                    <div>
                      <Label>Email Notifications</Label>
                      <p className="text-sm text-gray-600">Receive notifications via email</p>
                    </div>
                  </div>
                  <Switch
                    checked={settings.email_notifications}
                    onCheckedChange={(checked) => updateSetting('email_notifications', checked)}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Smartphone className="h-4 w-4 text-gray-600" />
                    <div>
                      <Label>SMS Notifications</Label>
                      <p className="text-sm text-gray-600">Receive notifications via SMS</p>
                    </div>
                  </div>
                  <Switch
                    checked={settings.sms_notifications}
                    onCheckedChange={(checked) => updateSetting('sms_notifications', checked)}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Bell className="h-4 w-4 text-gray-600" />
                    <div>
                      <Label>Push Notifications</Label>
                      <p className="text-sm text-gray-600">Receive browser push notifications</p>
                    </div>
                  </div>
                  <Switch
                    checked={settings.push_notifications}
                    onCheckedChange={(checked) => updateSetting('push_notifications', checked)}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Notification Types</CardTitle>
                <CardDescription>
                  Select which types of notifications you want to receive
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Quality Alerts</Label>
                  <Switch
                    checked={settings.quality_alerts}
                    onCheckedChange={(checked) => updateSetting('quality_alerts', checked)}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label>Job Completion Alerts</Label>
                  <Switch
                    checked={settings.job_completion_alerts}
                    onCheckedChange={(checked) => updateSetting('job_completion_alerts', checked)}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label>System Alerts</Label>
                  <Switch
                    checked={settings.system_alerts}
                    onCheckedChange={(checked) => updateSetting('system_alerts', checked)}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label>Maintenance Alerts</Label>
                  <Switch
                    checked={settings.maintenance_alerts}
                    onCheckedChange={(checked) => updateSetting('maintenance_alerts', checked)}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label>Deadline Reminders</Label>
                  <Switch
                    checked={settings.deadline_reminders}
                    onCheckedChange={(checked) => updateSetting('deadline_reminders', checked)}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="display" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Display Preferences
              </CardTitle>
              <CardDescription>
                Customize your interface appearance and regional settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="theme">Theme</Label>
                  <Select value={settings.theme} onValueChange={(value: any) => updateSetting('theme', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="light">Light</SelectItem>
                      <SelectItem value="dark">Dark</SelectItem>
                      <SelectItem value="system">System</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="language">Language</Label>
                  <Select value={settings.language} onValueChange={(value) => updateSetting('language', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="en">English</SelectItem>
                      <SelectItem value="fr">French</SelectItem>
                      <SelectItem value="es">Spanish</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="timezone">Timezone</Label>
                  <Select value={settings.timezone} onValueChange={(value) => updateSetting('timezone', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Africa/Harare">Africa/Harare (CAT)</SelectItem>
                      <SelectItem value="UTC">UTC</SelectItem>
                      <SelectItem value="America/New_York">America/New_York (EST)</SelectItem>
                      <SelectItem value="Europe/London">Europe/London (GMT)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="date_format">Date Format</Label>
                  <Select value={settings.date_format} onValueChange={(value) => updateSetting('date_format', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>
                      <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>
                      <SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="time_format">Time Format</Label>
                  <Select value={settings.time_format} onValueChange={(value: any) => updateSetting('time_format', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="12h">12 Hour</SelectItem>
                      <SelectItem value="24h">24 Hour</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Report Settings
              </CardTitle>
              <CardDescription>
                Configure your report generation preferences
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="default_report_format">Default Report Format</Label>
                  <Select 
                    value={settings.default_report_format} 
                    onValueChange={(value: any) => updateSetting('default_report_format', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pdf">PDF</SelectItem>
                      <SelectItem value="excel">Excel</SelectItem>
                      <SelectItem value="csv">CSV</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="report_frequency">Auto-Report Frequency</Label>
                  <Select 
                    value={settings.report_frequency} 
                    onValueChange={(value: any) => updateSetting('report_frequency', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Auto-Generate Reports</Label>
                    <p className="text-sm text-gray-600">Automatically generate reports based on frequency</p>
                  </div>
                  <Switch
                    checked={settings.auto_generate_reports}
                    onCheckedChange={(checked) => updateSetting('auto_generate_reports', checked)}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Include Charts in Reports</Label>
                    <p className="text-sm text-gray-600">Add visual charts and graphs to reports</p>
                  </div>
                  <Switch
                    checked={settings.include_charts}
                    onCheckedChange={(checked) => updateSetting('include_charts', checked)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="privacy" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Privacy Settings
              </CardTitle>
              <CardDescription>
                Control your privacy and data sharing preferences
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="profile_visibility">Profile Visibility</Label>
                <Select 
                  value={settings.profile_visibility} 
                  onValueChange={(value: any) => updateSetting('profile_visibility', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="public">Public</SelectItem>
                    <SelectItem value="team">Team Only</SelectItem>
                    <SelectItem value="private">Private</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-sm text-gray-600 mt-1">
                  Control who can see your profile information
                </p>
              </div>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Activity Tracking</Label>
                    <p className="text-sm text-gray-600">Allow system to track your activity for analytics</p>
                  </div>
                  <Switch
                    checked={settings.activity_tracking}
                    onCheckedChange={(checked) => updateSetting('activity_tracking', checked)}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Data Sharing</Label>
                    <p className="text-sm text-gray-600">Share anonymized data for system improvements</p>
                  </div>
                  <Switch
                    checked={settings.data_sharing}
                    onCheckedChange={(checked) => updateSetting('data_sharing', checked)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}