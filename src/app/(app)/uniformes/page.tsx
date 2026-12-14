import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { datosUniformes } from "@/lib/datos"
import { dinero } from "@/lib/formato"
import { Encabezado } from "@/components/panel/encabezado"
import { Tarjeta, Vacio } from "@/components/panel/tarjetas"
import { CeldaInventario, PrecioEditable } from "@/components/panel/inventario"
import { Cargando, EsqueletoTabla } from "@/components/panel/esqueletos"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "Uniformes" }

type Params = Promise<{ escuela?: string; falta?: string }>

// Orden natural de tallas: infantiles numéricas, luego CH/M/G.
const ORDEN_TALLA = ["2", "4", "6", "8", "10", "12", "14", "16", "XCH", "CH", "M", "G", "XG"]
const ordenTalla = (t: string) => {
  const i = ORDEN_TALLA.indexOf(t)
  return i === -1 ? 99 : i
}

export default function UniformesPage({ searchParams }: { searchParams: Params }) {
  return (
    <div className="flex flex-col gap-6">
      <Encabezado
        href="/uniformes"
        titulo="Uniformes"
        descripcion="Toca una talla para vender, reponer o contar piezas. Toca un precio para cambiarlo."
      />
      <Suspense
        fallback={
          <Cargando etiqueta="Cargando inventario">
            <Skeleton className="h-11 w-96 rounded-2xl" />
            <Skeleton className="h-[78px] w-full rounded-2xl" />
            <EsqueletoTabla filas={5} columnas={9} celda="h-9 w-12" />
          </Cargando>
        }
      >
        <Inventario searchParams={searchParams} />
      </Suspense>
    </div>
  )
}

