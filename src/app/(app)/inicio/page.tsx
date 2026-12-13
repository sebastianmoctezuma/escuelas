import type { Metadata } from "next"
import { Suspense } from "react"
import { BanknoteIcon, GraduationCapIcon, PercentIcon, ReceiptIcon, ShirtIcon, UsersIcon } from "lucide-react"
import { AvisoContrasena } from "./aviso-contrasena"

export const metadata: Metadata = { title: "Inicio" }

const MODULOS = [
  { nombre: "Alumnos e inscripciones", icono: GraduationCapIcon },
  { nombre: "Colegiaturas", icono: BanknoteIcon },
  { nombre: "Becas", icono: PercentIcon },
  { nombre: "Uniformes", icono: ShirtIcon },
  { nombre: "Gastos", icono: ReceiptIcon },
  { nombre: "Usuarios y roles", icono: UsersIcon },
]

export default function InicioPage() {
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-8">
      <Suspense>
        <AvisoContrasena />
      </Suspense>
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Inicio</h1>
        <p className="text-sm text-muted-foreground">Ya entraste. Los módulos se irán activando conforme los construyamos.</p>
      </header>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {MODULOS.map(({ nombre, icono: Icono }) => (
          <li key={nombre} className="flex items-center gap-3 rounded-xl border bg-card p-4 text-card-foreground">
            <span className="grid size-9 place-items-center rounded-lg bg-muted text-muted-foreground">
              <Icono className="size-4" aria-hidden />
            </span>
            <div className="flex flex-col">
              <span className="text-sm font-medium">{nombre}</span>
              <span className="text-xs text-muted-foreground">Próximamente</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
