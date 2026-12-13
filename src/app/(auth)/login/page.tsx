import type { Metadata } from "next"
import { Suspense } from "react"
import { LoginForm } from "./login-form"
import { rutaSegura } from "@/lib/validaciones/auth"

export const metadata: Metadata = { title: "Iniciar sesión" }

const AVISOS: Record<string, string> = {
  enlace: "El enlace venció o ya se usó. Pide uno nuevo desde «¿Olvidaste tu contraseña?».",
}

type Params = Promise<{ next?: string; error?: string }>

// El encabezado es estático; solo el formulario depende de la URL (?next, ?error).
export default function LoginPage({ searchParams }: { searchParams: Params }) {
  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-1.5">
        <h1 className="text-2xl font-semibold tracking-tight">Inicia sesión</h1>
        <p className="text-sm text-muted-foreground">Entra con el correo con el que te dieron de alta.</p>
      </header>
      <Suspense fallback={<LoginForm />}>
        <FormularioConParams searchParams={searchParams} />
      </Suspense>
    </div>
  )
}

async function FormularioConParams({ searchParams }: { searchParams: Params }) {
  const { next, error } = await searchParams
  const destino = next ? rutaSegura(next, "") || undefined : undefined
  return <LoginForm next={destino} avisoInicial={error ? AVISOS[error] : undefined} />
}
