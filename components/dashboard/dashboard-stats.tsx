"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Users, TrendingUp, CheckSquare, DollarSign } from "lucide-react"
import { api } from "@/lib/api"

export function DashboardStats() {
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async () => {
    try {
      setLoading(true)
      const data = await api.dashboard.getStats()
      setStats(data)
    } catch (error) {
      console.error("[v0] Error loading stats:", error)
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("es-ES", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
    }).format(amount)
  }

  if (loading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="p-6">
            <div className="h-20 animate-pulse rounded bg-muted" />
          </Card>
        ))}
      </div>
    )
  }

  if (!stats) return null

  const statsData = [
    {
      name: "Total Clientes",
      value: stats.clients?.total || 0,
      subtitle: `${stats.clients?.active || 0} activos`,
      icon: Users,
      color: "text-blue-600",
    },
    {
      name: "Ventas Activas",
      value: stats.sales?.total || 0,
      subtitle: formatCurrency(stats.sales?.pipelineValue || 0),
      icon: TrendingUp,
      color: "text-green-600",
    },
    {
      name: "Tareas Pendientes",
      value: stats.tasks?.pending || 0,
      subtitle: `${stats.tasks?.overdue || 0} vencidas`,
      icon: CheckSquare,
      color: "text-orange-600",
    },
    {
      name: "Ingresos Totales",
      value: formatCurrency(stats.sales?.totalRevenue || 0),
      subtitle: "Ventas ganadas",
      icon: DollarSign,
      color: "text-emerald-600",
    },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {statsData.map((stat) => (
        <Card key={stat.name} className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-muted-foreground">{stat.name}</p>
              <p className="mt-2 text-3xl font-bold">{stat.value}</p>
              <p className="mt-1 text-sm text-muted-foreground">{stat.subtitle}</p>
            </div>
            <div className={`rounded-lg bg-muted p-3 ${stat.color}`}>
              <stat.icon className="h-6 w-6" />
            </div>
          </div>
        </Card>
      ))}
    </div>
  )
}
