"use client"

import { useOptimistic, useTransition } from "react"
import { MinusIcon, PlusIcon } from "@/components/iconos"
import { toast } from "sonner"
import { ajustarExistencia } from "@/app/(app)/acciones"
import { cn } from "@/lib/utils"

// Stepper de inventario. Optimista: el número cambia al instante y, si el servidor lo
// rechaza, regresa solo (useOptimistic) y se avisa. Sin animación en el número: es
// una acción que se repite muchas veces seguidas.
export function AjustarExistencia({
  id,
  existencia,
  minimo,
  puedeEditar,
}: {
  id: string
  existencia: number
  minimo: number
  puedeEditar: boolean
}) {
  const [, startTransition] = useTransition()
  const [valor, ajustar] = useOptimistic(existencia, (actual, delta: number) => actual + delta)
  const bajo = valor <= minimo

  const cambiar = (delta: number) =>
    startTransition(async () => {
      ajustar(delta)
      const r = await ajustarExistencia(id, delta)
      if (r.error) toast.error(r.error)
    })

  const boton =
    "relative grid size-7 place-items-center rounded-lg before:absolute before:-inset-2 before:content-[''] text-muted-foreground transition-[transform,background-color,color] duration-150 hover:bg-muted hover:text-foreground active:scale-[0.9] disabled:pointer-events-none disabled:opacity-30"

  return (
    <div className="flex items-center justify-end gap-1">
      {puedeEditar && (
        <button type="button" aria-label="Quitar una pieza" className={boton} disabled={valor <= 0} onClick={() => cambiar(-1)}>
          <MinusIcon className="size-3.5" />
        </button>
      )}
      <span
        className={cn(
          "min-w-9 rounded-lg px-1.5 py-1 text-center text-sm font-semibold tabular-nums",
          valor === 0 ? "bg-red-500/10 text-red-700 dark:text-red-300" : bajo ? "bg-amber-500/12 text-amber-700 dark:text-amber-300" : ""
        )}
        aria-live="polite"
      >
        {valor}
      </span>
      {puedeEditar && (
        <button type="button" aria-label="Agregar una pieza" className={boton} onClick={() => cambiar(1)}>
          <PlusIcon className="size-3.5" />
        </button>
      )}
    </div>
  )
}
