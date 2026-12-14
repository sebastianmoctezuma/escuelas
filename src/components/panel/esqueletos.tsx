import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

// ════════════════════════════════════════════════════════════════════════════
// Esqueletos con la FORMA real de cada pantalla (mismas tarjetas, alturas y
// columnas que el contenido). Así el cambio de módulo se ve inmediato y, cuando
// llegan los datos, nada brinca de lugar (sin desplazamiento de diseño).
// Anchos fijos por posición (no aleatorios): el prerender de Cache Components no
// admite Math.random y así no hay diferencias al hidratar.
// ════════════════════════════════════════════════════════════════════════════

const ANCHOS = ["w-40", "w-52", "w-36", "w-48", "w-44", "w-56", "w-32", "w-48"]

const superficie = "rounded-2xl bg-card shadow-[0_0_0_1px_rgb(0_0_0/0.05),0_1px_2px_rgb(0_0_0/0.04)]"

/** Título + subtítulo de una página (cuando el encabezado depende de datos). */
export function EsqueletoEncabezado({ accion = false }: { accion?: boolean }) {
  return (
    <div className="flex items-end justify-between gap-4" aria-hidden>
      <div className="flex items-center gap-3.5">
        <Skeleton className="size-11 rounded-[12px]" />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-7 w-40" />
          <Skeleton className="h-4 w-64" />
        </div>
      </div>
      {accion && <Skeleton className="h-9 w-36 rounded-xl" />}
    </div>
  )
}

/** Fila de tarjetas de indicadores. */
export function EsqueletoIndicadores({ n = 4, className }: { n?: number; className?: string }) {
  return (
    <div className={cn("grid grid-cols-2 gap-3", n >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3", className)} aria-hidden>
      {Array.from({ length: n }).map((_, i) => (
        <div key={i} className={cn(superficie, "flex h-[104px] flex-col gap-3 p-5")}>
          <Skeleton className="h-3.5 w-28" />
          <Skeleton className="h-7 w-32" />
        </div>
      ))}
    </div>
  )
}

/** Lista de personas (alumnos, adeudos, becas): avatar, dos líneas y monto. */
export function EsqueletoLista({ filas = 8, avatar = true, accion = false }: { filas?: number; avatar?: boolean; accion?: boolean }) {
  return (
    <div className={cn(superficie, "overflow-hidden")} aria-hidden>
      {Array.from({ length: filas }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 border-b border-black/[0.05] px-5 py-3 last:border-0">
          {avatar && <Skeleton className="size-9 shrink-0 rounded-full" />}
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className={cn("h-4", ANCHOS[i % ANCHOS.length])} />
            <Skeleton className="h-3 w-28" />
          </div>
          <Skeleton className="h-4 w-16" />
          {accion && <Skeleton className="h-8 w-28 rounded-lg" />}
        </div>
      ))}
    </div>
  )
}

/** Tabla con columna de nombre y celdas (colegiaturas, uniformes). */
export function EsqueletoTabla({ filas = 8, columnas = 10, celda = "h-8 w-[60px]" }: { filas?: number; columnas?: number; celda?: string }) {
  return (
    <div className={cn(superficie, "overflow-hidden")} aria-hidden>
      <div className="flex items-center gap-2 border-b border-black/[0.05] px-5 py-3">
        <Skeleton className="h-3 w-20" />
        <div className="ml-auto flex gap-2">
          {Array.from({ length: columnas }).map((_, j) => (
            <Skeleton key={j} className="h-3 w-[60px]" />
          ))}
        </div>
      </div>
      {Array.from({ length: filas }).map((_, i) => (
        <div key={i} className="flex items-center gap-2 border-b border-black/[0.04] px-5 py-2.5 last:border-0">
          <div className="flex w-52 flex-col gap-1.5">
            <Skeleton className={cn("h-4", ANCHOS[i % ANCHOS.length])} />
            <Skeleton className="h-3 w-24" />
          </div>
          <div className="ml-auto flex gap-2">
            {Array.from({ length: columnas }).map((_, j) => (
              <Skeleton key={j} className={cn("rounded-lg", celda)} />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

/** Caja de búsqueda + selector de nivel. */
export function EsqueletoFiltros() {
  return (
    <div className="flex gap-2" aria-hidden>
      <Skeleton className="h-10 w-full max-w-sm rounded-xl" />
      <Skeleton className="h-10 w-40 rounded-xl" />
    </div>
  )
}

/** Envoltorio accesible: anuncia "cargando" una vez, no cada pieza. */
export function Cargando({ etiqueta, children, className }: { etiqueta: string; children: React.ReactNode; className?: string }) {
  return (
    <div role="status" aria-label={etiqueta} aria-busy className={cn("flex flex-col gap-6", className)}>
      {children}
    </div>
  )
}
