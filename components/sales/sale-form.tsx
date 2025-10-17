"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { api } from "@/lib/api"
import { useRouter } from "next/navigation"

interface SaleFormProps {
  saleId?: string
}

export function SaleForm({ saleId }: SaleFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [clients, setClients] = useState<any[]>([])
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    amount: "",
    status: "prospecto",
    probability: "0",
    expectedCloseDate: "",
    clientId: "",
    notes: "",
  })

  useEffect(() => {
    loadClients()
    if (saleId) {
      loadSale()
    }
  }, [saleId])

  const loadClients = async () => {
    try {
      const { clients: data } = await api.clients.getAll({ limit: 100 })
      setClients(data)
    } catch (error) {
      console.error("[v0] Error loading clients:", error)
    }
  }

  const loadSale = async () => {
    try {
      const { sale } = await api.sales.getById(saleId!)
      setFormData({
        title: sale.title || "",
        description: sale.description || "",
        amount: sale.amount?.toString() || "",
        status: sale.status || "prospecto",
        probability: sale.probability?.toString() || "0",
        expectedCloseDate: sale.expectedCloseDate ? sale.expectedCloseDate.split("T")[0] : "",
        clientId: sale.clientId || "",
        notes: sale.notes || "",
      })
    } catch (error) {
      console.error("[v0] Error loading sale:", error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const data = {
        ...formData,
        amount: Number.parseFloat(formData.amount),
        probability: Number.parseInt(formData.probability),
      }

      if (saleId) {
        await api.sales.update(saleId, data)
      } else {
        await api.sales.create(data)
      }
      router.push("/ventas")
    } catch (error: any) {
      console.error("[v0] Error saving sale:", error)
      alert(error.message || "Error al guardar la venta")
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <Card className="p-6">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="title">Título *</Label>
            <Input id="title" value={formData.title} onChange={(e) => handleChange("title", e.target.value)} required />
          </div>

          <div className="space-y-2">
            <Label htmlFor="clientId">Cliente *</Label>
            <Select value={formData.clientId} onValueChange={(value) => handleChange("clientId", value)} required>
              <SelectTrigger>
                <SelectValue placeholder="Selecciona un cliente" />
              </SelectTrigger>
              <SelectContent>
                {clients.map((client) => (
                  <SelectItem key={client.id} value={client.id}>
                    {client.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">Monto *</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              value={formData.amount}
              onChange={(e) => handleChange("amount", e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">Estado</Label>
            <Select value={formData.status} onValueChange={(value) => handleChange("status", value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="prospecto">Prospecto</SelectItem>
                <SelectItem value="contactado">Contactado</SelectItem>
                <SelectItem value="propuesta">Propuesta</SelectItem>
                <SelectItem value="negociacion">Negociación</SelectItem>
                <SelectItem value="ganada">Ganada</SelectItem>
                <SelectItem value="perdida">Perdida</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="probability">Probabilidad (%)</Label>
            <Input
              id="probability"
              type="number"
              min="0"
              max="100"
              value={formData.probability}
              onChange={(e) => handleChange("probability", e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="expectedCloseDate">Fecha Esperada de Cierre</Label>
            <Input
              id="expectedCloseDate"
              type="date"
              value={formData.expectedCloseDate}
              onChange={(e) => handleChange("expectedCloseDate", e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="description">Descripción</Label>
          <Textarea
            id="description"
            rows={3}
            value={formData.description}
            onChange={(e) => handleChange("description", e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="notes">Notas</Label>
          <Textarea
            id="notes"
            rows={3}
            value={formData.notes}
            onChange={(e) => handleChange("notes", e.target.value)}
          />
        </div>

        <div className="flex gap-4">
          <Button type="submit" disabled={loading}>
            {loading ? "Guardando..." : saleId ? "Actualizar Venta" : "Crear Venta"}
          </Button>
          <Button type="button" variant="outline" onClick={() => router.push("/ventas")}>
            Cancelar
          </Button>
        </div>
      </form>
    </Card>
  )
}
