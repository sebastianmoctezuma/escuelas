import { cn } from "@/lib/utils"

export type Estado = "pagado" | "parcial" | "pendiente" | "vencido"

const ESTILOS: Record<Estado, { texto: string; clase: string; punto: string }> = {
  pagado: { texto: "Pagado", clase: "bg-emerald-500/10 text-emerald-800 dark:text-emerald-300", punto: "bg-emerald-500" },
  parcial: { texto: "Parcial", clase: "bg-sky-500/10 text-sky-800 dark:text-sky-300", punto: "bg-sky-500" },
  pendiente: { texto: "Pendiente", clase: "border border-dashed border-black/20 text-muted-foreground", punto: "bg-zinc-400" },
  vencido: { texto: "Vencido", clase: "border border-red-600/40 bg-red-500/10 text-red-700 dark:text-red-300", punto: "bg-red-500" },
}

export function EstadoPill({ estado, className }: { estado: Estado; className?: string }) {
  const e = ESTILOS[estado]
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium", e.clase, className)}>
      <span className={cn("size-1.5 rounded-full", e.punto)} aria-hidden />
      {e.texto}
    </span>
  )
}

export const estiloEstado = (estado: Estado) => ESTILOS[estado]
