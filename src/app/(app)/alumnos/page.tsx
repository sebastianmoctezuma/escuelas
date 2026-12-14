import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { ChevronRightIcon } from "@/components/iconos"
import { getContexto } from "@/lib/contexto"
import { datosAlumnos, datosCabeceraAlumnos } from "@/lib/datos"
import { describirBeca, textoBusqueda } from "@/lib/consultas"
import { dinero } from "@/lib/formato"
import { Encabezado } from "@/components/panel/encabezado"
import { Busqueda, Filtros, Resultados } from "@/components/panel/filtros"
import { RecordarLista } from "@/components/panel/volver"
import { ConteoBusqueda, Resaltar } from "@/components/panel/resaltar"
import { NuevoAlumno } from "@/components/panel/nuevo-alumno"
import { Tarjeta, Vacio } from "@/components/panel/tarjetas"
import { Cargando, EsqueletoEncabezado, EsqueletoFiltros, EsqueletoLista } from "@/components/panel/esqueletos"

export const metadata: Metadata = { title: "Alumnos" }

type Params = Promise<{ q?: string; nivel?: string }>

const NIVELES = ["Preescolar", "Primaria", "Secundaria"].map((n) => ({ valor: n, texto: n }))

export default function AlumnosPage({ searchParams }: { searchParams: Params }) {
  return (
    <div className="flex flex-col gap-6">
      <RecordarLista />
      <Suspense fallback={<EsqueletoEncabezado accion />}>
        <Cabecera />
      </Suspense>
      <Busqueda>
        <Suspense fallback={<EsqueletoFiltros />}>
          <Filtros placeholder="Buscar por alumno, tutor, grado o grupo" selects={[{ nombre: "nivel", etiqueta: "Todos los niveles", opciones: NIVELES }]} />
        </Suspense>
        <Resultados>
          <Suspense fallback={<Cargando etiqueta="Cargando alumnos"><EsqueletoLista filas={10} /></Cargando>}>
            <Lista searchParams={searchParams} />
          </Suspense>
        </Resultados>
      </Busqueda>
    </div>
  )
}

async function Cabecera() {
  const { total, niveles, ctx } = await datosCabeceraAlumnos()
  return (
    <Encabezado href="/alumnos" titulo="Alumnos" descripcion={`${total} inscritos · ${ctx.actual?.nombre ?? "Todas las escuelas"}`}>
      {ctx.escribibles.length > 0 && (
        <NuevoAlumno escuelas={ctx.escribibles.map((e) => ({ id: e.id, nombre: e.nombre, niveles: niveles[e.id] ?? [] }))} />
      )}
    </Encabezado>
  )
}

async function Lista({ searchParams }: { searchParams: Params }) {
  const [{ q, nivel }, ctx] = await Promise.all([searchParams, getContexto()])
  const texto = textoBusqueda(q)

  const { lista: alumnos, becas } = await datosAlumnos(texto, nivel ?? "")
  const becaDe = new Map(becas.map((b) => [b.alumno_id, b]))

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
    <div className="flex flex-col gap-3">
    <ConteoBusqueda total={alumnos.length} q={q} nivel={nivel} ruta="/alumnos" />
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
                    <Resaltar texto={`${a.nombre} ${a.apellidos}`} q={q} />
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {a.grado} {a.nivel}
                    {a.grupo && ` · Grupo ${a.grupo}`}
                    {!ctx.actual && ` · ${ctx.nombreEscuela(a.escuela_id!)}`}
                  </p>
                </div>
                {beca && (
                  <span className="hidden rounded-full bg-primary/[0.07] px-2 py-0.5 text-xs font-medium text-primary sm:inline">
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
    </div>
  )
}
