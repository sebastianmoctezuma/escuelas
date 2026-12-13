import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import { getContexto } from "@/lib/contexto"
import { dinero, fechaCorta, hoyMx, mesAnio, METODOS } from "@/lib/formato"
import { Encabezado } from "@/components/panel/encabezado"
import { Indicador, Tarjeta, TituloTarjeta, Vacio } from "@/components/panel/tarjetas"
import { NuevoGasto } from "@/components/panel/nuevo-gasto"
import { Skeleton } from "@/components/ui/skeleton"

export const metadata: Metadata = { title: "Gastos" }

type Params = Promise<{ mes?: string }>

const sumarMes = (ym: string, n: number) => {
  const [a, m] = ym.split("-").map(Number)
  const d = new Date(Date.UTC(a, m - 1 + n, 1))
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`
}

export default function GastosPage({ searchParams }: { searchParams: Params }) {
  return (
    <div className="flex flex-col gap-6">
      <Suspense fallback={<Skeleton className="h-[560px] w-full rounded-2xl" />}>
        <Contenido searchParams={searchParams} />
      </Suspense>
    </div>
  )
}

async function Contenido({ searchParams }: { searchParams: Params }) {
  const [{ mes }, ctx] = await Promise.all([searchParams, getContexto()])
  const hoy = hoyMx()
  const actual = hoy.slice(0, 7)
  const ym = mes && /^\d{4}-\d{2}$/.test(mes) && mes <= actual ? mes : actual
  const desde = `${ym}-01`
  const hasta = `${sumarMes(ym, 1)}-01`

  const [{ data: gastos }, { data: anterior }] = await Promise.all([
    ctx.supabase
      .from("gastos")
      .select("id, escuela_id, categoria, descripcion, monto, fecha, metodo")
      .in("escuela_id", ctx.ids)
      .gte("fecha", desde)
      .lt("fecha", hasta)
      .order("fecha", { ascending: false }),
    ctx.supabase
      .from("gastos")
      .select("monto")
      .in("escuela_id", ctx.ids)
      .gte("fecha", `${sumarMes(ym, -1)}-01`)
      .lt("fecha", desde),
  ])

  const lista = gastos ?? []
  const total = lista.reduce((t, g) => t + Number(g.monto), 0)
  const totalAnterior = (anterior ?? []).reduce((t, g) => t + Number(g.monto), 0)
  const cambio = totalAnterior ? Math.round(((total - totalAnterior) / totalAnterior) * 100) : null
  const porCategoria = [...lista.reduce((m, g) => m.set(g.categoria, (m.get(g.categoria) ?? 0) + Number(g.monto)), new Map<string, number>())]
    .sort((a, b) => b[1] - a[1])
  const administrables = ctx.escuelas.filter((e) => ctx.ids.includes(e.id) && (e.rol === "dueno" || e.rol === "admin"))

  return (
    <>
      <Encabezado titulo="Gastos" descripcion={ctx.actual?.nombre ?? "Todas las escuelas"}>
        <nav aria-label="Cambiar de mes" className="flex items-center gap-1 rounded-xl bg-black/[0.045] p-1">
          <Link
            href={`/gastos?mes=${sumarMes(ym, -1)}`}
            aria-label="Mes anterior"
            className="grid size-7 place-items-center rounded-lg transition-colors hover:bg-background"
          >
            <ChevronLeftIcon className="size-4" />
          </Link>
          <span className="min-w-36 text-center text-sm font-medium">{mesAnio(desde)}</span>
          {ym < actual ? (
            <Link
              href={`/gastos?mes=${sumarMes(ym, 1)}`}
              aria-label="Mes siguiente"
              className="grid size-7 place-items-center rounded-lg transition-colors hover:bg-background"
            >
              <ChevronRightIcon className="size-4" />
            </Link>
          ) : (
            <span className="grid size-7 place-items-center opacity-30" aria-hidden>
              <ChevronRightIcon className="size-4" />
            </span>
          )}
        </nav>
        {administrables.length > 0 && <NuevoGasto escuelas={administrables} hoy={hoy} />}
      </Encabezado>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <Indicador
          etiqueta="Total del mes"
          valor={dinero(total)}
          detalle={cambio === null ? undefined : `${cambio > 0 ? "+" : ""}${cambio} % contra el mes anterior`}
        />
        <Indicador etiqueta="Movimientos" valor={String(lista.length)} />
      </div>

      {lista.length === 0 ? (
        <Tarjeta>
          <Vacio titulo="Sin gastos este mes" />
        </Tarjeta>
      ) : (
        <div className="grid gap-3 lg:grid-cols-5">
          <Tarjeta className="lg:col-span-2">
            <TituloTarjeta titulo="Por categoría" />
            <ul className="flex flex-col gap-3 px-5 pb-5">
              {porCategoria.map(([categoria, monto]) => (
                <li key={categoria} className="flex flex-col gap-1.5">
                  <div className="flex items-baseline justify-between text-sm">
                    <span className="font-medium">{categoria}</span>
                    <span className="tabular-nums">{dinero(monto)}</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-black/[0.05]">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${(monto / total) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </Tarjeta>
          <Tarjeta className="lg:col-span-3">
            <TituloTarjeta titulo="Movimientos" />
            <ul className="divide-y divide-black/[0.05] px-5 pb-2">
              {lista.map((g) => (
                <li key={g.id} className="flex items-center gap-3 py-2.5">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{g.descripcion}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {g.categoria} · {METODOS[g.metodo]} · {fechaCorta(g.fecha)}
                      {!ctx.actual && ` · ${ctx.nombreEscuela(g.escuela_id)}`}
                    </p>
                  </div>
                  <span className="text-sm font-semibold tabular-nums">{dinero(g.monto)}</span>
                </li>
              ))}
            </ul>
          </Tarjeta>
        </div>
      )}
    </>
  )
}
