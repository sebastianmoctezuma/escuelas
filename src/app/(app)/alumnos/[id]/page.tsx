import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Suspense } from "react"
import { ChevronLeftIcon, MailIcon, PhoneIcon } from "lucide-react"
import { getContexto } from "@/lib/contexto"
import { describirBeca } from "@/lib/consultas"
import { dinero, fecha, fechaCorta, hoyMx, mes, METODOS } from "@/lib/formato"
import { Indicador, Tarjeta, TituloTarjeta, Vacio } from "@/components/panel/tarjetas"
import { EstadoPill, type Estado } from "@/components/panel/estado"
import { RegistrarPago } from "@/components/panel/registrar-pago"
import { AsignarBeca } from "@/components/panel/asignar-beca"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

export const metadata: Metadata = { title: "Estado de cuenta" }

type Params = Promise<{ id: string }>

export default function AlumnoPage({ params }: { params: Params }) {
  return (
    <div className="flex flex-col gap-6">
      <Link href="/alumnos" className="-mb-2 inline-flex w-fit items-center gap-0.5 text-[13px] text-primary hover:underline">
        <ChevronLeftIcon className="size-4" /> Alumnos
      </Link>
      <Suspense fallback={<Esqueleto />}>
        <EstadoDeCuenta params={params} />
      </Suspense>
    </div>
  )
}

const CONCEPTO = { inscripcion: "Inscripción", colegiatura: "Colegiatura", uniforme: "Uniforme", otro: "Otro" } as const

