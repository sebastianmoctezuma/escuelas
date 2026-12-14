import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import {
  ArrowDownRightIcon,
  ArrowUpRightIcon,
  CaretRightIcon,
  GraduationCapIcon,
  MoneyIcon,
  ReceiptIcon,
  ScalesIcon,
  UsersThreeIcon,
  WarningIcon,
} from "@phosphor-icons/react/ssr"
import type { Icon } from "@phosphor-icons/react"
import { getContexto } from "@/lib/contexto"
import { datosResumen } from "@/lib/datos"
import { dinero, mes, mesCorto } from "@/lib/formato"
import { Tarjeta } from "@/components/panel/tarjetas"
import { IconoChip } from "@/components/panel/icono"
import type { ColorModulo } from "@/components/panel/navegacion"
import { AvisoContrasena } from "@/components/panel/aviso-contrasena"
import { Flujo } from "@/components/resumen/flujo"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "Resumen" }

export default function ResumenPage() {
  return (
    <>
      <Suspense>
        <AvisoContrasena />
      </Suspense>
      <Suspense fallback={<Esqueleto />}>
        <Resumen />
      </Suspense>
    </>
  )
}

function saludo() {
  const hora = Number(new Intl.DateTimeFormat("es-MX", { hour: "numeric", hourCycle: "h23", timeZone: "America/Mexico_City" }).format(new Date()))
  return hora < 12 ? "Buenos días" : hora < 19 ? "Buenas tardes" : "Buenas noches"
}

