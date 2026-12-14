"use client"

import { useOptimistic, useRef, useState, useTransition } from "react"
import { toast } from "sonner"
import { MinusIcon, PlusIcon } from "@/components/iconos"
import { PencilSimpleIcon } from "@phosphor-icons/react/ssr"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Button } from "@/components/ui/button"
import { actualizarPrecioPrenda, ajustarExistencia, fijarExistencia } from "@/app/(app)/acciones"
import { dinero } from "@/lib/formato"
import { cn } from "@/lib/utils"

// ── Celda de inventario ─────────────────────────────────────────────────────
// Muestra cuántas piezas hay de una talla. Al tocarla abre un panel chico con
// −1 / +1 / +5 (venta o reposición rápida) y "cantidad exacta" (conteo físico o un
// pedido que llegó). Optimista: el número cambia al instante; si el servidor lo
// rechaza, regresa solo y se avisa.
// El estado se distingue por forma además de color: agotada (borde rojo sólido),
// por agotarse (relleno ámbar), normal (sin fondo).
export function CeldaInventario({
  id,
  prenda,
  talla,
  existencia,
  minimo,
  puedeEditar,
}: {
  id: string
  prenda: string
  talla: string
  existencia: number
  minimo: number
  puedeEditar: boolean
}) {
  const [, startTransition] = useTransition()
  const [valor, cambiarOptimista] = useOptimistic(existencia, (_: number, nuevo: number) => nuevo)
  const [abierto, setAbierto] = useState(false)
  const [exacta, setExacta] = useState("")
  const agotada = valor === 0
  const baja = !agotada && valor <= minimo
  const estado = agotada ? "agotada" : baja ? "por agotarse" : "en existencia"

  const ajustar = (delta: number) => {
    const nuevo = Math.max(0, valor + delta)
    if (nuevo === valor) return
    startTransition(async () => {
      cambiarOptimista(nuevo)
      const r = await ajustarExistencia(id, nuevo - valor)
      if (r.error) toast.error(r.error)
    })
  }

  const fijar = () => {
    const n = Number(exacta)
    if (exacta === "" || !Number.isInteger(n) || n < 0) return toast.error("Escribe una cantidad entera.")
    setAbierto(false)
    setExacta("")
    startTransition(async () => {
      cambiarOptimista(n)
      const r = await fijarExistencia(id, n)
      if (r.error) toast.error(r.error)
    })
  }

  const celda = cn(
    "mx-auto grid h-9 w-12 place-items-center rounded-lg text-sm font-semibold tabular-nums",
    agotada && "border border-red-600/50 bg-red-500/10 text-red-700",
    baja && "bg-amber-400/20 text-amber-800",
    !agotada && !baja && "text-foreground"
  )

  if (!puedeEditar) {
    return (
      <span className={celda} aria-label={`${prenda} talla ${talla}: ${valor} piezas, ${estado}`}>
        {valor}
      </span>
    )
  }

  const paso =
    "grid h-10 place-items-center rounded-xl bg-black/[0.045] text-sm font-semibold transition-[transform,background-color] duration-150 hover:bg-black/[0.08] active:scale-[0.95] disabled:pointer-events-none disabled:opacity-40"

  return (
    <Popover open={abierto} onOpenChange={setAbierto}>
      <PopoverTrigger
        aria-label={`${prenda} talla ${talla}: ${valor} piezas, ${estado}. Ajustar`}
        className={cn(
          celda,
          "cursor-pointer outline-none transition-[transform,box-shadow] duration-150 ease-[var(--ease-out)] hover:ring-2 hover:ring-black/10 focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.94] data-popup-open:ring-2 data-popup-open:ring-primary/40"
        )}
      >
        {valor}
      </PopoverTrigger>
      <PopoverContent className="w-64 rounded-2xl p-4" sideOffset={6}>
        <div className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between">
            <div>
              <p className="text-sm font-semibold">{prenda}</p>
              <p className="text-xs text-muted-foreground">Talla {talla} · mínimo {minimo}</p>
            </div>
            <span className={cn("text-2xl font-semibold tabular-nums", agotada && "text-red-700", baja && "text-amber-700")} aria-live="polite">
              {valor}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <button type="button" className={paso} onClick={() => ajustar(-1)} disabled={valor <= 0} aria-label="Quitar una pieza">
              <MinusIcon className="size-4" />
            </button>
            <button type="button" className={paso} onClick={() => ajustar(1)} aria-label="Agregar una pieza">
              <PlusIcon className="size-4" />
            </button>
            <button type="button" className={paso} onClick={() => ajustar(5)} aria-label="Agregar cinco piezas">
              +5
            </button>
          </div>
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              fijar()
            }}
          >
            <label className="sr-only" htmlFor={`exacta-${id}`}>
              Cantidad exacta
            </label>
            <input
              id={`exacta-${id}`}
              type="number"
              inputMode="numeric"
              min={0}
              step={1}
              value={exacta}
              onChange={(e) => setExacta(e.target.value)}
              placeholder="Cantidad exacta"
              className="h-10 min-w-0 flex-1 rounded-xl border border-input bg-transparent px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40"
            />
            <Button type="submit" className="h-10 rounded-xl" disabled={exacta === ""}>
              Fijar
            </Button>
          </form>
        </div>
      </PopoverContent>
    </Popover>
  )
}

