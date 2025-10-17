"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, MoreVertical, Edit, Trash2 } from "lucide-react"
import { api } from "@/lib/api"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { useRouter } from "next/navigation"

interface Sale {
  id: string
  title: string
  amount: number
  status: string
  expectedCloseDate?: string
  client: {
    id: string
    name: string
  }
  assignedUser?: {
    id: string
    name: string
  }
}

export function SalesTable() {
  const [sales, setSales] = useState<Sale[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const router = useRouter()

  useEffect(() => {
    loadSales()
  }, [search])

  const loadSales = async () => {
    try {
      setLoading(true)
      const params: any = { limit: 50 }
      if (search) params.search = search

      const { sales: data } = await api.sales.getAll(params)
      setSales(data)
    } catch (error) {
      console.error("[v0] Error loading sales:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("¿Estás seguro de eliminar esta venta?")) return

    try {
      await api.sales.delete(id)
      loadSales()
    } catch (error) {
      console.error("[v0] Error deleting sale:", error)
      alert("Error al eliminar la venta")
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "prospecto":
        return "bg-gray-100 text-gray-700"
      case "contactado":
        return "bg-blue-100 text-blue-700"
      case "propuesta":
        return "bg-purple-100 text-purple-700"
      case "negociacion":
        return "bg-orange-100 text-orange-700"
      case "ganada":
        return "bg-green-100 text-green-700"
      case "perdida":
        return "bg-red-100 text-red-700"
      default:
        return "bg-gray-100 text-gray-700"
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("es-ES", {
      style: "currency",
      currency: "USD",
    }).format(amount)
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
            placeholder="Buscar ventas..."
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
      ) : sales.length === 0 ? (
        <div className="py-8 text-center text-muted-foreground">No se encontraron ventas</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="pb-3 text-left text-sm font-medium text-muted-foreground">Oportunidad</th>
                <th className="pb-3 text-left text-sm font-medium text-muted-foreground">Cliente</th>
                <th className="pb-3 text-left text-sm font-medium text-muted-foreground">Monto</th>
                <th className="pb-3 text-left text-sm font-medium text-muted-foreground">Estado</th>
                <th className="pb-3 text-left text-sm font-medium text-muted-foreground">Fecha Cierre</th>
                <th className="pb-3 text-right text-sm font-medium text-muted-foreground">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {sales.map((sale) => (
                <tr key={sale.id} className="border-b border-border">
                  <td className="py-4">
                    <p className="font-medium">{sale.title}</p>
                  </td>
                  <td className="py-4">
                    <p className="text-sm">{sale.client?.name || "-"}</p>
                  </td>
                  <td className="py-4">
                    <p className="font-semibold">{formatCurrency(sale.amount)}</p>
                  </td>
                  <td className="py-4">
                    <span
                      className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${getStatusColor(sale.status)}`}
                    >
                      {sale.status}
                    </span>
                  </td>
                  <td className="py-4">
                    <p className="text-sm text-muted-foreground">{formatDate(sale.expectedCloseDate)}</p>
                  </td>
                  <td className="py-4 text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => router.push(`/ventas/${sale.id}`)}>
                          <Edit className="mr-2 h-4 w-4" />
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDelete(sale.id)} className="text-destructive">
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
