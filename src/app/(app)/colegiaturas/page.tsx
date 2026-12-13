import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { getContexto } from "@/lib/contexto"
import { textoBusqueda } from "@/lib/consultas"
import { dinero, hoyMx, mes, mesCorto } from "@/lib/formato"
import { Encabezado } from "@/components/panel/encabezado"
import { Filtros } from "@/components/panel/filtros"
import { Tarjeta, Vacio } from "@/components/panel/tarjetas"
import { CeldaColegiatura } from "@/components/panel/celda-colegiatura"
import { EstadoPill } from "@/components/panel/estado"
import { Skeleton } from "@/components/ui/skeleton"

export const metadata: Metadata = { title: "Colegiaturas" }

type Params = Promise<{ q?: string; nivel?: string }>
const NIVELES = ["Preescolar", "Primaria", "Secundaria"].map((n) => ({ valor: n, texto: n }))

export default function ColegiaturasPage({ searchParams }: { searchParams: Params }) {
  return (
    <div className="flex flex-col gap-6">
      <Encabezado titulo="Colegiaturas" descripcion="Quién ya pagó cada mes. Toca un mes pendiente para registrar el pago." />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Suspense fallback={<Skeleton className="h-9 w-80 rounded-xl" />}>
          <Filtros placeholder="Buscar alumno" selects={[{ nombre: "nivel", etiqueta: "Todos los niveles", opciones: NIVELES }]} />
        </Suspense>
        <div className="flex flex-wrap items-center gap-2">
          <EstadoPill estado="pagado" />
          <EstadoPill estado="parcial" />
          <EstadoPill estado="pendiente" />
          <EstadoPill estado="vencido" />
        </div>
      </div>
      <Suspense fallback={<Skeleton className="h-[480px] w-full rounded-2xl" />}>
        <Cuadricula searchParams={searchParams} />
      </Suspense>
    </div>
  )
}

async function Cuadricula({ searchParams }: { searchParams: Params }) {
  const [{ q, nivel }, ctx] = await Promise.all([searchParams, getContexto()])
  const texto = textoBusqueda(q)

  let consultaAlumnos = ctx.supabase
    .from("alumnos")
    .select("id, escuela_id, nombre, apellidos, grado, nivel")
    .in("escuela_id", ctx.ids)
    .eq("activo", true)
    .order("apellidos")
    .limit(300)
  if (texto) consultaAlumnos = consultaAlumnos.or(`nombre.ilike.%${texto}%,apellidos.ilike.%${texto}%`)
  if (nivel) consultaAlumnos = consultaAlumnos.eq("nivel", nivel)

  const [{ data: alumnos }, { data: ciclos }] = await Promise.all([
    consultaAlumnos,
    ctx.supabase.from("ciclos").select("inicio, meses").in("escuela_id", ctx.ids).eq("activo", true),
  ])

  if (!alumnos?.length || !ciclos?.length) {
    return (
      <Tarjeta>
        <Vacio titulo={texto || nivel ? "Sin resultados" : "Aún no hay colegiaturas"}>
          {texto || nivel ? "Prueba con otro nombre o quita el filtro." : "Inscribe alumnos para generar sus colegiaturas."}
        </Vacio>
      </Tarjeta>
    )
  }

  const { data: cargos } = await ctx.supabase
    .from("v_cargos")
    .select("id, alumno_id, periodo, estado, saldo, total")
    .eq("concepto", "colegiatura")
    .in("alumno_id", alumnos.map((a) => a.id))

  // Columnas: todos los meses de los ciclos activos (pueden diferir entre escuelas).
  const meses = [...new Set((cargos ?? []).map((c) => c.periodo!))].sort()
  const celda = new Map((cargos ?? []).map((c) => [`${c.alumno_id}|${c.periodo}`, c]))
  const escribible = new Set(ctx.escribibles.map((e) => e.id))
  const hoy = hoyMx()

  // Avance de cobro por mes (pie de la tabla).
  const avance = meses.map((m) => {
    const delMes = (cargos ?? []).filter((c) => c.periodo === m && Number(c.total) > 0)
    const pagados = delMes.filter((c) => c.estado === "pagado").length
    return { mes: m, pct: delMes.length ? Math.round((pagados / delMes.length) * 100) : 0 }
  })

  return (
    <Tarjeta className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full border-separate border-spacing-0 text-sm">
          <thead>
            <tr className="text-xs text-muted-foreground">
              <th className="sticky left-0 z-10 border-b border-black/[0.05] bg-card px-5 py-2.5 text-left font-medium">Alumno</th>
              {meses.map((m) => (
                <th key={m} className="border-b border-black/[0.05] px-1 py-2.5 text-center font-medium capitalize">
                  {mesCorto(m)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {alumnos.map((a) => {
              const nombre = `${a.nombre} ${a.apellidos}`
              return (
                <tr key={a.id} className="group">
                  <td className="sticky left-0 z-10 border-b border-black/[0.04] bg-card px-5 py-2 group-hover:bg-muted/60">
                    <Link href={`/alumnos/${a.id}`} className="block max-w-[220px] hover:underline">
                      <span className="block truncate font-medium">{nombre}</span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {a.grado} {a.nivel}
                        {!ctx.actual && ` · ${ctx.nombreEscuela(a.escuela_id)}`}
                      </span>
                    </Link>
                  </td>
                  {meses.map((m) => {
                    const c = celda.get(`${a.id}|${m}`)
                    return (
                      <td key={m} className="border-b border-black/[0.04] px-1 py-2 text-center group-hover:bg-muted/30">
                        {c ? (
                          <CeldaColegiatura
                            hoy={hoy}
                            puedeCobrar={escribible.has(a.escuela_id)}
                            cargo={{
                              id: c.id!,
                              estado: c.estado as "pagado" | "parcial" | "pendiente" | "vencido",
                              saldo: Number(c.saldo),
                              total: Number(c.total),
                              alumno: nombre,
                              descripcion: `Colegiatura de ${mes(m)}`,
                            }}
                          />
                        ) : (
                          <span className="text-muted-foreground/40">·</span>
                        )}
                      </td>
                    )
                  })}
                </tr>
              )
            })}
          </tbody>
          <tfoot>
            <tr className="text-xs text-muted-foreground">
              <td className="sticky left-0 z-10 bg-card px-5 py-3 font-medium">Pagado</td>
              {avance.map((x) => (
                <td key={x.mes} className="px-1 py-3 text-center font-medium tabular-nums">
                  {x.pct}%
                </td>
              ))}
            </tr>
          </tfoot>
        </table>
      </div>
      <p className="border-t border-black/[0.05] px-5 py-3 text-xs text-muted-foreground">
        {alumnos.length} alumnos · Saldo vencido en esta vista:{" "}
        <span className="font-medium text-foreground">
          {dinero((cargos ?? []).filter((c) => c.estado === "vencido").reduce((t, c) => t + Number(c.saldo), 0))}
        </span>
      </p>
    </Tarjeta>
  )
}
