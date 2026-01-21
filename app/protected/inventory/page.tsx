import { createServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import Link from "next/link"
import { Package, AlertTriangle, TrendingDown, Plus } from "lucide-react"

export default async function InventoryPage() {
  const supabase = await createServerClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: inventory } = await supabase.from("inventory").select("*").order("part_name")

  const lowStockItems = inventory?.filter((item: any) => item.quantity_available <= item.quantity_minimum) || []

  const totalValue =
    inventory?.reduce((sum: number, item: any) => sum + item.quantity_available * (item.unit_price || 0), 0) || 0

  return (
    <div className="min-h-screen bg-zinc-50">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-balance text-3xl font-semibold tracking-tight text-zinc-900">Spare Parts Inventory</h1>
            <p className="text-pretty mt-2 text-sm text-zinc-600">
              Track and manage spare parts, consumables, and supplies
            </p>
          </div>
          <Link href="/protected/inventory/new">
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Add Part
            </Button>
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="border-zinc-200 bg-white p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10">
                <Package className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-zinc-600">Total Parts</p>
                <p className="text-2xl font-semibold text-zinc-900">{inventory?.length || 0}</p>
              </div>
            </div>
          </Card>
          <Card className="border-zinc-200 bg-white p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-rose-500/10">
                <AlertTriangle className="h-5 w-5 text-rose-600" />
              </div>
              <div>
                <p className="text-sm text-zinc-600">Low Stock</p>
                <p className="text-2xl font-semibold text-zinc-900">{lowStockItems.length}</p>
              </div>
            </div>
          </Card>
          <Card className="border-zinc-200 bg-white p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10">
                <TrendingDown className="h-5 w-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-sm text-zinc-600">Total Value</p>
                <p className="text-2xl font-semibold text-zinc-900">${totalValue.toFixed(2)}</p>
              </div>
            </div>
          </Card>
          <Card className="border-zinc-200 bg-white p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/10">
                <Package className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-zinc-600">Categories</p>
                <p className="text-2xl font-semibold text-zinc-900">
                  {new Set(inventory?.map((i: any) => i.category).filter(Boolean)).size}
                </p>
              </div>
            </div>
          </Card>
        </div>

        {/* Low Stock Alert */}
        {lowStockItems.length > 0 && (
          <Card className="mb-6 border-rose-200 bg-rose-50 p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-rose-600" />
              <div className="flex-1">
                <h3 className="text-balance font-medium text-rose-900">
                  {lowStockItems.length} item{lowStockItems.length > 1 ? "s" : ""} low on stock
                </h3>
                <p className="text-pretty mt-1 text-sm text-rose-700">
                  Review and reorder parts to avoid maintenance delays
                </p>
              </div>
            </div>
          </Card>
        )}

        {/* Inventory Table */}
        <Card className="border-zinc-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-zinc-200 bg-zinc-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-zinc-600">Part Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-zinc-600">Part Number</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-zinc-600">Category</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-zinc-600">Stock</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-zinc-600">Location</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-zinc-600">Unit Price</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-zinc-600">Total Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200">
                {!inventory || inventory.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center">
                      <Package className="mx-auto h-12 w-12 text-zinc-400" />
                      <h3 className="mt-4 text-balance text-lg font-medium text-zinc-900">No inventory items</h3>
                      <p className="text-pretty mt-2 text-sm text-zinc-600">
                        Start by adding spare parts to your inventory
                      </p>
                      <Link href="/protected/inventory/new">
                        <Button className="mt-4">Add Part</Button>
                      </Link>
                    </td>
                  </tr>
                ) : (
                  inventory.map((item: any) => {
                    const isLowStock = item.quantity_available <= item.quantity_minimum
                    return (
                      <tr key={item.id} className="hover:bg-zinc-50">
                        <td className="px-6 py-4">
                          <Link
                            href={`/protected/inventory/${item.id}`}
                            className="font-medium text-zinc-900 hover:underline"
                          >
                            {item.part_name}
                          </Link>
                        </td>
                        <td className="px-6 py-4 text-sm text-zinc-600">{item.part_number}</td>
                        <td className="px-6 py-4">
                          {item.category && (
                            <Badge variant="outline" className="border-zinc-200 text-zinc-600">
                              {item.category}
                            </Badge>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <span className={isLowStock ? "font-medium text-rose-600" : "text-zinc-900"}>
                              {item.quantity_available}
                            </span>
                            {isLowStock && <AlertTriangle className="h-4 w-4 text-rose-500" />}
                          </div>
                          <span className="text-xs text-zinc-500">Min: {item.quantity_minimum}</span>
                        </td>
                        <td className="px-6 py-4 text-sm text-zinc-600">{item.location || "-"}</td>
                        <td className="px-6 py-4 text-sm text-zinc-900">${item.unit_price?.toFixed(2) || "0.00"}</td>
                        <td className="px-6 py-4 text-sm font-medium text-zinc-900">
                          ${((item.quantity_available || 0) * (item.unit_price || 0)).toFixed(2)}
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  )
}
