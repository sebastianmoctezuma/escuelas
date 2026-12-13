// Encabezado de cada página del panel: título con tracking negativo, una línea de
// contexto y las acciones a la derecha (en móvil bajan debajo del título).
export function Encabezado({
  titulo,
  descripcion,
  children,
}: {
  titulo: string
  descripcion?: React.ReactNode
  children?: React.ReactNode
}) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-[26px] leading-tight font-semibold tracking-[-0.021em]">{titulo}</h1>
        {descripcion && <p className="text-sm text-muted-foreground">{descripcion}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </header>
  )
}
