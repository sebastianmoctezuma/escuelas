import type { Metadata } from "next"
import { Suspense } from "react"
import { requerirUsuario } from "@/lib/auth"
import { RestablecerForm } from "./restablecer-form"
import { AuthCard } from "@/components/auth/auth-card"

export const metadata: Metadata = { title: "Nueva contraseña" }

// Se llega aquí desde el enlace del correo (recuperar o invitación), que ya abrió sesión.
export default function RestablecerPage() {
  return (
    <AuthCard
      titulo="Elige tu contraseña"
      subtitulo={
        <Suspense fallback={<span className="inline-block h-4 w-44 animate-pulse rounded bg-black/5" />}>
          <ParaQuien />
        </Suspense>
      }
    >
      <RestablecerForm />
    </AuthCard>
  )
}

async function ParaQuien() {
  const usuario = await requerirUsuario()
  return (
    <>
      Para <span className="font-medium text-foreground">{usuario.email}</span>
    </>
  )
}
