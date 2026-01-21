"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Calendar, Plus, Search, Filter, Clock, User, CheckCircle, AlertTriangle, CalendarDays, MapPin } from "lucide-react"
import { format, addDays, startOfWeek, endOfWeek, isSameDay, isToday, isBefore, isAfter } from "date-fns"
import { toast } from "sonner"

interface ScheduleItem {
  id: string
  title: string
  type: 'maintenance' | 'inspection' | 'job' | 'training'
  machine_name?: string
  location: string
  assigned_to_name: string
  assigned_to_id: string
  start_time: string
  end_time: string
  priority: 'low' | 'medium' | 'high' | 'urgent'
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled'
  description?: string
  estimated_duration: number // in hours
  created_at: string
}

interface WeekDay {
  date: Date
  isToday: boolean
  items: ScheduleItem[]
}

export default function ProductionSchedulePage() {
  const [scheduleItems, setScheduleItems] = useState<ScheduleItem[]>([])
  const [loading, setLoading] = useState(true)
  const [currentWeek, setCurrentWeek] = useState(new Date())
  const [viewMode, setViewMode] = useState<'week' | 'day'>('week')
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [typeFilter, setTypeFilter] = useState<string>("all")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [newItemDialogOpen, setNewItemDialogOpen] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    fetchScheduleItems()
  }, [currentWeek])

  async function fetchScheduleItems() {
    try {
      // In a real implementation, you would fetch from the database
      // For now, we'll use sample data
      const sampleItems: ScheduleItem[] = [
        {
          id: "1",
          title: "Conveyor Belt Maintenance",
          type: "maintenance",
          machine_name: "Conveyor Belt A",
          location: "Production Line 1",
          assigned_to_name: "John Smith",
          assigned_to_id: "user1",
          start_time: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
          end_time: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000 + 4 * 60 * 60 * 1000).toISOString(),
          priority: "high",
          status: "scheduled",
          description: "Routine maintenance and belt tension adjustment",
          estimated_duration: 4,
          created_at: new Date().toISOString()
        },
        {
          id: "2",
          title: "Safety Inspection",
          type: "inspection",
          machine_name: "Hydraulic Press B",
          location: "Workshop B",
          assigned_to_name: "Sarah Johnson",
          assigned_to_id: "user2",
          start_time: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
          end_time: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000).toISOString(),
          priority: "medium",
          status: "scheduled",
          description: "Monthly safety inspection and compliance check",
          estimated_duration: 2,
          created_at: new Date().toISOString()
        },
        {
          id: "3",
          title: "Emergency Repair",
          type: "job",
          machine_name: "CNC Machine C",
          location: "Precision Workshop",
          assigned_to_name: "Mike Wilson",
          assigned_to_id: "user3",
          start_time: new Date().toISOString(),
          end_time: new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString(),
          priority: "urgent",
          status: "in_progress",
          description: "Spindle motor replacement",
          estimated_duration: 6,
          created_at: new Date().toISOString()
        },
        {
          id: "4",
          title: "Equipment Training",
          type: "training",
          location: "Training Room",
          assigned_to_name: "Lisa Brown",
          assigned_to_id: "user4",
          start_time: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
          end_time: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000 + 3 * 60 * 60 * 1000).toISOString(),
          priority: "low",
          status: "scheduled",
          description: "New equipment operation training for artisans",
          estimated_duration: 3,
          created_at: new Date().toISOString()
        },
        {
          id: "5",
          title: "Preventive Maintenance",
          type: "maintenance",
          machine_name: "Assembly Line E",
          location: "Assembly Hall",
          assigned_to_name: "David Lee",
          assigned_to_id: "user5",
          start_time: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString(),
          end_time: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000 + 5 * 60 * 60 * 1000).toISOString(),
          priority: "medium",
          status: "scheduled",
          description: "Quarterly preventive maintenance check",
          estimated_duration: 5,
          created_at: new Date().toISOString()
        }
      ]

      setScheduleItems(sampleItems)
    } catch (error) {
      console.error("Error fetching schedule items:", error)
    } finally {
      setLoading(false)
    }
  }

  const getWeekDays = (weekStart: Date): WeekDay[] => {
    const days: WeekDay[] = []
    const start = startOfWeek(weekStart, { weekStartsOn: 1 }) // Start on Monday
    
    for (let i = 0; i < 7; i++) {
      const date = addDays(start, i)
      const dayItems = scheduleItems.filter(item => 
        isSameDay(new Date(item.start_time), date)
      )
      
      days.push({
        date,
        isToday: isToday(date),
        items: dayItems
      })
    }
    
    return days
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'maintenance': return 'bg-blue-100 text-blue-800'
      case 'inspection': return 'bg-purple-100 text-purple-800'
      case 'job': return 'bg-orange-100 text-orange-800'
      case 'training': return 'bg-green-100 text-green-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return 'bg-gray-100 text-gray-800'
      case 'in_progress': return 'bg-blue-100 text-blue-800'
      case 'completed': return 'bg-green-100 text-green-800'
      case 'cancelled': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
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

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'urgent': return <AlertTriangle className="h-3 w-3 text-red-600" />
      case 'high': return <AlertTriangle className="h-3 w-3 text-orange-600" />
      default: return null
    }
  }

  const filteredItems = scheduleItems.filter(item => {
    const matchesType = typeFilter === "all" || item.type === typeFilter
    const matchesStatus = statusFilter === "all" || item.status === statusFilter
    return matchesType && matchesStatus
  })

  const todayItems = scheduleItems.filter(item => 
    isSameDay(new Date(item.start_time), new Date())
  )

  const upcomingItems = scheduleItems.filter(item => 
    isAfter(new Date(item.start_time), new Date()) && 
    isBefore(new Date(item.start_time), addDays(new Date(), 7))
  )

  const weekDays = getWeekDays(currentWeek)

  async function handleUpdateItemStatus(itemId: string, newStatus: string) {
    try {
      setScheduleItems(scheduleItems.map(item => 
        item.id === itemId ? { ...item, status: newStatus as any } : item
      ))
      toast.success("Schedule item updated successfully")
    } catch (error) {
      console.error("Error updating schedule item:", error)
      toast.error("Failed to update schedule item")
    }
  }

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
            <Calendar className="h-8 w-8 text-blue-600" />
            Production Schedule
          </h1>
          <p className="text-zinc-500 mt-1">
            Manage maintenance schedules and work assignments
          </p>
        </div>
        <div className="flex gap-2">
          <Select value={viewMode} onValueChange={(value: 'week' | 'day') => setViewMode(value)}>
            <SelectTrigger className="w-[120px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">Week View</SelectItem>
              <SelectItem value="day">Day View</SelectItem>
            </SelectContent>
          </Select>
          <Button className="bg-blue-600 hover:bg-blue-700" onClick={() => setNewItemDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Schedule Item
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-zinc-600">Today's Tasks</p>
                <p className="text-2xl font-bold text-blue-600">{todayItems.length}</p>
              </div>
              <CalendarDays className="h-8 w-8 text-blue-400" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-zinc-600">This Week</p>
                <p className="text-2xl font-bold text-green-600">{upcomingItems.length}</p>
              </div>
              <Calendar className="h-8 w-8 text-green-400" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-zinc-600">In Progress</p>
                <p className="text-2xl font-bold text-orange-600">
                  {scheduleItems.filter(i => i.status === 'in_progress').length}
                </p>
              </div>
              <Clock className="h-8 w-8 text-orange-400" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-zinc-600">Urgent</p>
                <p className="text-2xl font-bold text-red-600">
                  {scheduleItems.filter(i => i.priority === 'urgent').length}
                </p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentWeek(addDays(currentWeek, -7))}
              >
                Previous Week
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentWeek(new Date())}
              >
                This Week
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentWeek(addDays(currentWeek, 7))}
              >
                Next Week
              </Button>
            </div>
            <div className="flex gap-2 ml-auto">
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Filter by type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="maintenance">Maintenance</SelectItem>
                  <SelectItem value="inspection">Inspection</SelectItem>
                  <SelectItem value="job">Job</SelectItem>
                  <SelectItem value="training">Training</SelectItem>
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="scheduled">Scheduled</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Week View */}
      {viewMode === 'week' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Week of {format(startOfWeek(currentWeek, { weekStartsOn: 1 }), 'MMM dd, yyyy')}</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-4">
              {weekDays.map((day, index) => (
                <div key={index} className={`border rounded-lg p-3 min-h-[200px] ${day.isToday ? 'bg-blue-50 border-blue-200' : 'bg-white'}`}>
                  <div className="font-semibold text-sm mb-2 flex items-center justify-between">
                    <span>{format(day.date, 'EEE')}</span>
                    <span className={`text-xs px-2 py-1 rounded ${day.isToday ? 'bg-blue-600 text-white' : 'text-zinc-500'}`}>
                      {format(day.date, 'dd')}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {day.items.map((item) => (
                      <div key={item.id} className="text-xs p-2 rounded border-l-2 border-blue-500 bg-white shadow-sm">
                        <div className="flex items-center gap-1 mb-1">
                          {getPriorityIcon(item.priority)}
                          <Badge className={getTypeColor(item.type)} style={{ fontSize: '10px', padding: '1px 4px' }}>
                            {item.type}
                          </Badge>
                        </div>
                        <p className="font-medium text-zinc-900 line-clamp-1">{item.title}</p>
                        <p className="text-zinc-600 line-clamp-1">{item.assigned_to_name}</p>
                        <p className="text-zinc-500">
                          {format(new Date(item.start_time), 'HH:mm')} - {format(new Date(item.end_time), 'HH:mm')}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Day View */}
      {viewMode === 'day' && (
        <Card>
          <CardHeader>
            <CardTitle>
              Schedule for {format(selectedDate, 'EEEE, MMMM dd, yyyy')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {filteredItems
                .filter(item => isSameDay(new Date(item.start_time), selectedDate))
                .sort((a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime())
                .map((item) => (
                  <div key={item.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          {getPriorityIcon(item.priority)}
                          <h3 className="text-lg font-semibold text-zinc-900">{item.title}</h3>
                          <Badge className={getTypeColor(item.type)}>{item.type}</Badge>
                          <Badge className={getStatusColor(item.status)}>{item.status}</Badge>
                          <Badge className={getPriorityColor(item.priority)}>{item.priority}</Badge>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-zinc-600 mb-2">
                          <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4" />
                            <span>
                              {format(new Date(item.start_time), 'HH:mm')} - {format(new Date(item.end_time), 'HH:mm')}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4" />
                            <span>{item.assigned_to_name}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4" />
                            <span>{item.location}</span>
                          </div>
                        </div>
                        {item.machine_name && (
                          <p className="text-sm text-zinc-600 mb-2">
                            <span className="font-medium">Machine:</span> {item.machine_name}
                          </p>
                        )}
                        {item.description && (
                          <p className="text-sm text-zinc-700">{item.description}</p>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <Select onValueChange={(value) => handleUpdateItemStatus(item.id, value)}>
                          <SelectTrigger className="w-[120px] h-8">
                            <SelectValue placeholder="Update" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="scheduled">Scheduled</SelectItem>
                            <SelectItem value="in_progress">In Progress</SelectItem>
                            <SelectItem value="completed">Completed</SelectItem>
                            <SelectItem value="cancelled">Cancelled</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>
                ))}
              
              {filteredItems.filter(item => isSameDay(new Date(item.start_time), selectedDate)).length === 0 && (
                <div className="text-center py-8">
                  <Calendar className="h-12 w-12 text-zinc-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-zinc-900 mb-2">No items scheduled</h3>
                  <p className="text-zinc-500">No tasks are scheduled for this day.</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Today's Urgent Tasks */}
      {todayItems.filter(item => item.priority === 'urgent' || item.priority === 'high').length > 0 && (
        <Card className="border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="text-red-900 flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              Urgent Tasks Today
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {todayItems
                .filter(item => item.priority === 'urgent' || item.priority === 'high')
                .map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-3 bg-white rounded border">
                    <div>
                      <p className="font-semibold text-zinc-900">{item.title}</p>
                      <p className="text-sm text-zinc-600">
                        {item.assigned_to_name} • {format(new Date(item.start_time), 'HH:mm')}
                      </p>
                    </div>
                    <Badge className={getPriorityColor(item.priority)}>
                      {item.priority}
                    </Badge>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* New Item Dialog */}
      <Dialog open={newItemDialogOpen} onOpenChange={setNewItemDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Schedule New Item</DialogTitle>
            <DialogDescription>
              Add a new maintenance, inspection, or training item to the schedule
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="title">Title</Label>
              <Input id="title" placeholder="Enter task title..." />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="type">Type</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="maintenance">Maintenance</SelectItem>
                    <SelectItem value="inspection">Inspection</SelectItem>
                    <SelectItem value="job">Job</SelectItem>
                    <SelectItem value="training">Training</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="priority">Priority</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" placeholder="Enter task description..." />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setNewItemDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={() => {
                toast.success("Schedule item created successfully")
                setNewItemDialogOpen(false)
              }}>
                Schedule Item
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}