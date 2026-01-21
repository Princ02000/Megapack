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
  Shield, 
  Database, 
  Mail, 
  Bell, 
  Users, 
  Clock,
  Save,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  Server,
  Key,
  Globe,
  Smartphone
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"

interface SystemSettings {
  company_name: string
  company_email: string
  company_phone: string
  timezone: string
  date_format: string
  currency: string
  language: string
  maintenance_mode: boolean
  auto_backup: boolean
  backup_frequency: string
  session_timeout: number
  max_login_attempts: number
  password_min_length: number
  require_2fa: boolean
  email_notifications: boolean
  sms_notifications: boolean
  push_notifications: boolean
  job_code_prefix: string
  auto_assign_jobs: boolean
  quality_threshold: number
  inventory_low_threshold: number
}

interface DatabaseStats {
  total_users: number
  active_jobs: number
  completed_jobs: number
  total_machines: number
  database_size: string
  last_backup: string
  uptime: string
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<SystemSettings>({
    company_name: "Mega Pak Zimbabwe",
    company_email: "admin@megapakzimbabwe.com",
    company_phone: "+263-xxx-xxxx",
    timezone: "Africa/Harare",
    date_format: "DD/MM/YYYY",
    currency: "USD",
    language: "en",
    maintenance_mode: false,
    auto_backup: true,
    backup_frequency: "daily",
    session_timeout: 30,
    max_login_attempts: 5,
    password_min_length: 8,
    require_2fa: false,
    email_notifications: true,
    sms_notifications: true,
    push_notifications: true,
    job_code_prefix: "JOB",
    auto_assign_jobs: false,
    quality_threshold: 85,
    inventory_low_threshold: 20
  })
  
  const [dbStats, setDbStats] = useState<DatabaseStats>({
    total_users: 45,
    active_jobs: 12,
    completed_jobs: 234,
    total_machines: 8,
    database_size: "2.4 GB",
    last_backup: "2024-01-15T02:00:00Z",
    uptime: "15 days, 4 hours"
  })
  
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState("general")
  const supabase = createClient()

  useEffect(() => {
    fetchSettings()
    fetchDatabaseStats()
  }, [])

  async function fetchSettings() {
    try {
      // Mock data - in real app, fetch from database
      // Settings are already initialized in state
    } catch (error) {
      console.error("Error fetching settings:", error)
      toast.error("Failed to load settings")
    }
  }

