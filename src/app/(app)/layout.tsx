import { Suspense } from "react"
import { LogOutIcon } from "lucide-react"
import { requerirUsuario } from "@/lib/auth"
import { cerrarSesion } from "@/app/(auth)/actions"
import { Logo } from "@/components/logo"
import { Button } from "@/components/ui/button"

// Cascarón provisional del panel. La barra lateral con módulos y el selector de escuela
// llegan con el siguiente paso (escuelas y membresías).
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex h-14 items-center justify-between border-b px-4 sm:px-6">
        <Logo />
        <div className="flex items-center gap-3">
          <Suspense fallback={<span className="hidden h-4 w-40 animate-pulse rounded bg-muted sm:inline-block" />}>
            <CorreoUsuario />
          </Suspense>
          <form action={cerrarSesion}>
            <Button type="submit" variant="ghost" size="sm">
              <LogOutIcon aria-hidden />
              Salir
            </Button>
          </form>
        </div>
      </header>
      <main className="flex-1 px-4 py-8 sm:px-6">{children}</main>
    </div>
  )
}

async function CorreoUsuario() {
  const usuario = await requerirUsuario()
  return <span className="hidden text-sm text-muted-foreground sm:inline">{usuario.email}</span>
}
