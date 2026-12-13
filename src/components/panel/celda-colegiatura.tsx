"use client"

import { CheckIcon } from "@/components/iconos"
import { RegistrarPago } from "./registrar-pago"
import { dinero } from "@/lib/formato"
import { cn } from "@/lib/utils"

type Cargo = {
  id: string
  estado: "pagado" | "parcial" | "pendiente" | "vencido"
  saldo: number
  total: number
  alumno: string
  descripcion: string
}

const ESTILO = {
  pagado: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300",
  parcial: "bg-sky-500/12 text-sky-700 dark:text-sky-300",
  pendiente: "bg-black/[0.04] text-muted-foreground",
  vencido: "bg-red-500/12 text-red-700 dark:text-red-300",
} as const

// Una celda de la cuadrícula de colegiaturas. Pagada: palomita. Con saldo: el monto,
// y si se puede cobrar, abre el diálogo de pago. Becas al 100 %: guion.
export function CeldaColegiatura({ cargo, puedeCobrar, hoy }: { cargo: Cargo; puedeCobrar: boolean; hoy: string }) {
  const base = cn(
    "mx-auto flex h-8 w-[60px] items-center justify-center rounded-lg text-[11px] font-semibold tabular-nums",
    ESTILO[cargo.estado]
  )
  const etiqueta = `${cargo.descripcion}: ${cargo.estado}${cargo.saldo > 0 ? `, debe ${dinero(cargo.saldo)}` : ""}`

  if (cargo.total <= 0) {
    return (
      <span className={base} title="Beca completa" aria-label={`${cargo.descripcion}: beca completa`}>
        Beca
      </span>
    )
  }
  if (cargo.estado === "pagado") {
    return (
      <span className={base} title={etiqueta} aria-label={etiqueta}>
        <CheckIcon className="size-3.5" strokeWidth={2.5} />
      </span>
    )
  }
  const contenido = cargo.saldo >= 1000 ? `${(cargo.saldo / 1000).toFixed(1)}k` : Math.round(cargo.saldo).toString()
  if (!puedeCobrar) {
    return (
      <span className={base} title={etiqueta} aria-label={etiqueta}>
        {contenido}
      </span>
    )
  }
  return (
    <RegistrarPago
      hoy={hoy}
      cargo={{ id: cargo.id, saldo: cargo.saldo, alumno: cargo.alumno, descripcion: cargo.descripcion }}
      trigger={
        <button
          type="button"
          title={etiqueta}
          aria-label={`Cobrar ${etiqueta}`}
          className={cn(
            base,
            "cursor-pointer transition-[transform,box-shadow] duration-150 ease-[var(--ease-out)] outline-none hover:ring-2 hover:ring-current/25 focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.94]"
          )}
        >
          {contenido}
        </button>
      }
    />
  )
}
