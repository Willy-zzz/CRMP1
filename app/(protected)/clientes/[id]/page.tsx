import { ClientForm } from "@/components/clients/client-form"

export default function EditClientePage({ params }: { params: { id: string } }) {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Editar Cliente</h1>
        <p className="text-muted-foreground">Actualiza la información del cliente</p>
      </div>

      <ClientForm clientId={params.id} />
    </div>
  )
}
