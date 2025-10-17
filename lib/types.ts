// Types for the CRM system

export interface User {
  id: number
  email: string
  name: string
  role: "admin" | "vendedor" | "soporte"
  createdAt: Date
  updatedAt: Date
}

export interface Client {
  id: number
  name: string
  contactName: string
  email: string
  phone: string
  address?: string
  status: "activo" | "inactivo"
  createdAt: Date
  updatedAt: Date
}

export interface Sale {
  id: number
  title: string
  description?: string
  clientId: number
  amount: number
  status: "en_progreso" | "cerrado" | "perdido"
  assignedTo: number
  createdAt: Date
  updatedAt: Date
}

export interface Task {
  id: number
  title: string
  description?: string
  assignedTo: number
  priority: "alta" | "media" | "baja"
  status: "pendiente" | "en_progreso" | "completada"
  dueDate: Date
  createdAt: Date
  updatedAt: Date
}
