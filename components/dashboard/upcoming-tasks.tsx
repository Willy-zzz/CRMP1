"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Clock, AlertCircle } from "lucide-react"
import { api } from "@/lib/api"
import Link from "next/link"

export function UpcomingTasks() {
  const [tasks, setTasks] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadUpcomingTasks()
  }, [])

  const loadUpcomingTasks = async () => {
    try {
      setLoading(true)
      const data = await api.dashboard.getActivities(5)
      setTasks(data.upcomingTasks || [])
    } catch (error) {
      console.error("[v0] Error loading upcoming tasks:", error)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("es-ES", {
      day: "numeric",
      month: "short",
    })
  }

  const isOverdue = (date: string) => {
    return new Date(date) < new Date()
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgente":
        return "text-red-600"
      case "alta":
        return "text-orange-600"
      case "media":
        return "text-yellow-600"
      default:
        return "text-green-600"
    }
  }

  return (
    <Card className="p-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold">Próximas Tareas</h3>
        <p className="text-sm text-muted-foreground">Tareas pendientes ordenadas por fecha</p>
      </div>
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-16 animate-pulse rounded bg-muted" />
          ))}
        </div>
      ) : tasks.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">No hay tareas próximas</p>
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => (
            <Link key={task.id} href={`/tareas/${task.id}`}>
              <div className="flex items-start gap-3 rounded-lg border border-border p-3 transition-colors hover:bg-accent">
                <div className={`mt-1 ${getPriorityColor(task.priority)}`}>
                  {isOverdue(task.dueDate) ? <AlertCircle className="h-5 w-5" /> : <Clock className="h-5 w-5" />}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">{task.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {task.assignedUser?.name || "Sin asignar"}
                    {task.client && ` • ${task.client.name}`}
                  </p>
                </div>
                <div className="text-right">
                  <p className={`text-xs font-medium ${isOverdue(task.dueDate) ? "text-red-600" : ""}`}>
                    {formatDate(task.dueDate)}
                  </p>
                  <p className="text-xs text-muted-foreground capitalize">{task.priority}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </Card>
  )
}
