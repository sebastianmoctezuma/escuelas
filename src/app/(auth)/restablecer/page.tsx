import type { Metadata } from "next"
import { Suspense } from "react"
import { requerirUsuario } from "@/lib/auth"
import { RestablecerForm } from "./restablecer-form"

export const metadata: Metadata = { title: "Nueva contraseña" }

// Se llega aquí desde el enlace del correo (recuperar o invitación), que ya abrió sesión.
export default function RestablecerPage() {
  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-1.5">
        <h1 className="text-2xl font-semibold tracking-tight">Elige tu contraseña</h1>
        <Suspense fallback={<p className="h-5 w-48 animate-pulse rounded bg-muted" />}>
          <ParaQuien />
        </Suspense>
      </header>
      <RestablecerForm />
    </div>
  )
}

async function ParaQuien() {
  const usuario = await requerirUsuario()
  return (
    <p className="text-sm text-muted-foreground">
      Para <span className="font-medium text-foreground">{usuario.email}</span>
    </p>
  )
}
