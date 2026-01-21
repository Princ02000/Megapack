"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { Settings, Save, Bell, Shield, Database, Mail, Phone } from "lucide-react"
import { toast } from "sonner"

export default function ProductionSettingsPage() {
  const [loading, setLoading] = useState(false)
  
  // Settings state
  const [generalSettings, setGeneralSettings] = useState({
    departmentName: "Production Department",
    defaultPriority: "medium",
    autoAssignJobs: true,
    requireApproval: true,
    workingHours: "08:00-17:00",
    timezone: "Africa/Harare"
  })

  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    smsNotifications: true,
    jobCompletionAlerts: true,
    lowStockAlerts: true,
    maintenanceReminders: true,
    urgentJobAlerts: true,
    dailyReports: false,
    weeklyReports: true
  })

  const [integrationSettings, setIntegrationSettings] = useState({
    smsProvider: "twilio",
    smsApiKey: "sk_test_...",
    emailProvider: "smtp",
    smtpHost: "smtp.megapakzimbabwe.com",
    smtpPort: "587",
    smtpUsername: "production@megapakzimbabwe.com",
    smtpPassword: "••••••••"
  })

  async function saveSettings(category: string) {
    setLoading(true)
    try {
      // In a real implementation, this would save to the database
      await new Promise(resolve => setTimeout(resolve, 1000))
      toast.success(`${category} settings saved successfully`)
    } catch (error) {
      toast.error(`Failed to save ${category} settings`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 flex items-center gap-3">
            <Settings className="h-8 w-8 text-blue-600" />
            Production Settings
          </h1>
          <p className="text-zinc-500 mt-1">
            Configure production department preferences and integrations
          </p>
        </div>
      </div>

      {/* Settings Tabs */}
      <Tabs defaultValue="general" className="space-y-4">
        <TabsList>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="integrations">Integrations</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>General Settings</CardTitle>
              <CardDescription>
                Configure basic production department settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="departmentName">Department Name</Label>
                  <Input
                    id="departmentName"
                    value={generalSettings.departmentName}
                    onChange={(e) => setGeneralSettings({...generalSettings, departmentName: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="defaultPriority">Default Job Priority</Label>
                  <Select 
                    value={generalSettings.defaultPriority} 
                    onValueChange={(value) => setGeneralSettings({...generalSettings, defaultPriority: value})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="urgent">Urgent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="workingHours">Working Hours</Label>
                  <Input
                    id="workingHours"
                    value={generalSettings.workingHours}
                    onChange={(e) => setGeneralSettings({...generalSettings, workingHours: e.target.value})}
                    placeholder="08:00-17:00"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="timezone">Timezone</Label>
                  <Select 
                    value={generalSettings.timezone} 
                    onValueChange={(value) => setGeneralSettings({...generalSettings, timezone: value})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Africa/Harare">Africa/Harare (CAT)</SelectItem>
                      <SelectItem value="UTC">UTC</SelectItem>
                      <SelectItem value="Africa/Johannesburg">Africa/Johannesburg (SAST)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Auto-assign Jobs</Label>
                    <p className="text-sm text-zinc-500">
                      Automatically assign jobs to available artisans based on specialization
                    </p>
                  </div>
                  <Switch
                    checked={generalSettings.autoAssignJobs}
                    onCheckedChange={(checked) => setGeneralSettings({...generalSettings, autoAssignJobs: checked})}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Require Approval</Label>
                    <p className="text-sm text-zinc-500">
                      Require production approval before jobs are marked as complete
                    </p>
                  </div>
                  <Switch
                    checked={generalSettings.requireApproval}
                    onCheckedChange={(checked) => setGeneralSettings({...generalSettings, requireApproval: checked})}
                  />
                </div>
              </div>

              <Button onClick={() => saveSettings('General')} disabled={loading}>
                <Save className="h-4 w-4 mr-2" />
                Save General Settings
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Notification Preferences</CardTitle>
              <CardDescription>
                Configure how and when you receive notifications
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Delivery Methods</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label className="flex items-center gap-2">
                        <Mail className="h-4 w-4" />
                        Email Notifications
                      </Label>
                      <p className="text-sm text-zinc-500">
                        Receive notifications via email
                      </p>
                    </div>
                    <Switch
                      checked={notificationSettings.emailNotifications}
                      onCheckedChange={(checked) => setNotificationSettings({...notificationSettings, emailNotifications: checked})}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label className="flex items-center gap-2">
                        <Phone className="h-4 w-4" />
                        SMS Notifications
                      </Label>
                      <p className="text-sm text-zinc-500">
                        Receive urgent notifications via SMS
                      </p>
                    </div>
                    <Switch
                      checked={notificationSettings.smsNotifications}
                      onCheckedChange={(checked) => setNotificationSettings({...notificationSettings, smsNotifications: checked})}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Alert Types</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Job Completion Alerts</Label>
                      <p className="text-sm text-zinc-500">
                        Get notified when artisans complete jobs
                      </p>
                    </div>
                    <Switch
                      checked={notificationSettings.jobCompletionAlerts}
                      onCheckedChange={(checked) => setNotificationSettings({...notificationSettings, jobCompletionAlerts: checked})}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Low Stock Alerts</Label>
                      <p className="text-sm text-zinc-500">
                        Get notified when inventory items are running low
                      </p>
                    </div>
                    <Switch
                      checked={notificationSettings.lowStockAlerts}
                      onCheckedChange={(checked) => setNotificationSettings({...notificationSettings, lowStockAlerts: checked})}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Maintenance Reminders</Label>
                      <p className="text-sm text-zinc-500">
                        Get notified about upcoming maintenance schedules
                      </p>
                    </div>
                    <Switch
                      checked={notificationSettings.maintenanceReminders}
                      onCheckedChange={(checked) => setNotificationSettings({...notificationSettings, maintenanceReminders: checked})}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Urgent Job Alerts</Label>
                      <p className="text-sm text-zinc-500">
                        Get immediate alerts for urgent priority jobs
                      </p>
                    </div>
                    <Switch
                      checked={notificationSettings.urgentJobAlerts}
                      onCheckedChange={(checked) => setNotificationSettings({...notificationSettings, urgentJobAlerts: checked})}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Reports</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Daily Reports</Label>
                      <p className="text-sm text-zinc-500">
                        Receive daily production summary reports
                      </p>
                    </div>
                    <Switch
                      checked={notificationSettings.dailyReports}
                      onCheckedChange={(checked) => setNotificationSettings({...notificationSettings, dailyReports: checked})}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Weekly Reports</Label>
                      <p className="text-sm text-zinc-500">
                        Receive weekly production performance reports
                      </p>
                    </div>
                    <Switch
                      checked={notificationSettings.weeklyReports}
                      onCheckedChange={(checked) => setNotificationSettings({...notificationSettings, weeklyReports: checked})}
                    />
                  </div>
                </div>
              </div>

              <Button onClick={() => saveSettings('Notification')} disabled={loading}>
                <Bell className="h-4 w-4 mr-2" />
                Save Notification Settings
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="integrations" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>SMS Integration</CardTitle>
              <CardDescription>
                Configure SMS provider for job notifications
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="smsProvider">SMS Provider</Label>
                  <Select 
                    value={integrationSettings.smsProvider} 
                    onValueChange={(value) => setIntegrationSettings({...integrationSettings, smsProvider: value})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="twilio">Twilio</SelectItem>
                      <SelectItem value="africastalking">Africa's Talking</SelectItem>
                      <SelectItem value="clickatell">Clickatell</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="smsApiKey">API Key</Label>
                  <Input
                    id="smsApiKey"
                    type="password"
                    value={integrationSettings.smsApiKey}
                    onChange={(e) => setIntegrationSettings({...integrationSettings, smsApiKey: e.target.value})}
                  />
                </div>
              </div>
              <Button variant="outline" size="sm">
                Test SMS Connection
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Email Integration</CardTitle>
              <CardDescription>
                Configure email settings for notifications
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="emailProvider">Email Provider</Label>
                  <Select 
                    value={integrationSettings.emailProvider} 
                    onValueChange={(value) => setIntegrationSettings({...integrationSettings, emailProvider: value})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="smtp">SMTP</SelectItem>
                      <SelectItem value="sendgrid">SendGrid</SelectItem>
                      <SelectItem value="mailgun">Mailgun</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="smtpHost">SMTP Host</Label>
                  <Input
                    id="smtpHost"
                    value={integrationSettings.smtpHost}
                    onChange={(e) => setIntegrationSettings({...integrationSettings, smtpHost: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="smtpPort">SMTP Port</Label>
                  <Input
                    id="smtpPort"
                    value={integrationSettings.smtpPort}
                    onChange={(e) => setIntegrationSettings({...integrationSettings, smtpPort: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="smtpUsername">Username</Label>
                  <Input
                    id="smtpUsername"
                    value={integrationSettings.smtpUsername}
                    onChange={(e) => setIntegrationSettings({...integrationSettings, smtpUsername: e.target.value})}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="smtpPassword">Password</Label>
                <Input
                  id="smtpPassword"
                  type="password"
                  value={integrationSettings.smtpPassword}
                  onChange={(e) => setIntegrationSettings({...integrationSettings, smtpPassword: e.target.value})}
                />
              </div>
              <Button variant="outline" size="sm">
                Test Email Connection
              </Button>
            </CardContent>
          </Card>

          <Button onClick={() => saveSettings('Integration')} disabled={loading}>
            <Database className="h-4 w-4 mr-2" />
            Save Integration Settings
          </Button>
        </TabsContent>

        <TabsContent value="security" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Security Settings</CardTitle>
              <CardDescription>
                Configure security and access control settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Two-Factor Authentication</Label>
                    <p className="text-sm text-zinc-500">
                      Require 2FA for production department access
                    </p>
                  </div>
                  <Switch />
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Session Timeout</Label>
                    <p className="text-sm text-zinc-500">
                      Automatically log out inactive users
                    </p>
                  </div>
                  <Select defaultValue="30">
                    <SelectTrigger className="w-[120px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="15">15 minutes</SelectItem>
                      <SelectItem value="30">30 minutes</SelectItem>
                      <SelectItem value="60">1 hour</SelectItem>
                      <SelectItem value="120">2 hours</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Audit Logging</Label>
                    <p className="text-sm text-zinc-500">
                      Log all production department actions
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Access Control</h3>
                <div className="space-y-2">
                  <Label>Allowed IP Ranges</Label>
                  <Textarea
                    placeholder="Enter IP ranges (one per line)&#10;192.168.1.0/24&#10;10.0.0.0/8"
                    className="min-h-[100px]"
                  />
                  <p className="text-sm text-zinc-500">
                    Restrict access to specific IP ranges (optional)
                  </p>
                </div>
              </div>

              <Button onClick={() => saveSettings('Security')} disabled={loading}>
                <Shield className="h-4 w-4 mr-2" />
                Save Security Settings
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}