async function EstadoDeCuenta({ params }: { params: Params }) {
  const [{ id }, ctx] = await Promise.all([params, getContexto()])
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound()

  const [{ data: alumno }, { data: cargos }, { data: pagos }, { data: beca }] = await Promise.all([
    ctx.supabase.from("alumnos").select("*").eq("id", id).maybeSingle(),
    ctx.supabase.from("v_cargos").select("*").eq("alumno_id", id).order("vence"),
    ctx.supabase.from("pagos").select("id, monto, metodo, fecha, referencia, cargo_id").eq("alumno_id", id).order("fecha", { ascending: false }),
    ctx.supabase.from("becas").select("tipo, valor, motivo, aplica_inscripcion").eq("alumno_id", id).maybeSingle(),
  ])
  // RLS: si no es de sus escuelas, la consulta no regresa nada.
  if (!alumno) notFound()

  const hoy = hoyMx()
  const nombre = `${alumno.nombre} ${alumno.apellidos}`
  const puedeEscribir = ctx.escuelas.some((e) => e.id === alumno.escuela_id && e.rol !== "consulta")
  const lista = cargos ?? []
  const vencido = lista.filter((c) => c.estado === "vencido").reduce((t, c) => t + Number(c.saldo), 0)
  const porVencer = lista.filter((c) => c.estado === "pendiente" || c.estado === "parcial").reduce((t, c) => t + Number(c.saldo), 0)
  const pagado = (pagos ?? []).reduce((t, p) => t + Number(p.monto), 0)
  const descripcionCargo = (c: (typeof lista)[number]) =>
    c.concepto === "colegiatura" && c.periodo ? `Colegiatura de ${mes(c.periodo)}` : (c.descripcion ?? CONCEPTO[c.concepto!])

  return (
    <>
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-center gap-4">
          <span className="grid size-14 shrink-0 place-items-center rounded-full bg-primary/[0.08] text-lg font-semibold text-primary">
            {alumno.nombre[0]}
            {alumno.apellidos[0]}
          </span>
          <div className="flex flex-col gap-0.5">
            <h1 className="font-heading text-[26px] leading-tight font-semibold tracking-[-0.021em]">{nombre}</h1>
            <p className="text-sm text-muted-foreground">
              {alumno.grado} {alumno.nivel}
              {alumno.grupo && ` · Grupo ${alumno.grupo}`} · {ctx.escuelas.find((e) => e.id === alumno.escuela_id)?.nombre}
            </p>
          </div>
        </div>
        {puedeEscribir && (
          <AsignarBeca
            alumnoId={alumno.id}
            alumno={nombre}
            beca={beca}
            trigger={
              <Button variant="outline" className="h-9 rounded-xl">
                {beca ? `Beca ${describirBeca(beca)}` : "Asignar beca"}
              </Button>
            }
          />
        )}
      </header>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Indicador etiqueta="Vencido" valor={dinero(vencido)} tono={vencido > 0 ? "negativo" : "normal"} />
        <Indicador etiqueta="Por vencer" valor={dinero(porVencer)} detalle="Resto del ciclo" />
        <Indicador etiqueta="Pagado" valor={dinero(pagado)} tono="positivo" detalle={`${pagos?.length ?? 0} pagos`} />
        <Tarjeta className="flex flex-col gap-2 p-5">
          <span className="text-[13px] font-medium text-muted-foreground">Tutor</span>
          <span className="truncate text-sm font-medium">{alumno.tutor_nombre ?? "Sin registrar"}</span>
          {alumno.tutor_telefono && (
            <a href={`tel:${alumno.tutor_telefono}`} className="inline-flex items-center gap-1.5 text-xs text-primary hover:underline">
              <PhoneIcon className="size-3.5" /> {alumno.tutor_telefono}
            </a>
          )}
          {alumno.tutor_correo && (
            <a href={`mailto:${alumno.tutor_correo}`} className="inline-flex items-center gap-1.5 truncate text-xs text-primary hover:underline">
              <MailIcon className="size-3.5" /> {alumno.tutor_correo}
            </a>
          )}
        </Tarjeta>
      </div>

      <Tarjeta className="overflow-hidden">
        <TituloTarjeta titulo="Cargos del ciclo">
          {beca && (
            <span className="rounded-full bg-violet-500/10 px-2 py-0.5 text-xs font-medium text-violet-700 dark:text-violet-300">
              Beca {describirBeca(beca)} aplicada
            </span>
          )}
        </TituloTarjeta>
        {lista.length === 0 ? (
          <Vacio titulo="Sin cargos">Este alumno no tiene cobros generados en el ciclo activo.</Vacio>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-y border-black/[0.05] bg-muted/40 text-left text-xs text-muted-foreground">
                  <th className="px-5 py-2 font-medium">Concepto</th>
                  <th className="px-3 py-2 font-medium">Vence</th>
                  <th className="px-3 py-2 text-right font-medium">Total</th>
                  <th className="px-3 py-2 text-right font-medium">Saldo</th>
                  <th className="px-3 py-2 font-medium">Estado</th>
                  <th className="px-5 py-2" />
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.05]">
                {lista.map((c) => (
                  <tr key={c.id} className="transition-colors duration-150 hover:bg-muted/40">
                    <td className="px-5 py-2.5 font-medium first-letter:uppercase">{descripcionCargo(c)}</td>
                    <td className="px-3 py-2.5 text-muted-foreground">{fechaCorta(c.vence!)}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {Number(c.descuento) > 0 && (
                        <span className="mr-1.5 text-xs text-muted-foreground line-through">{dinero(c.monto)}</span>
                      )}
                      {dinero(c.total)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-medium tabular-nums">{Number(c.saldo) > 0 ? dinero(c.saldo) : "—"}</td>
                    <td className="px-3 py-2.5">
                      <EstadoPill estado={c.estado as Estado} />
                    </td>
                    <td className="px-5 py-2 text-right">
                      {puedeEscribir && Number(c.saldo) > 0 && (
                        <RegistrarPago
                          hoy={hoy}
                          cargo={{ id: c.id!, descripcion: descripcionCargo(c), saldo: Number(c.saldo), alumno: nombre }}
                          trigger={
                            <Button size="sm" variant={c.estado === "vencido" ? "default" : "outline"} className="rounded-lg">
                              Cobrar
                            </Button>
                          }
                        />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Tarjeta>

      <Tarjeta>
        <TituloTarjeta titulo="Historial de pagos" />
        {(pagos ?? []).length === 0 ? (
          <Vacio titulo="Sin pagos registrados" />
        ) : (
          <ul className="divide-y divide-black/[0.05] px-5 pb-2">
            {pagos!.map((p) => {
              const cargo = lista.find((c) => c.id === p.cargo_id)
              return (
                <li key={p.id} className="flex items-center gap-3 py-2.5">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium first-letter:uppercase">{cargo ? descripcionCargo(cargo) : "Pago"}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {fecha(p.fecha)} · {METODOS[p.metodo]}
                      {p.referencia && ` · ${p.referencia}`}
                    </p>
                  </div>
                  <span className="text-sm font-semibold tabular-nums">{dinero(p.monto)}</span>
                </li>
              )
            })}
          </ul>
        )}
      </Tarjeta>
    </>
  )
}

function Esqueleto() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <Skeleton className="size-14 rounded-full" />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-7 w-56" />
          <Skeleton className="h-4 w-40" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-[104px] rounded-2xl" />
        ))}
      </div>
      <Skeleton className="h-96 rounded-2xl" />
    </div>
  )
}
