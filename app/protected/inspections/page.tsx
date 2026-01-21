"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ClipboardCheck, Plus, Search, Filter, Calendar, User, CheckCircle, XCircle, Clock } from "lucide-react"
import Link from "next/link"
import { format } from "date-fns"

interface Inspection {
  id: string
  title: string
  machine_name: string
  inspector_name: string
  status: 'pending' | 'in_progress' | 'completed' | 'failed'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  scheduled_date: string
  completed_date?: string
  created_at: string
}

export default function InspectionsPage() {
  const [inspections, setInspections] = useState<Inspection[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [priorityFilter, setPriorityFilter] = useState<string>("all")
  const supabase = createClient()

  useEffect(() => {
    fetchInspections()
  }, [])

  async function fetchInspections() {
    try {
      const { data, error } = await supabase
        .from("inspections")
        .select(`
          *,
          inspector:profiles!inspections_inspector_id_fkey(full_name)
        `)
        .order("created_at", { ascending: false })

      if (error) throw error

      const formattedInspections = data?.map(inspection => ({
        ...inspection,
        inspector_name: inspection.inspector?.full_name || "Unassigned"
      })) || []

      setInspections(formattedInspections)
    } catch (error) {
      console.error("Error fetching inspections:", error)
    } finally {
      setLoading(false)
    }
  }

  const filteredInspections = inspections.filter(inspection => {
    const matchesSearch = inspection.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         inspection.machine_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         inspection.inspector_name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === "all" || inspection.status === statusFilter
    const matchesPriority = priorityFilter === "all" || inspection.priority === priorityFilter
    
    return matchesSearch && matchesStatus && matchesPriority
  })

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-4 w-4 text-green-600" />
      case 'failed': return <XCircle className="h-4 w-4 text-red-600" />
      case 'in_progress': return <Clock className="h-4 w-4 text-blue-600" />
      default: return <Clock className="h-4 w-4 text-gray-600" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800'
      case 'failed': return 'bg-red-100 text-red-800'
      case 'in_progress': return 'bg-blue-100 text-blue-800'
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

  const getInspectionsByStatus = (status: string) => {
    return filteredInspections.filter(inspection => inspection.status === status)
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
            <ClipboardCheck className="h-8 w-8 text-blue-600" />
            Quality Inspections
          </h1>
          <p className="text-zinc-500 mt-1">
            Manage and track quality control inspections
          </p>
        </div>
        <Button asChild className="bg-blue-600 hover:bg-blue-700">
          <Link href="/protected/inspections/new">
            <Plus className="h-4 w-4 mr-2" />
            New Inspection
          </Link>
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-zinc-600">Total</p>
                <p className="text-2xl font-bold text-zinc-900">{inspections.length}</p>
              </div>
              <ClipboardCheck className="h-8 w-8 text-zinc-400" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-zinc-600">Pending</p>
                <p className="text-2xl font-bold text-orange-600">
                  {getInspectionsByStatus('pending').length}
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
                <p className="text-sm font-medium text-zinc-600">Completed</p>
                <p className="text-2xl font-bold text-green-600">
                  {getInspectionsByStatus('completed').length}
                </p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-400" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-zinc-600">Failed</p>
                <p className="text-2xl font-bold text-red-600">
                  {getInspectionsByStatus('failed').length}
                </p>
              </div>
              <XCircle className="h-8 w-8 text-red-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-zinc-400 h-4 w-4" />
                <Input
                  placeholder="Search inspections..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
              </SelectContent>
            </Select>
            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Filter by priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Priority</SelectItem>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="urgent">Urgent</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Inspections Tabs */}
      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all">All Inspections</TabsTrigger>
          <TabsTrigger value="pending">Pending</TabsTrigger>
          <TabsTrigger value="in_progress">In Progress</TabsTrigger>
          <TabsTrigger value="completed">Completed</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          {filteredInspections.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <ClipboardCheck className="h-12 w-12 text-zinc-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-zinc-900 mb-2">No inspections found</h3>
                <p className="text-zinc-500 mb-4">Get started by creating your first inspection.</p>
                <Button asChild>
                  <Link href="/protected/inspections/new">
                    <Plus className="h-4 w-4 mr-2" />
                    Create Inspection
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {filteredInspections.map((inspection) => (
                <Card key={inspection.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          {getStatusIcon(inspection.status)}
                          <h3 className="text-lg font-semibold text-zinc-900">
                            {inspection.title}
                          </h3>
                          <Badge className={getStatusColor(inspection.status)}>
                            {inspection.status.replace('_', ' ')}
                          </Badge>
                          <Badge className={getPriorityColor(inspection.priority)}>
                            {inspection.priority}
                          </Badge>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-zinc-600">
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4" />
                            <span>Inspector: {inspection.inspector_name}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4" />
                            <span>Scheduled: {format(new Date(inspection.scheduled_date), 'MMM dd, yyyy')}</span>
                          </div>
                          {inspection.completed_date && (
                            <div className="flex items-center gap-2">
                              <CheckCircle className="h-4 w-4" />
                              <span>Completed: {format(new Date(inspection.completed_date), 'MMM dd, yyyy')}</span>
                            </div>
                          )}
                        </div>
                        <p className="text-zinc-700 mt-2">Machine: {inspection.machine_name}</p>
                      </div>
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/protected/inspections/${inspection.id}`}>
                          View Details
                        </Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="pending">
          <div className="grid gap-4">
            {getInspectionsByStatus('pending').map((inspection) => (
              <Card key={inspection.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        {getStatusIcon(inspection.status)}
                        <h3 className="text-lg font-semibold text-zinc-900">
                          {inspection.title}
                        </h3>
                        <Badge className={getPriorityColor(inspection.priority)}>
                          {inspection.priority}
                        </Badge>
                      </div>
                      <p className="text-zinc-700">Machine: {inspection.machine_name}</p>
                      <p className="text-sm text-zinc-600 mt-1">
                        Scheduled: {format(new Date(inspection.scheduled_date), 'MMM dd, yyyy')}
                      </p>
                    </div>
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/protected/inspections/${inspection.id}`}>
                        Start Inspection
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="in_progress">
          <div className="grid gap-4">
            {getInspectionsByStatus('in_progress').map((inspection) => (
              <Card key={inspection.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        {getStatusIcon(inspection.status)}
                        <h3 className="text-lg font-semibold text-zinc-900">
                          {inspection.title}
                        </h3>
                        <Badge className="bg-blue-100 text-blue-800">In Progress</Badge>
                      </div>
                      <p className="text-zinc-700">Machine: {inspection.machine_name}</p>
                      <p className="text-sm text-zinc-600 mt-1">
                        Inspector: {inspection.inspector_name}
                      </p>
                    </div>
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/protected/inspections/${inspection.id}`}>
                        Continue
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="completed">
          <div className="grid gap-4">
            {getInspectionsByStatus('completed').map((inspection) => (
              <Card key={inspection.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        {getStatusIcon(inspection.status)}
                        <h3 className="text-lg font-semibold text-zinc-900">
                          {inspection.title}
                        </h3>
                        <Badge className="bg-green-100 text-green-800">Completed</Badge>
                      </div>
                      <p className="text-zinc-700">Machine: {inspection.machine_name}</p>
                      <p className="text-sm text-zinc-600 mt-1">
                        Completed: {inspection.completed_date && format(new Date(inspection.completed_date), 'MMM dd, yyyy')}
                      </p>
                    </div>
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/protected/inspections/${inspection.id}`}>
                        View Report
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}