async function Inventario({ searchParams }: { searchParams: Params }) {
  const [{ escuela, falta }, { lista, ctx }] = await Promise.all([searchParams, datosUniformes()])
  if (!lista.length) {
    return (
      <Tarjeta>
        <Vacio titulo="Sin inventario">Aún no hay prendas registradas.</Vacio>
      </Tarjeta>
    )
  }

  // Escuelas con inventario y, en "Todas", cuál se está viendo (?escuela=).
  const escuelas = ctx.escuelas.filter((e) => lista.some((u) => u.escuela_id === e.id))
  const elegida = escuelas.find((e) => e.id === escuela) ?? escuelas[0]
  const alertas = (id: string) => lista.filter((u) => u.escuela_id === id && u.existencia <= u.minimo).length
  const soloFalta = falta === "1"
  const enlace = (cambios: { escuela?: string; falta?: boolean }) => {
    const p = new URLSearchParams()
    const e = cambios.escuela ?? (ctx.actual ? undefined : elegida.id)
    if (e && !ctx.actual) p.set("escuela", e)
    if (cambios.falta ?? soloFalta) p.set("falta", "1")
    return `/uniformes${p.size ? `?${p}` : ""}`
  }

  const deLaEscuela = lista.filter((u) => u.escuela_id === elegida.id)
  const puedeEditar = ctx.puedeEscribir(elegida.id)
  const tallas = [...new Set(deLaEscuela.map((u) => u.talla))].sort((a, b) => ordenTalla(a) - ordenTalla(b))
  const prendas = [...new Set(deLaEscuela.map((u) => u.prenda))].sort((a, b) => a.localeCompare(b, "es"))
  const celda = new Map(deLaEscuela.map((u) => [`${u.prenda}|${u.talla}`, u]))
  const filas = prendas
    .map((prenda) => {
      const items = deLaEscuela.filter((u) => u.prenda === prenda)
      const precios = [...new Set(items.map((u) => Number(u.precio)))]
      return {
        prenda,
        items,
        precio: precios[0] ?? 0,
        varia: precios.length > 1,
        total: items.reduce((t, u) => t + u.existencia, 0),
        faltan: items.filter((u) => u.existencia <= u.minimo).length,
      }
    })
    .filter((f) => !soloFalta || f.faltan > 0)

  const piezas = deLaEscuela.reduce((t, u) => t + u.existencia, 0)
  const valor = deLaEscuela.reduce((t, u) => t + u.existencia * Number(u.precio), 0)
  const agotadas = deLaEscuela.filter((u) => u.existencia === 0).length
  const bajas = deLaEscuela.filter((u) => u.existencia > 0 && u.existencia <= u.minimo).length

  return (
    <>
      {/* Pestañas por escuela (solo en "Todas"), con cuántas tallas necesitan atención. */}
      {!ctx.actual && escuelas.length > 1 && (
        <nav aria-label="Escuela" className="-mb-1 flex gap-1 self-start rounded-2xl bg-black/[0.045] p-1">
          {escuelas.map((e) => {
            const activa = e.id === elegida.id
            const n = alertas(e.id)
            return (
              <Link
                key={e.id}
                href={enlace({ escuela: e.id })}
                aria-current={activa ? "page" : undefined}
                scroll={false}
                className={cn(
                  "flex h-9 items-center gap-2 rounded-xl px-4 text-sm font-medium transition-[background-color,color,box-shadow] duration-150",
                  activa ? "bg-background text-foreground shadow-[0_1px_3px_rgb(0_0_0/0.1)]" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {e.nombre}
                {n > 0 && (
                  <span
                    className="grid h-5 min-w-5 place-items-center rounded-full bg-amber-400/25 px-1.5 text-xs font-semibold text-amber-800 tabular-nums"
                    aria-label={`${n} tallas por reponer`}
                  >
                    {n}
                  </span>
                )}
              </Link>
            )
          })}
        </nav>
      )}

      {/* Indicadores de la escuela elegida, en una sola franja compacta. */}
      <Tarjeta className="grid grid-cols-2 divide-black/[0.06] sm:grid-cols-4 sm:divide-x">
        <Dato etiqueta="Piezas" valor={piezas.toLocaleString("es-MX")} />
        <Dato etiqueta="Valor a precio de venta" valor={dinero(valor)} />
        <Dato etiqueta="Por agotarse" valor={String(bajas)} tono={bajas ? "ambar" : undefined} />
        <Dato etiqueta="Agotadas" valor={String(agotadas)} tono={agotadas ? "rojo" : undefined} />
      </Tarjeta>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Mostrar" className="flex gap-1 rounded-xl bg-black/[0.045] p-1">
          <Link
            href={enlace({ falta: false })}
            scroll={false}
            aria-pressed={!soloFalta}
            className={cn(
              "rounded-lg px-3 py-1.5 text-[13px] font-medium transition-colors",
              !soloFalta ? "bg-background shadow-[0_1px_2px_rgb(0_0_0/0.08)]" : "text-muted-foreground hover:text-foreground"
            )}
          >
            Todo
          </Link>
          <Link
            href={enlace({ falta: true })}
            scroll={false}
            aria-pressed={soloFalta}
            className={cn(
              "rounded-lg px-3 py-1.5 text-[13px] font-medium transition-colors",
              soloFalta ? "bg-background shadow-[0_1px_2px_rgb(0_0_0/0.08)]" : "text-muted-foreground hover:text-foreground"
            )}
          >
            Solo lo que falta
          </Link>
        </div>
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="size-3 rounded border border-red-600/50 bg-red-500/10" aria-hidden /> Agotada
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-3 rounded bg-amber-400/30" aria-hidden /> En el mínimo o debajo
          </span>
        </div>
      </div>

      {filas.length === 0 ? (
        <Tarjeta>
          <Vacio titulo="No falta nada">Todas las tallas de {elegida.nombre} están arriba del mínimo.</Vacio>
        </Tarjeta>
      ) : (
        <Tarjeta className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-separate border-spacing-0 text-sm">
              <caption className="sr-only">Inventario de uniformes de {elegida.nombre} por prenda y talla</caption>
              <thead>
                <tr className="text-xs text-muted-foreground">
                  <th scope="col" className="sticky left-0 z-10 border-b border-black/[0.06] bg-card px-5 py-3 text-left font-medium">
                    Prenda
                  </th>
                  <th scope="col" className="border-b border-black/[0.06] px-2 py-3 text-left font-medium">
                    Precio
                  </th>
                  {tallas.map((t) => (
                    <th key={t} scope="col" className="border-b border-black/[0.06] px-1 py-3 text-center font-medium">
                      {t}
                    </th>
                  ))}
                  <th scope="col" className="border-b border-black/[0.06] px-5 py-3 text-right font-medium">
                    Total
                  </th>
                </tr>
              </thead>
              <tbody>
                {filas.map((f) => (
                  <tr key={f.prenda} className="group">
                    <th
                      scope="row"
                      className="sticky left-0 z-10 border-b border-black/[0.04] bg-card px-5 py-2 text-left font-medium group-hover:bg-muted/50"
                    >
                      <span className="block whitespace-nowrap">{f.prenda}</span>
                      {f.faltan > 0 && (
                        <span className="block text-xs font-normal text-amber-700">
                          {f.faltan} {f.faltan === 1 ? "talla por reponer" : "tallas por reponer"}
                        </span>
                      )}
                    </th>
                    <td className="border-b border-black/[0.04] px-1 py-2 group-hover:bg-muted/30">
                      <PrecioEditable escuelaId={elegida.id} prenda={f.prenda} precio={f.precio} varia={f.varia} puedeEditar={puedeEditar} />
                    </td>
                    {tallas.map((t) => {
                      const u = celda.get(`${f.prenda}|${t}`)
                      return (
                        <td key={t} className="border-b border-black/[0.04] px-1 py-2 text-center group-hover:bg-muted/30">
                          {u ? (
                            <CeldaInventario
                              id={u.id}
                              prenda={f.prenda}
                              talla={t}
                              existencia={u.existencia}
                              minimo={u.minimo}
                              puedeEditar={puedeEditar}
                            />
                          ) : (
                            <span className="text-muted-foreground/40" aria-label="No se maneja">
                              —
                            </span>
                          )}
                        </td>
                      )
                    })}
                    <td className="border-b border-black/[0.04] px-5 py-2 text-right font-medium tabular-nums group-hover:bg-muted/30">
                      {f.total}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Tarjeta>
      )}
    </>
  )
}

function Dato({ etiqueta, valor, tono }: { etiqueta: string; valor: string; tono?: "ambar" | "rojo" }) {
  return (
    <div className="flex flex-col gap-1 px-5 py-4">
      <span className="text-[13px] font-medium text-muted-foreground">{etiqueta}</span>
      <span
        className={cn(
          "font-heading text-[22px] leading-none font-semibold tracking-[-0.02em] tabular-nums",
          tono === "ambar" && "text-amber-700",
          tono === "rojo" && "text-red-700"
        )}
      >
        {valor}
      </span>
    </div>
  )
}
