import { TaskForm } from "@/components/tasks/task-form"

export default function EditTareaPage({ params }: { params: { id: string } }) {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Editar Tarea</h1>
        <p className="text-muted-foreground">Actualiza la información de la tarea</p>
      </div>

      <TaskForm taskId={params.id} />
    </div>
  )
}
