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
import { Wrench, Plus, Search, Filter, Calendar, CheckCircle, XCircle, Clock, AlertTriangle } from "lucide-react"
import { format } from "date-fns"
import { toast } from "sonner"

interface ToolItem {
  id: string
  name: string
  tool_number: string
  category: string
  status: 'available' | 'in_use' | 'maintenance' | 'damaged'
  location: string
  last_used_by?: string
  last_used_at?: string
  maintenance_due?: string
  notes?: string
  created_at: string
}

interface ToolRequest {
  id: string
  tool_id: string
  tool_name: string
  requested_by: string
  status: 'pending' | 'approved' | 'rejected' | 'returned'
  requested_at: string
  approved_at?: string
  returned_at?: string
  notes?: string
}

export default function ArtisanToolsPage() {
  const [tools, setTools] = useState<ToolItem[]>([])
  const [toolRequests, setToolRequests] = useState<ToolRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState<string>("all")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [requestDialogOpen, setRequestDialogOpen] = useState(false)
  const [selectedTool, setSelectedTool] = useState<ToolItem | null>(null)
  const [requestNotes, setRequestNotes] = useState("")
  const supabase = createClient()

  useEffect(() => {
    fetchTools()
    fetchToolRequests()
  }, [])

  async function fetchTools() {
    try {
      // This would be a tools table in a real implementation
      // For now, we'll create sample data
      const sampleTools: ToolItem[] = [
        {
          id: "1",
          name: "Digital Multimeter",
          tool_number: "TOOL-001",
          category: "Electrical",
          status: "available",
          location: "Tool Room A",
          created_at: new Date().toISOString()
        },
        {
          id: "2",
          name: "Hydraulic Jack",
          tool_number: "TOOL-002",
          category: "Hydraulic",
          status: "in_use",
          location: "Workshop B",
          last_used_by: "John Smith",
          last_used_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          created_at: new Date().toISOString()
        },
        {
          id: "3",
          name: "Torque Wrench Set",
          tool_number: "TOOL-003",
          category: "Mechanical",
          status: "maintenance",
          location: "Maintenance Bay",
          maintenance_due: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          created_at: new Date().toISOString()
        },
        {
          id: "4",
          name: "Oscilloscope",
          tool_number: "TOOL-004",
          category: "Electrical",
          status: "available",
          location: "Electronics Lab",
          created_at: new Date().toISOString()
        },
        {
          id: "5",
          name: "Pneumatic Impact Gun",
          tool_number: "TOOL-005",
          category: "Pneumatic",
          status: "damaged",
          location: "Repair Shop",
          notes: "Needs new air hose connection",
          created_at: new Date().toISOString()
        }
      ]
      setTools(sampleTools)
    } catch (error) {
      console.error("Error fetching tools:", error)
    }
  }

  async function fetchToolRequests() {
    try {
      // Sample tool requests data
      const sampleRequests: ToolRequest[] = [
        {
          id: "1",
          tool_id: "1",
          tool_name: "Digital Multimeter",
          requested_by: "Current User",
          status: "pending",
          requested_at: new Date(Date.now() - 30 * 60 * 1000).toISOString()
        },
        {
          id: "2",
          tool_id: "3",
          tool_name: "Torque Wrench Set",
          requested_by: "Current User",
          status: "approved",
          requested_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          approved_at: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString()
        }
      ]
      setToolRequests(sampleRequests)
    } catch (error) {
      console.error("Error fetching tool requests:", error)
    } finally {
      setLoading(false)
    }
  }

  const filteredTools = tools.filter(tool => {
    const matchesSearch = tool.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         tool.tool_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         tool.location.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = categoryFilter === "all" || tool.category === categoryFilter
    const matchesStatus = statusFilter === "all" || tool.status === statusFilter
    
    return matchesSearch && matchesCategory && matchesStatus
  })

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'available': return <CheckCircle className="h-4 w-4 text-green-600" />
      case 'in_use': return <Clock className="h-4 w-4 text-blue-600" />
      case 'maintenance': return <Wrench className="h-4 w-4 text-orange-600" />
      case 'damaged': return <XCircle className="h-4 w-4 text-red-600" />
      default: return <Clock className="h-4 w-4 text-gray-600" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'bg-green-100 text-green-800'
      case 'in_use': return 'bg-blue-100 text-blue-800'
      case 'maintenance': return 'bg-orange-100 text-orange-800'
      case 'damaged': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getRequestStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-800'
      case 'rejected': return 'bg-red-100 text-red-800'
      case 'returned': return 'bg-gray-100 text-gray-800'
      default: return 'bg-yellow-100 text-yellow-800'
    }
  }

  async function handleToolRequest(tool: ToolItem) {
    setSelectedTool(tool)
    setRequestDialogOpen(true)
  }

  async function submitToolRequest() {
    if (!selectedTool) return

    try {
      // In a real implementation, this would create a tool request in the database
      const newRequest: ToolRequest = {
        id: Date.now().toString(),
        tool_id: selectedTool.id,
        tool_name: selectedTool.name,
        requested_by: "Current User",
        status: "pending",
        requested_at: new Date().toISOString(),
        notes: requestNotes
      }

      setToolRequests(prev => [newRequest, ...prev])
      toast.success("Tool request submitted successfully")
      setRequestDialogOpen(false)
      setRequestNotes("")
      setSelectedTool(null)
    } catch (error) {
      toast.error("Failed to submit tool request")
    }
  }

  const categories = Array.from(new Set(tools.map(tool => tool.category)))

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
            <Wrench className="h-8 w-8 text-orange-600" />
            Tools & Equipment
          </h1>
          <p className="text-zinc-500 mt-1">
            Request and manage tools for your maintenance work
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-zinc-600">Available</p>
                <p className="text-2xl font-bold text-green-600">
                  {tools.filter(t => t.status === 'available').length}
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
                <p className="text-sm font-medium text-zinc-600">In Use</p>
                <p className="text-2xl font-bold text-blue-600">
                  {tools.filter(t => t.status === 'in_use').length}
                </p>
              </div>
              <Clock className="h-8 w-8 text-blue-400" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-zinc-600">Maintenance</p>
                <p className="text-2xl font-bold text-orange-600">
                  {tools.filter(t => t.status === 'maintenance').length}
                </p>
              </div>
              <Wrench className="h-8 w-8 text-orange-400" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-zinc-600">My Requests</p>
                <p className="text-2xl font-bold text-zinc-900">
                  {toolRequests.length}
                </p>
              </div>
              <Wrench className="h-8 w-8 text-zinc-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="available" className="space-y-4">
        <TabsList>
          <TabsTrigger value="available">Available Tools</TabsTrigger>
          <TabsTrigger value="requests">My Requests</TabsTrigger>
        </TabsList>

        <TabsContent value="available" className="space-y-4">
          {/* Filters */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-zinc-400 h-4 w-4" />
                    <Input
                      placeholder="Search tools..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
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
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-full sm:w-[180px]">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="available">Available</SelectItem>
                    <SelectItem value="in_use">In Use</SelectItem>
                    <SelectItem value="maintenance">Maintenance</SelectItem>
                    <SelectItem value="damaged">Damaged</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Tools Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredTools.map((tool) => (
              <Card key={tool.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(tool.status)}
                      <Badge className={getStatusColor(tool.status)}>
                        {tool.status.replace('_', ' ')}
                      </Badge>
                    </div>
                    <Badge variant="outline" className="font-mono text-xs">
                      {tool.tool_number}
                    </Badge>
                  </div>
                  
                  <h3 className="text-lg font-semibold text-zinc-900 mb-2">
                    {tool.name}
                  </h3>
                  
                  <div className="space-y-2 text-sm text-zinc-600 mb-4">
                    <div>
                      <span className="font-medium">Category:</span> {tool.category}
                    </div>
                    <div>
                      <span className="font-medium">Location:</span> {tool.location}
                    </div>
                    {tool.last_used_by && (
                      <div>
                        <span className="font-medium">Last used by:</span> {tool.last_used_by}
                      </div>
                    )}
                    {tool.maintenance_due && (
                      <div>
                        <span className="font-medium">Maintenance due:</span> {format(new Date(tool.maintenance_due), 'MMM dd, yyyy')}
                      </div>
                    )}
                    {tool.notes && (
                      <div>
                        <span className="font-medium">Notes:</span> {tool.notes}
                      </div>
                    )}
                  </div>

                  <Button 
                    className="w-full" 
                    disabled={tool.status !== 'available'}
                    onClick={() => handleToolRequest(tool)}
                  >
                    {tool.status === 'available' ? 'Request Tool' : 'Not Available'}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="requests" className="space-y-4">
          <div className="grid gap-4">
            {toolRequests.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <Wrench className="h-12 w-12 text-zinc-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-zinc-900 mb-2">No tool requests</h3>
                  <p className="text-zinc-500">You haven't requested any tools yet.</p>
                </CardContent>
              </Card>
            ) : (
              toolRequests.map((request) => (
                <Card key={request.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-semibold text-zinc-900">
                            {request.tool_name}
                          </h3>
                          <Badge className={getRequestStatusColor(request.status)}>
                            {request.status}
                          </Badge>
                        </div>
                        <div className="space-y-1 text-sm text-zinc-600">
                          <div>
                            <span className="font-medium">Requested:</span> {format(new Date(request.requested_at), 'MMM dd, yyyy HH:mm')}
                          </div>
                          {request.approved_at && (
                            <div>
                              <span className="font-medium">Approved:</span> {format(new Date(request.approved_at), 'MMM dd, yyyy HH:mm')}
                            </div>
                          )}
                          {request.returned_at && (
                            <div>
                              <span className="font-medium">Returned:</span> {format(new Date(request.returned_at), 'MMM dd, yyyy HH:mm')}
                            </div>
                          )}
                          {request.notes && (
                            <div>
                              <span className="font-medium">Notes:</span> {request.notes}
                            </div>
                          )}
                        </div>
                      </div>
                      {request.status === 'approved' && (
                        <Button variant="outline" size="sm">
                          Mark as Returned
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Tool Request Dialog */}
      <Dialog open={requestDialogOpen} onOpenChange={setRequestDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Request Tool</DialogTitle>
            <DialogDescription>
              Submit a request to use {selectedTool?.name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="notes">Notes (Optional)</Label>
              <Textarea
                id="notes"
                placeholder="Add any notes about your tool request..."
                value={requestNotes}
                onChange={(e) => setRequestNotes(e.target.value)}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setRequestDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={submitToolRequest}>
                Submit Request
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}