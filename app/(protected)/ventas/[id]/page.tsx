import { SaleForm } from "@/components/sales/sale-form"

export default function EditVentaPage({ params }: { params: { id: string } }) {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Editar Venta</h1>
        <p className="text-muted-foreground">Actualiza la información de la venta</p>
      </div>

      <SaleForm saleId={params.id} />
    </div>
  )
}
