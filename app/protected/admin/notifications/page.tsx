"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Switch } from "@/components/ui/switch"
import { 
  Bell, 
  Search, 
  Settings, 
  AlertTriangle, 
  Info, 
  CheckCircle, 
  XCircle,
  Clock,
  Users,
  Wrench,
  Package,
  Calendar,
  Mail,
  MessageSquare,
  Smartphone
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"

interface SystemAlert {
  id: string
  type: 'critical' | 'warning' | 'info' | 'success'
  category: 'system' | 'maintenance' | 'inventory' | 'production' | 'quality' | 'security'
  title: string
  message: string
  created_at: string
  read: boolean
  acknowledged: boolean
  source: string
  affected_users?: number
  action_required: boolean
}

interface NotificationSettings {
  email_enabled: boolean
  sms_enabled: boolean
  push_enabled: boolean
  critical_alerts: boolean
  maintenance_alerts: boolean
  inventory_alerts: boolean
  production_alerts: boolean
  quality_alerts: boolean
  security_alerts: boolean
}

export default function AdminNotificationsPage() {
  const [alerts, setAlerts] = useState<SystemAlert[]>([])
  const [settings, setSettings] = useState<NotificationSettings>({
    email_enabled: true,
    sms_enabled: true,
    push_enabled: true,
    critical_alerts: true,
    maintenance_alerts: true,
    inventory_alerts: true,
    production_alerts: true,
    quality_alerts: true,
    security_alerts: true
  })
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [typeFilter, setTypeFilter] = useState("all")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [activeTab, setActiveTab] = useState("alerts")
  const supabase = createClient()

  useEffect(() => {
    fetchAlerts()
    fetchSettings()
  }, [])

  async function fetchAlerts() {
    try {
      // Mock data for demonstration
      const mockAlerts: SystemAlert[] = [
        {
          id: "1",
          type: "critical",
          category: "system",
          title: "Database Connection Issues",
          message: "Multiple database connection timeouts detected. System performance may be affected.",
          created_at: "2024-01-15T08:00:00Z",
          read: false,
          acknowledged: false,
          source: "Database Monitor",
          affected_users: 25,
          action_required: true
        },
        {
          id: "2",
          type: "warning",
          category: "maintenance",
          title: "Scheduled Maintenance Due",
          message: "Packaging Line A requires scheduled maintenance within 48 hours.",
          created_at: "2024-01-15T07:30:00Z",
          read: true,
          acknowledged: false,
          source: "Maintenance Scheduler",
          action_required: true
        },
        {
          id: "3",
          type: "info",
          category: "inventory",
          title: "Low Stock Alert",
          message: "Packaging materials inventory is below minimum threshold (15% remaining).",
          created_at: "2024-01-15T07:00:00Z",
          read: true,
          acknowledged: true,
          source: "Inventory System",
          action_required: false
        },
        {
          id: "4",
          type: "success",
          category: "production",
          title: "Production Target Achieved",
          message: "Daily production target exceeded by 12%. Great work team!",
          created_at: "2024-01-14T18:00:00Z",
          read: true,
          acknowledged: true,
          source: "Production Monitor",
          action_required: false
        },
        {
          id: "5",
          type: "warning",
          category: "quality",
          title: "Quality Score Below Threshold",
          message: "Quality inspection scores for Batch #2024-001 are below acceptable threshold (85%).",
          created_at: "2024-01-14T16:30:00Z",
          read: false,
          acknowledged: false,
          source: "Quality Control",
          action_required: true
        }
      ]
      
      setAlerts(mockAlerts)
    } catch (error) {
      console.error("Error fetching alerts:", error)
      toast.error("Failed to load system alerts")
    } finally {
      setLoading(false)
    }
  }

  async function fetchSettings() {
    try {
      // Mock settings - in real app, fetch from database
      // Settings are already initialized in state
    } catch (error) {
      console.error("Error fetching settings:", error)
    }
  }

  async function updateSettings(newSettings: Partial<NotificationSettings>) {
    try {
      setSettings(prev => ({ ...prev, ...newSettings }))
      toast.success("Notification settings updated")
    } catch (error) {
      console.error("Error updating settings:", error)
      toast.error("Failed to update settings")
    }
  }

  async function markAsRead(alertId: string) {
    try {
      setAlerts(prev => prev.map(alert => 
        alert.id === alertId ? { ...alert, read: true } : alert
      ))
      toast.success("Alert marked as read")
    } catch (error) {
      console.error("Error marking alert as read:", error)
      toast.error("Failed to update alert")
    }
  }

  async function acknowledgeAlert(alertId: string) {
    try {
      setAlerts(prev => prev.map(alert => 
        alert.id === alertId ? { ...alert, acknowledged: true, read: true } : alert
      ))
      toast.success("Alert acknowledged")
    } catch (error) {
      console.error("Error acknowledging alert:", error)
      toast.error("Failed to acknowledge alert")
    }
  }

  const filteredAlerts = alerts.filter(alert => {
    const matchesSearch = alert.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         alert.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         alert.source.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesType = typeFilter === "all" || alert.type === typeFilter
    const matchesCategory = categoryFilter === "all" || alert.category === categoryFilter
    
    return matchesSearch && matchesType && matchesCategory
  })

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'critical': return <XCircle className="h-5 w-5 text-red-600" />
      case 'warning': return <AlertTriangle className="h-5 w-5 text-yellow-600" />
      case 'info': return <Info className="h-5 w-5 text-blue-600" />
      case 'success': return <CheckCircle className="h-5 w-5 text-green-600" />
      default: return <Bell className="h-5 w-5 text-gray-600" />
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200'
      case 'warning': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'info': return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'success': return 'bg-green-100 text-green-800 border-green-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'maintenance': return <Wrench className="h-4 w-4" />
      case 'inventory': return <Package className="h-4 w-4" />
      case 'production': return <Calendar className="h-4 w-4" />
      case 'quality': return <CheckCircle className="h-4 w-4" />
      case 'security': return <AlertTriangle className="h-4 w-4" />
      default: return <Bell className="h-4 w-4" />
    }
  }

  const stats = {
    total: alerts.length,
    unread: alerts.filter(a => !a.read).length,
    critical: alerts.filter(a => a.type === 'critical').length,
    actionRequired: alerts.filter(a => a.action_required && !a.acknowledged).length
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">System Alerts & Notifications</h1>
          <p className="text-gray-600 mt-1">Monitor system-wide alerts and manage notification settings</p>
        </div>
        <Button variant="outline">
          <Settings className="h-4 w-4 mr-2" />
          Configure Alerts
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm text-gray-600">Total Alerts</p>
                <p className="text-2xl font-bold">{stats.total}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Mail className="h-5 w-5 text-orange-600" />
              <div>
                <p className="text-sm text-gray-600">Unread</p>
                <p className="text-2xl font-bold">{stats.unread}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <XCircle className="h-5 w-5 text-red-600" />
              <div>
                <p className="text-sm text-gray-600">Critical</p>
                <p className="text-2xl font-bold">{stats.critical}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-yellow-600" />
              <div>
                <p className="text-sm text-gray-600">Action Required</p>
                <p className="text-2xl font-bold">{stats.actionRequired}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="alerts">System Alerts</TabsTrigger>
          <TabsTrigger value="settings">Notification Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="alerts" className="space-y-4">
          {/* Filters */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                      placeholder="Search alerts..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger className="w-full sm:w-48">
                    <SelectValue placeholder="Filter by type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                    <SelectItem value="warning">Warning</SelectItem>
                    <SelectItem value="info">Info</SelectItem>
                    <SelectItem value="success">Success</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="w-full sm:w-48">
                    <SelectValue placeholder="Filter by category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    <SelectItem value="system">System</SelectItem>
                    <SelectItem value="maintenance">Maintenance</SelectItem>
                    <SelectItem value="inventory">Inventory</SelectItem>
                    <SelectItem value="production">Production</SelectItem>
                    <SelectItem value="quality">Quality</SelectItem>
                    <SelectItem value="security">Security</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Alerts List */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Alerts</CardTitle>
              <CardDescription>
                {filteredAlerts.length} of {alerts.length} alerts
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredAlerts.map((alert) => (
                  <div 
                    key={alert.id} 
                    className={`border rounded-lg p-4 transition-colors ${
                      !alert.read ? 'bg-blue-50 border-blue-200' : 'hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        {getTypeIcon(alert.type)}
                        <div>
                          <h3 className="font-semibold text-gray-900">{alert.title}</h3>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge className={getTypeColor(alert.type)}>
                              {alert.type}
                            </Badge>
                            <Badge variant="outline" className="flex items-center gap-1">
                              {getCategoryIcon(alert.category)}
                              {alert.category}
                            </Badge>
                            {!alert.read && (
                              <Badge className="bg-blue-100 text-blue-800">
                                New
                              </Badge>
                            )}
                            {alert.action_required && !alert.acknowledged && (
                              <Badge className="bg-orange-100 text-orange-800">
                                Action Required
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {!alert.read && (
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => markAsRead(alert.id)}
                          >
                            Mark Read
                          </Button>
                        )}
                        {alert.action_required && !alert.acknowledged && (
                          <Button 
                            size="sm"
                            onClick={() => acknowledgeAlert(alert.id)}
                          >
                            Acknowledge
                          </Button>
                        )}
                      </div>
                    </div>
                    
                    <p className="text-gray-700 mb-3">{alert.message}</p>
                    
                    <div className="flex items-center justify-between text-sm text-gray-500">
                      <div className="flex items-center gap-4">
                        <span>Source: {alert.source}</span>
                        {alert.affected_users && (
                          <span className="flex items-center gap-1">
                            <Users className="h-4 w-4" />
                            {alert.affected_users} users affected
                          </span>
                        )}
                      </div>
                      <span>{new Date(alert.created_at).toLocaleString()}</span>
                    </div>
                  </div>
                ))}
                
                {filteredAlerts.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <Bell className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No alerts found matching your criteria</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Delivery Methods */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" />
                  Delivery Methods
                </CardTitle>
                <CardDescription>
                  Choose how you want to receive notifications
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-gray-600" />
                    <span>Email Notifications</span>
                  </div>
                  <Switch
                    checked={settings.email_enabled}
                    onCheckedChange={(checked) => updateSettings({ email_enabled: checked })}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Smartphone className="h-4 w-4 text-gray-600" />
                    <span>SMS Notifications</span>
                  </div>
                  <Switch
                    checked={settings.sms_enabled}
                    onCheckedChange={(checked) => updateSettings({ sms_enabled: checked })}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Bell className="h-4 w-4 text-gray-600" />
                    <span>Push Notifications</span>
                  </div>
                  <Switch
                    checked={settings.push_enabled}
                    onCheckedChange={(checked) => updateSettings({ push_enabled: checked })}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Alert Categories */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Alert Categories
                </CardTitle>
                <CardDescription>
                  Select which types of alerts you want to receive
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <XCircle className="h-4 w-4 text-red-600" />
                    <span>Critical System Alerts</span>
                  </div>
                  <Switch
                    checked={settings.critical_alerts}
                    onCheckedChange={(checked) => updateSettings({ critical_alerts: checked })}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Wrench className="h-4 w-4 text-gray-600" />
                    <span>Maintenance Alerts</span>
                  </div>
                  <Switch
                    checked={settings.maintenance_alerts}
                    onCheckedChange={(checked) => updateSettings({ maintenance_alerts: checked })}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Package className="h-4 w-4 text-gray-600" />
                    <span>Inventory Alerts</span>
                  </div>
                  <Switch
                    checked={settings.inventory_alerts}
                    onCheckedChange={(checked) => updateSettings({ inventory_alerts: checked })}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-gray-600" />
                    <span>Production Alerts</span>
                  </div>
                  <Switch
                    checked={settings.production_alerts}
                    onCheckedChange={(checked) => updateSettings({ production_alerts: checked })}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-gray-600" />
                    <span>Quality Alerts</span>
                  </div>
                  <Switch
                    checked={settings.quality_alerts}
                    onCheckedChange={(checked) => updateSettings({ quality_alerts: checked })}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-gray-600" />
                    <span>Security Alerts</span>
                  </div>
                  <Switch
                    checked={settings.security_alerts}
                    onCheckedChange={(checked) => updateSettings({ security_alerts: checked })}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}