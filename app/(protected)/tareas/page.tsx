import { TasksTable } from "@/components/tasks/tasks-table"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import Link from "next/link"

export default function TareasPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Tareas</h1>
          <p className="text-muted-foreground">Organiza y asigna tareas a tu equipo</p>
        </div>
        <Link href="/tareas/nueva">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Nueva Tarea
          </Button>
        </Link>
      </div>

      <TasksTable />
    </div>
  )
}
