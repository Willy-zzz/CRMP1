import { TaskForm } from "@/components/tasks/task-form"

export default function NuevaTareaPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Nueva Tarea</h1>
        <p className="text-muted-foreground">Crea una nueva tarea para tu equipo</p>
      </div>

      <TaskForm />
    </div>
  )
}
