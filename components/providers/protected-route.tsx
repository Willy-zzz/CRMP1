"use client"

import type React from "react"

import { useEffect } from "react"
import { useRouter, usePathname } from "next/navigation"
import { useAuth } from "@/contexts/auth-context"

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    // Don't redirect if still loading
    if (loading) return

    // If no user and not on login page, redirect to login
    if (!user && pathname !== "/login") {
      router.push("/login")
    }

    // If user is logged in and on login page, redirect to dashboard
    if (user && pathname === "/login") {
      router.push("/dashboard")
    }
  }, [user, loading, pathname, router])

  // Show loading state
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto mb-4" />
          <p className="text-muted-foreground">Cargando...</p>
        </div>
      </div>
    )
  }

  // If no user and not on login page, show nothing (will redirect)
  if (!user && pathname !== "/login") {
    return null
  }

  return <>{children}</>
}
