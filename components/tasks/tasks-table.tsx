"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, MoreVertical, Clock, Edit, Trash2, CheckCircle } from "lucide-react"
import { api } from "@/lib/api"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { useRouter } from "next/navigation"

interface Task {
  id: string
  title: string
  status: string
  priority: string
  dueDate?: string
  assignedUser?: {
    id: string
    name: string
  }
  client?: {
    id: string
    name: string
  }
}

export function TasksTable() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const router = useRouter()

  useEffect(() => {
    loadTasks()
  }, [search])

  const loadTasks = async () => {
    try {
      setLoading(true)
      const params: any = { limit: 50 }
      if (search) params.search = search

      const { tasks: data } = await api.tasks.getAll(params)
      setTasks(data)
    } catch (error) {
      console.error("[v0] Error loading tasks:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("¿Estás seguro de eliminar esta tarea?")) return

    try {
      await api.tasks.delete(id)
      loadTasks()
    } catch (error) {
      console.error("[v0] Error deleting task:", error)
      alert("Error al eliminar la tarea")
    }
  }

  const handleComplete = async (id: string) => {
    try {
      await api.tasks.update(id, { status: "completada" })
      loadTasks()
    } catch (error) {
      console.error("[v0] Error completing task:", error)
      alert("Error al completar la tarea")
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgente":
        return "bg-red-100 text-red-700"
      case "alta":
        return "bg-orange-100 text-orange-700"
      case "media":
        return "bg-yellow-100 text-yellow-700"
      case "baja":
        return "bg-green-100 text-green-700"
      default:
        return "bg-gray-100 text-gray-700"
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pendiente":
        return "bg-gray-100 text-gray-700"
      case "en_progreso":
        return "bg-blue-100 text-blue-700"
      case "completada":
        return "bg-green-100 text-green-700"
      case "cancelada":
        return "bg-red-100 text-red-700"
      default:
        return "bg-gray-100 text-gray-700"
    }
  }

  const formatDate = (date?: string) => {
    if (!date) return "-"
    return new Date(date).toLocaleDateString("es-ES")
  }

  return (
    <Card className="p-6">
      <div className="mb-4 flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Buscar tareas..."
            className="pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-8">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      ) : tasks.length === 0 ? (
        <div className="py-8 text-center text-muted-foreground">No se encontraron tareas</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="pb-3 text-left text-sm font-medium text-muted-foreground">Tarea</th>
                <th className="pb-3 text-left text-sm font-medium text-muted-foreground">Asignado a</th>
                <th className="pb-3 text-left text-sm font-medium text-muted-foreground">Prioridad</th>
                <th className="pb-3 text-left text-sm font-medium text-muted-foreground">Fecha Límite</th>
                <th className="pb-3 text-left text-sm font-medium text-muted-foreground">Estado</th>
                <th className="pb-3 text-right text-sm font-medium text-muted-foreground">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((task) => (
                <tr key={task.id} className="border-b border-border">
                  <td className="py-4">
                    <p className="font-medium">{task.title}</p>
                    {task.client && <p className="text-xs text-muted-foreground">{task.client.name}</p>}
                  </td>
                  <td className="py-4">
                    <p className="text-sm">{task.assignedUser?.name || "-"}</p>
                  </td>
                  <td className="py-4">
                    <span
                      className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${getPriorityColor(task.priority)}`}
                    >
                      {task.priority}
                    </span>
                  </td>
                  <td className="py-4">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      {formatDate(task.dueDate)}
                    </div>
                  </td>
                  <td className="py-4">
                    <span
                      className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${getStatusColor(task.status)}`}
                    >
                      {task.status.replace("_", " ")}
                    </span>
                  </td>
                  <td className="py-4 text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {task.status !== "completada" && (
                          <DropdownMenuItem onClick={() => handleComplete(task.id)}>
                            <CheckCircle className="mr-2 h-4 w-4" />
                            Completar
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem onClick={() => router.push(`/tareas/${task.id}`)}>
                          <Edit className="mr-2 h-4 w-4" />
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDelete(task.id)} className="text-destructive">
                          <Trash2 className="mr-2 h-4 w-4" />
                          Eliminar
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  )
}
