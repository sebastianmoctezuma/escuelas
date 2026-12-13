import { cn } from "@/lib/utils"

// Tarjeta de las pantallas de acceso: título grande con tracking negativo (como el texto
// de display de Apple), subtítulo y una superficie blanca con sombra suave en dos capas.
export function AuthCard({
  titulo,
  subtitulo,
  children,
  className,
}: {
  titulo: React.ReactNode
  subtitulo?: React.ReactNode
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className="entrada flex w-full flex-col items-center gap-7">
      <header className="flex flex-col items-center gap-2 text-center">
        <h1 className="font-heading text-[28px] leading-[1.1] font-semibold tracking-[-0.022em] text-balance sm:text-[32px]">
          {titulo}
        </h1>
        {subtitulo && (
          <p className="max-w-[34ch] text-[15px] leading-normal text-pretty text-muted-foreground">{subtitulo}</p>
        )}
      </header>
      <div
        data-tarjeta
        className={cn(
          "w-full rounded-[22px] bg-card p-6 shadow-[0_0_0_1px_rgb(0_0_0/0.04),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-8px_rgb(0_0_0/0.10)] sm:p-8",
          className
        )}
      >
        {children}
      </div>
    </div>
  )
}

// Estilo de los campos en las pantallas de acceso: más altos (44 px, objetivo táctil
// cómodo), esquinas de 12 px y un anillo de foco suave del color de la marca.
export const campoAuth =
  "h-11 rounded-xl border-black/10 bg-white px-3.5 text-[15px] shadow-none transition-[border-color,box-shadow] duration-150 focus-visible:border-primary/60 focus-visible:ring-4 focus-visible:ring-primary/12 md:text-[15px] dark:bg-input/30"
