import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { PhoneIcon } from "@/components/iconos"
import { datosAdeudos } from "@/lib/datos"
import { textoBusqueda } from "@/lib/consultas"
import { dinero, fecha, hoyMx } from "@/lib/formato"
import { Encabezado } from "@/components/panel/encabezado"
import { Busqueda, Filtros, Resultados } from "@/components/panel/filtros"
import { RecordarLista } from "@/components/panel/volver"
import { ConteoBusqueda, Resaltar } from "@/components/panel/resaltar"
import { Indicador, Tarjeta, Vacio } from "@/components/panel/tarjetas"
import { CopiarAviso } from "@/components/panel/copiar-aviso"
import { Cargando, EsqueletoFiltros, EsqueletoIndicadores, EsqueletoLista } from "@/components/panel/esqueletos"

export const metadata: Metadata = { title: "Adeudos" }

type Params = Promise<{ q?: string; nivel?: string }>
const NIVELES = ["Preescolar", "Primaria", "Secundaria"].map((n) => ({ valor: n, texto: n }))

export default function AdeudosPage({ searchParams }: { searchParams: Params }) {
  return (
    <div className="flex flex-col gap-6">
      <RecordarLista />
      <Encabezado href="/adeudos" titulo="Adeudos" descripcion="Alumnos con pagos vencidos, del mayor al menor." />
      <Busqueda>
        <Suspense fallback={<EsqueletoFiltros />}>
          <Filtros placeholder="Buscar por alumno, tutor, grado o grupo" selects={[{ nombre: "nivel", etiqueta: "Todos los niveles", opciones: NIVELES }]} />
        </Suspense>
        <Resultados>
          <div className="flex flex-col gap-6">
            <Suspense fallback={<Cargando etiqueta="Cargando adeudos"><EsqueletoIndicadores n={3} /><EsqueletoLista filas={8} avatar={false} accion /></Cargando>}>
              <Lista searchParams={searchParams} />
            </Suspense>
          </div>
        </Resultados>
      </Busqueda>
    </div>
  )
}

async function Lista({ searchParams }: { searchParams: Params }) {
  const { q, nivel } = await searchParams
  const texto = textoBusqueda(q)
  const { lista, ctx } = await datosAdeudos(texto, nivel ?? "")
  const total = lista.reduce((t, d) => t + Number(d.vencido), 0)
  const hoy = hoyMx()
  const dias = (desde: string) => Math.max(0, Math.round((Date.parse(hoy) - Date.parse(desde)) / 86_400_000))

  const aviso = (d: (typeof lista)[number]) => {
    const escuela = ctx.escuelas.find((e) => e.id === d.escuela_id)?.nombre ?? "la escuela"
    return (
      `Hola${d.tutor_nombre ? ` ${d.tutor_nombre}` : ""}, le escribimos de ${escuela}. ` +
      `${d.nombre} ${d.apellidos} tiene un saldo vencido de ${dinero(d.vencido)} ` +
      `(${d.cargos_vencidos} ${d.cargos_vencidos === 1 ? "pago pendiente" : "pagos pendientes"}). ` +
      `Le agradecemos ponerse al corriente o acercarse a la dirección si necesita apoyo. Gracias.`
    )
  }
  const listaParaAviso = lista
    .map((d) => `• ${d.nombre} ${d.apellidos} (${d.grado} ${d.nivel}) — ${dinero(d.vencido)}`)
    .join("\n")

  return (
    <>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <Indicador etiqueta="Total vencido" valor={dinero(total)} tono={total > 0 ? "negativo" : "normal"} />
        <Indicador etiqueta="Alumnos con adeudo" valor={String(lista.length)} />
        <Tarjeta className="col-span-2 flex flex-col justify-between gap-3 p-5 lg:col-span-1">
          <div>
            <p className="text-[13px] font-medium text-muted-foreground">Lista para la dirección</p>
            <p className="text-xs text-muted-foreground">Nombre, grado y monto de cada alumno de esta vista.</p>
          </div>
          <div>
            <CopiarAviso texto={`Alumnos con adeudo al ${fecha(hoy)}:\n${listaParaAviso}`} etiqueta="Copiar lista" />
          </div>
        </Tarjeta>
      </div>

      <ConteoBusqueda total={lista.length} q={q} nivel={nivel} ruta="/adeudos" />
      {lista.length === 0 ? (
        <Tarjeta>
          <Vacio titulo={texto || nivel ? "Sin resultados" : "Nadie debe"}>
            {texto || nivel ? "Prueba con otro nombre o quita el filtro." : "Todos los alumnos están al corriente."}
          </Vacio>
        </Tarjeta>
      ) : (
        <Tarjeta className="overflow-hidden">
          <ul className="divide-y divide-black/[0.05]">
            {lista.map((d) => {
              const atraso = d.vencido_desde ? dias(d.vencido_desde) : 0
              return (
                <li key={d.alumno_id} className="flex flex-col gap-3 px-5 py-3.5 sm:flex-row sm:items-center">
                  <Link href={`/alumnos/${d.alumno_id}`} className="min-w-0 flex-1 hover:underline">
                    <p className="truncate text-sm font-medium">
                      <Resaltar texto={`${d.nombre} ${d.apellidos}`} q={q} />
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {d.grado} {d.nivel}
                      {d.grupo && ` · ${d.grupo}`}
                      {!ctx.actual && ` · ${ctx.nombreEscuela(d.escuela_id!)}`} · Tutor: {d.tutor_nombre ?? "—"}
                    </p>
                  </Link>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-sm font-semibold text-red-700 tabular-nums dark:text-red-300">{dinero(d.vencido)}</p>
                      <p className={atraso > 45 ? "text-xs font-medium text-red-700 dark:text-red-300" : "text-xs text-muted-foreground"}>
                        {d.cargos_vencidos} {d.cargos_vencidos === 1 ? "pago" : "pagos"} · {atraso} días
                      </p>
                    </div>
                    {d.tutor_telefono && (
                      <a
                        href={`tel:${d.tutor_telefono}`}
                        aria-label={`Llamar a ${d.tutor_nombre ?? "tutor"}`}
                        className="grid size-8 place-items-center rounded-lg text-primary transition-colors hover:bg-primary/10"
                      >
                        <PhoneIcon className="size-4" />
                      </a>
                    )}
                    <CopiarAviso texto={aviso(d)} etiqueta="Recordatorio" />
                  </div>
                </li>
              )
            })}
          </ul>
        </Tarjeta>
      )}
    </>
  )
}
