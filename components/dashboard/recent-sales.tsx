"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Avatar } from "@/components/ui/avatar"
import { api } from "@/lib/api"

export function RecentSales() {
  const [sales, setSales] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadRecentSales()
  }, [])

  const loadRecentSales = async () => {
    try {
      setLoading(true)
      const data = await api.dashboard.getActivities(5)
      setSales(data.recentSales || [])
    } catch (error) {
      console.error("[v0] Error loading recent sales:", error)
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

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  return (
    <Card className="p-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold">Ventas Recientes</h3>
        <p className="text-sm text-muted-foreground">Últimas oportunidades creadas</p>
      </div>
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-12 animate-pulse rounded bg-muted" />
          ))}
        </div>
      ) : sales.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">No hay ventas recientes</p>
      ) : (
        <div className="space-y-4">
          {sales.map((sale) => (
            <div key={sale.id} className="flex items-center gap-4">
              <Avatar className="h-10 w-10">
                <div className="flex h-full w-full items-center justify-center bg-primary text-primary-foreground">
                  {getInitials(sale.client?.name || "?")}
                </div>
              </Avatar>
              <div className="flex-1">
                <p className="text-sm font-medium">{sale.title}</p>
                <p className="text-xs text-muted-foreground">{sale.client?.name || "Sin cliente"}</p>
              </div>
              <p className="text-sm font-semibold text-green-600">{formatCurrency(sale.amount)}</p>
            </div>
          ))}
        </div>
      )}
    </Card>
  )
}
