import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { datosBecas } from "@/lib/datos"
import { describirBeca } from "@/lib/consultas"
import { dinero } from "@/lib/formato"
import { Encabezado } from "@/components/panel/encabezado"
import { Indicador, Tarjeta, Vacio } from "@/components/panel/tarjetas"
import { QuitarBeca } from "@/components/panel/quitar-beca"
import { Cargando, EsqueletoIndicadores, EsqueletoLista } from "@/components/panel/esqueletos"

export const metadata: Metadata = { title: "Becas" }

export default function BecasPage() {
  return (
    <div className="flex flex-col gap-6">
      <Encabezado
        href="/becas"
        titulo="Becas"
        descripcion="Descuentos del ciclo activo. Para asignar una, abre el estado de cuenta del alumno."
      />
      <Suspense fallback={<Cargando etiqueta="Cargando becas"><EsqueletoIndicadores n={3} /><EsqueletoLista filas={6} /></Cargando>}>
        <Lista />
      </Suspense>
    </div>
  )
}

async function Lista() {
  const { lista, descuentos, ctx } = await datosBecas()
  const descuentoDe = new Map(Object.entries(descuentos))
  const totalDescuento = Object.values(descuentos).reduce((t, n) => t + n, 0)
  const escribible = new Set(ctx.escribibles.filter((e) => e.rol === "dueno" || e.rol === "admin").map((e) => e.id))

  return (
    <>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <Indicador etiqueta="Alumnos becados" valor={String(lista.length)} />
        <Indicador etiqueta="Descuento en el ciclo" valor={dinero(totalDescuento)} detalle="Lo que se deja de cobrar por becas" />
      </div>
      {lista.length === 0 ? (
        <Tarjeta>
          <Vacio titulo="No hay becas">Asigna una desde el estado de cuenta de cualquier alumno.</Vacio>
        </Tarjeta>
      ) : (
        <Tarjeta className="overflow-hidden">
          <ul className="divide-y divide-black/[0.05]">
            {lista.map((b) => (
              <li key={b.id} className="flex items-center gap-4 px-5 py-3">
                <span className="grid h-9 w-14 shrink-0 place-items-center rounded-xl bg-primary/[0.07] text-sm font-semibold text-primary tabular-nums">
                  {describirBeca(b)}
                </span>
                <Link href={`/alumnos/${b.alumno_id}`} className="min-w-0 flex-1 hover:underline">
                  <p className="truncate text-sm font-medium">
                    {b.alumnos?.nombre} {b.alumnos?.apellidos}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {b.alumnos?.grado} {b.alumnos?.nivel}
                    {!ctx.actual && ` · ${ctx.nombreEscuela(b.escuela_id)}`}
                    {b.motivo && ` · ${b.motivo}`}
                    {b.aplica_inscripcion && " · Incluye inscripción"}
                  </p>
                </Link>
                <div className="text-right">
                  <p className="text-sm font-medium tabular-nums">{dinero(descuentoDe.get(b.alumno_id) ?? 0)}</p>
                  <p className="text-xs text-muted-foreground">en el ciclo</p>
                </div>
                {escribible.has(b.escuela_id) && <QuitarBeca becaId={b.id} alumno={`${b.alumnos?.nombre} ${b.alumnos?.apellidos}`} />}
              </li>
            ))}
          </ul>
        </Tarjeta>
      )}
    </>
  )
}
