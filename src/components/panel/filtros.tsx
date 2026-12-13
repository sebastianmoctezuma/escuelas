"use client"

import { useEffect, useRef, useState, useTransition } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { Loader2Icon, SearchIcon, XIcon } from "@/components/iconos"
import { cn } from "@/lib/utils"

// Búsqueda y filtros en la URL (?q=&nivel=): se pueden compartir y sobreviven a recargar.
// La búsqueda responde mientras escribes (con una pausa corta para no saturar).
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
  const [pendiente, startTransition] = useTransition()
  const [q, setQ] = useState(params.get("q") ?? "")
  const temporizador = useRef<ReturnType<typeof setTimeout>>(undefined)

  const aplicar = (cambios: Record<string, string>) => {
    const nuevos = new URLSearchParams(params)
    for (const [k, v] of Object.entries(cambios)) {
      if (v) nuevos.set(k, v)
      else nuevos.delete(k)
    }
    startTransition(() => router.replace(`${ruta}${nuevos.size ? `?${nuevos}` : ""}`, { scroll: false }))
  }

  useEffect(() => () => clearTimeout(temporizador.current), [])

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <label className="relative flex-1 sm:max-w-xs">
        <span className="sr-only">{placeholder}</span>
        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-muted-foreground">
          {pendiente ? <Loader2Icon className="size-4 animate-spin" /> : <SearchIcon className="size-4" />}
        </span>
        <input
          type="search"
          value={q}
          placeholder={placeholder}
          onChange={(e) => {
            setQ(e.target.value)
            clearTimeout(temporizador.current)
            const valor = e.target.value
            temporizador.current = setTimeout(() => aplicar({ q: valor }), 220)
          }}
          className="h-10 w-full rounded-xl border-0 bg-black/[0.045] pr-8 pl-9 text-sm outline-none placeholder:text-muted-foreground focus-visible:bg-background focus-visible:ring-3 focus-visible:ring-ring/40 [&::-webkit-search-cancel-button]:hidden"
        />
        {q && (
          <button
            type="button"
            aria-label="Borrar búsqueda"
            onClick={() => {
              setQ("")
              aplicar({ q: "" })
            }}
            className="absolute inset-y-0 right-2 flex items-center text-muted-foreground hover:text-foreground"
          >
            <XIcon className="size-4" />
          </button>
        )}
      </label>
      {selects.map((s) => (
        <select
          key={s.nombre}
          aria-label={s.etiqueta}
          value={params.get(s.nombre) ?? ""}
          onChange={(e) => aplicar({ [s.nombre]: e.target.value })}
          className={cn(
            "h-10 appearance-none rounded-xl border-0 bg-black/[0.045] bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2214%22 height=%2214%22 fill=%22none%22 stroke=%22%23888%22 stroke-width=%222%22 viewBox=%220 0 24 24%22><path d=%22m7 10 5 5 5-5%22/></svg>')] bg-[right_0.6rem_center] bg-no-repeat pr-8 pl-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
          )}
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