async function Resumen() {
  const [ctx, r] = await Promise.all([getContexto(), datosResumen()])
  const { actual } = ctx
  const { mesActual, mesAnterior, dia, antes } = r
  const ciclos = r.ciclo ? [{ nombre: r.ciclo }] : []

  const ahora = r.porEscuela.reduce(
    (t, e) => ({
      alumnos: t.alumnos + e.alumnos,
      cobrado: t.cobrado + e.cobrado,
      gastos: t.gastos + e.gastos,
      vencido: t.vencido + e.vencido,
      conAdeudo: t.conAdeudo + e.conAdeudo,
    }),
    { alumnos: 0, cobrado: 0, gastos: 0, vencido: 0, conAdeudo: 0 }
  )

  // Cobranza del mes: lo que se espera de colegiaturas de este mes y cuánto ya entró.
  const cargosMes = r.colegiaturasMes
  const esperado = cargosMes.reduce((t, c) => t + c.total, 0)
  const pendiente = cargosMes.reduce((t, c) => t + c.saldo, 0)
  const cobradoMes = esperado - pendiente
  const avance = esperado ? Math.round((cobradoMes / esperado) * 100) : 0
  const pagaron = cargosMes.filter((c) => c.estado === "pagado").length

  const balance = ahora.cobrado - ahora.gastos
  const balanceAntes = antes.cobrado - antes.gastos
  const alCorriente = ahora.alumnos ? Math.round(((ahora.alumnos - ahora.conAdeudo) / ahora.alumnos) * 100) : 100
  const nombreMes = mes(mesActual)
  const primerNombre = ctx.nombre.split(" ")[0]

  const meses = r.mensual.map((m) => ({ ...m, etiqueta: mesCorto(m.mes), futuro: m.mes > mesActual }))

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="font-heading text-[30px] leading-tight font-semibold tracking-[-0.025em] sm:text-[34px]">
          {saludo()}, {primerNombre}
        </h1>
        <p className="text-[15px] text-muted-foreground">
          {ahora.conAdeudo > 0
            ? `${ahora.conAdeudo} alumnos tienen pagos vencidos y llevas ${avance} % de la colegiatura de ${nombreMes}.`
            : `Todos al corriente. Llevas ${avance} % de la colegiatura de ${nombreMes}.`}
        </p>
      </header>

      <div className="grid gap-4 xl:grid-cols-12">
        {/* ── Columna principal ─────────────────────────────────────────── */}
        <div className="flex flex-col gap-4 xl:col-span-8">
          <div className="grid gap-4 lg:grid-cols-12">
            {/* Cobranza del mes */}
            <Tarjeta className="flex flex-col gap-5 p-5 lg:col-span-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-[15px] font-semibold tracking-[-0.01em]">Cobranza de {nombreMes}</h2>
                  <p className="text-xs text-muted-foreground">
                    {pagaron} de {cargosMes.length} colegiaturas pagadas
                  </p>
                </div>
                <span className="rounded-full bg-primary/[0.08] px-2.5 py-1 text-xs font-semibold text-primary tabular-nums">{avance} %</span>
              </div>
              <div className="flex flex-col gap-2">
                <p className="font-heading text-[34px] leading-none font-semibold tracking-[-0.03em] tabular-nums">
                  {dinero(cobradoMes)}
                  <span className="ml-1.5 text-base font-medium tracking-normal text-muted-foreground">de {dinero(esperado)}</span>
                </p>
                <div className="h-2 overflow-hidden rounded-full bg-black/[0.06]" role="progressbar" aria-valuenow={avance} aria-valuemin={0} aria-valuemax={100} aria-label="Avance de cobranza">
                  <div className="h-full rounded-full bg-primary transition-[width] duration-700 ease-[var(--ease-out)]" style={{ width: `${avance}%` }} />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <Acceso href="/colegiaturas" icono={MoneyIcon} color="verde" texto="Cobrar" />
                <Acceso href="/alumnos?nuevo=1" icono={GraduationCapIcon} color="indigo" texto="Inscribir" />
                <Acceso href="/gastos?nuevo=1" icono={ReceiptIcon} color="marca" texto="Gasto" />
              </div>
            </Tarjeta>

            {/* Indicadores con tendencia */}
            <div className="grid grid-cols-2 gap-4 lg:col-span-7">
              <Mini href="/adeudos" icono={WarningIcon} color="rojo" etiqueta="Vencido" valor={dinero(ahora.vencido)} detalle={`${ahora.conAdeudo} alumnos`} />
              <Mini
                href="/gastos"
                icono={ReceiptIcon}
                color="naranja"
                etiqueta="Gastos del mes"
                valor={dinero(ahora.gastos)}
                cambio={variacion(ahora.gastos, antes.gastos)}
                cambioInvertido
                pie={`vs. 1–${dia} de ${mes(mesAnterior)}`}
              />
              <Mini
                icono={ScalesIcon}
                color="verde"
                etiqueta="Balance del mes"
                valor={dinero(balance)}
                cambio={variacion(balance, balanceAntes)}
                pie={`vs. 1–${dia} de ${mes(mesAnterior)}`}
              />
              <Mini href="/alumnos" icono={UsersThreeIcon} color="indigo" etiqueta="Alumnos" valor={String(ahora.alumnos)} detalle={`${alCorriente} % al corriente`} />
            </div>
          </div>

          <Tarjeta className="p-5">
            <Flujo meses={meses} actual={mesActual} />
          </Tarjeta>
        </div>

        {/* ── Columna lateral ──────────────────────────────────────────── */}
        <div className="flex flex-col gap-4 xl:col-span-4">
          <Tarjeta className="flex flex-col gap-4 p-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-[15px] font-semibold tracking-[-0.01em]">Deben más</h2>
                <p className="text-xs text-muted-foreground">Saldo vencido más alto</p>
              </div>
              <Link href="/adeudos" aria-label="Ver todos los adeudos" className="grid size-8 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
                <CaretRightIcon size={16} weight="bold" />
              </Link>
            </div>
            {(r.deudores).length === 0 ? (
              <p className="py-4 text-sm text-muted-foreground">Nadie debe. Todos están al corriente.</p>
            ) : (
              <>
                <div className="flex -space-x-2">
                  {r.deudores.map((d, i) => (
                    <Link
                      key={d.alumno_id}
                      href={`/alumnos/${d.alumno_id}`}
                      title={`${d.nombre} ${d.apellidos}: ${dinero(d.vencido)}`}
                      className={cn(
                        "grid size-11 place-items-center rounded-full text-xs font-semibold ring-[3px] ring-card transition-transform duration-200 ease-[var(--ease-out)] hover:z-10 hover:-translate-y-0.5",
                        AVATARES[i % AVATARES.length]
                      )}
                    >
                      {d.nombre?.[0]}
                      {d.apellidos?.[0]}
                    </Link>
                  ))}
                </div>
                <ul className="flex flex-col">
                  {r.deudores.slice(0, 3).map((d) => (
                    <li key={d.alumno_id}>
                      <Link href={`/alumnos/${d.alumno_id}`} className="-mx-2 flex items-center justify-between gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-muted">
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-medium">
                            {d.nombre} {d.apellidos}
                          </span>
                          <span className="block truncate text-xs text-muted-foreground">
                            {d.grado} {d.nivel}
                          </span>
                        </span>
                        <span className="text-sm font-semibold text-red-700 tabular-nums dark:text-red-300">{dinero(d.vencido)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </Tarjeta>

          {/* Tarjeta de la escuela (análoga a la tarjeta bancaria de la referencia) */}
          <div className="relative overflow-hidden rounded-2xl bg-[linear-gradient(135deg,oklch(0.3_0.08_258),oklch(0.2_0.05_262))] p-5 text-white shadow-[0_12px_32px_-12px_oklch(0.3_0.08_258/0.6)]">
            <div aria-hidden className="pointer-events-none absolute -top-16 -right-10 size-48 rounded-full bg-white/[0.07]" />
            <div aria-hidden className="pointer-events-none absolute -right-20 -bottom-24 size-56 rounded-full bg-white/[0.05]" />
            <div className="relative flex flex-col gap-8">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium tracking-wide text-white/60 uppercase">Ciclo {ciclos?.[0]?.nombre ?? ""}</span>
                <GraduationCapIcon size={22} weight="fill" className="text-white/80" />
              </div>
              <div>
                <h2 className="font-heading text-xl font-semibold tracking-[-0.015em]">{actual?.nombre ?? "Todas las escuelas"}</h2>
                <p className="text-sm text-white/60">
                  {actual ? `${ahora.alumnos} alumnos` : `${ctx.escuelas.length} escuelas · ${ahora.alumnos} alumnos`}
                </p>
              </div>
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-xs text-white/50 uppercase">Al corriente</p>
                  <p className="text-lg font-semibold tabular-nums">{alCorriente} %</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-white/50 uppercase">Cobrado en {nombreMes}</p>
                  <p className="text-lg font-semibold tabular-nums">{dinero(ahora.cobrado)}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Meta del mes */}
          <Tarjeta className="flex flex-col gap-4 p-5">
            <div>
              <h2 className="font-heading text-[22px] leading-tight font-semibold tracking-[-0.02em]">
                {pendiente > 0 ? `Faltan ${dinero(pendiente)}` : "Mes cobrado"}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {pendiente > 0
                  ? `Para completar la colegiatura de ${nombreMes}. Más ${dinero(ahora.vencido - pendiente > 0 ? ahora.vencido - pendiente : 0)} vencidos de meses anteriores.`
                  : `Ya entró toda la colegiatura de ${nombreMes}.`}
              </p>
            </div>
            <Link
              href="/adeudos"
              className="inline-flex h-11 items-center justify-center rounded-xl bg-primary text-[15px] font-medium text-primary-foreground transition-[transform,background-color] duration-150 ease-[var(--ease-out)] hover:bg-primary/90 active:scale-[0.97]"
            >
              Ver quién debe
            </Link>
          </Tarjeta>
        </div>
      </div>
    </div>
  )
}

const AVATARES = ["bg-primary/[0.08] text-primary"]

const variacion = (a: number, b: number) => (b ? Math.round(((a - b) / Math.abs(b)) * 100) : null)

function Acceso({ href, icono, color, texto }: { href: string; icono: Icon; color: ColorModulo; texto: string }) {
  return (
    <Link
      href={href}
      className="flex flex-col items-center gap-2 rounded-xl bg-black/[0.03] px-2 py-3 text-xs font-medium transition-[transform,background-color] duration-150 ease-[var(--ease-out)] hover:bg-black/[0.055] active:scale-[0.96]"
    >
      <IconoChip icono={icono} color={color} tamano="md" />
      {texto}
    </Link>
  )
}

function Mini({
  icono: Icono,
  color,
  etiqueta,
  valor,
  detalle,
  cambio,
  cambioInvertido = false,
  pie,
  href,
}: {
  href?: string
  icono: Icon
  color: ColorModulo
  etiqueta: string
  valor: string
  detalle?: string
  cambio?: number | null
  cambioInvertido?: boolean
  pie?: string
}) {
  // En gastos, subir es malo: el color se invierte.
  const bueno = cambio != null && (cambioInvertido ? cambio <= 0 : cambio >= 0)
  return (
    <Tarjeta
      className={cn(
        "relative flex flex-col justify-between gap-4 p-4",
        href && "transition-[box-shadow,transform] duration-150 ease-[var(--ease-out)] hover:shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_4px_14px_-4px_rgb(0_0_0/0.12)] active:scale-[0.99]"
      )}
    >
      {/* Toda la tarjeta lleva a su módulo (el enlace cubre la tarjeta). */}
      {href && <Link href={href} aria-label={`Ver ${etiqueta}`} className="absolute inset-0 z-10 rounded-2xl" />}
      <div className="flex items-center gap-2">
        <IconoChip icono={Icono} color={color} tamano="sm" />
        <h2 className="truncate text-[13px] font-medium">{etiqueta}</h2>
      </div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
        <span className="font-heading text-[22px] leading-none font-semibold tracking-[-0.025em] tabular-nums">{valor}</span>
        {cambio != null ? (
          <span className={cn("inline-flex items-center text-xs font-medium tabular-nums", bueno ? "text-emerald-700" : "text-red-600")}>
            {cambio >= 0 ? "+" : ""}
            {cambio} %
            {cambio >= 0 ? <ArrowUpRightIcon size={13} weight="bold" /> : <ArrowDownRightIcon size={13} weight="bold" />}
          </span>
        ) : (
          detalle && <span className="text-xs text-muted-foreground">{detalle}</span>
        )}
      </div>
      {pie && cambio != null && <span className="-mt-3 text-xs text-muted-foreground">{pie}</span>}
    </Tarjeta>
  )
}

function Esqueleto() {
  return (
    <div className="flex flex-col gap-6" aria-busy aria-label="Cargando resumen">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-9 w-72" />
        <Skeleton className="h-4 w-96" />
      </div>
      <div className="grid gap-4 xl:grid-cols-12">
        <div className="flex flex-col gap-4 xl:col-span-8">
          <div className="grid gap-4 lg:grid-cols-12">
            <Skeleton className="h-64 rounded-2xl lg:col-span-5" />
            <div className="grid grid-cols-2 gap-4 lg:col-span-7">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-full min-h-28 rounded-2xl" />
              ))}
            </div>
          </div>
          <Skeleton className="h-80 rounded-2xl" />
        </div>
        <div className="flex flex-col gap-4 xl:col-span-4">
          <Skeleton className="h-56 rounded-2xl" />
          <Skeleton className="h-48 rounded-2xl" />
          <Skeleton className="h-40 rounded-2xl" />
        </div>
      </div>
    </div>
  )
}
