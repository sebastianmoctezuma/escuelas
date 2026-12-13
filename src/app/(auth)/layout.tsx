import { CheckIcon } from "lucide-react"
import { Logo } from "@/components/logo"

const MODULOS = [
  "Colegiaturas por mes y quién ya pagó",
  "Inscripciones y becas por alumno",
  "Inventario de uniformes por talla",
  "Gastos y adeudos de cada escuela",
]

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_minmax(0,0.9fr)]">
      <div className="flex flex-col px-6 py-8 sm:px-10">
        <Logo />
        <main className="flex flex-1 items-center justify-center py-12">
          <div className="w-full max-w-sm">{children}</div>
        </main>
        <p className="text-xs text-muted-foreground">¿Problemas para entrar? Habla con el administrador de tu escuela.</p>
      </div>

      <aside className="relative hidden overflow-hidden bg-primary text-primary-foreground lg:flex lg:flex-col lg:justify-end lg:p-14">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(to_right,currentColor_1px,transparent_1px),linear-gradient(to_bottom,currentColor_1px,transparent_1px)] [background-size:44px_44px]"
        />
        <div className="relative max-w-md">
          <p className="text-3xl leading-tight font-semibold tracking-tight text-balance">
            Todas tus escuelas, una sola cuenta.
          </p>
          <ul className="mt-8 flex flex-col gap-3 text-sm text-primary-foreground/80">
            {MODULOS.map((m) => (
              <li key={m} className="flex items-center gap-3">
                <span className="grid size-5 place-items-center rounded-full bg-primary-foreground/15">
                  <CheckIcon className="size-3" aria-hidden />
                </span>
                {m}
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  )
}
