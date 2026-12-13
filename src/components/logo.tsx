import { APP_NAME } from "@/config/app"
import { cn } from "@/lib/utils"

// Marca provisional: inicial en un cuadro redondeado. `grande` es la versión de las
// pantallas de acceso (como el ícono de app sobre el título).
export function Logo({ className, grande = false, soloIcono = false }: { className?: string; grande?: boolean; soloIcono?: boolean }) {
  return (
    <span className={cn("flex items-center gap-2 font-semibold tracking-[-0.01em]", className)}>
      <span
        aria-hidden={!soloIcono}
        aria-label={soloIcono ? APP_NAME : undefined}
        className={cn(
          "grid place-items-center bg-primary font-bold text-primary-foreground",
          grande
            ? "size-14 rounded-[16px] text-2xl shadow-[0_1px_2px_rgb(0_0_0/0.08),0_8px_20px_-6px_color-mix(in_oklch,var(--primary),transparent_55%)]"
            : "size-7 rounded-[8px] text-sm"
        )}
      >
        {APP_NAME.charAt(0)}
      </span>
      {!soloIcono && APP_NAME}
    </span>
  )
}
