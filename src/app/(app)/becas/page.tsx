import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { getContexto } from "@/lib/contexto"
import { describirBeca } from "@/lib/consultas"
import { dinero } from "@/lib/formato"
import { Encabezado } from "@/components/panel/encabezado"
import { Indicador, Tarjeta, Vacio } from "@/components/panel/tarjetas"
import { QuitarBeca } from "@/components/panel/quitar-beca"
import { Skeleton } from "@/components/ui/skeleton"

export const metadata: Metadata = { title: "Becas" }

export default function BecasPage() {
  return (
    <div className="flex flex-col gap-6">
      <Encabezado
        titulo="Becas"
        descripcion="Descuentos del ciclo activo. Para asignar una, abre el estado de cuenta del alumno."
      />
      <Suspense fallback={<Skeleton className="h-[420px] w-full rounded-2xl" />}>
        <Lista />
      </Suspense>
    </div>
  )
}

async function Lista() {
  const ctx = await getContexto()
  const { data: becas } = await ctx.supabase
    .from("becas")
    .select("id, escuela_id, alumno_id, tipo, valor, motivo, aplica_inscripcion, alumnos(nombre, apellidos, grado, nivel)")
    .in("escuela_id", ctx.ids)
    .order("valor", { ascending: false })

  const lista = becas ?? []
  const { data: descuentos } = lista.length
    ? await ctx.supabase.from("v_cargos").select("alumno_id, descuento").in("alumno_id", lista.map((b) => b.alumno_id)).gt("descuento", 0)
    : { data: [] }
  const descuentoDe = new Map<string, number>()
  for (const d of descuentos ?? []) descuentoDe.set(d.alumno_id!, (descuentoDe.get(d.alumno_id!) ?? 0) + Number(d.descuento))
  const totalDescuento = [...descuentoDe.values()].reduce((t, n) => t + n, 0)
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
                <span className="grid h-9 w-14 shrink-0 place-items-center rounded-xl bg-violet-500/10 text-sm font-semibold text-violet-700 tabular-nums dark:text-violet-300">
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
