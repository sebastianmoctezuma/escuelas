import { IconoChip } from "./icono"
import { modulo } from "./navegacion"

// Encabezado de cada página del panel: el ícono del módulo (mismo color que en el
// menú, para ubicarse), título con tracking negativo, una línea de contexto y las
// acciones a la derecha (en móvil bajan debajo del título).
export function Encabezado({
  titulo,
  descripcion,
  href,
  children,
}: {
  titulo: string
  descripcion?: React.ReactNode
  href?: string
  children?: React.ReactNode
}) {
  const m = href ? modulo(href) : null
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex items-center gap-3.5">
        {m && <IconoChip icono={m.icono} color={m.color} tamano="lg" />}
        <div className="flex flex-col gap-0.5">
          <h1 className="font-heading text-[26px] leading-tight font-semibold tracking-[-0.021em]">{titulo}</h1>
          {descripcion && <p className="text-sm text-muted-foreground">{descripcion}</p>}
        </div>
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </header>
  )
}
