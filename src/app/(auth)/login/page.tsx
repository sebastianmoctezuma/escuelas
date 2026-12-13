import type { Metadata } from "next"
import { Suspense } from "react"
import { LoginForm } from "./login-form"
import { AuthCard } from "@/components/auth/auth-card"
import { rutaSegura } from "@/lib/validaciones/auth"
import { APP_NAME } from "@/config/app"

export const metadata: Metadata = { title: "Iniciar sesión" }

const AVISOS: Record<string, string> = {
  enlace: "El enlace venció o ya se usó. Pide uno nuevo desde «¿La olvidaste?».",
}

type Params = Promise<{ next?: string; error?: string }>

export default function LoginPage({ searchParams }: { searchParams: Params }) {
  return (
    <AuthCard titulo={`Inicia sesión en ${APP_NAME}`} subtitulo="Usa el correo con el que te dieron de alta en tu escuela.">
      <Suspense fallback={<LoginForm />}>
        <FormularioConParams searchParams={searchParams} />
      </Suspense>
    </AuthCard>
  )
}

async function FormularioConParams({ searchParams }: { searchParams: Params }) {
  const { next, error } = await searchParams
  const destino = next ? rutaSegura(next, "") || undefined : undefined
  return <LoginForm next={destino} avisoInicial={error ? AVISOS[error] : undefined} />
}
