"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  ClipboardCheck, 
  Search, 
  Filter, 
  Plus, 
  Eye, 
  CheckCircle, 
  XCircle, 
  Clock,
  AlertTriangle,
  TrendingUp,
  Users,
  Calendar
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"

interface Inspection {
  id: string
  job_code: string
  machine_name: string
  artisan_name: string
  inspection_type: string
  status: 'pending' | 'in_progress' | 'completed' | 'failed'
  priority: 'low' | 'medium' | 'high' | 'critical'
  created_at: string
  completed_at?: string
  inspector_name?: string
  quality_score?: number
  defects_found: number
  notes?: string
}

export default function AdminInspectionsPage() {
  const [inspections, setInspections] = useState<Inspection[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [priorityFilter, setPriorityFilter] = useState("all")
  const supabase = createClient()

  useEffect(() => {
    fetchInspections()
  }, [])

  async function fetchInspections() {
    try {
      // Mock data for demonstration
      const mockInspections: Inspection[] = [
        {
          id: "1",
          job_code: "JOB-240001-001",
          machine_name: "Packaging Line A",
          artisan_name: "John Doe",
          inspection_type: "Quality Control",
          status: "completed",
          priority: "high",
          created_at: "2024-01-15T08:00:00Z",
          completed_at: "2024-01-15T10:30:00Z",
          inspector_name: "Jane Smith",
          quality_score: 95,
          defects_found: 1,
          notes: "Minor adjustment needed on sealing mechanism"
        },
        {
          id: "2",
          job_code: "JOB-240001-002",
          machine_name: "Conveyor System B",
          artisan_name: "Mike Johnson",
          inspection_type: "Safety Check",
          status: "in_progress",
          priority: "critical",
          created_at: "2024-01-15T09:00:00Z",
          inspector_name: "Bob Wilson",
          defects_found: 0
        },
        {
          id: "3",
          job_code: "JOB-240001-003",
          machine_name: "Labeling Machine C",
          artisan_name: "Sarah Davis",
          inspection_type: "Preventive",
          status: "pending",
          priority: "medium",
          created_at: "2024-01-15T10:00:00Z",
          defects_found: 0
        }
      ]
      
      setInspections(mockInspections)
    } catch (error) {
      console.error("Error fetching inspections:", error)
      toast.error("Failed to load inspections")
    } finally {
      setLoading(false)
    }
  }

  const filteredInspections = inspections.filter(inspection => {
    const matchesSearch = inspection.job_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         inspection.machine_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         inspection.artisan_name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === "all" || inspection.status === statusFilter
    const matchesPriority = priorityFilter === "all" || inspection.priority === priorityFilter
    
    return matchesSearch && matchesStatus && matchesPriority
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800'
      case 'in_progress': return 'bg-blue-100 text-blue-800'
      case 'pending': return 'bg-yellow-100 text-yellow-800'
      case 'failed': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-red-100 text-red-800'
      case 'high': return 'bg-orange-100 text-orange-800'
      case 'medium': return 'bg-yellow-100 text-yellow-800'
      case 'low': return 'bg-green-100 text-green-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const stats = {
    total: inspections.length,
    completed: inspections.filter(i => i.status === 'completed').length,
    pending: inspections.filter(i => i.status === 'pending').length,
    inProgress: inspections.filter(i => i.status === 'in_progress').length,
    avgQualityScore: inspections.filter(i => i.quality_score).reduce((acc, i) => acc + (i.quality_score || 0), 0) / inspections.filter(i => i.quality_score).length || 0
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
          <h1 className="text-3xl font-bold text-gray-900">Quality Control & Inspections</h1>
          <p className="text-gray-600 mt-1">Monitor and manage all quality control inspections</p>
        </div>
        <Button className="bg-red-600 hover:bg-red-700">
          <Plus className="h-4 w-4 mr-2" />
          Schedule Inspection
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <ClipboardCheck className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm text-gray-600">Total Inspections</p>
                <p className="text-2xl font-bold">{stats.total}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm text-gray-600">Completed</p>
                <p className="text-2xl font-bold">{stats.completed}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm text-gray-600">In Progress</p>
                <p className="text-2xl font-bold">{stats.inProgress}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-yellow-600" />
              <div>
                <p className="text-sm text-gray-600">Pending</p>
                <p className="text-2xl font-bold">{stats.pending}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm text-gray-600">Avg Quality Score</p>
                <p className="text-2xl font-bold">{stats.avgQualityScore.toFixed(1)}%</p>
              </div>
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
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search by job code, machine, or artisan..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
              </SelectContent>
            </Select>
            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Filter by priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Priorities</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="low">Low</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Inspections List */}
      <Card>
        <CardHeader>
          <CardTitle>Inspection Records</CardTitle>
          <CardDescription>
            {filteredInspections.length} of {inspections.length} inspections
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredInspections.map((inspection) => (
              <div key={inspection.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <Badge variant="outline" className="font-mono">
                      {inspection.job_code}
                    </Badge>
                    <Badge className={getStatusColor(inspection.status)}>
                      {inspection.status.replace('_', ' ')}
                    </Badge>
                    <Badge className={getPriorityColor(inspection.priority)}>
                      {inspection.priority}
                    </Badge>
                  </div>
                  <Button variant="outline" size="sm">
                    <Eye className="h-4 w-4 mr-2" />
                    View Details
                  </Button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Machine</p>
                    <p className="font-medium">{inspection.machine_name}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Artisan</p>
                    <p className="font-medium">{inspection.artisan_name}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Inspection Type</p>
                    <p className="font-medium">{inspection.inspection_type}</p>
                  </div>
                  {inspection.inspector_name && (
                    <div>
                      <p className="text-gray-600">Inspector</p>
                      <p className="font-medium">{inspection.inspector_name}</p>
                    </div>
                  )}
                  {inspection.quality_score && (
                    <div>
                      <p className="text-gray-600">Quality Score</p>
                      <p className="font-medium">{inspection.quality_score}%</p>
                    </div>
                  )}
                  <div>
                    <p className="text-gray-600">Defects Found</p>
                    <p className="font-medium">{inspection.defects_found}</p>
                  </div>
                </div>
                
                {inspection.notes && (
                  <div className="mt-3 pt-3 border-t">
                    <p className="text-gray-600 text-sm">Notes</p>
                    <p className="text-sm">{inspection.notes}</p>
                  </div>
                )}
              </div>
            ))}
            
            {filteredInspections.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <ClipboardCheck className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No inspections found matching your criteria</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}