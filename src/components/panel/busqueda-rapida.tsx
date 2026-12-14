"use client"

import { useEffect, useMemo, useRef, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { BuildingsIcon, MagnifyingGlassIcon, PlusIcon, StudentIcon } from "@phosphor-icons/react/ssr"
import type { Icon } from "@phosphor-icons/react"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { buscarRapido, cambiarEscuela } from "@/app/(app)/acciones"
import { NAVEGACION } from "./navegacion"
import { normalizar } from "@/lib/consultas"
import { cn } from "@/lib/utils"
import { Skeleton } from "@/components/ui/skeleton"

// ════════════════════════════════════════════════════════════════════════════
// Búsqueda rápida (⌘K / Ctrl+K), como Spotlight: una sola caja para
//   - saltar a cualquier módulo,
//   - abrir el estado de cuenta de un alumno de cualquiera de tus escuelas,
//   - lanzar una acción (inscribir, registrar gasto, cobrar),
//   - cambiar de escuela.
// Flechas para moverse, Enter para abrir, Esc para cerrar. Sin animación de entrada
// larga: es algo que se abre muchas veces al día.
// ════════════════════════════════════════════════════════════════════════════

type Item = {
  id: string
  grupo: "Ir a" | "Acciones" | "Alumnos" | "Escuela"
  titulo: string
  detalle?: string
  icono: Icon
  ejecutar: () => void
}

const ACCIONES = [
  { titulo: "Inscribir alumno", href: "/alumnos?nuevo=1", clave: "inscribir alumno nuevo alta" },
  { titulo: "Registrar pago de colegiatura", href: "/colegiaturas", clave: "cobrar pago colegiatura" },
  { titulo: "Registrar gasto", href: "/gastos?nuevo=1", clave: "gasto registrar egreso" },
]

export function BusquedaRapida({ escuelas, actualId }: { escuelas: { id: string; nombre: string }[]; actualId: string | null }) {
  const router = useRouter()
  const [abierto, setAbierto] = useState(false)
  const [q, setQ] = useState("")
  const [alumnos, setAlumnos] = useState<Awaited<ReturnType<typeof buscarRapido>>>([])
  const [buscando, startBusqueda] = useTransition()
  const [activo, setActivo] = useState(0)
  const lista = useRef<HTMLDivElement>(null)
  const ultima = useRef("")

  // ⌘K / Ctrl+K abre y cierra desde cualquier lado.
  useEffect(() => {
    const alTeclear = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setAbierto((a) => !a)
      }
    }
    document.addEventListener("keydown", alTeclear)
    return () => document.removeEventListener("keydown", alTeclear)
  }, [])

  // Alumnos: al servidor con una pausa corta; se ignoran respuestas viejas.
  useEffect(() => {
    const texto = q.trim()
    if (texto.length < 2) return
    const t = setTimeout(() => {
      ultima.current = texto
      startBusqueda(async () => {
        const r = await buscarRapido(texto)
        if (ultima.current === texto) setAlumnos(r)
      })
    }, 150)
    return () => clearTimeout(t)
  }, [q])

  // Cerrar siempre limpia: la siguiente vez abre en blanco (sin la búsqueda anterior).
  const cerrar = () => {
    setAbierto(false)
    setQ("")
    setAlumnos([])
    setActivo(0)
  }

  const ir = (href: string) => {
    cerrar()
    router.push(href)
  }

  const items = useMemo<Item[]>(() => {
    const n = normalizar(q.trim())
    const coincide = (texto: string) => !n || n.split(/\s+/).every((p) => normalizar(texto).includes(p))
    const r: Item[] = []
    for (const m of NAVEGACION)
      if (coincide(m.titulo)) r.push({ id: `nav:${m.href}`, grupo: "Ir a", titulo: m.titulo, icono: m.icono, ejecutar: () => ir(m.href) })
    for (const a of ACCIONES)
      if (coincide(`${a.titulo} ${a.clave}`)) r.push({ id: `acc:${a.href}`, grupo: "Acciones", titulo: a.titulo, icono: PlusIcon, ejecutar: () => ir(a.href) })
    if (q.trim().length >= 2)
      for (const al of alumnos)
        r.push({
          id: `al:${al.id}`,
          grupo: "Alumnos",
          titulo: `${al.nombre} ${al.apellidos}`,
          detalle: `${al.grado} ${al.nivel} · ${al.escuela}`,
          icono: StudentIcon,
          ejecutar: () => ir(`/alumnos/${al.id}`),
        })
    if (escuelas.length > 1) {
      const opciones = [{ id: "todas", nombre: "Todas las escuelas" }, ...escuelas]
      for (const e of opciones)
        if ((e.id === "todas" ? actualId !== null : e.id !== actualId) && n && coincide(`escuela cambiar ver ${e.nombre}`))
          r.push({
            id: `esc:${e.id}`,
            grupo: "Escuela",
            titulo: `Ver ${e.nombre}`,
            icono: BuildingsIcon,
            ejecutar: () => {
              cerrar()
              void cambiarEscuela(e.id)
            },
          })
    }
    return r
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, alumnos, escuelas, actualId])

  const indice = Math.min(activo, Math.max(0, items.length - 1))

  // Mantiene visible el elemento activo al moverse con flechas.
  useEffect(() => {
    lista.current?.querySelector(`[data-indice="${indice}"]`)?.scrollIntoView({ block: "nearest" })
  }, [indice])

  return (
    <>
      <button
        type="button"
        onClick={() => setAbierto(true)}
        aria-keyshortcuts="Meta+K Control+K"
        className="flex h-9 items-center gap-2 rounded-xl bg-black/[0.045] px-2.5 text-sm whitespace-nowrap text-muted-foreground transition-colors hover:bg-black/[0.07] hover:text-foreground sm:w-56 sm:pr-1.5 sm:pl-3"
      >
        <MagnifyingGlassIcon weight="bold" className="size-4" aria-hidden />
        <span className="hidden flex-1 truncate text-left sm:inline">Buscar…</span>
        <span className="sr-only sm:hidden">Buscar</span>
        <kbd className="hidden h-6 shrink-0 items-center rounded-md border border-black/10 bg-background px-1.5 font-sans text-xs text-muted-foreground sm:flex">⌘K</kbd>
      </button>

      <Dialog
        open={abierto}
        onOpenChange={(a) => (a ? setAbierto(true) : cerrar())}
      >
        <DialogContent
          showCloseButton={false}
          className="top-[12vh] translate-y-0 gap-0 overflow-hidden p-0 duration-150 sm:max-w-xl"
        >
          <DialogTitle className="sr-only">Búsqueda rápida</DialogTitle>
          <div className="flex items-center gap-3 border-b border-black/[0.06] px-4">
            <MagnifyingGlassIcon weight="bold" className={cn("size-5 shrink-0 text-muted-foreground", buscando && "animate-pulse")} aria-hidden />
            <input
              autoFocus
              value={q}
              onChange={(e) => {
                setQ(e.target.value)
                setActivo(0)
                if (e.target.value.trim().length < 2) setAlumnos([])
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") {
                  e.preventDefault()
                  setActivo((i) => Math.min(i + 1, items.length - 1))
                } else if (e.key === "ArrowUp") {
                  e.preventDefault()
                  setActivo((i) => Math.max(i - 1, 0))
                } else if (e.key === "Enter") {
                  e.preventDefault()
                  items[indice]?.ejecutar()
                }
              }}
              placeholder="Busca un alumno, una sección o una acción"
              aria-label="Buscar"
              role="combobox"
              aria-expanded
              aria-controls="resultados-rapidos"
              aria-activedescendant={items[indice] ? `rr-${indice}` : undefined}
              className="h-14 flex-1 bg-transparent text-[16px] outline-none placeholder:text-muted-foreground"
            />
            <kbd className="hidden h-5 items-center rounded border border-black/10 px-1.5 font-sans text-xs text-muted-foreground sm:flex">esc</kbd>
          </div>

          <div ref={lista} id="resultados-rapidos" role="listbox" aria-label="Resultados" className="max-h-[min(60vh,420px)] overflow-y-auto p-2">
            {items.length === 0 && !buscando ? (
              <p className="px-3 py-8 text-center text-sm text-muted-foreground">
                {q.trim() ? `Nada coincide con «${q.trim()}».` : "Escribe para buscar."}
              </p>
            ) : (
              items.map((it, i) => (
                <div key={it.id}>
                  {(i === 0 || items[i - 1].grupo !== it.grupo) && (
                    <p className="px-3 pt-2.5 pb-1 text-xs font-medium text-muted-foreground">{it.grupo}</p>
                  )}
                  <div
                    id={`rr-${i}`}
                    data-indice={i}
                    role="option"
                    aria-selected={i === indice}
                    onMouseMove={() => setActivo(i)}
                    onClick={it.ejecutar}
                    className={cn(
                      "flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm",
                      i === indice ? "bg-primary text-primary-foreground" : "text-foreground"
                    )}
                  >
                    <it.icono weight="fill" className={cn("size-[18px] shrink-0", i === indice ? "text-white" : "text-muted-foreground")} aria-hidden />
                    <span className="min-w-0 flex-1 truncate font-medium">{it.titulo}</span>
                    {it.detalle && (
                      <span className={cn("truncate text-xs", i === indice ? "text-white/75" : "text-muted-foreground")}>{it.detalle}</span>
                    )}
                    {i === indice && <span className="text-xs text-white/75">↵</span>}
                  </div>
                </div>
              ))
            )}
            {buscando && q.trim().length >= 2 && !items.some((it) => it.grupo === "Alumnos") && (
              <div aria-hidden>
                <p className="px-3 pt-2.5 pb-1 text-xs font-medium text-muted-foreground">Alumnos</p>
                {[0, 1, 2].map((i) => (
                  <div key={i} className="flex items-center gap-3 px-3 py-2.5">
                    <Skeleton className="size-[18px] rounded-full" />
                    <Skeleton className={cn("h-4", ["w-44", "w-36", "w-52"][i])} />
                    <Skeleton className="ml-auto h-3 w-28" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
