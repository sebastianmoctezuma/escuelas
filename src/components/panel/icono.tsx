import type { Icon } from "@phosphor-icons/react"
import { COLOR_MODULO, type ColorModulo } from "./navegacion"
import { cn } from "@/lib/utils"

const TAMANOS = {
  xs: { caja: "size-6 rounded-[7px]", glifo: 14 },
  sm: { caja: "size-7 rounded-[8px]", glifo: 16 },
  md: { caja: "size-9 rounded-[10px]", glifo: 19 },
  lg: { caja: "size-11 rounded-[12px]", glifo: 22 },
} as const

// Ícono sólido y blanco sobre un cuadro de color con un degradado vertical muy leve
// y brillo en el borde superior, como los íconos de Ajustes de iOS.
export function IconoChip({
  icono: Glifo,
  color,
  tamano = "sm",
  className,
}: {
  icono: Icon
  color: ColorModulo
  tamano?: keyof typeof TAMANOS
  className?: string
}) {
  const t = TAMANOS[tamano]
  const c = COLOR_MODULO[color]
  return (
    <span
      aria-hidden
      className={cn("grid shrink-0 place-items-center text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_1px_2px_rgb(0_0_0/0.12)]", t.caja, className)}
      style={{ background: `linear-gradient(180deg, color-mix(in oklch, ${c}, white 14%), ${c})` }}
    >
      <Glifo size={t.glifo} weight="fill" />
    </span>
  )
}
