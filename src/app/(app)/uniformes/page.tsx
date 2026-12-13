import type { Metadata } from "next"
import { Suspense } from "react"
import { getContexto } from "@/lib/contexto"
import { dinero } from "@/lib/formato"
import { Encabezado } from "@/components/panel/encabezado"
import { Indicador, Tarjeta, TituloTarjeta, Vacio } from "@/components/panel/tarjetas"
import { AjustarExistencia } from "@/components/panel/ajustar-existencia"
import { Skeleton } from "@/components/ui/skeleton"

export const metadata: Metadata = { title: "Uniformes" }

// Orden natural de tallas: numéricas primero, luego CH/M/G.
const ORDEN_TALLA = ["2", "4", "6", "8", "10", "12", "14", "16", "XCH", "CH", "M", "G", "XG"]
const ordenTalla = (t: string) => {
  const i = ORDEN_TALLA.indexOf(t)
  return i === -1 ? 99 : i
}

export default function UniformesPage() {
  return (
    <div className="flex flex-col gap-6">
      <Encabezado titulo="Uniformes" descripcion="Inventario por prenda y talla. Usa − y + al vender o recibir piezas." />
      <Suspense fallback={<Skeleton className="h-[520px] w-full rounded-2xl" />}>
        <Inventario />
      </Suspense>
    </div>
  )
}

async function Inventario() {
  const ctx = await getContexto()
  const { data } = await ctx.supabase
    .from("uniformes")
    .select("id, escuela_id, prenda, talla, precio, existencia, minimo")
    .in("escuela_id", ctx.ids)
    .order("prenda")

  const uniformes = data ?? []
  if (!uniformes.length) {
    return (
      <Tarjeta>
        <Vacio titulo="Sin inventario">Aún no hay prendas registradas.</Vacio>
      </Tarjeta>
    )
  }

  const piezas = uniformes.reduce((t, u) => t + u.existencia, 0)
  const valor = uniformes.reduce((t, u) => t + u.existencia * Number(u.precio), 0)
  const agotadas = uniformes.filter((u) => u.existencia === 0).length
  const bajas = uniformes.filter((u) => u.existencia > 0 && u.existencia <= u.minimo).length
  const escribible = new Set(ctx.escribibles.map((e) => e.id))

  // Agrupar por escuela + prenda.
  const grupos = new Map<string, typeof uniformes>()
  for (const u of uniformes) {
    const clave = `${u.escuela_id}|${u.prenda}`
    grupos.set(clave, [...(grupos.get(clave) ?? []), u])
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Indicador etiqueta="Piezas en inventario" valor={piezas.toLocaleString("es-MX")} />
        <Indicador etiqueta="Valor a precio de venta" valor={dinero(valor)} />
        <Indicador etiqueta="Tallas por agotarse" valor={String(bajas)} tono={bajas ? "alerta" : "normal"} detalle="En el mínimo o debajo" />
        <Indicador etiqueta="Tallas agotadas" valor={String(agotadas)} tono={agotadas ? "negativo" : "normal"} />
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {[...grupos.entries()].map(([clave, prendas]) => {
          const [escuelaId, prenda] = clave.split("|")
          const ordenadas = [...prendas].sort((a, b) => ordenTalla(a.talla) - ordenTalla(b.talla))
          return (
            <Tarjeta key={clave} className="overflow-hidden">
              <TituloTarjeta titulo={prenda}>
                <span className="text-xs text-muted-foreground">
                  {dinero(prendas[0].precio)}
                  {!ctx.actual && ` · ${ctx.nombreEscuela(escuelaId)}`}
                </span>
              </TituloTarjeta>
              <ul className="divide-y divide-black/[0.04] px-5 pb-2">
                {ordenadas.map((u) => (
                  <li key={u.id} className="flex items-center justify-between py-1.5">
                    <span className="text-sm">
                      Talla <span className="font-medium">{u.talla}</span>
                    </span>
                    <AjustarExistencia id={u.id} existencia={u.existencia} minimo={u.minimo} puedeEditar={escribible.has(u.escuela_id)} />
                  </li>
                ))}
              </ul>
            </Tarjeta>
          )
        })}
      </div>
    </>
  )
}
