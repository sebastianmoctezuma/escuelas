import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { ChevronRightIcon } from "lucide-react"
import { getContexto } from "@/lib/contexto"
import { describirBeca, nivelesPorEscuela, textoBusqueda } from "@/lib/consultas"
import { dinero } from "@/lib/formato"
import { Encabezado } from "@/components/panel/encabezado"
import { Filtros } from "@/components/panel/filtros"
import { NuevoAlumno } from "@/components/panel/nuevo-alumno"
import { Tarjeta, Vacio } from "@/components/panel/tarjetas"
import { Skeleton } from "@/components/ui/skeleton"

export const metadata: Metadata = { title: "Alumnos" }

type Params = Promise<{ q?: string; nivel?: string }>

const NIVELES = ["Preescolar", "Primaria", "Secundaria"].map((n) => ({ valor: n, texto: n }))

export default function AlumnosPage({ searchParams }: { searchParams: Params }) {
  return (
    <div className="flex flex-col gap-6">
      <Suspense fallback={<Skeleton className="h-14 w-full rounded-2xl" />}>
        <Cabecera />
      </Suspense>
      <Suspense fallback={<Skeleton className="h-9 w-80 rounded-xl" />}>
        <Filtros placeholder="Buscar alumno o tutor" selects={[{ nombre: "nivel", etiqueta: "Todos los niveles", opciones: NIVELES }]} />
      </Suspense>
      <Suspense fallback={<Skeleton className="h-96 w-full rounded-2xl" />}>
        <Lista searchParams={searchParams} />
      </Suspense>
    </div>
  )
}

async function Cabecera() {
  const ctx = await getContexto()
  const [niveles, { count }] = await Promise.all([
    nivelesPorEscuela(ctx, ctx.escribibles.map((e) => e.id)),
    ctx.supabase.from("alumnos").select("id", { count: "exact", head: true }).in("escuela_id", ctx.ids).eq("activo", true),
  ])
  return (
    <Encabezado titulo="Alumnos" descripcion={`${count ?? 0} inscritos · ${ctx.actual?.nombre ?? "Todas las escuelas"}`}>
      {ctx.escribibles.length > 0 && (
        <NuevoAlumno escuelas={ctx.escribibles.map((e) => ({ id: e.id, nombre: e.nombre, niveles: niveles.get(e.id) ?? [] }))} />
      )}
    </Encabezado>
  )
}

async function Lista({ searchParams }: { searchParams: Params }) {
  const [{ q, nivel }, ctx] = await Promise.all([searchParams, getContexto()])
  const texto = textoBusqueda(q)

  let consulta = ctx.supabase
    .from("v_saldos_alumno")
    .select("alumno_id, escuela_id, nombre, apellidos, nivel, grado, grupo, tutor_nombre, vencido, cargos_vencidos")
    .in("escuela_id", ctx.ids)
    .eq("activo", true)
    .order("apellidos")
    .order("nombre")
    .limit(300)
  if (texto) consulta = consulta.or(`nombre.ilike.%${texto}%,apellidos.ilike.%${texto}%,tutor_nombre.ilike.%${texto}%`)
  if (nivel) consulta = consulta.eq("nivel", nivel)
  const { data: alumnos } = await consulta

  const ids = (alumnos ?? []).map((a) => a.alumno_id!)
  const { data: becas } = ids.length
    ? await ctx.supabase.from("becas").select("alumno_id, tipo, valor").in("alumno_id", ids)
    : { data: [] }
  const becaDe = new Map((becas ?? []).map((b) => [b.alumno_id, b]))

  if (!alumnos?.length) {
    return (
      <Tarjeta>
        <Vacio titulo={texto || nivel ? "Sin resultados" : "Aún no hay alumnos"}>
          {texto || nivel ? "Prueba con otro nombre o quita el filtro." : "Inscribe al primero con «Nuevo alumno»."}
        </Vacio>
      </Tarjeta>
    )
  }

  return (
    <Tarjeta className="overflow-hidden">
      <ul className="divide-y divide-black/[0.05]">
        {alumnos.map((a) => {
          const beca = becaDe.get(a.alumno_id!)
          return (
            <li key={a.alumno_id}>
              <Link
                href={`/alumnos/${a.alumno_id}`}
                className="group flex items-center gap-4 px-5 py-3 transition-colors duration-150 hover:bg-muted/60"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/[0.08] text-xs font-semibold text-primary">
                  {a.nombre?.[0]}
                  {a.apellidos?.[0]}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    {a.nombre} {a.apellidos}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {a.grado} {a.nivel}
                    {a.grupo && ` · Grupo ${a.grupo}`}
                    {!ctx.actual && ` · ${ctx.nombreEscuela(a.escuela_id!)}`}
                  </p>
                </div>
                {beca && (
                  <span className="hidden rounded-full bg-violet-500/10 px-2 py-0.5 text-xs font-medium text-violet-700 sm:inline dark:text-violet-300">
                    Beca {describirBeca(beca)}
                  </span>
                )}
                <div className="w-28 text-right">
                  {Number(a.vencido) > 0 ? (
                    <>
                      <p className="text-sm font-semibold text-red-700 tabular-nums dark:text-red-300">{dinero(a.vencido)}</p>
                      <p className="text-xs text-muted-foreground">
                        {a.cargos_vencidos} {a.cargos_vencidos === 1 ? "vencido" : "vencidos"}
                      </p>
                    </>
                  ) : (
                    <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">Al corriente</p>
                  )}
                </div>
                <ChevronRightIcon className="size-4 text-muted-foreground/50 transition-transform duration-150 group-hover:translate-x-0.5" />
              </Link>
            </li>
          )
        })}
      </ul>
    </Tarjeta>
  )
}
