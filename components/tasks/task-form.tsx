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

interface TaskFormProps {
  taskId?: string
}

export function TaskForm({ taskId }: TaskFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [clients, setClients] = useState<any[]>([])
  const [sales, setSales] = useState<any[]>([])
  const [users, setUsers] = useState<any[]>([])
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    status: "pendiente",
    priority: "media",
    dueDate: "",
    reminderDate: "",
    assignedTo: "",
    clientId: "",
    saleId: "",
  })

  useEffect(() => {
    loadData()
    if (taskId) {
      loadTask()
    }
  }, [taskId])

  const loadData = async () => {
    try {
      const [clientsRes, salesRes, usersRes] = await Promise.all([
        api.clients.getAll({ limit: 100 }),
        api.sales.getAll({ limit: 100 }),
        api.users.getAll(),
      ])
      setClients(clientsRes.clients)
      setSales(salesRes.sales)
      setUsers(usersRes.users)
    } catch (error) {
      console.error("[v0] Error loading data:", error)
    }
  }

  const loadTask = async () => {
    try {
      const { task } = await api.tasks.getById(taskId!)
      setFormData({
        title: task.title || "",
        description: task.description || "",
        status: task.status || "pendiente",
        priority: task.priority || "media",
        dueDate: task.dueDate ? task.dueDate.split("T")[0] : "",
        reminderDate: task.reminderDate ? task.reminderDate.split("T")[0] : "",
        assignedTo: task.assignedTo || "",
        clientId: task.clientId || "",
        saleId: task.saleId || "",
      })
    } catch (error) {
      console.error("[v0] Error loading task:", error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const data = {
        ...formData,
        clientId: formData.clientId || undefined,
        saleId: formData.saleId || undefined,
        assignedTo: formData.assignedTo || undefined,
      }

      if (taskId) {
        await api.tasks.update(taskId, data)
      } else {
        await api.tasks.create(data)
      }
      router.push("/tareas")
    } catch (error: any) {
      console.error("[v0] Error saving task:", error)
      alert(error.message || "Error al guardar la tarea")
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
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="title">Título *</Label>
            <Input id="title" value={formData.title} onChange={(e) => handleChange("title", e.target.value)} required />
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">Estado</Label>
            <Select value={formData.status} onValueChange={(value) => handleChange("status", value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pendiente">Pendiente</SelectItem>
                <SelectItem value="en_progreso">En Progreso</SelectItem>
                <SelectItem value="completada">Completada</SelectItem>
                <SelectItem value="cancelada">Cancelada</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="priority">Prioridad</Label>
            <Select value={formData.priority} onValueChange={(value) => handleChange("priority", value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="baja">Baja</SelectItem>
                <SelectItem value="media">Media</SelectItem>
                <SelectItem value="alta">Alta</SelectItem>
                <SelectItem value="urgente">Urgente</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="dueDate">Fecha Límite</Label>
            <Input
              id="dueDate"
              type="date"
              value={formData.dueDate}
              onChange={(e) => handleChange("dueDate", e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="reminderDate">Fecha de Recordatorio</Label>
            <Input
              id="reminderDate"
              type="date"
              value={formData.reminderDate}
              onChange={(e) => handleChange("reminderDate", e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="assignedTo">Asignar a</Label>
            <Select value={formData.assignedTo} onValueChange={(value) => handleChange("assignedTo", value)}>
              <SelectTrigger>
                <SelectValue placeholder="Selecciona un usuario" />
              </SelectTrigger>
              <SelectContent>
                {users.map((user) => (
                  <SelectItem key={user.id} value={user.id}>
                    {user.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="clientId">Cliente (opcional)</Label>
            <Select value={formData.clientId} onValueChange={(value) => handleChange("clientId", value)}>
              <SelectTrigger>
                <SelectValue placeholder="Selecciona un cliente" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Ninguno</SelectItem>
                {clients.map((client) => (
                  <SelectItem key={client.id} value={client.id}>
                    {client.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="saleId">Venta (opcional)</Label>
            <Select value={formData.saleId} onValueChange={(value) => handleChange("saleId", value)}>
              <SelectTrigger>
                <SelectValue placeholder="Selecciona una venta" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Ninguna</SelectItem>
                {sales.map((sale) => (
                  <SelectItem key={sale.id} value={sale.id}>
                    {sale.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="description">Descripción</Label>
          <Textarea
            id="description"
            rows={4}
            value={formData.description}
            onChange={(e) => handleChange("description", e.target.value)}
          />
        </div>

        <div className="flex gap-4">
          <Button type="submit" disabled={loading}>
            {loading ? "Guardando..." : taskId ? "Actualizar Tarea" : "Crear Tarea"}
          </Button>
          <Button type="button" variant="outline" onClick={() => router.push("/tareas")}>
            Cancelar
          </Button>
        </div>
      </form>
    </Card>
  )
}
