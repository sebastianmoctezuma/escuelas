import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { ChevronRightIcon } from "lucide-react"
import { getContexto } from "@/lib/contexto"
import { dinero, fechaCorta, hoyMx, inicioDeMes, mes, mesAnio, mesCorto, METODOS, nombreCompleto } from "@/lib/formato"
import { Encabezado } from "@/components/panel/encabezado"
import { Indicador, Tarjeta, TituloTarjeta, Vacio } from "@/components/panel/tarjetas"
import { GraficaMensual } from "@/components/panel/grafica-mensual"
import { AvisoContrasena } from "@/components/panel/aviso-contrasena"
import { Skeleton } from "@/components/ui/skeleton"

export const metadata: Metadata = { title: "Resumen" }

export default function ResumenPage() {
  return (
    <div className="flex flex-col gap-6">
      <Suspense>
        <AvisoContrasena />
      </Suspense>
      <Suspense fallback={<EsqueletoResumen />}>
        <Resumen />
      </Suspense>
    </div>
  )
}

async function Resumen() {
  const ctx = await getContexto()
  const { supabase, ids, actual } = ctx
  const hoy = hoyMx()
  const mesActual = inicioDeMes(hoy)

  const { data: ciclos } = await supabase.from("ciclos").select("inicio").in("escuela_id", ids).eq("activo", true)
  const desde = ciclos?.map((c) => c.inicio).sort()[0] ?? mesActual

  const [mensual, porEscuela, pagos, adeudos] = await Promise.all([
    supabase.rpc("resumen_mensual", { p_escuelas: ids, p_desde: desde, p_hasta: hoy }),
    supabase.rpc("resumen_escuelas", { p_escuelas: ids, p_mes: hoy }),
    supabase
      .from("pagos")
      .select("id, monto, metodo, fecha, escuela_id, alumnos(nombre, apellidos), cargos(concepto, periodo)")
      .in("escuela_id", ids)
      .order("fecha", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(7),
    supabase
      .from("v_saldos_alumno")
      .select("alumno_id, escuela_id, nombre, apellidos, grado, nivel, vencido, cargos_vencidos")
      .in("escuela_id", ids)
      .gt("vencido", 0)
      .order("vencido", { ascending: false })
      .limit(5),
  ])

  const escuelas = porEscuela.data ?? []
  const total = escuelas.reduce(
    (t, e) => ({
      alumnos: t.alumnos + Number(e.alumnos),
      cobrado: t.cobrado + Number(e.cobrado_mes),
      gastos: t.gastos + Number(e.gastos_mes),
      vencido: t.vencido + Number(e.vencido),
      conAdeudo: t.conAdeudo + Number(e.alumnos_con_adeudo),
    }),
    { alumnos: 0, cobrado: 0, gastos: 0, vencido: 0, conAdeudo: 0 }
  )
  const balance = total.cobrado - total.gastos
  const nombreMes = mes(mesActual)
  const datosGrafica = (mensual.data ?? []).map((m) => ({
    mes: mesCorto(m.mes),
    ingresos: Number(m.ingresos),
    gastos: Number(m.gastos),
  }))

  return (
    <>
      <Encabezado
        titulo="Resumen"
        descripcion={
          <>
            {actual?.nombre ?? "Todas las escuelas"} · {mesAnio(mesActual)}
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Indicador etiqueta={`Cobrado en ${nombreMes}`} valor={dinero(total.cobrado)} detalle={`${total.alumnos} alumnos activos`} />
        <Indicador
          etiqueta="Vencido por cobrar"
          valor={dinero(total.vencido)}
          tono={total.vencido > 0 ? "alerta" : "normal"}
          detalle={`${total.conAdeudo} ${total.conAdeudo === 1 ? "alumno debe" : "alumnos deben"}`}
        />
        <Indicador etiqueta={`Gastos de ${nombreMes}`} valor={dinero(total.gastos)} />
        <Indicador
          etiqueta={`Balance de ${nombreMes}`}
          valor={dinero(balance)}
          tono={balance >= 0 ? "positivo" : "negativo"}
          detalle="Cobrado menos gastos"
        />
      </div>

      <div className="grid gap-3 lg:grid-cols-5">
        <Tarjeta className="lg:col-span-3">
          <TituloTarjeta titulo="Cobrado contra gastos" />
          <div className="px-3 pb-4">
            <GraficaMensual datos={datosGrafica} />
          </div>
        </Tarjeta>

        <Tarjeta className="lg:col-span-2">
          <TituloTarjeta titulo="Deben más">
            <Link href="/adeudos" className="inline-flex items-center text-[13px] text-primary hover:underline">
              Ver adeudos <ChevronRightIcon className="size-3.5" />
            </Link>
          </TituloTarjeta>
          {(adeudos.data ?? []).length === 0 ? (
            <Vacio titulo="Nadie debe">Todos los alumnos están al corriente.</Vacio>
          ) : (
            <ul className="divide-y divide-black/[0.05] px-2 pb-2">
              {adeudos.data!.map((a) => (
                <li key={a.alumno_id}>
                  <Link
                    href={`/alumnos/${a.alumno_id}`}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors duration-150 hover:bg-muted"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{nombreCompleto({ nombre: a.nombre!, apellidos: a.apellidos! })}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {a.grado} {a.nivel}
                        {!actual && ` · ${ctx.nombreEscuela(a.escuela_id!)}`} · {a.cargos_vencidos}{" "}
                        {a.cargos_vencidos === 1 ? "cargo" : "cargos"}
                      </p>
                    </div>
                    <span className="text-sm font-semibold text-red-700 tabular-nums dark:text-red-300">{dinero(a.vencido)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Tarjeta>
      </div>

      <div className="grid gap-3 lg:grid-cols-5">
        {!actual && (
          <Tarjeta className="overflow-hidden lg:col-span-3">
            <TituloTarjeta titulo="Por escuela" />
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-y border-black/[0.05] bg-muted/40 text-left text-xs text-muted-foreground">
                    <th className="px-5 py-2 font-medium">Escuela</th>
                    <th className="px-3 py-2 text-right font-medium">Alumnos</th>
                    <th className="px-3 py-2 text-right font-medium">Cobrado</th>
                    <th className="px-3 py-2 text-right font-medium">Gastos</th>
                    <th className="px-5 py-2 text-right font-medium">Vencido</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.05]">
                  {escuelas.map((e) => (
                    <tr key={e.escuela_id}>
                      <td className="px-5 py-3 font-medium">{ctx.escuelas.find((x) => x.id === e.escuela_id)?.nombre}</td>
                      <td className="px-3 py-3 text-right tabular-nums">{e.alumnos}</td>
                      <td className="px-3 py-3 text-right tabular-nums">{dinero(e.cobrado_mes)}</td>
                      <td className="px-3 py-3 text-right tabular-nums">{dinero(e.gastos_mes)}</td>
                      <td className="px-5 py-3 text-right font-medium text-red-700 tabular-nums dark:text-red-300">
                        {dinero(e.vencido)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Tarjeta>
        )}

        <Tarjeta className={actual ? "lg:col-span-5" : "lg:col-span-2"}>
          <TituloTarjeta titulo="Últimos pagos" />
          {(pagos.data ?? []).length === 0 ? (
            <Vacio titulo="Aún no hay pagos" />
          ) : (
            <ul className="divide-y divide-black/[0.05] px-5 pb-2">
              {pagos.data!.map((p) => (
                <li key={p.id} className="flex items-center gap-3 py-2.5">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{p.alumnos && nombreCompleto(p.alumnos)}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {p.cargos?.concepto === "colegiatura" && p.cargos.periodo
                        ? `Colegiatura de ${mes(p.cargos.periodo)}`
                        : p.cargos?.concepto === "inscripcion"
                          ? "Inscripción"
                          : "Otro"}{" "}
                      · {METODOS[p.metodo]} · {fechaCorta(p.fecha)}
                    </p>
                  </div>
                  <span className="text-sm font-semibold tabular-nums">{dinero(p.monto)}</span>
                </li>
              ))}
            </ul>
          )}
        </Tarjeta>
      </div>
    </>
  )
}

function EsqueletoResumen() {
  return (
    <div className="flex flex-col gap-6" aria-busy aria-label="Cargando resumen">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-4 w-64" />
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-[104px] rounded-2xl" />
        ))}
      </div>
      <div className="grid gap-3 lg:grid-cols-5">
        <Skeleton className="h-80 rounded-2xl lg:col-span-3" />
        <Skeleton className="h-80 rounded-2xl lg:col-span-2" />
      </div>
    </div>
  )
}
