"use client"

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import { dinero, dineroCompacto } from "@/lib/formato"

const config = {
  ingresos: { label: "Cobrado", color: "var(--primary)" },
  gastos: { label: "Gastos", color: "oklch(0.78 0.01 255)" },
} satisfies ChartConfig

export function GraficaMensual({ datos }: { datos: { mes: string; ingresos: number; gastos: number }[] }) {
  return (
    <ChartContainer config={config} className="aspect-auto h-64 w-full">
      <BarChart data={datos} barGap={4} margin={{ left: 4, right: 4, top: 8 }}>
        <CartesianGrid vertical={false} strokeDasharray="3 3" />
        <XAxis dataKey="mes" tickLine={false} axisLine={false} tickMargin={8} />
        <YAxis tickLine={false} axisLine={false} width={52} tickFormatter={(v: number) => dineroCompacto(v)} />
        <ChartTooltip
          cursor={{ fill: "var(--muted)", radius: 8 }}
          content={<ChartTooltipContent formatter={(v, nombre) => (
            <div className="flex w-full items-center justify-between gap-4">
              <span className="text-muted-foreground">{config[nombre as keyof typeof config]?.label}</span>
              <span className="font-medium tabular-nums">{dinero(Number(v))}</span>
            </div>
          )} />}
        />
        <ChartLegend content={<ChartLegendContent />} />
        <Bar dataKey="ingresos" fill="var(--color-ingresos)" radius={[6, 6, 0, 0]} maxBarSize={36} />
        <Bar dataKey="gastos" fill="var(--color-gastos)" radius={[6, 6, 0, 0]} maxBarSize={36} />
      </BarChart>
    </ChartContainer>
  )
}
