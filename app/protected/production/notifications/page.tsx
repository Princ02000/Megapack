"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Bell, Search, Filter, CheckCircle, AlertTriangle, Info, XCircle, Clock, User, Wrench } from "lucide-react"
import { format } from "date-fns"
import { toast } from "sonner"

interface Notification {
  id: string
  title: string
  message: string
  type: 'info' | 'warning' | 'error' | 'success'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  category: 'job' | 'maintenance' | 'inventory' | 'system' | 'approval'
  is_read: boolean
  created_at: string
  related_job_id?: string
  related_job_code?: string
  sender?: string
}

export default function ProductionNotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [typeFilter, setTypeFilter] = useState<string>("all")
  const [categoryFilter, setCategoryFilter] = useState<string>("all")

  useEffect(() => {
    fetchNotifications()
  }, [])

  async function fetchNotifications() {
    try {
      // Sample notifications data
      const sampleNotifications: Notification[] = [
        {
          id: "1",
          title: "Job Completed - Awaiting Approval",
          message: "John Smith has completed job JOB-123456-ABC (Conveyor Belt Maintenance). Please review and approve.",
          type: "info",
          priority: "medium",
          category: "approval",
          is_read: false,
          created_at: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
          related_job_id: "job1",
          related_job_code: "JOB-123456-ABC",
          sender: "System"
        },
        {
          id: "2",
          title: "Low Stock Alert",
          message: "Hydraulic Oil (HO-032) is running low. Current stock: 2 containers. Minimum required: 5 containers.",
          type: "warning",
          priority: "high",
          category: "inventory",
          is_read: false,
          created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          sender: "Inventory System"
        },
        {
          id: "3",
          title: "Maintenance Overdue",
          message: "Packaging Unit D maintenance is overdue by 5 days. Please schedule immediate maintenance.",
          type: "error",
          priority: "urgent",
          category: "maintenance",
          is_read: false,
          created_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
          sender: "Maintenance System"
        },
        {
          id: "4",
          title: "Job Assignment Successful",
          message: "Successfully assigned job JOB-123457-DEF to Sarah Johnson. SMS notification sent.",
          type: "success",
          priority: "low",
          category: "job",
          is_read: true,
          created_at: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
          related_job_id: "job2",
          related_job_code: "JOB-123457-DEF",
          sender: "Job Management"
        },
        {
          id: "5",
          title: "New Artisan Registration",
          message: "New artisan David Wilson has registered and is awaiting approval.",
          type: "info",
          priority: "medium",
          category: "system",
          is_read: true,
          created_at: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
          sender: "User Management"
        },
        {
          id: "6",
          title: "Machine Status Update",
          message: "CNC Machine C has been marked as operational after maintenance completion.",
          type: "success",
          priority: "low",
          category: "maintenance",
          is_read: true,
          created_at: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
          sender: "Machine Monitor"
        },
        {
          id: "7",
          title: "Urgent Job Created",
          message: "Emergency repair job created for Assembly Line E. Priority: URGENT. Requires immediate attention.",
          type: "error",
          priority: "urgent",
          category: "job",
          is_read: false,
          created_at: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
          related_job_id: "job3",
          related_job_code: "JOB-123458-GHI",
          sender: "Emergency System"
        }
      ]

      setNotifications(sampleNotifications)
    } catch (error) {
      console.error("Error fetching notifications:", error)
    } finally {
      setLoading(false)
    }
  }

  const filteredNotifications = notifications.filter(notification => {
    const matchesSearch = notification.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         notification.message.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesType = typeFilter === "all" || notification.type === typeFilter
    const matchesCategory = categoryFilter === "all" || notification.category === categoryFilter
    
    return matchesSearch && matchesType && matchesCategory
  })

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'success': return <CheckCircle className="h-4 w-4 text-green-600" />
      case 'warning': return <AlertTriangle className="h-4 w-4 text-yellow-600" />
      case 'error': return <XCircle className="h-4 w-4 text-red-600" />
      default: return <Info className="h-4 w-4 text-blue-600" />
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'success': return 'bg-green-100 text-green-800'
      case 'warning': return 'bg-yellow-100 text-yellow-800'
      case 'error': return 'bg-red-100 text-red-800'
      default: return 'bg-blue-100 text-blue-800'
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-100 text-red-800'
      case 'high': return 'bg-orange-100 text-orange-800'
      case 'medium': return 'bg-yellow-100 text-yellow-800'
      default: return 'bg-green-100 text-green-800'
    }
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'job': return <Wrench className="h-4 w-4" />
      case 'maintenance': return <Wrench className="h-4 w-4" />
      case 'approval': return <CheckCircle className="h-4 w-4" />
      case 'inventory': return <AlertTriangle className="h-4 w-4" />
      default: return <Info className="h-4 w-4" />
    }
  }

  async function markAsRead(notificationId: string) {
    try {
      setNotifications(notifications.map(notification => 
        notification.id === notificationId ? { ...notification, is_read: true } : notification
      ))
      toast.success("Notification marked as read")
    } catch (error) {
      console.error("Error marking notification as read:", error)
      toast.error("Failed to mark notification as read")
    }
  }

  async function markAllAsRead() {
    try {
      setNotifications(notifications.map(notification => ({ ...notification, is_read: true })))
      toast.success("All notifications marked as read")
    } catch (error) {
      console.error("Error marking all notifications as read:", error)
      toast.error("Failed to mark all notifications as read")
    }
  }

  async function deleteNotification(notificationId: string) {
    try {
      setNotifications(notifications.filter(notification => notification.id !== notificationId))
      toast.success("Notification deleted")
    } catch (error) {
      console.error("Error deleting notification:", error)
      toast.error("Failed to delete notification")
    }
  }

  const unreadCount = notifications.filter(n => !n.is_read).length
  const urgentCount = notifications.filter(n => n.priority === 'urgent' && !n.is_read).length

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-zinc-900"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 flex items-center gap-3">
            <Bell className="h-8 w-8 text-blue-600" />
            Notifications
          </h1>
          <p className="text-zinc-500 mt-1">
            Stay updated with system alerts and job updates
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={markAllAsRead}>
            Mark All Read
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-zinc-600">Total</p>
                <p className="text-2xl font-bold text-zinc-900">{notifications.length}</p>
              </div>
              <Bell className="h-8 w-8 text-zinc-400" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-zinc-600">Unread</p>
                <p className="text-2xl font-bold text-blue-600">{unreadCount}</p>
              </div>
              <Clock className="h-8 w-8 text-blue-400" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-zinc-600">Urgent</p>
                <p className="text-2xl font-bold text-red-600">{urgentCount}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-400" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-zinc-600">Today</p>
                <p className="text-2xl font-bold text-green-600">
                  {notifications.filter(n => 
                    new Date(n.created_at).toDateString() === new Date().toDateString()
                  ).length}
                </p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Urgent Notifications Alert */}
      {urgentCount > 0 && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <AlertTriangle className="h-6 w-6 text-red-600" />
              <div>
                <h3 className="font-semibold text-red-900">Urgent Notifications</h3>
                <p className="text-sm text-red-800">
                  You have {urgentCount} urgent notifications requiring immediate attention
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-zinc-400 h-4 w-4" />
                <Input
                  placeholder="Search notifications..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-full sm:w-[150px]">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="info">Info</SelectItem>
                <SelectItem value="success">Success</SelectItem>
                <SelectItem value="warning">Warning</SelectItem>
                <SelectItem value="error">Error</SelectItem>
              </SelectContent>
            </Select>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-full sm:w-[150px]">
                <SelectValue placeholder="Filter by category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="job">Jobs</SelectItem>
                <SelectItem value="maintenance">Maintenance</SelectItem>
                <SelectItem value="inventory">Inventory</SelectItem>
                <SelectItem value="approval">Approvals</SelectItem>
                <SelectItem value="system">System</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Notifications Tabs */}
      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all">All Notifications</TabsTrigger>
          <TabsTrigger value="unread">Unread ({unreadCount})</TabsTrigger>
          <TabsTrigger value="urgent">Urgent</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          <div className="space-y-3">
            {filteredNotifications.map((notification) => (
              <Card key={notification.id} className={`hover:shadow-md transition-shadow ${!notification.is_read ? 'border-l-4 border-l-blue-500 bg-blue-50/30' : ''}`}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        {getTypeIcon(notification.type)}
                        <h3 className={`font-semibold ${!notification.is_read ? 'text-zinc-900' : 'text-zinc-700'}`}>
                          {notification.title}
                        </h3>
                        <Badge className={getTypeColor(notification.type)}>
                          {notification.type}
                        </Badge>
                        <Badge className={getPriorityColor(notification.priority)}>
                          {notification.priority}
                        </Badge>
                        <div className="flex items-center gap-1 text-zinc-500">
                          {getCategoryIcon(notification.category)}
                          <span className="text-xs">{notification.category}</span>
                        </div>
                      </div>
                      <p className={`text-sm mb-2 ${!notification.is_read ? 'text-zinc-800' : 'text-zinc-600'}`}>
                        {notification.message}
                      </p>
                      <div className="flex items-center gap-4 text-xs text-zinc-500">
                        <div className="flex items-center gap-1">
                          <User className="h-3 w-3" />
                          <span>{notification.sender}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          <span>{format(new Date(notification.created_at), 'MMM dd, HH:mm')}</span>
                        </div>
                        {notification.related_job_code && (
                          <div className="font-mono bg-zinc-100 px-2 py-1 rounded">
                            {notification.related_job_code}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {!notification.is_read && (
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => markAsRead(notification.id)}
                        >
                          Mark Read
                        </Button>
                      )}
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => deleteNotification(notification.id)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="unread">
          <div className="space-y-3">
            {filteredNotifications.filter(n => !n.is_read).map((notification) => (
              <Card key={notification.id} className="border-l-4 border-l-blue-500 bg-blue-50/30 hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        {getTypeIcon(notification.type)}
                        <h3 className="font-semibold text-zinc-900">{notification.title}</h3>
                        <Badge className={getTypeColor(notification.type)}>
                          {notification.type}
                        </Badge>
                        <Badge className={getPriorityColor(notification.priority)}>
                          {notification.priority}
                        </Badge>
                      </div>
                      <p className="text-sm text-zinc-800 mb-2">{notification.message}</p>
                      <div className="flex items-center gap-4 text-xs text-zinc-500">
                        <span>{notification.sender}</span>
                        <span>{format(new Date(notification.created_at), 'MMM dd, HH:mm')}</span>
                      </div>
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => markAsRead(notification.id)}
                    >
                      Mark Read
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="urgent">
          <div className="space-y-3">
            {filteredNotifications.filter(n => n.priority === 'urgent').map((notification) => (
              <Card key={notification.id} className="border-l-4 border-l-red-500 bg-red-50/30 hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        {getTypeIcon(notification.type)}
                        <h3 className="font-semibold text-zinc-900">{notification.title}</h3>
                        <Badge className="bg-red-100 text-red-800">URGENT</Badge>
                        <Badge className={getTypeColor(notification.type)}>
                          {notification.type}
                        </Badge>
                      </div>
                      <p className="text-sm text-zinc-800 mb-2">{notification.message}</p>
                      <div className="flex items-center gap-4 text-xs text-zinc-500">
                        <span>{notification.sender}</span>
                        <span>{format(new Date(notification.created_at), 'MMM dd, HH:mm')}</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {!notification.is_read && (
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => markAsRead(notification.id)}
                        >
                          Mark Read
                        </Button>
                      )}
                      <Button size="sm" className="bg-red-600 hover:bg-red-700">
                        Take Action
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {filteredNotifications.length === 0 && (
        <Card>
          <CardContent className="p-8 text-center">
            <Bell className="h-12 w-12 text-zinc-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-zinc-900 mb-2">No notifications found</h3>
            <p className="text-zinc-500">You're all caught up! No notifications match your current filters.</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}