// API client configuration and utilities
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"

// Get auth token from localStorage
const getToken = (): string | null => {
  if (typeof window === "undefined") return null
  return localStorage.getItem("token")
}

// Set auth token in localStorage
export const setToken = (token: string): void => {
  localStorage.setItem("token", token)
}

// Remove auth token from localStorage
export const removeToken = (): void => {
  localStorage.removeItem("token")
}

// API request wrapper with authentication
async function apiRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getToken()

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...options.headers,
  }

  if (token) {
    headers["Authorization"] = `Bearer ${token}`
  }

  const response = await fetch(`${API_URL}/api${endpoint}`, {
    ...options,
    headers,
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: "Request failed" }))
    throw new Error(error.error || `HTTP error! status: ${response.status}`)
  }

  return response.json()
}

// API methods
export const api = {
  // Auth endpoints
  auth: {
    login: (email: string, password: string) =>
      apiRequest<{ token: string; user: any }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }),

    register: (data: any) =>
      apiRequest<{ user: any }>("/auth/register", {
        method: "POST",
        body: JSON.stringify(data),
      }),

    getProfile: () => apiRequest<{ user: any }>("/auth/me"),

    updateProfile: (data: any) =>
      apiRequest<{ user: any }>("/auth/me", {
        method: "PUT",
        body: JSON.stringify(data),
      }),

    changePassword: (currentPassword: string, newPassword: string) =>
      apiRequest<{ message: string }>("/auth/change-password", {
        method: "PUT",
        body: JSON.stringify({ currentPassword, newPassword }),
      }),
  },

  // Client endpoints
  clients: {
    getAll: (params?: any) => {
      const query = params ? `?${new URLSearchParams(params)}` : ""
      return apiRequest<{ clients: any[]; pagination: any }>(`/clients${query}`)
    },

    getById: (id: string) => apiRequest<{ client: any }>(`/clients/${id}`),

    create: (data: any) =>
      apiRequest<{ client: any }>("/clients", {
        method: "POST",
        body: JSON.stringify(data),
      }),

    update: (id: string, data: any) =>
      apiRequest<{ client: any }>(`/clients/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),

    delete: (id: string) =>
      apiRequest<{ message: string }>(`/clients/${id}`, {
        method: "DELETE",
      }),
  },

  // Sale endpoints
  sales: {
    getAll: (params?: any) => {
      const query = params ? `?${new URLSearchParams(params)}` : ""
      return apiRequest<{ sales: any[]; pagination: any }>(`/sales${query}`)
    },

    getById: (id: string) => apiRequest<{ sale: any }>(`/sales/${id}`),

    create: (data: any) =>
      apiRequest<{ sale: any }>("/sales", {
        method: "POST",
        body: JSON.stringify(data),
      }),

    update: (id: string, data: any) =>
      apiRequest<{ sale: any }>(`/sales/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),

    delete: (id: string) =>
      apiRequest<{ message: string }>(`/sales/${id}`, {
        method: "DELETE",
      }),
  },

  // Task endpoints
  tasks: {
    getAll: (params?: any) => {
      const query = params ? `?${new URLSearchParams(params)}` : ""
      return apiRequest<{ tasks: any[]; pagination: any }>(`/tasks${query}`)
    },

    getById: (id: string) => apiRequest<{ task: any }>(`/tasks/${id}`),

    create: (data: any) =>
      apiRequest<{ task: any }>("/tasks", {
        method: "POST",
        body: JSON.stringify(data),
      }),

    update: (id: string, data: any) =>
      apiRequest<{ task: any }>(`/tasks/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),

    delete: (id: string) =>
      apiRequest<{ message: string }>(`/tasks/${id}`, {
        method: "DELETE",
      }),
  },

  // Dashboard endpoints
  dashboard: {
    getStats: () => apiRequest<any>("/dashboard/stats"),

    getActivities: (limit?: number) => {
      const query = limit ? `?limit=${limit}` : ""
      return apiRequest<any>(`/dashboard/activities${query}`)
    },

    getSalesChart: (months?: number) => {
      const query = months ? `?months=${months}` : ""
      return apiRequest<any>(`/dashboard/sales-chart${query}`)
    },
  },

  // User endpoints
  users: {
    getAll: () => apiRequest<{ users: any[] }>("/users"),

    getById: (id: string) => apiRequest<{ user: any }>(`/users/${id}`),

    update: (id: string, data: any) =>
      apiRequest<{ user: any }>(`/users/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),

    toggleActive: (id: string) =>
      apiRequest<{ user: any }>(`/users/${id}/toggle-active`, {
        method: "PATCH",
      }),

    delete: (id: string) =>
      apiRequest<{ message: string }>(`/users/${id}`, {
        method: "DELETE",
      }),
  },
}
