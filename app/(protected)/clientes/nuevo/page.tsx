import { ClientForm } from "@/components/clients/client-form"

export default function NuevoClientePage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Nuevo Cliente</h1>
        <p className="text-muted-foreground">Agrega un nuevo cliente a tu CRM</p>
      </div>

      <ClientForm />
    </div>
  )
}
