import { Logo } from "@/components/logo"

// Pantallas de acceso al estilo de las de Apple: una sola columna centrada sobre gris
// muy claro, ícono de la app arriba y nada que compita con el formulario.
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-[#f5f5f7] dark:bg-background">
      <main className="flex flex-1 flex-col items-center justify-center px-5 py-12">
        <div className="flex w-full max-w-[400px] flex-col items-center gap-8">
          <Logo grande soloIcono />
          {children}
        </div>
      </main>
      <footer className="px-5 pb-8 text-center text-xs text-muted-foreground">
        ¿Problemas para entrar? Habla con el administrador de tu escuela.
      </footer>
    </div>
  )
}
