import { SaleForm } from "@/components/sales/sale-form"

export default function NuevaVentaPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Nueva Venta</h1>
        <p className="text-muted-foreground">Crea una nueva oportunidad de venta</p>
      </div>

      <SaleForm />
    </div>
  )
}
