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
import { Package, Plus, Search, Filter, AlertTriangle, CheckCircle, XCircle, TrendingDown, TrendingUp, DollarSign } from "lucide-react"
import Link from "next/link"
import { toast } from "sonner"

interface InventoryItem {
  id: string
  name: string
  part_number: string
  description?: string
  category: string
  quantity: number
  min_stock_level: number
  max_stock_level?: number
  unit: string
  location: string
  cost_per_unit: number
  total_value: number
  supplier?: string
  last_restocked?: string
  status: 'in_stock' | 'low_stock' | 'out_of_stock' | 'overstocked'
  created_at: string
}

interface StockMovement {
  id: string
  type: 'in' | 'out'
  quantity: number
  reason: string
  date: string
  user: string
}

export default function ProductionInventoryPage() {
  const [inventory, setInventory] = useState<InventoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState<string>("all")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null)
  const [stockMovements, setStockMovements] = useState<StockMovement[]>([])
  const [detailDialogOpen, setDetailDialogOpen] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    fetchInventory()
  }, [])

  async function fetchInventory() {
    try {
      const { data, error } = await supabase
        .from("inventory")
        .select("*")
        .order("name")

      if (error) throw error

      // In a real implementation, you would calculate status based on stock levels
      // For now, we'll use sample data
      const sampleInventory: InventoryItem[] = [
        {
          id: "1",
          name: "Conveyor Belt",
          part_number: "CB-001",
          description: "Heavy duty conveyor belt - 10m length",
          category: "Belts & Chains",
          quantity: 5,
          min_stock_level: 3,
          max_stock_level: 15,
          unit: "pcs",
          location: "Warehouse A-1",
          cost_per_unit: 250.00,
          total_value: 1250.00,
          supplier: "Industrial Supplies Co.",
          last_restocked: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
          status: "in_stock",
          created_at: new Date().toISOString()
        },
        {
          id: "2",
          name: "Hydraulic Oil",
          part_number: "HO-032",
          description: "High-grade hydraulic oil - 20L container",
          category: "Fluids & Lubricants",
          quantity: 2,
          min_stock_level: 5,
          max_stock_level: 20,
          unit: "containers",
          location: "Warehouse B-3",
          cost_per_unit: 85.00,
          total_value: 170.00,
          supplier: "Fluid Dynamics Ltd.",
          last_restocked: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
          status: "low_stock",
          created_at: new Date().toISOString()
        },
        {
          id: "3",
          name: "Ball Bearings",
          part_number: "BB-6205",
          description: "Deep groove ball bearings - 25mm bore",
          category: "Bearings",
          quantity: 0,
          min_stock_level: 10,
          max_stock_level: 50,
          unit: "pcs",
          location: "Warehouse A-2",
          cost_per_unit: 15.50,
          total_value: 0.00,
          supplier: "Precision Parts Inc.",
          last_restocked: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
          status: "out_of_stock",
          created_at: new Date().toISOString()
        },
        {
          id: "4",
          name: "Electric Motor",
          part_number: "EM-3HP",
          description: "3HP electric motor - 1450 RPM",
          category: "Motors",
          quantity: 8,
          min_stock_level: 2,
          max_stock_level: 6,
          unit: "pcs",
          location: "Warehouse C-1",
          cost_per_unit: 450.00,
          total_value: 3600.00,
          supplier: "Motor Solutions Ltd.",
          last_restocked: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
          status: "overstocked",
          created_at: new Date().toISOString()
        },
        {
          id: "5",
          name: "Safety Valve",
          part_number: "SV-150",
          description: "Pressure relief safety valve - 150 PSI",
          category: "Valves",
          quantity: 12,
          min_stock_level: 5,
          max_stock_level: 15,
          unit: "pcs",
          location: "Warehouse B-1",
          cost_per_unit: 75.00,
          total_value: 900.00,
          supplier: "Safety First Components",
          last_restocked: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
          status: "in_stock",
          created_at: new Date().toISOString()
        }
      ]

      setInventory(sampleInventory)
    } catch (error) {
      console.error("Error fetching inventory:", error)
    } finally {
      setLoading(false)
    }
  }

  async function fetchStockMovements(itemId: string) {
    try {
      // Sample stock movements
      const sampleMovements: StockMovement[] = [
        {
          id: "1",
          type: "out",
          quantity: 2,
          reason: "Used for Job JOB-123456-ABC",
          date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          user: "John Smith"
        },
        {
          id: "2",
          type: "in",
          quantity: 10,
          reason: "Stock replenishment",
          date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
          user: "Sarah Johnson"
        },
        {
          id: "3",
          type: "out",
          quantity: 3,
          reason: "Preventive maintenance",
          date: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
          user: "Mike Wilson"
        }
      ]
      setStockMovements(sampleMovements)
    } catch (error) {
      console.error("Error fetching stock movements:", error)
    }
  }

  const filteredInventory = inventory.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.part_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (item.description && item.description.toLowerCase().includes(searchTerm.toLowerCase()))
    const matchesCategory = categoryFilter === "all" || item.category === categoryFilter
    const matchesStatus = statusFilter === "all" || item.status === statusFilter
    
    return matchesSearch && matchesCategory && matchesStatus
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'in_stock': return 'bg-green-100 text-green-800'
      case 'low_stock': return 'bg-yellow-100 text-yellow-800'
      case 'out_of_stock': return 'bg-red-100 text-red-800'
      case 'overstocked': return 'bg-blue-100 text-blue-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'in_stock': return <CheckCircle className="h-4 w-4 text-green-600" />
      case 'low_stock': return <AlertTriangle className="h-4 w-4 text-yellow-600" />
      case 'out_of_stock': return <XCircle className="h-4 w-4 text-red-600" />
      case 'overstocked': return <TrendingUp className="h-4 w-4 text-blue-600" />
      default: return <Package className="h-4 w-4 text-gray-600" />
    }
  }

  const getStockLevelColor = (quantity: number, minLevel: number, maxLevel?: number) => {
    if (quantity === 0) return 'text-red-600'
    if (quantity < minLevel) return 'text-yellow-600'
    if (maxLevel && quantity > maxLevel) return 'text-blue-600'
    return 'text-green-600'
  }

  async function handleViewItemDetails(item: InventoryItem) {
    setSelectedItem(item)
    await fetchStockMovements(item.id)
    setDetailDialogOpen(true)
  }

  async function handleUpdateStock(itemId: string, newQuantity: number) {
    try {
      setInventory(inventory.map(item => 
        item.id === itemId ? { 
          ...item, 
          quantity: newQuantity,
          total_value: newQuantity * item.cost_per_unit,
          status: newQuantity === 0 ? 'out_of_stock' : 
                  newQuantity < item.min_stock_level ? 'low_stock' :
                  (item.max_stock_level && newQuantity > item.max_stock_level) ? 'overstocked' : 'in_stock'
        } : item
      ))
      toast.success("Stock level updated successfully")
    } catch (error) {
      console.error("Error updating stock:", error)
      toast.error("Failed to update stock level")
    }
  }

  const categories = Array.from(new Set(inventory.map(item => item.category)))
  const totalValue = inventory.reduce((sum, item) => sum + item.total_value, 0)
  const lowStockItems = inventory.filter(item => item.status === 'low_stock' || item.status === 'out_of_stock')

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
            <Package className="h-8 w-8 text-blue-600" />
            Inventory Management
          </h1>
          <p className="text-zinc-500 mt-1">
            Track parts, materials, and stock levels
          </p>
        </div>
        <Button asChild className="bg-blue-600 hover:bg-blue-700">
          <Link href="/protected/inventory/new">
            <Plus className="h-4 w-4 mr-2" />
            Add Item
          </Link>
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-zinc-600">Total Items</p>
                <p className="text-2xl font-bold text-zinc-900">{inventory.length}</p>
              </div>
              <Package className="h-8 w-8 text-zinc-400" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-zinc-600">Total Value</p>
                <p className="text-2xl font-bold text-green-600">${totalValue.toLocaleString()}</p>
              </div>
              <DollarSign className="h-8 w-8 text-green-400" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-zinc-600">Low Stock</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {inventory.filter(i => i.status === 'low_stock').length}
                </p>
              </div>
              <AlertTriangle className="h-8 w-8 text-yellow-400" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-zinc-600">Out of Stock</p>
                <p className="text-2xl font-bold text-red-600">
                  {inventory.filter(i => i.status === 'out_of_stock').length}
                </p>
              </div>
              <XCircle className="h-8 w-8 text-red-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Low Stock Alert */}
      {lowStockItems.length > 0 && (
        <Card className="border-yellow-200 bg-yellow-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <AlertTriangle className="h-6 w-6 text-yellow-600" />
              <div>
                <h3 className="font-semibold text-yellow-900">Stock Alert</h3>
                <p className="text-sm text-yellow-800">
                  {lowStockItems.length} items need restocking
                </p>
              </div>
              <Button variant="outline" size="sm" className="ml-auto">
                View All Alerts
              </Button>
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
                  placeholder="Search by name, part number, or description..."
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
                <SelectItem value="in_stock">In Stock</SelectItem>
                <SelectItem value="low_stock">Low Stock</SelectItem>
                <SelectItem value="out_of_stock">Out of Stock</SelectItem>
                <SelectItem value="overstocked">Overstocked</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Inventory Table */}
      <Card>
        <CardHeader>
          <CardTitle>Inventory Items</CardTitle>
          <CardDescription>
            Manage your parts and materials inventory
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-3">Item</th>
                  <th className="text-left p-3">Part Number</th>
                  <th className="text-left p-3">Category</th>
                  <th className="text-left p-3">Stock Level</th>
                  <th className="text-left p-3">Location</th>
                  <th className="text-left p-3">Unit Cost</th>
                  <th className="text-left p-3">Total Value</th>
                  <th className="text-left p-3">Status</th>
                  <th className="text-left p-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredInventory.map((item) => (
                  <tr key={item.id} className="border-b hover:bg-zinc-50">
                    <td className="p-3">
                      <div>
                        <p className="font-medium text-zinc-900">{item.name}</p>
                        {item.description && (
                          <p className="text-xs text-zinc-500 line-clamp-1">{item.description}</p>
                        )}
                      </div>
                    </td>
                    <td className="p-3">
                      <code className="text-xs bg-zinc-100 px-2 py-1 rounded">{item.part_number}</code>
                    </td>
                    <td className="p-3 text-zinc-600">{item.category}</td>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <span className={`font-semibold ${getStockLevelColor(item.quantity, item.min_stock_level, item.max_stock_level)}`}>
                          {item.quantity}
                        </span>
                        <span className="text-zinc-500">/ {item.min_stock_level} min</span>
                        <span className="text-xs text-zinc-400">{item.unit}</span>
                      </div>
                    </td>
                    <td className="p-3 text-zinc-600">{item.location}</td>
                    <td className="p-3 font-mono">${item.cost_per_unit.toFixed(2)}</td>
                    <td className="p-3 font-mono font-semibold">${item.total_value.toFixed(2)}</td>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(item.status)}
                        <Badge className={getStatusColor(item.status)}>
                          {item.status.replace('_', ' ')}
                        </Badge>
                      </div>
                    </td>
                    <td className="p-3">
                      <div className="flex gap-1">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleViewItemDetails(item)}
                        >
                          View
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => {
                            const newQuantity = prompt(`Update stock for ${item.name}:`, item.quantity.toString())
                            if (newQuantity !== null) {
                              handleUpdateStock(item.id, parseInt(newQuantity) || 0)
                            }
                          }}
                        >
                          Update
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredInventory.length === 0 && (
            <div className="text-center py-8">
              <Package className="h-12 w-12 text-zinc-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-zinc-900 mb-2">No items found</h3>
              <p className="text-zinc-500">Try adjusting your search or filter criteria.</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Item Detail Dialog */}
      <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              <Package className="h-6 w-6 text-blue-600" />
              {selectedItem?.name}
            </DialogTitle>
            <DialogDescription>
              Detailed item information and stock movement history
            </DialogDescription>
          </DialogHeader>
          
          {selectedItem && (
            <div className="space-y-6">
              {/* Item Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Item Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <Label className="text-sm font-medium text-zinc-600">Part Number</Label>
                      <p className="font-mono">{selectedItem.part_number}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-zinc-600">Description</Label>
                      <p>{selectedItem.description || 'No description'}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-zinc-600">Category</Label>
                      <p>{selectedItem.category}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-zinc-600">Location</Label>
                      <p>{selectedItem.location}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-zinc-600">Supplier</Label>
                      <p>{selectedItem.supplier || 'Not specified'}</p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Stock Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <Label className="text-sm font-medium text-zinc-600">Current Stock</Label>
                      <p className={`text-2xl font-bold ${getStockLevelColor(selectedItem.quantity, selectedItem.min_stock_level, selectedItem.max_stock_level)}`}>
                        {selectedItem.quantity} {selectedItem.unit}
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-sm font-medium text-zinc-600">Min Level</Label>
                        <p>{selectedItem.min_stock_level} {selectedItem.unit}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium text-zinc-600">Max Level</Label>
                        <p>{selectedItem.max_stock_level || 'Not set'} {selectedItem.unit}</p>
                      </div>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-zinc-600">Unit Cost</Label>
                      <p className="font-mono text-lg">${selectedItem.cost_per_unit.toFixed(2)}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-zinc-600">Total Value</Label>
                      <p className="font-mono text-lg font-semibold">${selectedItem.total_value.toFixed(2)}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-zinc-600">Status</Label>
                      <Badge className={getStatusColor(selectedItem.status)}>
                        {selectedItem.status.replace('_', ' ')}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Stock Movement History */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Stock Movement History</CardTitle>
                </CardHeader>
                <CardContent>
                  {stockMovements.length === 0 ? (
                    <p className="text-zinc-500 text-center py-4">No stock movements recorded</p>
                  ) : (
                    <div className="space-y-3">
                      {stockMovements.map((movement) => (
                        <div key={movement.id} className="border rounded-lg p-4">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                {movement.type === 'in' ? (
                                  <TrendingUp className="h-4 w-4 text-green-600" />
                                ) : (
                                  <TrendingDown className="h-4 w-4 text-red-600" />
                                )}
                                <Badge variant={movement.type === 'in' ? 'default' : 'destructive'}>
                                  {movement.type === 'in' ? 'Stock In' : 'Stock Out'}
                                </Badge>
                                <span className="text-sm text-zinc-500">
                                  {new Date(movement.date).toLocaleDateString()}
                                </span>
                              </div>
                              <p className="font-semibold text-zinc-900 mb-1">
                                {movement.type === 'in' ? '+' : '-'}{movement.quantity} {selectedItem.unit}
                              </p>
                              <p className="text-sm text-zinc-600">{movement.reason}</p>
                              <p className="text-xs text-zinc-500 mt-1">By: {movement.user}</p>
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