"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { api, setToken, removeToken } from "@/lib/api"
import { useRouter } from "next/navigation"

interface User {
  id: string
  name: string
  email: string
  role: "admin" | "vendedor" | "soporte"
  phone?: string
  avatar?: string
  isActive: boolean
}

interface AuthContextType {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  updateUser: (data: Partial<User>) => Promise<void>
  isAdmin: boolean
  isVendedor: boolean
  isSoporte: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  // Load user on mount
  useEffect(() => {
    loadUser()
  }, [])

  const loadUser = async () => {
    try {
      const { user } = await api.auth.getProfile()
      setUser(user)
    } catch (error) {
      console.error("[v0] Failed to load user:", error)
      removeToken()
    } finally {
      setLoading(false)
    }
  }

  const login = async (email: string, password: string) => {
    try {
      const { token, user } = await api.auth.login(email, password)
      setToken(token)
      setUser(user)
      router.push("/dashboard")
    } catch (error) {
      console.error("[v0] Login error:", error)
      throw error
    }
  }

  const logout = () => {
    removeToken()
    setUser(null)
    router.push("/login")
  }

  const updateUser = async (data: Partial<User>) => {
    try {
      const { user: updatedUser } = await api.auth.updateProfile(data)
      setUser(updatedUser)
    } catch (error) {
      console.error("[v0] Update user error:", error)
      throw error
    }
  }

  const value = {
    user,
    loading,
    login,
    logout,
    updateUser,
    isAdmin: user?.role === "admin",
    isVendedor: user?.role === "vendedor",
    isSoporte: user?.role === "soporte",
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
