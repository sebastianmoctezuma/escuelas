"use client"

import { createContext, use, useEffect, useRef, useState, useTransition, type TransitionStartFunction } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { Loader2Icon, SearchIcon, XIcon } from "@/components/iconos"
import { cn } from "@/lib/utils"

// ════════════════════════════════════════════════════════════════════════════
// Buscador de las listas (alumnos, colegiaturas, adeudos).
//  - La búsqueda vive en la URL (?q=&nivel=): se comparte, sobrevive a recargar y
//    el botón Atrás funciona.
//  - Responde mientras escribes (pausa de 180 ms); los resultados viejos se quedan
//    atenuados en vez de desaparecer, y el ícono gira mientras llegan los nuevos.
//  - `/` enfoca el buscador desde cualquier lado; `Esc` lo limpia; `Enter` aplica ya.
//  - El servidor busca sin acentos y por palabras (columna `busqueda` con índice).
// ════════════════════════════════════════════════════════════════════════════

type Ctx = { pendiente: boolean; startTransition: TransitionStartFunction }
const Contexto = createContext<Ctx | null>(null)

/** Envuelve buscador + resultados para que compartan el estado "buscando". */
export function Busqueda({ children }: { children: React.ReactNode }) {
  const [pendiente, startTransition] = useTransition()
  return <Contexto value={{ pendiente, startTransition }}>{children}</Contexto>
}

/** Los resultados: mientras llega la búsqueda nueva, se atenúan (no parpadean). */
export function Resultados({ children }: { children: React.ReactNode }) {
  const ctx = use(Contexto)
  return (
    <div
      aria-busy={ctx?.pendiente || undefined}
      className={cn(
        "transition-opacity duration-150",
        ctx?.pendiente && "pointer-events-none opacity-55 delay-75"
      )}
    >
      {children}
    </div>
  )
}

const esEditable = (el: EventTarget | null) =>
  el instanceof HTMLElement && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName))

export function Filtros({
  placeholder = "Buscar",
  selects = [],
}: {
  placeholder?: string
  selects?: { nombre: string; etiqueta: string; opciones: { valor: string; texto: string }[] }[]
}) {
  const router = useRouter()
  const ruta = usePathname()
  const params = useSearchParams()
  const propio = useTransition()
  const ctx = use(Contexto)
  const [pendiente, startTransition] = ctx ? [ctx.pendiente, ctx.startTransition] : propio
  const [q, setQ] = useState(params.get("q") ?? "")
  const campo = useRef<HTMLInputElement>(null)
  const temporizador = useRef<ReturnType<typeof setTimeout>>(undefined)

  // Si la URL cambia por fuera (Atrás, un enlace "Quitar búsqueda"), el campo la sigue.
  const qUrl = params.get("q") ?? ""
  const [qUrlVista, setQUrlVista] = useState(qUrl)
  if (qUrl !== qUrlVista) {
    setQUrlVista(qUrl)
    setQ(qUrl)
  }

  const aplicar = (cambios: Record<string, string>) => {
    clearTimeout(temporizador.current)
    const nuevos = new URLSearchParams(params)
    for (const [k, v] of Object.entries(cambios)) {
      if (v.trim()) nuevos.set(k, v.trim())
      else nuevos.delete(k)
    }
    const destino = `${ruta}${nuevos.size ? `?${nuevos}` : ""}`
    startTransition(() => router.replace(destino, { scroll: false }))
  }

  // `/` enfoca el buscador (como en GitHub o Vercel), salvo que ya estés escribiendo.
  useEffect(() => {
    const alTeclear = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey || esEditable(e.target)) return
      if (document.querySelector("[role=dialog]")) return
      e.preventDefault()
      campo.current?.focus()
      campo.current?.select()
    }
    document.addEventListener("keydown", alTeclear)
    return () => {
      document.removeEventListener("keydown", alTeclear)
      clearTimeout(temporizador.current)
    }
  }, [])

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <label className="relative flex-1 sm:max-w-sm">
        <span className="sr-only">{placeholder}</span>
        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-muted-foreground">
          {pendiente ? <Loader2Icon className="size-4 animate-spin" /> : <SearchIcon className="size-4" />}
        </span>
        <input
          ref={campo}
          type="search"
          value={q}
          placeholder={placeholder}
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="search"
          onChange={(e) => {
            const valor = e.target.value
            setQ(valor)
            clearTimeout(temporizador.current)
            temporizador.current = setTimeout(() => aplicar({ q: valor }), 180)
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault()
              aplicar({ q })
            } else if (e.key === "Escape") {
              if (q) {
                setQ("")
                aplicar({ q: "" })
              } else e.currentTarget.blur()
            }
          }}
          className="peer h-10 w-full rounded-xl border-0 bg-black/[0.045] pr-9 pl-9 text-sm outline-none placeholder:text-muted-foreground focus-visible:bg-background focus-visible:shadow-[0_0_0_1px_rgb(0_0_0/0.08),0_1px_2px_rgb(0_0_0/0.05)] focus-visible:ring-3 focus-visible:ring-ring/30 [&::-webkit-search-cancel-button]:hidden"
        />
        {q ? (
          <button
            type="button"
            aria-label="Borrar búsqueda"
            onClick={() => {
              setQ("")
              aplicar({ q: "" })
              campo.current?.focus()
            }}
            className="absolute inset-y-0 right-1 flex w-8 items-center justify-center text-muted-foreground/70 hover:text-foreground"
          >
            <XIcon className="size-4" />
          </button>
        ) : (
          // Pista del atajo: solo con teclado físico y mientras el campo no tiene foco.
          <kbd className="pointer-events-none absolute inset-y-0 right-2.5 my-auto grid h-5 min-w-5 place-items-center rounded border border-black/10 px-1 font-sans text-xs text-muted-foreground peer-focus:hidden max-lg:hidden">
            /
          </kbd>
        )}
      </label>
      {selects.map((s) => (
        <select
          key={s.nombre}
          aria-label={s.etiqueta}
          value={params.get(s.nombre) ?? ""}
          onChange={(e) => aplicar({ [s.nombre]: e.target.value })}
          className="h-10 appearance-none rounded-xl border-0 bg-black/[0.045] bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2214%22 height=%2214%22 fill=%22none%22 stroke=%22%23888%22 stroke-width=%222%22 viewBox=%220 0 24 24%22><path d=%22m7 10 5 5 5-5%22/></svg>')] bg-[right_0.6rem_center] bg-no-repeat pr-8 pl-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
        >
          <option value="">{s.etiqueta}</option>
          {s.opciones.map((o) => (
            <option key={o.valor} value={o.valor}>
              {o.texto}
            </option>
          ))}
        </select>
      ))}
    </div>
  )
}
