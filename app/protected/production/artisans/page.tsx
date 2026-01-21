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
import { Users, Plus, Search, Filter, Calendar, User, CheckCircle, XCircle, Clock, AlertTriangle, Phone, Mail, Wrench, Star } from "lucide-react"
import { format } from "date-fns"
import { toast } from "sonner"

interface Artisan {
  id: string
  full_name: string
  email: string
  phone?: string
  employee_id?: string
  status: 'active' | 'inactive' | 'on_leave'
  specialization?: string
  experience_years?: number
  current_jobs: number
  completed_jobs: number
  average_rating: number
  last_active?: string
  created_at: string
}

interface JobAssignment {
  id: string
  job_code: string
  title: string
  machine_name: string
  priority: string
  status: string
  assigned_date: string
}

export default function ProductionArtisansPage() {
  const [artisans, setArtisans] = useState<Artisan[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [specializationFilter, setSpecializationFilter] = useState<string>("all")
  const [selectedArtisan, setSelectedArtisan] = useState<Artisan | null>(null)
  const [artisanJobs, setArtisanJobs] = useState<JobAssignment[]>([])
  const [detailDialogOpen, setDetailDialogOpen] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    fetchArtisans()
  }, [])

  async function fetchArtisans() {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("role", "artisan")
        .order("full_name")

      if (error) throw error

      // In a real implementation, you would also fetch job statistics
      // For now, we'll use sample data
      const sampleArtisans: Artisan[] = [
        {
          id: "1",
          full_name: "John Smith",
          email: "john.smith@megapakzimbabwe.com",
          phone: "+263 77 123 4567",
          employee_id: "ART001",
          status: "active",
          specialization: "Electrical",
          experience_years: 5,
          current_jobs: 2,
          completed_jobs: 45,
          average_rating: 4.8,
          last_active: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          created_at: new Date().toISOString()
        },
        {
          id: "2",
          full_name: "Sarah Johnson",
          email: "sarah.johnson@megapakzimbabwe.com",
          phone: "+263 77 234 5678",
          employee_id: "ART002",
          status: "active",
          specialization: "Mechanical",
          experience_years: 8,
          current_jobs: 1,
          completed_jobs: 67,
          average_rating: 4.9,
          last_active: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
          created_at: new Date().toISOString()
        },
        {
          id: "3",
          full_name: "Mike Wilson",
          email: "mike.wilson@megapakzimbabwe.com",
          phone: "+263 77 345 6789",
          employee_id: "ART003",
          status: "active",
          specialization: "Hydraulic",
          experience_years: 3,
          current_jobs: 3,
          completed_jobs: 28,
          average_rating: 4.6,
          last_active: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
          created_at: new Date().toISOString()
        },
        {
          id: "4",
          full_name: "Lisa Brown",
          email: "lisa.brown@megapakzimbabwe.com",
          phone: "+263 77 456 7890",
          employee_id: "ART004",
          status: "on_leave",
          specialization: "Pneumatic",
          experience_years: 6,
          current_jobs: 0,
          completed_jobs: 52,
          average_rating: 4.7,
          last_active: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
          created_at: new Date().toISOString()
        },
        {
          id: "5",
          full_name: "David Lee",
          email: "david.lee@megapakzimbabwe.com",
          phone: "+263 77 567 8901",
          employee_id: "ART005",
          status: "inactive",
          specialization: "General",
          experience_years: 2,
          current_jobs: 0,
          completed_jobs: 15,
          average_rating: 4.3,
          last_active: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
          created_at: new Date().toISOString()
        }
      ]

      setArtisans(sampleArtisans)
    } catch (error) {
      console.error("Error fetching artisans:", error)
    } finally {
      setLoading(false)
    }
  }

  async function fetchArtisanJobs(artisanId: string) {
    try {
      // Sample job assignments for the selected artisan
      const sampleJobs: JobAssignment[] = [
        {
          id: "1",
          job_code: "JOB-123456-ABC",
          title: "Conveyor Belt Maintenance",
          machine_name: "Conveyor Belt A",
          priority: "high",
          status: "in_progress",
          assigned_date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: "2",
          job_code: "JOB-123457-DEF",
          title: "Motor Replacement",
          machine_name: "Packaging Unit B",
          priority: "medium",
          status: "assigned",
          assigned_date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
        }
      ]
      setArtisanJobs(sampleJobs)
    } catch (error) {
      console.error("Error fetching artisan jobs:", error)
    }
  }

  const filteredArtisans = artisans.filter(artisan => {
    const matchesSearch = artisan.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         artisan.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (artisan.employee_id && artisan.employee_id.toLowerCase().includes(searchTerm.toLowerCase()))
    const matchesStatus = statusFilter === "all" || artisan.status === statusFilter
    const matchesSpecialization = specializationFilter === "all" || artisan.specialization === specializationFilter
    
    return matchesSearch && matchesStatus && matchesSpecialization
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800'
      case 'inactive': return 'bg-red-100 text-red-800'
      case 'on_leave': return 'bg-yellow-100 text-yellow-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <CheckCircle className="h-4 w-4 text-green-600" />
      case 'inactive': return <XCircle className="h-4 w-4 text-red-600" />
      case 'on_leave': return <Clock className="h-4 w-4 text-yellow-600" />
      default: return <Clock className="h-4 w-4 text-gray-600" />
    }
  }

  const getWorkloadColor = (currentJobs: number) => {
    if (currentJobs === 0) return 'text-green-600'
    if (currentJobs <= 2) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getWorkloadStatus = (currentJobs: number) => {
    if (currentJobs === 0) return 'Available'
    if (currentJobs <= 2) return 'Moderate'
    return 'Busy'
  }

  async function handleViewArtisanDetails(artisan: Artisan) {
    setSelectedArtisan(artisan)
    await fetchArtisanJobs(artisan.id)
    setDetailDialogOpen(true)
  }

  async function handleUpdateArtisanStatus(artisanId: string, newStatus: string) {
    try {
      setArtisans(artisans.map(artisan => 
        artisan.id === artisanId ? { ...artisan, status: newStatus as any } : artisan
      ))
      toast.success("Artisan status updated successfully")
    } catch (error) {
      console.error("Error updating artisan status:", error)
      toast.error("Failed to update artisan status")
    }
  }

  const specializations = Array.from(new Set(artisans.map(artisan => artisan.specialization).filter(Boolean)))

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
            <Users className="h-8 w-8 text-blue-600" />
            Artisan Management
          </h1>
          <p className="text-zinc-500 mt-1">
            Manage artisan assignments and performance
          </p>
        </div>
        <Button className="bg-blue-600 hover:bg-blue-700">
          <Plus className="h-4 w-4 mr-2" />
          Add Artisan
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-zinc-600">Total Artisans</p>
                <p className="text-2xl font-bold text-zinc-900">{artisans.length}</p>
              </div>
              <Users className="h-8 w-8 text-zinc-400" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-zinc-600">Active</p>
                <p className="text-2xl font-bold text-green-600">
                  {artisans.filter(a => a.status === 'active').length}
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
                <p className="text-sm font-medium text-zinc-600">Available</p>
                <p className="text-2xl font-bold text-blue-600">
                  {artisans.filter(a => a.status === 'active' && a.current_jobs === 0).length}
                </p>
              </div>
              <User className="h-8 w-8 text-blue-400" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-zinc-600">Avg Rating</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {artisans.length > 0 ? (artisans.reduce((sum, a) => sum + a.average_rating, 0) / artisans.length).toFixed(1) : '0.0'}
                </p>
              </div>
              <Star className="h-8 w-8 text-yellow-400" />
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
                  placeholder="Search artisans by name, email, or employee ID..."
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
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
                <SelectItem value="on_leave">On Leave</SelectItem>
              </SelectContent>
            </Select>
            <Select value={specializationFilter} onValueChange={setSpecializationFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Filter by specialization" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Specializations</SelectItem>
                {specializations.map(spec => (
                  <SelectItem key={spec} value={spec!}>{spec}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Artisans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredArtisans.map((artisan) => (
          <Card key={artisan.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-2">
                  {getStatusIcon(artisan.status)}
                  <Badge className={getStatusColor(artisan.status)}>
                    {artisan.status.replace('_', ' ')}
                  </Badge>
                </div>
                <Badge variant="outline" className="font-mono text-xs">
                  {artisan.employee_id}
                </Badge>
              </div>
              
              <div className="space-y-3">
                <div>
                  <h3 className="text-lg font-semibold text-zinc-900">
                    {artisan.full_name}
                  </h3>
                  <p className="text-sm text-zinc-600">{artisan.specialization} Specialist</p>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-zinc-600">
                    <Mail className="h-4 w-4" />
                    <span className="truncate">{artisan.email}</span>
                  </div>
                  {artisan.phone && (
                    <div className="flex items-center gap-2 text-zinc-600">
                      <Phone className="h-4 w-4" />
                      <span>{artisan.phone}</span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-zinc-500">Experience</p>
                    <p className="font-semibold text-zinc-900">{artisan.experience_years} years</p>
                  </div>
                  <div>
                    <p className="text-zinc-500">Rating</p>
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 text-yellow-500 fill-current" />
                      <span className="font-semibold text-zinc-900">{artisan.average_rating}</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-zinc-500">Current Jobs</p>
                    <p className={`font-semibold ${getWorkloadColor(artisan.current_jobs)}`}>
                      {artisan.current_jobs} ({getWorkloadStatus(artisan.current_jobs)})
                    </p>
                  </div>
                  <div>
                    <p className="text-zinc-500">Completed</p>
                    <p className="font-semibold text-zinc-900">{artisan.completed_jobs}</p>
                  </div>
                </div>

                {artisan.last_active && (
                  <div className="text-xs text-zinc-500">
                    Last active: {format(new Date(artisan.last_active), 'MMM dd, HH:mm')}
                  </div>
                )}
              </div>

              <div className="flex gap-2 mt-4">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="flex-1"
                  onClick={() => handleViewArtisanDetails(artisan)}
                >
                  View Details
                </Button>
                <Select onValueChange={(value) => handleUpdateArtisanStatus(artisan.id, value)}>
                  <SelectTrigger className="w-[100px] h-8">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                    <SelectItem value="on_leave">On Leave</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredArtisans.length === 0 && (
        <Card>
          <CardContent className="p-8 text-center">
            <Users className="h-12 w-12 text-zinc-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-zinc-900 mb-2">No artisans found</h3>
            <p className="text-zinc-500">Try adjusting your search or filter criteria.</p>
          </CardContent>
        </Card>
      )}

      {/* Artisan Detail Dialog */}
      <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              <User className="h-6 w-6 text-blue-600" />
              {selectedArtisan?.full_name}
            </DialogTitle>
            <DialogDescription>
              Detailed information and current assignments
            </DialogDescription>
          </DialogHeader>
          
          {selectedArtisan && (
            <div className="space-y-6">
              {/* Artisan Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Personal Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <Label className="text-sm font-medium text-zinc-600">Employee ID</Label>
                      <p className="font-mono">{selectedArtisan.employee_id}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-zinc-600">Email</Label>
                      <p>{selectedArtisan.email}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-zinc-600">Phone</Label>
                      <p>{selectedArtisan.phone || 'Not provided'}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-zinc-600">Specialization</Label>
                      <p>{selectedArtisan.specialization}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-zinc-600">Experience</Label>
                      <p>{selectedArtisan.experience_years} years</p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Performance Metrics</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <Label className="text-sm font-medium text-zinc-600">Status</Label>
                      <Badge className={getStatusColor(selectedArtisan.status)}>
                        {selectedArtisan.status.replace('_', ' ')}
                      </Badge>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-zinc-600">Current Jobs</Label>
                      <p className={`font-semibold ${getWorkloadColor(selectedArtisan.current_jobs)}`}>
                        {selectedArtisan.current_jobs} ({getWorkloadStatus(selectedArtisan.current_jobs)})
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-zinc-600">Completed Jobs</Label>
                      <p className="font-semibold">{selectedArtisan.completed_jobs}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-zinc-600">Average Rating</Label>
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 text-yellow-500 fill-current" />
                        <span className="font-semibold">{selectedArtisan.average_rating}</span>
                      </div>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-zinc-600">Last Active</Label>
                      <p>{selectedArtisan.last_active && format(new Date(selectedArtisan.last_active), 'MMM dd, yyyy HH:mm')}</p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Current Assignments */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Current Job Assignments</CardTitle>
                </CardHeader>
                <CardContent>
                  {artisanJobs.length === 0 ? (
                    <p className="text-zinc-500 text-center py-4">No current job assignments</p>
                  ) : (
                    <div className="space-y-3">
                      {artisanJobs.map((job) => (
                        <div key={job.id} className="border rounded-lg p-4">
                          <div className="flex items-start justify-between">
                            <div>
                              <h4 className="font-semibold text-zinc-900">{job.title}</h4>
                              <p className="text-sm text-zinc-600">
                                {job.machine_name} • {job.job_code}
                              </p>
                              <p className="text-xs text-zinc-500 mt-1">
                                Assigned: {format(new Date(job.assigned_date), 'MMM dd, yyyy')}
                              </p>
                            </div>
                            <div className="flex gap-2">
                              <Badge className={
                                job.priority === 'urgent' ? 'bg-red-100 text-red-800' :
                                job.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                                job.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                                'bg-green-100 text-green-800'
                              }>
                                {job.priority}
                              </Badge>
                              <Badge variant="outline">
                                {job.status.replace('_', ' ')}
                              </Badge>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}