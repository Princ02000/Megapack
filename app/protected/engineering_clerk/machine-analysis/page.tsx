"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Wrench, 
  Activity, 
  AlertTriangle, 
  CheckCircle, 
  Clock,
  TrendingUp,
  TrendingDown,
  BarChart3,
  Settings,
  Download,
  Calendar,
  Zap
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"

interface MachineAnalysis {
  id: string
  name: string
  type: string
  location: string
  status: 'operational' | 'maintenance' | 'down' | 'idle'
  utilization_rate: number
  efficiency_score: number
  uptime_percentage: number
  total_runtime: number
  jobs_completed: number
  avg_cycle_time: number
  maintenance_due: string
  last_service: string
  energy_consumption: number
  performance_trend: 'improving' | 'stable' | 'declining'
  alerts: number
}

export default function MachineAnalysisPage() {
  const [machines, setMachines] = useState<MachineAnalysis[]>([
    {
      id: "1",
      name: "Packaging Line A",
      type: "Packaging",
      location: "Production Floor 1",
      status: "operational",
      utilization_rate: 87.5,
      efficiency_score: 92.3,
      uptime_percentage: 96.8,
      total_runtime: 168,
      jobs_completed: 45,
      avg_cycle_time: 3.2,
      maintenance_due: "2024-02-15",
      last_service: "2024-01-10",
      energy_consumption: 245.8,
      performance_trend: "improving",
      alerts: 0
    },
    {
      id: "2",
      name: "CNC Machine B",
      type: "Machining",
      location: "Production Floor 2",
      status: "operational",
      utilization_rate: 78.2,
      efficiency_score: 89.1,
      uptime_percentage: 94.2,
      total_runtime: 156,
      jobs_completed: 32,
      avg_cycle_time: 4.8,
      maintenance_due: "2024-01-25",
      last_service: "2023-12-20",
      energy_consumption: 312.4,
      performance_trend: "stable",
      alerts: 1
    },
    {
      id: "3",
      name: "Assembly Station C",
      type: "Assembly",
      location: "Production Floor 1",
      status: "maintenance",
      utilization_rate: 65.4,
      efficiency_score: 82.7,
      uptime_percentage: 89.3,
      total_runtime: 142,
      jobs_completed: 28,
      avg_cycle_time: 5.1,
      maintenance_due: "2024-01-20",
      last_service: "2024-01-18",
      energy_consumption: 189.6,
      performance_trend: "declining",
      alerts: 3
    },
    {
      id: "4",
      name: "Quality Tester D",
      type: "Testing",
      location: "Quality Lab",
      status: "operational",
      utilization_rate: 91.8,
      efficiency_score: 95.6,
      uptime_percentage: 98.1,
      total_runtime: 175,
      jobs_completed: 52,
      avg_cycle_time: 2.8,
      maintenance_due: "2024-03-01",
      last_service: "2024-01-05",
      energy_consumption: 156.3,
      performance_trend: "improving",
      alerts: 0
    }
  ])
  
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState("all")
  const [typeFilter, setTypeFilter] = useState("all")
  const [sortBy, setSortBy] = useState("efficiency_score")
  const [activeTab, setActiveTab] = useState("overview")
  const supabase = createClient()

  useEffect(() => {
    fetchMachineData()
  }, [])

  async function fetchMachineData() {
    try {
      await new Promise(resolve => setTimeout(resolve, 1000))
    } catch (error) {
      console.error("Error fetching machine data:", error)
      toast.error("Failed to load machine analysis data")
    } finally {
      setLoading(false)
    }
  }

  const filteredMachines = machines.filter(machine => {
    const matchesStatus = statusFilter === "all" || machine.status === statusFilter
    const matchesType = typeFilter === "all" || machine.type === typeFilter
    return matchesStatus && matchesType
  }).sort((a, b) => {
    switch (sortBy) {
      case 'efficiency_score':
        return b.efficiency_score - a.efficiency_score
      case 'utilization_rate':
        return b.utilization_rate - a.utilization_rate
      case 'uptime_percentage':
        return b.uptime_percentage - a.uptime_percentage
      default:
        return 0
    }
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'operational': return 'bg-green-100 text-green-800'
      case 'maintenance': return 'bg-yellow-100 text-yellow-800'
      case 'down': return 'bg-red-100 text-red-800'
      case 'idle': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'improving': return <TrendingUp className="h-4 w-4 text-green-600" />
      case 'declining': return <TrendingDown className="h-4 w-4 text-red-600" />
      default: return <BarChart3 className="h-4 w-4 text-blue-600" />
    }
  }

  const overallStats = {
    totalMachines: machines.length,
    operational: machines.filter(m => m.status === 'operational').length,
    avgEfficiency: machines.reduce((sum, m) => sum + m.efficiency_score, 0) / machines.length,
    avgUtilization: machines.reduce((sum, m) => sum + m.utilization_rate, 0) / machines.length,
    totalAlerts: machines.reduce((sum, m) => sum + m.alerts, 0)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Machine Analysis</h1>
          <p className="text-gray-600 mt-1">Equipment performance monitoring and optimization</p>
        </div>
        <Button variant="outline">
          <Download className="h-4 w-4 mr-2" />
          Export Report
        </Button>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Wrench className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm text-gray-600">Total Machines</p>
                <p className="text-2xl font-bold">{overallStats.totalMachines}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm text-gray-600">Operational</p>
                <p className="text-2xl font-bold">{overallStats.operational}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-purple-600" />
              <div>
                <p className="text-sm text-gray-600">Avg Efficiency</p>
                <p className="text-2xl font-bold">{overallStats.avgEfficiency.toFixed(1)}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-orange-600" />
              <div>
                <p className="text-sm text-gray-600">Avg Utilization</p>
                <p className="text-2xl font-bold">{overallStats.avgUtilization.toFixed(1)}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-red-600" />
              <div>
                <p className="text-sm text-gray-600">Active Alerts</p>
                <p className="text-2xl font-bold">{overallStats.totalAlerts}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="maintenance">Maintenance</TabsTrigger>
          <TabsTrigger value="energy">Energy Analysis</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Filters */}
          <Card>
            <CardContent className="p-4">
              <div className="flex gap-4">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="operational">Operational</SelectItem>
                    <SelectItem value="maintenance">Maintenance</SelectItem>
                    <SelectItem value="down">Down</SelectItem>
                    <SelectItem value="idle">Idle</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Filter by type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="Packaging">Packaging</SelectItem>
                    <SelectItem value="Machining">Machining</SelectItem>
                    <SelectItem value="Assembly">Assembly</SelectItem>
                    <SelectItem value="Testing">Testing</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="efficiency_score">Efficiency</SelectItem>
                    <SelectItem value="utilization_rate">Utilization</SelectItem>
                    <SelectItem value="uptime_percentage">Uptime</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Machine List */}
          <Card>
            <CardHeader>
              <CardTitle>Machine Status</CardTitle>
              <CardDescription>
                {filteredMachines.length} of {machines.length} machines
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredMachines.map((machine) => (
                  <div key={machine.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div>
                          <h3 className="font-semibold text-gray-900">{machine.name}</h3>
                          <p className="text-sm text-gray-600">{machine.type} • {machine.location}</p>
                        </div>
                        <Badge className={getStatusColor(machine.status)}>
                          {machine.status}
                        </Badge>
                        <div className="flex items-center gap-1">
                          {getTrendIcon(machine.performance_trend)}
                          <span className="text-sm text-gray-600">{machine.performance_trend}</span>
                        </div>
                        {machine.alerts > 0 && (
                          <Badge className="bg-red-100 text-red-800">
                            {machine.alerts} alerts
                          </Badge>
                        )}
                      </div>
                      <Button variant="outline" size="sm">
                        <Settings className="h-4 w-4 mr-2" />
                        Configure
                      </Button>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-6 gap-4 text-sm">
                      <div>
                        <p className="text-gray-600">Efficiency</p>
                        <p className="font-medium text-lg">{machine.efficiency_score}%</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Utilization</p>
                        <p className="font-medium text-lg">{machine.utilization_rate}%</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Uptime</p>
                        <p className="font-medium text-lg">{machine.uptime_percentage}%</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Runtime</p>
                        <p className="font-medium text-lg">{machine.total_runtime}h</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Jobs Done</p>
                        <p className="font-medium text-lg">{machine.jobs_completed}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Cycle Time</p>
                        <p className="font-medium text-lg">{machine.avg_cycle_time}min</p>
                      </div>
                    </div>
                    
                    <div className="mt-3 pt-3 border-t flex items-center justify-between text-sm text-gray-600">
                      <div className="flex gap-4">
                        <span>Last Service: {new Date(machine.last_service).toLocaleDateString()}</span>
                        <span>Next Maintenance: {new Date(machine.maintenance_due).toLocaleDateString()}</span>
                      </div>
                      <span>Energy: {machine.energy_consumption} kWh</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Performance Rankings</CardTitle>
                <CardDescription>Top performing machines by efficiency</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {machines
                    .sort((a, b) => b.efficiency_score - a.efficiency_score)
                    .map((machine, index) => (
                      <div key={machine.id} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="w-6 h-6 bg-blue-100 text-blue-800 rounded-full flex items-center justify-center text-sm font-bold">
                            {index + 1}
                          </span>
                          <div>
                            <p className="font-medium">{machine.name}</p>
                            <p className="text-sm text-gray-600">{machine.type}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold">{machine.efficiency_score}%</p>
                          <p className="text-sm text-gray-600">Efficiency</p>
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Utilization Analysis</CardTitle>
                <CardDescription>Machine utilization rates</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {machines.map((machine) => (
                    <div key={machine.id} className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm font-medium">{machine.name}</span>
                        <span className="text-sm">{machine.utilization_rate}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full" 
                          style={{ width: `${machine.utilization_rate}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="maintenance" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Maintenance Schedule
                </CardTitle>
                <CardDescription>Upcoming maintenance activities</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {machines
                    .sort((a, b) => new Date(a.maintenance_due).getTime() - new Date(b.maintenance_due).getTime())
                    .map((machine) => {
                      const daysUntilMaintenance = Math.ceil(
                        (new Date(machine.maintenance_due).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
                      )
                      const isOverdue = daysUntilMaintenance < 0
                      const isUrgent = daysUntilMaintenance <= 7 && daysUntilMaintenance >= 0
                      
                      return (
                        <div key={machine.id} className={`p-3 rounded-lg border ${
                          isOverdue ? 'bg-red-50 border-red-200' : 
                          isUrgent ? 'bg-yellow-50 border-yellow-200' : 
                          'bg-gray-50 border-gray-200'
                        }`}>
                          <div className="flex justify-between items-center">
                            <div>
                              <p className="font-medium">{machine.name}</p>
                              <p className="text-sm text-gray-600">
                                Due: {new Date(machine.maintenance_due).toLocaleDateString()}
                              </p>
                            </div>
                            <Badge className={
                              isOverdue ? 'bg-red-100 text-red-800' :
                              isUrgent ? 'bg-yellow-100 text-yellow-800' :
                              'bg-green-100 text-green-800'
                            }>
                              {isOverdue ? 'Overdue' : isUrgent ? 'Urgent' : 'Scheduled'}
                            </Badge>
                          </div>
                        </div>
                      )
                    })}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Maintenance History</CardTitle>
                <CardDescription>Recent maintenance activities</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {machines
                    .sort((a, b) => new Date(b.last_service).getTime() - new Date(a.last_service).getTime())
                    .map((machine) => (
                      <div key={machine.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium">{machine.name}</p>
                          <p className="text-sm text-gray-600">
                            Last Service: {new Date(machine.last_service).toLocaleDateString()}
                          </p>
                        </div>
                        <CheckCircle className="h-5 w-5 text-green-600" />
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="energy" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5" />
                  Energy Consumption
                </CardTitle>
                <CardDescription>Power usage by machine</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {machines
                    .sort((a, b) => b.energy_consumption - a.energy_consumption)
                    .map((machine) => (
                      <div key={machine.id} className="flex justify-between items-center">
                        <div>
                          <p className="font-medium">{machine.name}</p>
                          <p className="text-sm text-gray-600">{machine.type}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold">{machine.energy_consumption} kWh</p>
                          <p className="text-sm text-gray-600">This month</p>
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Energy Efficiency</CardTitle>
                <CardDescription>Energy consumption per job completed</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {machines.map((machine) => {
                    const energyPerJob = machine.energy_consumption / machine.jobs_completed
                    return (
                      <div key={machine.id} className="flex justify-between items-center">
                        <span className="font-medium">{machine.name}</span>
                        <span className="text-sm">{energyPerJob.toFixed(1)} kWh/job</span>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Energy Optimization Recommendations</CardTitle>
              <CardDescription>Suggestions to reduce energy consumption</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <h4 className="font-medium text-blue-900">Schedule Optimization</h4>
                  <p className="text-sm text-blue-700 mt-1">
                    Run high-energy machines during off-peak hours to reduce costs by 15%
                  </p>
                </div>
                <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                  <h4 className="font-medium text-green-900">Maintenance Impact</h4>
                  <p className="text-sm text-green-700 mt-1">
                    Regular maintenance can improve energy efficiency by up to 10%
                  </p>
                </div>
                <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg">
                  <h4 className="font-medium text-purple-900">Equipment Upgrade</h4>
                  <p className="text-sm text-purple-700 mt-1">
                    Consider upgrading older machines for 20-30% energy savings
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}