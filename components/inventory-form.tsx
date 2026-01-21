"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { createClient } from "@/lib/supabase/client"

export function InventoryForm() {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    part_name: "",
    part_number: "",
    category: "",
    quantity_available: "0",
    quantity_minimum: "0",
    unit_price: "0",
    location: "",
    supplier: "",
    notes: "",
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const { error } = await supabase.from("inventory").insert({
      ...formData,
      quantity_available: Number.parseInt(formData.quantity_available),
      quantity_minimum: Number.parseInt(formData.quantity_minimum),
      unit_price: Number.parseFloat(formData.unit_price),
    })

    if (error) {
      console.error("[v0] Error creating inventory item:", error)
      setLoading(false)
      return
    }

    router.push("/protected/inventory")
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit}>
      <Card className="border-zinc-200 bg-white p-3 sm:p-6">
        <div className="space-y-4 sm:space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            <div className="space-y-2">
              <Label htmlFor="part_name" className="text-sm font-medium">Part Name</Label>
              <Input
                id="part_name"
                required
                placeholder="e.g., Hydraulic Seal Kit"
                value={formData.part_name}
                onChange={(e) => setFormData({ ...formData, part_name: e.target.value })}
                className="text-sm"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="part_number" className="text-sm font-medium">Part Number</Label>
              <Input
                id="part_number"
                required
                placeholder="e.g., HSK-2024-A1"
                value={formData.part_number}
                onChange={(e) => setFormData({ ...formData, part_number: e.target.value })}
                className="text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            <div className="space-y-2">
              <Label htmlFor="category" className="text-sm font-medium">Category</Label>
              <Input
                id="category"
                placeholder="e.g., Hydraulic, Electrical"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="text-sm"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="location" className="text-sm font-medium">Storage Location</Label>
              <Input
                id="location"
                placeholder="e.g., Warehouse A, Shelf 3"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="text-sm"
              />
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="quantity_available">Available Quantity</Label>
              <Input
                id="quantity_available"
                type="number"
                min="0"
                required
                value={formData.quantity_available}
                onChange={(e) => setFormData({ ...formData, quantity_available: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="quantity_minimum">Minimum Quantity</Label>
              <Input
                id="quantity_minimum"
                type="number"
                min="0"
                required
                value={formData.quantity_minimum}
                onChange={(e) => setFormData({ ...formData, quantity_minimum: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="unit_price">Unit Price ($)</Label>
              <Input
                id="unit_price"
                type="number"
                step="0.01"
                min="0"
                required
                value={formData.unit_price}
                onChange={(e) => setFormData({ ...formData, unit_price: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="supplier">Supplier</Label>
            <Input
              id="supplier"
              placeholder="e.g., Industrial Parts Co."
              value={formData.supplier}
              onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              placeholder="Additional details about this part..."
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={4}
            />
          </div>
        </div>

        <div className="mt-8 flex gap-3">
          <Button type="submit" disabled={loading} className="flex-1">
            {loading ? "Adding..." : "Add Part"}
          </Button>
          <Button type="button" variant="outline" onClick={() => router.back()} disabled={loading}>
            Cancel
          </Button>
        </div>
      </Card>
    </form>
  )
}
