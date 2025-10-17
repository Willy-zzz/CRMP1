import { LoginForm } from "@/components/auth/login-form"

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="w-full max-w-md space-y-6 px-4">
        <div className="space-y-2 text-center">
          <h1 className="text-3xl font-bold tracking-tight">CRM Pro</h1>
          <p className="text-muted-foreground">Ingresa a tu cuenta para continuar</p>
        </div>
        <LoginForm />
      </div>
    </div>
  )
}
