import { cn } from "@/lib/utils"

// Superficie base del panel: blanca, esquinas de 16 px, borde casi invisible y sombra
// muy corta. Todo el panel usa esta misma tarjeta para que se sienta un solo sistema.
export function Tarjeta({ className, ...props }: React.ComponentProps<"section">) {
  return (
    <section
      className={cn(
        "rounded-2xl bg-card text-card-foreground shadow-[0_0_0_1px_rgb(0_0_0/0.05),0_1px_2px_rgb(0_0_0/0.04)]",
        className
      )}
      {...props}
    />
  )
}

export function TituloTarjeta({ titulo, children }: { titulo: string; children?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 px-5 pt-4 pb-3">
      <h2 className="text-[15px] font-semibold tracking-[-0.01em]">{titulo}</h2>
      {children}
    </div>
  )
}

// Indicador grande (KPI). Cifra con números tabulares y tracking negativo.
export function Indicador({
  etiqueta,
  valor,
  detalle,
  tono = "normal",
}: {
  etiqueta: string
  valor: string
  detalle?: React.ReactNode
  tono?: "normal" | "alerta" | "positivo" | "negativo"
}) {
  return (
    <Tarjeta className="flex flex-col gap-1.5 p-5">
      <span className="text-[13px] font-medium text-muted-foreground">{etiqueta}</span>
      <span
        className={cn(
          "font-heading text-[28px] leading-none font-semibold tracking-[-0.025em] tabular-nums",
          tono === "alerta" && "text-amber-600 dark:text-amber-400",
          tono === "negativo" && "text-destructive",
          tono === "positivo" && "text-emerald-700 dark:text-emerald-400"
        )}
      >
        {valor}
      </span>
      {detalle && <span className="text-xs text-muted-foreground">{detalle}</span>}
    </Tarjeta>
  )
}

export function Vacio({ titulo, children }: { titulo: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-1 px-6 py-12 text-center">
      <p className="text-sm font-medium">{titulo}</p>
      {children && <p className="max-w-sm text-sm text-muted-foreground">{children}</p>}
    </div>
  )
}
