"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Settings, User, Bell, Shield, Smartphone, Save, Eye, EyeOff } from "lucide-react"
import { toast } from "sonner"

interface UserProfile {
  id: string
  email: string
  full_name: string
  phone: string
  employee_id: string
  role: string
}

interface NotificationSettings {
  job_assignments: boolean
  job_approvals: boolean
  job_rejections: boolean
  reminders: boolean
  sms_notifications: boolean
  email_notifications: boolean
}

export default function ArtisanSettingsPage() {
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>({
    job_assignments: true,
    job_approvals: true,
    job_rejections: true,
    reminders: true,
    sms_notifications: true,
    email_notifications: true
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [showPasswordChange, setShowPasswordChange] = useState(false)
  const [passwordData, setPasswordData] = useState({
    current: '',
    new: '',
    confirm: ''
  })
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  })
  const supabase = createClient()

  useEffect(() => {
    fetchUserData()
  }, [])

  async function fetchUserData() {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data: profileData, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

      if (error) {
        toast.error("Failed to fetch profile")
        console.error(error)
      } else {
        setProfile(profileData)
      }

      // Load notification settings from localStorage or default
      const savedSettings = localStorage.getItem('notification_settings')
      if (savedSettings) {
        setNotificationSettings(JSON.parse(savedSettings))
      }
    } catch (error) {
      toast.error("An error occurred")
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  async function updateProfile() {
    if (!profile) return

    setSaving(true)
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: profile.full_name,
          phone: profile.phone,
          employee_id: profile.employee_id
        })
        .eq('id', profile.id)

      if (error) {
        toast.error("Failed to update profile")
        console.error(error)
      } else {
        toast.success("Profile updated successfully")
      }
    } catch (error) {
      toast.error("An error occurred")
      console.error(error)
    } finally {
      setSaving(false)
    }
  }

  async function updatePassword() {
    if (passwordData.new !== passwordData.confirm) {
      toast.error("New passwords don't match")
      return
    }

    if (passwordData.new.length < 8) {
      toast.error("Password must be at least 8 characters long")
      return
    }

    setSaving(true)
    try {
      const { error } = await supabase.auth.updateUser({
        password: passwordData.new
      })

      if (error) {
        toast.error("Failed to update password")
        console.error(error)
      } else {
        toast.success("Password updated successfully")
        setPasswordData({ current: '', new: '', confirm: '' })
        setShowPasswordChange(false)
      }
    } catch (error) {
      toast.error("An error occurred")
      console.error(error)
    } finally {
      setSaving(false)
    }
  }

  function updateNotificationSettings(key: keyof NotificationSettings, value: boolean) {
    const newSettings = { ...notificationSettings, [key]: value }
    setNotificationSettings(newSettings)
    localStorage.setItem('notification_settings', JSON.stringify(newSettings))
    toast.success("Notification preferences updated")
  }

  if (loading) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="p-8">
        <Card className="text-center py-12">
          <CardContent>
            <User className="h-12 w-12 text-zinc-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-zinc-900 mb-2">Profile not found</h3>
            <p className="text-zinc-500">Unable to load your profile information.</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-black text-zinc-900 tracking-tight flex items-center gap-3">
          <div className="bg-zinc-600 rounded-xl p-2">
            <Settings className="h-6 w-6 text-white" />
          </div>
          My Settings
        </h1>
        <p className="text-zinc-500 mt-1">
          Manage your profile and notification preferences
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Profile Information */}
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
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                value={profile.email}
                disabled
                className="bg-zinc-50"
              />
              <p className="text-xs text-zinc-500">Email cannot be changed</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="full_name">Full Name</Label>
              <Input
                id="full_name"
                value={profile.full_name || ''}
                onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                placeholder="Enter your full name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="employee_id">Employee ID</Label>
              <Input
                id="employee_id"
                value={profile.employee_id || ''}
                onChange={(e) => setProfile({ ...profile, employee_id: e.target.value.toUpperCase() })}
                placeholder="EMP001"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                type="tel"
                value={profile.phone || ''}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                placeholder="+1 (555) 123-4567"
              />
              <p className="text-xs text-zinc-500">Used for SMS job notifications</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="role">Role</Label>
              <Input
                id="role"
                value={profile.role}
                disabled
                className="bg-zinc-50 capitalize"
              />
              <p className="text-xs text-zinc-500">Role cannot be changed</p>
            </div>

            <Button onClick={updateProfile} disabled={saving} className="w-full">
              {saving ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Save Profile
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Security Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Security Settings
            </CardTitle>
            <CardDescription>
              Manage your account security and password
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium">Password</h4>
                <p className="text-sm text-zinc-500">Change your account password</p>
              </div>
              <Button
                variant="outline"
                onClick={() => setShowPasswordChange(!showPasswordChange)}
              >
                {showPasswordChange ? 'Cancel' : 'Change Password'}
              </Button>
            </div>

            {showPasswordChange && (
              <div className="space-y-4 pt-4 border-t">
                <div className="space-y-2">
                  <Label htmlFor="current_password">Current Password</Label>
                  <div className="relative">
                    <Input
                      id="current_password"
                      type={showPasswords.current ? "text" : "password"}
                      value={passwordData.current}
                      onChange={(e) => setPasswordData({ ...passwordData, current: e.target.value })}
                      placeholder="Enter current password"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3"
                      onClick={() => setShowPasswords({ ...showPasswords, current: !showPasswords.current })}
                    >
                      {showPasswords.current ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="new_password">New Password</Label>
                  <div className="relative">
                    <Input
                      id="new_password"
                      type={showPasswords.new ? "text" : "password"}
                      value={passwordData.new}
                      onChange={(e) => setPasswordData({ ...passwordData, new: e.target.value })}
                      placeholder="Enter new password"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3"
                      onClick={() => setShowPasswords({ ...showPasswords, new: !showPasswords.new })}
                    >
                      {showPasswords.new ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirm_password">Confirm New Password</Label>
                  <div className="relative">
                    <Input
                      id="confirm_password"
                      type={showPasswords.confirm ? "text" : "password"}
                      value={passwordData.confirm}
                      onChange={(e) => setPasswordData({ ...passwordData, confirm: e.target.value })}
                      placeholder="Confirm new password"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3"
                      onClick={() => setShowPasswords({ ...showPasswords, confirm: !showPasswords.confirm })}
                    >
                      {showPasswords.confirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>

                <Button onClick={updatePassword} disabled={saving} className="w-full">
                  {saving ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Updating...
                    </>
                  ) : (
                    'Update Password'
                  )}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Notification Preferences */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Notification Preferences
            </CardTitle>
            <CardDescription>
              Choose how you want to receive notifications about your jobs
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-4">
                <h4 className="font-medium text-zinc-900">Job Notifications</h4>
                
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="job_assignments">Job Assignments</Label>
                    <p className="text-sm text-zinc-500">When new jobs are assigned to you</p>
                  </div>
                  <Switch
                    id="job_assignments"
                    checked={notificationSettings.job_assignments}
                    onCheckedChange={(checked) => updateNotificationSettings('job_assignments', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="job_approvals">Job Approvals</Label>
                    <p className="text-sm text-zinc-500">When your completed work is approved</p>
                  </div>
                  <Switch
                    id="job_approvals"
                    checked={notificationSettings.job_approvals}
                    onCheckedChange={(checked) => updateNotificationSettings('job_approvals', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="job_rejections">Job Rejections</Label>
                    <p className="text-sm text-zinc-500">When work needs revision or is rejected</p>
                  </div>
                  <Switch
                    id="job_rejections"
                    checked={notificationSettings.job_rejections}
                    onCheckedChange={(checked) => updateNotificationSettings('job_rejections', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="reminders">Work Reminders</Label>
                    <p className="text-sm text-zinc-500">Reminders about ongoing work</p>
                  </div>
                  <Switch
                    id="reminders"
                    checked={notificationSettings.reminders}
                    onCheckedChange={(checked) => updateNotificationSettings('reminders', checked)}
                  />
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-medium text-zinc-900">Delivery Methods</h4>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Smartphone className="h-4 w-4 text-zinc-500" />
                    <div>
                      <Label htmlFor="sms_notifications">SMS Notifications</Label>
                      <p className="text-sm text-zinc-500">Receive job codes via SMS</p>
                    </div>
                  </div>
                  <Switch
                    id="sms_notifications"
                    checked={notificationSettings.sms_notifications}
                    onCheckedChange={(checked) => updateNotificationSettings('sms_notifications', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="email_notifications">Email Notifications</Label>
                    <p className="text-sm text-zinc-500">Receive updates via email</p>
                  </div>
                  <Switch
                    id="email_notifications"
                    checked={notificationSettings.email_notifications}
                    onCheckedChange={(checked) => updateNotificationSettings('email_notifications', checked)}
                  />
                </div>

                {profile.phone && (
                  <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
                    <div className="text-sm font-medium text-blue-800 mb-1">SMS Phone Number</div>
                    <div className="text-sm text-blue-700">{profile.phone}</div>
                    <div className="text-xs text-blue-600 mt-1">
                      Update your phone number in the profile section to change SMS delivery
                    </div>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}