import { createServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { 
  Package, 
  Plus, 
  Search,
  AlertTriangle,
  CheckCircle,
  TrendingDown,
  Eye,
  Edit
} from "lucide-react"
import Link from "next/link"

export default async function AdminInventoryPage() {
  const supabase = await createServerClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  if (profile?.role !== "admin") {
    redirect("/protected/dashboard")
  }

  // Fetch all inventory items
  const { data: inventory } = await supabase
    .from("inventory")
    .select("*")
    .order("name", { ascending: true })

  const totalItems = inventory?.length || 0
  const lowStockItems = inventory?.filter(item => item.quantity <= item.min_quantity).length || 0
  const outOfStockItems = inventory?.filter(item => item.quantity === 0).length || 0
  const totalValue = inventory?.reduce((sum, item) => sum + (item.quantity * (item.unit_cost || 0)), 0) || 0

  return (
    <div className="flex flex-col gap-8 p-4 md:p-8 max-w-7xl mx-auto w-full">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 flex items-center gap-3">
            <Package className="h-8 w-8 text-red-600" />
            Inventory Control
          </h1>
          <p className="text-zinc-500">
            Manage stock levels, parts, and supplies across all locations
          </p>
        </div>
        <div className="flex gap-3">
          <Button asChild className="bg-red-600 text-white hover:bg-red-700">
            <Link href="/protected/inventory/new">
              <Plus className="mr-2 h-4 w-4" />
              Add Item
            </Link>
          </Button>
        </div>
      </header>

      {/* Inventory Statistics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Items</CardTitle>
            <Package className="h-4 w-4 text-zinc-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalItems}</div>
            <p className="text-xs text-zinc-500 mt-1">Unique items</p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Value</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalValue.toLocaleString()}</div>
            <p className="text-xs text-zinc-500 mt-1">Current inventory value</p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock</CardTitle>
            <AlertTriangle className="h-4 w-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{lowStockItems}</div>
            <p className="text-xs text-zinc-500 mt-1">Need reordering</p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Out of Stock</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{outOfStockItems}</div>
            <p className="text-xs text-zinc-500 mt-1">Urgent attention</p>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-zinc-400 h-4 w-4" />
          <Input
            placeholder="Search inventory by name or SKU..."
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <Button variant="outline">All Items</Button>
          <Button variant="outline">Low Stock</Button>
          <Button variant="outline">Category</Button>
        </div>
      </div>

      {/* Inventory List */}
      <Card className="border-zinc-200">
        <CardHeader>
          <CardTitle>Inventory Items</CardTitle>
          <CardDescription>
            Complete overview of all parts and supplies
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {inventory && inventory.length > 0 ? (
              inventory.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-4 border border-zinc-200 rounded-lg hover:shadow-sm transition-shadow">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-zinc-900">{item.name}</h3>
                      <Badge
                        variant="outline"
                        className={
                          item.quantity === 0
                            ? "bg-red-50 text-red-700 border-red-200"
                            : item.quantity <= item.min_quantity
                            ? "bg-amber-50 text-amber-700 border-amber-200"
                            : "bg-green-50 text-green-700 border-green-200"
                        }
                      >
                        {item.quantity === 0 ? 'Out of Stock' : 
                         item.quantity <= item.min_quantity ? 'Low Stock' : 'In Stock'}
                      </Badge>
                    </div>
                    <p className="text-sm text-zinc-600 mb-2">{item.description || 'No description'}</p>
                    <div className="flex items-center gap-4 text-xs text-zinc-500">
                      <span>SKU: {item.sku || 'N/A'}</span>
                      <span>Quantity: {item.quantity} {item.unit || 'units'}</span>
                      <span>Min: {item.min_quantity}</span>
                      <span>Value: ${((item.quantity || 0) * (item.unit_cost || 0)).toFixed(2)}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm">
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm">
                      <Edit className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-zinc-500">
                <Package className="h-12 w-12 mx-auto mb-4 text-zinc-300" />
                <p>No inventory items found</p>
                <p className="text-sm">Add your first inventory item to get started</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}