// ── Precio editable ─────────────────────────────────────────────────────────
// Clic en el precio → campo; Enter guarda, Esc cancela, salir del campo guarda.
// Aplica a todas las tallas de la prenda en esa escuela.
export function PrecioEditable({
  escuelaId,
  prenda,
  precio,
  varia,
  puedeEditar,
}: {
  escuelaId: string
  prenda: string
  precio: number
  varia: boolean
  puedeEditar: boolean
}) {
  const [, startTransition] = useTransition()
  const [mostrado, cambiarOptimista] = useOptimistic(precio, (_: number, n: number) => n)
  const [editando, setEditando] = useState(false)
  const cancelado = useRef(false)

  if (!puedeEditar) return <span className="tabular-nums">{dinero(mostrado)}</span>

  const guardar = (texto: string) => {
    setEditando(false)
    if (cancelado.current) return void (cancelado.current = false)
    const n = Number(texto)
    if (texto.trim() === "" || !Number.isFinite(n) || n < 0) return toast.error("Escribe un precio válido.")
    if (n === mostrado && !varia) return
    startTransition(async () => {
      cambiarOptimista(n)
      const r = await actualizarPrecioPrenda(escuelaId, prenda, n)
      if (r.error) toast.error(r.error)
      else toast.success(r.ok)
    })
  }

  if (editando) {
    return (
      <span className="relative inline-flex items-center">
        <span className="pointer-events-none absolute left-2 text-sm text-muted-foreground">$</span>
        <input
          autoFocus
          type="number"
          inputMode="decimal"
          min={0}
          step="1"
          defaultValue={mostrado}
          aria-label={`Precio de ${prenda}`}
          onFocus={(e) => e.currentTarget.select()}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.blur()
            if (e.key === "Escape") {
              cancelado.current = true
              e.currentTarget.blur()
            }
          }}
          onBlur={(e) => guardar(e.currentTarget.value)}
          className="h-9 w-24 rounded-lg border border-ring bg-background pr-2 pl-5 text-sm tabular-nums outline-none ring-3 ring-ring/30"
        />
      </span>
    )
  }

  return (
    <button
      type="button"
      onClick={() => setEditando(true)}
      title="Cambiar precio"
      aria-label={`Precio de ${prenda}: ${dinero(mostrado)}. Cambiar`}
      className="group/precio inline-flex h-9 items-center gap-1.5 rounded-lg px-2 text-sm tabular-nums transition-colors hover:bg-black/[0.045]"
    >
      {dinero(mostrado)}
      {varia && <span className="text-xs text-muted-foreground">varía</span>}
      <PencilSimpleIcon weight="fill" aria-hidden className="size-3.5 text-muted-foreground opacity-0 transition-opacity group-hover/precio:opacity-100 group-focus-visible/precio:opacity-100" />
    </button>
  )
}
