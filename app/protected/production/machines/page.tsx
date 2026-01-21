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
import { Wrench, Plus, Search, Filter, Calendar, AlertTriangle, CheckCircle, XCircle, Clock, Settings, Activity, Zap } from "lucide-react"
import Link from "next/link"
import { format, differenceInDays } from "date-fns"
import { toast } from "sonner"

interface Machine {
  id: string
  name: string
  model_number?: string
  serial_number?: string
  category: string
  status: 'operational' | 'maintenance' | 'downtime' | 'decommissioned'
  location: string
  last_maintenance_at?: string
  next_maintenance_due?: string
  current_job_id?: string
  current_job_title?: string
  uptime_percentage: number
  total_jobs: number
  maintenance_cost: number
  created_at: string
}

interface MaintenanceHistory {
  id: string
  date: string
  type: string
  description: string
  technician: string
  cost: number
  duration_hours: number
}

export default function ProductionMachinesPage() {
  const [machines, setMachines] = useState<Machine[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [categoryFilter, setCategoryFilter] = useState<string>("all")
  const [selectedMachine, setSelectedMachine] = useState<Machine | null>(null)
  const [maintenanceHistory, setMaintenanceHistory] = useState<MaintenanceHistory[]>([])
  const [detailDialogOpen, setDetailDialogOpen] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    fetchMachines()
  }, [])

  async function fetchMachines() {
    try {
      const { data, error } = await supabase
        .from("machines")
        .select("*")
        .order("name")

      if (error) throw error

      // In a real implementation, you would also fetch job statistics and maintenance data
      // For now, we'll use sample data
      const sampleMachines: Machine[] = [
        {
          id: "1",
          name: "Conveyor Belt A",
          model_number: "CB-2000X",
          serial_number: "CB001234",
          category: "Conveyor Systems",
          status: "operational",
          location: "Production Line 1",
          last_maintenance_at: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
          next_maintenance_due: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(),
          current_job_id: "job1",
          current_job_title: "Belt Tension Adjustment",
          uptime_percentage: 98.5,
          total_jobs: 45,
          maintenance_cost: 2500,
          created_at: new Date().toISOString()
        },
        {
          id: "2",
          name: "Hydraulic Press B",
          model_number: "HP-5000",
          serial_number: "HP005678",
          category: "Hydraulic Equipment",
          status: "maintenance",
          location: "Workshop B",
          last_maintenance_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          next_maintenance_due: new Date(Date.now() + 28 * 24 * 60 * 60 * 1000).toISOString(),
          uptime_percentage: 95.2,
          total_jobs: 32,
          maintenance_cost: 4200,
          created_at: new Date().toISOString()
        },
        {
          id: "3",
          name: "CNC Machine C",
          model_number: "CNC-3000",
          serial_number: "CNC009876",
          category: "CNC Equipment",
          status: "operational",
          location: "Precision Workshop",
          last_maintenance_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
          next_maintenance_due: new Date(Date.now() + 23 * 24 * 60 * 60 * 1000).toISOString(),
          uptime_percentage: 99.1,
          total_jobs: 28,
          maintenance_cost: 3800,
          created_at: new Date().toISOString()
        },
        {
          id: "4",
          name: "Packaging Unit D",
          model_number: "PU-1500",
          serial_number: "PU001122",
          category: "Packaging Equipment",
          status: "downtime",
          location: "Packaging Area",
          last_maintenance_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
          next_maintenance_due: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
          uptime_percentage: 87.3,
          total_jobs: 18,
          maintenance_cost: 5600,
          created_at: new Date().toISOString()
        },
        {
          id: "5",
          name: "Assembly Line E",
          model_number: "AL-4000",
          serial_number: "AL003344",
          category: "Assembly Systems",
          status: "operational",
          location: "Assembly Hall",
          last_maintenance_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
          next_maintenance_due: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000).toISOString(),
          uptime_percentage: 96.8,
          total_jobs: 52,
          maintenance_cost: 3200,
          created_at: new Date().toISOString()
        }
      ]

      setMachines(sampleMachines)
    } catch (error) {
      console.error("Error fetching machines:", error)
    } finally {
      setLoading(false)
    }
  }

  async function fetchMaintenanceHistory(machineId: string) {
    try {
      // Sample maintenance history
      const sampleHistory: MaintenanceHistory[] = [
        {
          id: "1",
          date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
          type: "Preventive",
          description: "Routine belt inspection and lubrication",
          technician: "John Smith",
          cost: 150,
          duration_hours: 2
        },
        {
          id: "2",
          date: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
          type: "Corrective",
          description: "Replaced worn belt section",
          technician: "Sarah Johnson",
          cost: 450,
          duration_hours: 4
        },
        {
          id: "3",
          date: new Date(Date.now() - 75 * 24 * 60 * 60 * 1000).toISOString(),
          type: "Preventive",
          description: "Motor alignment and calibration",
          technician: "Mike Wilson",
          cost: 200,
          duration_hours: 3
        }
      ]
      setMaintenanceHistory(sampleHistory)
    } catch (error) {
      console.error("Error fetching maintenance history:", error)
    }
  }

  const filteredMachines = machines.filter(machine => {
    const matchesSearch = machine.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         machine.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (machine.model_number && machine.model_number.toLowerCase().includes(searchTerm.toLowerCase()))
    const matchesStatus = statusFilter === "all" || machine.status === statusFilter
    const matchesCategory = categoryFilter === "all" || machine.category === categoryFilter
    
    return matchesSearch && matchesStatus && matchesCategory
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'operational': return 'bg-green-100 text-green-800'
      case 'maintenance': return 'bg-yellow-100 text-yellow-800'
      case 'downtime': return 'bg-red-100 text-red-800'
      case 'decommissioned': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'operational': return <CheckCircle className="h-4 w-4 text-green-600" />
      case 'maintenance': return <Settings className="h-4 w-4 text-yellow-600" />
      case 'downtime': return <XCircle className="h-4 w-4 text-red-600" />
      case 'decommissioned': return <XCircle className="h-4 w-4 text-gray-600" />
      default: return <Clock className="h-4 w-4 text-gray-600" />
    }
  }

  const getUptimeColor = (uptime: number) => {
    if (uptime >= 95) return 'text-green-600'
    if (uptime >= 90) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getMaintenanceDueStatus = (dueDate?: string) => {
    if (!dueDate) return { status: 'unknown', color: 'text-gray-600', days: 0 }
    
    const days = differenceInDays(new Date(dueDate), new Date())
    
    if (days < 0) return { status: 'overdue', color: 'text-red-600', days: Math.abs(days) }
    if (days <= 7) return { status: 'due_soon', color: 'text-orange-600', days }
    return { status: 'scheduled', color: 'text-green-600', days }
  }

  async function handleViewMachineDetails(machine: Machine) {
    setSelectedMachine(machine)
    await fetchMaintenanceHistory(machine.id)
    setDetailDialogOpen(true)
  }

  async function handleUpdateMachineStatus(machineId: string, newStatus: string) {
    try {
      setMachines(machines.map(machine => 
        machine.id === machineId ? { ...machine, status: newStatus as any } : machine
      ))
      toast.success("Machine status updated successfully")
    } catch (error) {
      console.error("Error updating machine status:", error)
      toast.error("Failed to update machine status")
    }
  }

  async function handleScheduleMaintenance(machineId: string) {
    toast.success("Maintenance scheduled successfully")
  }

  const categories = Array.from(new Set(machines.map(machine => machine.category)))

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
            <Wrench className="h-8 w-8 text-blue-600" />
            Machine Status
          </h1>
          <p className="text-zinc-500 mt-1">
            Monitor machine health and maintenance schedules
          </p>
        </div>
        <Button className="bg-blue-600 hover:bg-blue-700">
          <Plus className="h-4 w-4 mr-2" />
          Add Machine
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-zinc-600">Total Machines</p>
                <p className="text-2xl font-bold text-zinc-900">{machines.length}</p>
              </div>
              <Wrench className="h-8 w-8 text-zinc-400" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-zinc-600">Operational</p>
                <p className="text-2xl font-bold text-green-600">
                  {machines.filter(m => m.status === 'operational').length}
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
                <p className="text-sm font-medium text-zinc-600">Maintenance</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {machines.filter(m => m.status === 'maintenance').length}
                </p>
              </div>
              <Settings className="h-8 w-8 text-yellow-400" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-zinc-600">Downtime</p>
                <p className="text-2xl font-bold text-red-600">
                  {machines.filter(m => m.status === 'downtime').length}
                </p>
              </div>
              <XCircle className="h-8 w-8 text-red-400" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-zinc-600">Avg Uptime</p>
                <p className="text-2xl font-bold text-blue-600">
                  {machines.length > 0 ? (machines.reduce((sum, m) => sum + m.uptime_percentage, 0) / machines.length).toFixed(1) : '0.0'}%
                </p>
              </div>
              <Activity className="h-8 w-8 text-blue-400" />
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
                  placeholder="Search machines by name, model, or location..."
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
                <SelectItem value="operational">Operational</SelectItem>
                <SelectItem value="maintenance">Maintenance</SelectItem>
                <SelectItem value="downtime">Downtime</SelectItem>
                <SelectItem value="decommissioned">Decommissioned</SelectItem>
              </SelectContent>
            </Select>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Filter by category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map(category => (
                  <SelectItem key={category} value={category}>{category}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Machines Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredMachines.map((machine) => {
          const maintenanceDue = getMaintenanceDueStatus(machine.next_maintenance_due)
          
          return (
            <Card key={machine.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-2">
                    {getStatusIcon(machine.status)}
                    <Badge className={getStatusColor(machine.status)}>
                      {machine.status}
                    </Badge>
                  </div>
                  {machine.current_job_id && (
                    <Badge variant="outline" className="text-xs">
                      Job Active
                    </Badge>
                  )}
                </div>
                
                <div className="space-y-3">
                  <div>
                    <h3 className="text-lg font-semibold text-zinc-900">
                      {machine.name}
                    </h3>
                    <p className="text-sm text-zinc-600">{machine.category}</p>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="font-medium text-zinc-600">Location:</span> {machine.location}
                    </div>
                    {machine.model_number && (
                      <div>
                        <span className="font-medium text-zinc-600">Model:</span> {machine.model_number}
                      </div>
                    )}
                    {machine.current_job_title && (
                      <div>
                        <span className="font-medium text-zinc-600">Current Job:</span> {machine.current_job_title}
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-zinc-500">Uptime</p>
                      <p className={`font-semibold ${getUptimeColor(machine.uptime_percentage)}`}>
                        {machine.uptime_percentage}%
                      </p>
                    </div>
                    <div>
                      <p className="text-zinc-500">Total Jobs</p>
                      <p className="font-semibold text-zinc-900">{machine.total_jobs}</p>
                    </div>
                  </div>

                  <div className="space-y-2 text-sm">
                    {machine.last_maintenance_at && (
                      <div>
                        <span className="font-medium text-zinc-600">Last Maintenance:</span>
                        <p className="text-zinc-700">
                          {format(new Date(machine.last_maintenance_at), 'MMM dd, yyyy')}
                        </p>
                      </div>
                    )}
                    {machine.next_maintenance_due && (
                      <div>
                        <span className="font-medium text-zinc-600">Next Maintenance:</span>
                        <p className={`font-semibold ${maintenanceDue.color}`}>
                          {maintenanceDue.status === 'overdue' && `Overdue by ${maintenanceDue.days} days`}
                          {maintenanceDue.status === 'due_soon' && `Due in ${maintenanceDue.days} days`}
                          {maintenanceDue.status === 'scheduled' && `In ${maintenanceDue.days} days`}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex gap-2 mt-4">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="flex-1"
                    onClick={() => handleViewMachineDetails(machine)}
                  >
                    View Details
                  </Button>
                  <Select onValueChange={(value) => handleUpdateMachineStatus(machine.id, value)}>
                    <SelectTrigger className="w-[100px] h-8">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="operational">Operational</SelectItem>
                      <SelectItem value="maintenance">Maintenance</SelectItem>
                      <SelectItem value="downtime">Downtime</SelectItem>
                      <SelectItem value="decommissioned">Decommissioned</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {maintenanceDue.status === 'overdue' || maintenanceDue.status === 'due_soon' ? (
                  <Button 
                    size="sm" 
                    className="w-full mt-2 bg-orange-600 hover:bg-orange-700"
                    onClick={() => handleScheduleMaintenance(machine.id)}
                  >
                    <Calendar className="h-4 w-4 mr-2" />
                    Schedule Maintenance
                  </Button>
                ) : null}
              </CardContent>
            </Card>
          )
        })}
      </div>

      {filteredMachines.length === 0 && (
        <Card>
          <CardContent className="p-8 text-center">
            <Wrench className="h-12 w-12 text-zinc-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-zinc-900 mb-2">No machines found</h3>
            <p className="text-zinc-500">Try adjusting your search or filter criteria.</p>
          </CardContent>
        </Card>
      )}

      {/* Machine Detail Dialog */}
      <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              <Wrench className="h-6 w-6 text-blue-600" />
              {selectedMachine?.name}
            </DialogTitle>
            <DialogDescription>
              Detailed machine information and maintenance history
            </DialogDescription>
          </DialogHeader>
          
          {selectedMachine && (
            <div className="space-y-6">
              {/* Machine Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Machine Details</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <Label className="text-sm font-medium text-zinc-600">Model Number</Label>
                      <p>{selectedMachine.model_number || 'Not specified'}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-zinc-600">Serial Number</Label>
                      <p className="font-mono">{selectedMachine.serial_number || 'Not specified'}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-zinc-600">Category</Label>
                      <p>{selectedMachine.category}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-zinc-600">Location</Label>
                      <p>{selectedMachine.location}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-zinc-600">Status</Label>
                      <Badge className={getStatusColor(selectedMachine.status)}>
                        {selectedMachine.status}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Performance Metrics</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <Label className="text-sm font-medium text-zinc-600">Uptime Percentage</Label>
                      <p className={`font-semibold text-lg ${getUptimeColor(selectedMachine.uptime_percentage)}`}>
                        {selectedMachine.uptime_percentage}%
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-zinc-600">Total Jobs Completed</Label>
                      <p className="font-semibold text-lg">{selectedMachine.total_jobs}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-zinc-600">Maintenance Cost (YTD)</Label>
                      <p className="font-semibold text-lg">${selectedMachine.maintenance_cost.toLocaleString()}</p>
                    </div>
                    {selectedMachine.current_job_title && (
                      <div>
                        <Label className="text-sm font-medium text-zinc-600">Current Job</Label>
                        <p className="font-semibold">{selectedMachine.current_job_title}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Maintenance History */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Maintenance History</CardTitle>
                </CardHeader>
                <CardContent>
                  {maintenanceHistory.length === 0 ? (
                    <p className="text-zinc-500 text-center py-4">No maintenance history available</p>
                  ) : (
                    <div className="space-y-3">
                      {maintenanceHistory.map((maintenance) => (
                        <div key={maintenance.id} className="border rounded-lg p-4">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <Badge variant={maintenance.type === 'Preventive' ? 'default' : 'destructive'}>
                                  {maintenance.type}
                                </Badge>
                                <span className="text-sm text-zinc-500">
                                  {format(new Date(maintenance.date), 'MMM dd, yyyy')}
                                </span>
                              </div>
                              <h4 className="font-semibold text-zinc-900 mb-1">{maintenance.description}</h4>
                              <p className="text-sm text-zinc-600">
                                Technician: {maintenance.technician}
                              </p>
                            </div>
                            <div className="text-right text-sm">
                              <p className="font-semibold text-zinc-900">${maintenance.cost}</p>
                              <p className="text-zinc-500">{maintenance.duration_hours}h</p>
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