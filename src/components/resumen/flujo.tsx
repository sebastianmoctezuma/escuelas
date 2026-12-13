"use client"

import { useState } from "react"
import { dinero, dineroCompacto } from "@/lib/formato"
import { cn } from "@/lib/utils"

type Mes = { mes: string; etiqueta: string; ingresos: number; gastos: number; futuro: boolean }
type Vista = "ingresos" | "gastos" | "balance"

const VISTAS: { id: Vista; texto: string }[] = [
  { id: "ingresos", texto: "Cobrado" },
  { id: "gastos", texto: "Gastos" },
  { id: "balance", texto: "Balance" },
]

// Gráfica de barras propia (CSS, no librería): las barras cambian de altura con una
// transición interrumpible al cambiar de pestaña, y la cifra flota sobre el mes activo
// (el actual por defecto, o el que tengas bajo el cursor / con foco).
export function Flujo({ meses, actual }: { meses: Mes[]; actual: string }) {
  const [vista, setVista] = useState<Vista>("ingresos")
  const [foco, setFoco] = useState<string | null>(null)
  const activo = foco ?? actual

  const valor = (m: Mes) => (vista === "ingresos" ? m.ingresos : vista === "gastos" ? m.gastos : m.ingresos - m.gastos)
  const pasados = meses.filter((m) => !m.futuro)
  const total = pasados.reduce((t, m) => t + valor(m), 0)
  const maximo = Math.max(1, ...pasados.map((m) => Math.abs(valor(m))))
  const escala = techo(maximo)
  const marcas = [1, 0.75, 0.5, 0.25, 0].map((f) => escala * f)

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[13px] font-medium text-muted-foreground">Flujo del ciclo</p>
          <p className="font-heading text-[32px] leading-tight font-semibold tracking-[-0.03em] tabular-nums">{dinero(total)}</p>
        </div>
        <div role="tablist" aria-label="Qué mostrar" className="flex gap-1 rounded-full bg-black/[0.045] p-1">
          {VISTAS.map((v) => (
            <button
              key={v.id}
              role="tab"
              aria-selected={vista === v.id}
              onClick={() => setVista(v.id)}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-[background-color,color,box-shadow] duration-200",
                vista === v.id ? "bg-background text-foreground shadow-[0_1px_3px_rgb(0_0_0/0.1)]" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {v.texto}
            </button>
          ))}
        </div>
      </div>

      <div className="relative flex h-72 gap-3 pt-8" onMouseLeave={() => setFoco(null)}>
        {/* Eje Y */}
        <div className="flex w-10 shrink-0 flex-col justify-between pb-6 text-right text-[11px] text-muted-foreground tabular-nums">
          {marcas.map((m) => (
            <span key={m} className="-translate-y-1/2">
              {m === 0 ? "0" : dineroCompacto(m)}
            </span>
          ))}
        </div>
        <div className="relative flex flex-1 items-stretch gap-1.5 sm:gap-2.5">
          {/* Líneas guía */}
          <div className="pointer-events-none absolute inset-x-0 top-0 bottom-6 flex flex-col justify-between">
            {marcas.map((m) => (
              <span key={m} className="border-t border-dashed border-black/[0.06]" />
            ))}
          </div>
          {meses.map((m) => {
            const v = valor(m)
            const alto = m.futuro ? 0 : Math.max(0, (Math.abs(v) / escala) * 100)
            const esActivo = m.mes === activo && !m.futuro
            return (
              <button
                key={m.mes}
                type="button"
                disabled={m.futuro}
                onMouseEnter={() => !m.futuro && setFoco(m.mes)}
                onFocus={() => !m.futuro && setFoco(m.mes)}
                onBlur={() => setFoco(null)}
                aria-label={`${m.etiqueta}: ${m.futuro ? "sin datos aún" : dinero(v)}`}
                className="group relative flex flex-1 flex-col items-center justify-end gap-2 outline-none"
              >
                <div className="relative flex h-[calc(100%-1.5rem)] w-full max-w-11 items-end">
                  {esActivo && (
                    <span
                      className="aparecer absolute left-1/2 z-10 -translate-x-1/2 rounded-lg bg-foreground px-2 py-1 text-xs font-semibold whitespace-nowrap text-background tabular-nums shadow-lg"
                      style={{ bottom: `calc(${alto}% + 8px)` }}
                    >
                      {dinero(v)}
                    </span>
                  )}
                  <span
                    className={cn(
                      "w-full rounded-[10px] transition-[height,background-color] duration-500 ease-[var(--ease-out)] motion-reduce:transition-none",
                      m.futuro
                        ? "h-[12%] border border-dashed border-black/[0.08] bg-transparent"
                        : esActivo
                          ? v < 0
                            ? "bg-red-500"
                            : "bg-primary"
                          : v < 0
                            ? "bg-red-500/20 group-hover:bg-red-500/30"
                            : "bg-black/[0.06] group-hover:bg-black/[0.1]"
                    )}
                    style={m.futuro ? undefined : { height: `${Math.max(alto, 2)}%` }}
                  />
                </div>
                <span
                  className={cn(
                    "h-4 text-[11px] capitalize transition-colors",
                    esActivo ? "font-semibold text-foreground" : "text-muted-foreground"
                  )}
                >
                  {m.etiqueta}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

// Redondea hacia arriba a una escala "bonita" (1, 2, 2.5, 5 × 10ⁿ).
function techo(n: number) {
  const exp = Math.pow(10, Math.floor(Math.log10(n)))
  for (const f of [1, 2, 2.5, 5, 10]) if (n <= f * exp) return f * exp
  return 10 * exp
}