  async function fetchDatabaseStats() {
    try {
      // Mock data - in real app, fetch actual database statistics
      // Stats are already initialized in state
    } catch (error) {
      console.error("Error fetching database stats:", error)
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

  async function performBackup() {
    setLoading(true)
    try {
      // In real app, trigger backup process
      await new Promise(resolve => setTimeout(resolve, 2000)) // Simulate backup
      setDbStats(prev => ({ ...prev, last_backup: new Date().toISOString() }))
      toast.success("Database backup completed successfully")
    } catch (error) {
      console.error("Error performing backup:", error)
      toast.error("Backup failed")
    } finally {
      setLoading(false)
    }
  }

  async function testEmailSettings() {
    setLoading(true)
    try {
      // In real app, send test email
      await new Promise(resolve => setTimeout(resolve, 1500)) // Simulate email test
      toast.success("Test email sent successfully")
    } catch (error) {
      console.error("Error testing email:", error)
      toast.error("Failed to send test email")
    } finally {
      setLoading(false)
    }
  }

  const updateSetting = (key: keyof SystemSettings, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }))
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">System Settings</h1>
          <p className="text-gray-600 mt-1">Configure system-wide settings and preferences</p>
        </div>
        <Button onClick={saveSettings} disabled={loading} className="bg-red-600 hover:bg-red-700">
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
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="system">System</TabsTrigger>
          <TabsTrigger value="database">Database</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="h-5 w-5" />
                  Company Information
                </CardTitle>
                <CardDescription>
                  Basic company details and contact information
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="company_name">Company Name</Label>
                  <Input
                    id="company_name"
                    value={settings.company_name}
                    onChange={(e) => updateSetting('company_name', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="company_email">Company Email</Label>
                  <Input
                    id="company_email"
                    type="email"
                    value={settings.company_email}
                    onChange={(e) => updateSetting('company_email', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="company_phone">Company Phone</Label>
                  <Input
                    id="company_phone"
                    value={settings.company_phone}
                    onChange={(e) => updateSetting('company_phone', e.target.value)}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Regional Settings
                </CardTitle>
                <CardDescription>
                  Timezone, date format, and localization preferences
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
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
                  <Label htmlFor="currency">Currency</Label>
                  <Select value={settings.currency} onValueChange={(value) => updateSetting('currency', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="USD">USD ($)</SelectItem>
                      <SelectItem value="ZWL">ZWL (Z$)</SelectItem>
                      <SelectItem value="EUR">EUR (€)</SelectItem>
                      <SelectItem value="GBP">GBP (£)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Job Card Settings</CardTitle>
              <CardDescription>
                Configure job card generation and management settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="job_code_prefix">Job Code Prefix</Label>
                  <Input
                    id="job_code_prefix"
                    value={settings.job_code_prefix}
                    onChange={(e) => updateSetting('job_code_prefix', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="quality_threshold">Quality Threshold (%)</Label>
                  <Input
                    id="quality_threshold"
                    type="number"
                    min="0"
                    max="100"
                    value={settings.quality_threshold}
                    onChange={(e) => updateSetting('quality_threshold', parseInt(e.target.value))}
                  />
                </div>
                <div>
                  <Label htmlFor="inventory_threshold">Inventory Low Threshold (%)</Label>
                  <Input
                    id="inventory_threshold"
                    type="number"
                    min="0"
                    max="100"
                    value={settings.inventory_low_threshold}
                    onChange={(e) => updateSetting('inventory_low_threshold', parseInt(e.target.value))}
                  />
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="auto_assign">Auto-assign Jobs to Artisans</Label>
                  <p className="text-sm text-gray-600">Automatically assign new jobs based on workload and skills</p>
                </div>
                <Switch
                  id="auto_assign"
                  checked={settings.auto_assign_jobs}
                  onCheckedChange={(checked) => updateSetting('auto_assign_jobs', checked)}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Authentication Settings
                </CardTitle>
                <CardDescription>
                  Configure user authentication and password policies
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="session_timeout">Session Timeout (minutes)</Label>
                  <Input
                    id="session_timeout"
                    type="number"
                    min="5"
                    max="480"
                    value={settings.session_timeout}
                    onChange={(e) => updateSetting('session_timeout', parseInt(e.target.value))}
                  />
                </div>
                <div>
                  <Label htmlFor="max_attempts">Max Login Attempts</Label>
                  <Input
                    id="max_attempts"
                    type="number"
                    min="3"
                    max="10"
                    value={settings.max_login_attempts}
                    onChange={(e) => updateSetting('max_login_attempts', parseInt(e.target.value))}
                  />
                </div>
                <div>
                  <Label htmlFor="password_length">Minimum Password Length</Label>
                  <Input
                    id="password_length"
                    type="number"
                    min="6"
                    max="32"
                    value={settings.password_min_length}
                    onChange={(e) => updateSetting('password_min_length', parseInt(e.target.value))}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="require_2fa">Require Two-Factor Authentication</Label>
                    <p className="text-sm text-gray-600">Enforce 2FA for all user accounts</p>
                  </div>
                  <Switch
                    id="require_2fa"
                    checked={settings.require_2fa}
                    onCheckedChange={(checked) => updateSetting('require_2fa', checked)}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Key className="h-5 w-5" />
                  System Security
                </CardTitle>
                <CardDescription>
                  System-wide security settings and maintenance mode
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="maintenance_mode">Maintenance Mode</Label>
                    <p className="text-sm text-gray-600">Temporarily disable system access for maintenance</p>
                  </div>
                  <Switch
                    id="maintenance_mode"
                    checked={settings.maintenance_mode}
                    onCheckedChange={(checked) => updateSetting('maintenance_mode', checked)}
                  />
                </div>
                {settings.maintenance_mode && (
                  <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <div className="flex items-center gap-2 text-yellow-800">
                      <AlertTriangle className="h-4 w-4" />
                      <span className="font-medium">Maintenance Mode Active</span>
                    </div>
                    <p className="text-sm text-yellow-700 mt-1">
                      Only administrators can access the system while maintenance mode is enabled.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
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
                  Enable or disable different notification delivery methods
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-gray-600" />
                    <div>
                      <Label>Email Notifications</Label>
                      <p className="text-sm text-gray-600">Send notifications via email</p>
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
                      <p className="text-sm text-gray-600">Send notifications via SMS</p>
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
                      <p className="text-sm text-gray-600">Send browser push notifications</p>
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
                <CardTitle>Email Configuration</CardTitle>
                <CardDescription>
                  Test and configure email delivery settings
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button 
                  variant="outline" 
                  onClick={testEmailSettings}
                  disabled={loading || !settings.email_notifications}
                  className="w-full"
                >
                  {loading ? (
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Mail className="h-4 w-4 mr-2" />
                  )}
                  Send Test Email
                </Button>
                <div className="text-sm text-gray-600">
                  <p>Test email will be sent to: {settings.company_email}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="system" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Server className="h-5 w-5" />
                System Information
              </CardTitle>
              <CardDescription>
                Current system status and configuration
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Users className="h-4 w-4 text-blue-600" />
                    <span className="text-sm font-medium">Total Users</span>
                  </div>
                  <p className="text-2xl font-bold">{dbStats.total_users}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock className="h-4 w-4 text-green-600" />
                    <span className="text-sm font-medium">Active Jobs</span>
                  </div>
                  <p className="text-2xl font-bold">{dbStats.active_jobs}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span className="text-sm font-medium">Completed Jobs</span>
                  </div>
                  <p className="text-2xl font-bold">{dbStats.completed_jobs}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Server className="h-4 w-4 text-purple-600" />
                    <span className="text-sm font-medium">System Uptime</span>
                  </div>
                  <p className="text-lg font-bold">{dbStats.uptime}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="database" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="h-5 w-5" />
                  Database Management
                </CardTitle>
                <CardDescription>
                  Database backup and maintenance operations
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Automatic Backups</Label>
                    <p className="text-sm text-gray-600">Enable scheduled database backups</p>
                  </div>
                  <Switch
                    checked={settings.auto_backup}
                    onCheckedChange={(checked) => updateSetting('auto_backup', checked)}
                  />
                </div>
                <div>
                  <Label htmlFor="backup_frequency">Backup Frequency</Label>
                  <Select 
                    value={settings.backup_frequency} 
                    onValueChange={(value) => updateSetting('backup_frequency', value)}
                    disabled={!settings.auto_backup}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="hourly">Hourly</SelectItem>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button 
                  onClick={performBackup}
                  disabled={loading}
                  className="w-full"
                >
                  {loading ? (
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Database className="h-4 w-4 mr-2" />
                  )}
                  Create Backup Now
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Database Statistics</CardTitle>
                <CardDescription>
                  Current database size and backup information
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Database Size:</span>
                    <span className="font-medium">{dbStats.database_size}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Last Backup:</span>
                    <span className="font-medium">
                      {new Date(dbStats.last_backup).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total Machines:</span>
                    <span className="font-medium">{dbStats.total_machines}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}