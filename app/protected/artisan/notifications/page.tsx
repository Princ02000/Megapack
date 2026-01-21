"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Bell, Search, CheckCircle, Clock, AlertTriangle, Info, MessageSquare, Briefcase, Settings } from "lucide-react"
import { toast } from "sonner"

interface Notification {
  id: string
  title: string
  message: string
  type: 'job_assigned' | 'job_approved' | 'job_rejected' | 'system' | 'reminder' | 'sms'
  priority: 'low' | 'normal' | 'high' | 'urgent'
  is_read: boolean
  job_code?: string
  created_at: string
  metadata?: {
    job_id?: string
    sender?: string
    action_required?: boolean
  }
}

const typeIcons = {
  job_assigned: Briefcase,
  job_approved: CheckCircle,
  job_rejected: AlertTriangle,
  system: Settings,
  reminder: Clock,
  sms: MessageSquare
}

const typeColors = {
  job_assigned: "bg-blue-100 text-blue-800",
  job_approved: "bg-green-100 text-green-800",
  job_rejected: "bg-red-100 text-red-800",
  system: "bg-gray-100 text-gray-800",
  reminder: "bg-yellow-100 text-yellow-800",
  sms: "bg-purple-100 text-purple-800"
}

const priorityColors = {
  low: "bg-gray-100 text-gray-800",
  normal: "bg-blue-100 text-blue-800",
  high: "bg-orange-100 text-orange-800",
  urgent: "bg-red-100 text-red-800"
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [typeFilter, setTypeFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")
  const supabase = createClient()

  useEffect(() => {
    fetchNotifications()
  }, [])

  async function fetchNotifications() {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      // Mock data for now since we don't have notifications fully implemented
      const mockNotifications: Notification[] = [
        {
          id: '1',
          title: 'New Job Assignment',
          message: 'You have been assigned to job JOB-123456-ABC: Hydraulic System Repair',
          type: 'job_assigned',
          priority: 'high',
          is_read: false,
          job_code: 'JOB-123456-ABC',
          created_at: new Date(Date.now() - 3600000).toISOString(),
          metadata: {
            job_id: 'job1',
            sender: 'Production Manager',
            action_required: true
          }
        },
        {
          id: '2',
          title: 'Job Approved',
          message: 'Your completed work on JOB-789012-DEF has been approved by the production team.',
          type: 'job_approved',
          priority: 'normal',
          is_read: false,
          job_code: 'JOB-789012-DEF',
          created_at: new Date(Date.now() - 7200000).toISOString(),
          metadata: {
            job_id: 'job2',
            sender: 'Production Supervisor'
          }
        },
        {
          id: '3',
          title: 'SMS Notification Sent',
          message: 'Job code JOB-123456-ABC has been sent to your registered phone number.',
          type: 'sms',
          priority: 'normal',
          is_read: true,
          job_code: 'JOB-123456-ABC',
          created_at: new Date(Date.now() - 10800000).toISOString()
        },
        {
          id: '4',
          title: 'Work Reminder',
          message: 'You have an active job (JOB-345678-GHI) that has been in progress for 4 hours.',
          type: 'reminder',
          priority: 'normal',
          is_read: true,
          job_code: 'JOB-345678-GHI',
          created_at: new Date(Date.now() - 14400000).toISOString(),
          metadata: {
            job_id: 'job3',
            action_required: true
          }
        },
        {
          id: '5',
          title: 'Job Requires Revision',
          message: 'Your work on JOB-567890-JKL needs revision. Please check the feedback and resubmit.',
          type: 'job_rejected',
          priority: 'high',
          is_read: true,
          job_code: 'JOB-567890-JKL',
          created_at: new Date(Date.now() - 86400000).toISOString(),
          metadata: {
            job_id: 'job4',
            sender: 'Quality Control',
            action_required: true
          }
        },
        {
          id: '6',
          title: 'System Maintenance',
          message: 'The system will undergo maintenance tonight from 10 PM to 2 AM. Please save your work.',
          type: 'system',
          priority: 'normal',
          is_read: true,
          created_at: new Date(Date.now() - 172800000).toISOString()
        }
      ]

      setNotifications(mockNotifications)
    } catch (error) {
      toast.error("An error occurred")
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  async function markAsRead(notificationId: string) {
    try {
      // In a real implementation, you would update the database
      setNotifications(prev => 
        prev.map(notif => 
          notif.id === notificationId 
            ? { ...notif, is_read: true }
            : notif
        )
      )
      toast.success("Notification marked as read")
    } catch (error) {
      toast.error("Failed to mark notification as read")
    }
  }

  async function markAllAsRead() {
    try {
      setNotifications(prev => 
        prev.map(notif => ({ ...notif, is_read: true }))
      )
      toast.success("All notifications marked as read")
    } catch (error) {
      toast.error("Failed to mark all notifications as read")
    }
  }

  function getTimeAgo(dateString: string): string {
    const now = new Date().getTime()
    const notificationTime = new Date(dateString).getTime()
    const diffInSeconds = Math.floor((now - notificationTime) / 1000)
    
    if (diffInSeconds < 60) return 'Just now'
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`
    return `${Math.floor(diffInSeconds / 86400)}d ago`
  }

  const filteredNotifications = notifications.filter(notification => {
    const matchesSearch = notification.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         notification.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (notification.job_code && notification.job_code.toLowerCase().includes(searchTerm.toLowerCase()))
    
    const matchesType = typeFilter === "all" || notification.type === typeFilter
    const matchesStatus = statusFilter === "all" || 
                         (statusFilter === "unread" && !notification.is_read) ||
                         (statusFilter === "read" && notification.is_read)
    
    return matchesSearch && matchesType && matchesStatus
  })

  const unreadCount = notifications.filter(n => !n.is_read).length

  if (loading) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="h-20 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-black text-zinc-900 tracking-tight flex items-center gap-3">
            <div className="bg-blue-600 rounded-xl p-2 relative">
              <Bell className="h-6 w-6 text-white" />
              {unreadCount > 0 && (
                <div className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </div>
              )}
            </div>
            Notifications
          </h1>
          <p className="text-zinc-500 mt-1">
            Stay updated with job assignments and system messages
          </p>
        </div>
        <div className="flex gap-2">
          {unreadCount > 0 && (
            <Button onClick={markAllAsRead} variant="outline">
              Mark All Read
            </Button>
          )}
          <div className="text-sm text-zinc-500 flex items-center">
            {unreadCount} unread of {notifications.length} total
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-zinc-400" />
          <Input
            placeholder="Search notifications..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="All Types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="job_assigned">Job Assigned</SelectItem>
              <SelectItem value="job_approved">Job Approved</SelectItem>
              <SelectItem value="job_rejected">Job Rejected</SelectItem>
              <SelectItem value="reminder">Reminders</SelectItem>
              <SelectItem value="sms">SMS</SelectItem>
              <SelectItem value="system">System</SelectItem>
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="All" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="unread">Unread</SelectItem>
              <SelectItem value="read">Read</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Notifications List */}
      {filteredNotifications.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <Bell className="h-12 w-12 text-zinc-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-zinc-900 mb-2">No notifications found</h3>
            <p className="text-zinc-500">
              {notifications.length === 0 
                ? "You don't have any notifications yet." 
                : "No notifications match your current filters."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredNotifications.map((notification) => {
            const TypeIcon = typeIcons[notification.type]
            return (
              <Card 
                key={notification.id} 
                className={`transition-all hover:shadow-md cursor-pointer ${
                  !notification.is_read ? 'border-l-4 border-l-blue-500 bg-blue-50/30' : ''
                }`}
                onClick={() => !notification.is_read && markAsRead(notification.id)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-4">
                    <div className={`p-2 rounded-lg ${typeColors[notification.type]} flex-shrink-0`}>
                      <TypeIcon className="h-5 w-5" />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className={`font-semibold ${!notification.is_read ? 'text-zinc-900' : 'text-zinc-700'}`}>
                              {notification.title}
                            </h3>
                            {!notification.is_read && (
                              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                            )}
                          </div>
                          <p className={`text-sm ${!notification.is_read ? 'text-zinc-700' : 'text-zinc-600'} mb-2`}>
                            {notification.message}
                          </p>
                          
                          <div className="flex items-center gap-3 text-xs text-zinc-500">
                            <span>{getTimeAgo(notification.created_at)}</span>
                            {notification.job_code && (
                              <>
                                <span>•</span>
                                <span className="font-medium">{notification.job_code}</span>
                              </>
                            )}
                            {notification.metadata?.sender && (
                              <>
                                <span>•</span>
                                <span>From: {notification.metadata.sender}</span>
                              </>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex flex-col items-end gap-2">
                          <Badge className={priorityColors[notification.priority]}>
                            {notification.priority.toUpperCase()}
                          </Badge>
                          {notification.metadata?.action_required && (
                            <Badge variant="outline" className="text-orange-600 border-orange-200">
                              Action Required
                            </Badge>
                          )}
                        </div>
                      </div>
                      
                      {notification.metadata?.action_required && notification.job_code && (
                        <div className="mt-3 pt-3 border-t border-zinc-100">
                          <Button size="sm" className="mr-2">
                            View Job Details
                          </Button>
                          {!notification.is_read && (
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={(e) => {
                                e.stopPropagation()
                                markAsRead(notification.id)
                              }}
                            >
                              Mark as Read
                            </Button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}