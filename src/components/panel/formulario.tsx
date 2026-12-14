"use client"

import { useEffect, useState } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { toast } from "sonner"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { FormAlert } from "@/components/auth/form-alert"
import { SubmitButton } from "@/components/auth/submit-button"
import type { Resultado } from "@/app/(app)/acciones"
import { cn } from "@/lib/utils"

const campo = "h-10 rounded-xl px-3 text-[15px] md:text-sm"

// Diálogo con formulario conectado a una Server Action: muestra errores por campo,
// cierra solo al guardar y confirma con un toast. `children` recibe los errores.
export function FormularioDialogo({
  trigger,
  titulo,
  descripcion,
  accion,
  boton,
  pendiente = "Guardando…",
  children,
  alGuardar,
  abrirCon,
  abierto: abiertoExterno,
  onAbiertoChange,
}: {
  /** Parámetro de la URL que abre el diálogo al llegar (p. ej. "nuevo" → ?nuevo=1). */
  abrirCon?: string
  /** Modo controlado: un solo diálogo para muchos disparadores (ver CobroEnTabla). */
  abierto?: boolean
  onAbiertoChange?: (abierto: boolean) => void
  trigger?: React.ReactElement
  titulo: string
  descripcion?: React.ReactNode
  accion: (prev: Resultado, formData: FormData) => Promise<Resultado>
  boton: string
  pendiente?: string
  children: (errores: Record<string, string>) => React.ReactNode
  alGuardar?: (r: Resultado) => void
}) {
  const [abiertoPropio, setAbiertoPropio] = useState(false)
  const abierto = abiertoExterno ?? abiertoPropio
  const setAbierto = (a: boolean) => (onAbiertoChange ? onAbiertoChange(a) : setAbiertoPropio(a))
  const params = useSearchParams()
  const router = useRouter()
  const ruta = usePathname()
  const pedido = abrirCon ? params.get(abrirCon) === "1" : false

  // Llegar con ?nuevo=1 (desde la búsqueda rápida o un acceso del Resumen) abre el
  // formulario; luego se limpia la URL para que recargar no lo vuelva a abrir.
  const [pedidoVisto, setPedidoVisto] = useState(false)
  if (pedido && !pedidoVisto) {
    setPedidoVisto(true)
    setAbierto(true)
  }
  if (!pedido && pedidoVisto) setPedidoVisto(false)
  useEffect(() => {
    if (!pedido || !abrirCon) return
    const p = new URLSearchParams(params)
    p.delete(abrirCon)
    router.replace(`${ruta}${p.size ? `?${p}` : ""}`, { scroll: false })
  }, [pedido, abrirCon, params, router, ruta])

  return (
    <Dialog open={abierto} onOpenChange={setAbierto}>
      {trigger && <DialogTrigger render={trigger} />}
      <DialogContent>
        <DialogHeader className="gap-1">
          <DialogTitle className="text-lg font-semibold tracking-[-0.015em]">{titulo}</DialogTitle>
          {descripcion && <DialogDescription>{descripcion}</DialogDescription>}
        </DialogHeader>
        {/* Se monta de nuevo en cada apertura: el formulario empieza limpio. */}
        {abierto && (
          <Cuerpo
            accion={accion}
            boton={boton}
            pendiente={pendiente}
            alGuardar={(r) => {
              setAbierto(false)
              alGuardar?.(r)
            }}
          >
            {children}
          </Cuerpo>
        )}
      </DialogContent>
    </Dialog>
  )
}

function Cuerpo({
  accion,
  boton,
  pendiente,
  children,
  alGuardar,
}: {
  accion: (prev: Resultado, formData: FormData) => Promise<Resultado>
  boton: string
  pendiente: string
  children: (errores: Record<string, string>) => React.ReactNode
  alGuardar: (r: Resultado) => void
}) {
  const [estado, setEstado] = useState<Resultado>({})

  // El toast se lanza en cuanto responde el servidor, no en un efecto: al guardar, la
  // página se revalida y el componente que abrió el diálogo puede desmontarse (p. ej.
  // la celda de un mes que ya quedó pagado). El Toaster es global y sobrevive.
  const enviar = async (formData: FormData) => {
    const r = await accion(estado, formData)
    if (r.ok) {
      toast.success(r.ok)
      alGuardar(r)
    } else {
      setEstado(r)
    }
  }

  return (
    <form action={enviar} noValidate className="flex flex-col gap-4">
      {estado.error && <FormAlert>{estado.error}</FormAlert>}
      {children(estado.errores ?? {})}
      <div className="pt-1">
        <SubmitButton pendiente={pendiente}>{boton}</SubmitButton>
      </div>
    </form>
  )
}

export function Campo({
  etiqueta,
  nombre,
  error,
  className,
  ...props
}: { etiqueta: string; nombre: string; error?: string } & React.ComponentProps<typeof Input>) {
  return (
    <Field data-invalid={Boolean(error)} className={cn("gap-1.5", className)}>
      <FieldLabel htmlFor={nombre} className="text-[13px] font-medium">
        {etiqueta}
      </FieldLabel>
      <Input id={nombre} name={nombre} aria-invalid={Boolean(error)} className={campo} {...props} />
      {error && <FieldError className="aparecer text-[13px]">{error}</FieldError>}
    </Field>
  )
}

// <select> nativo: en móvil abre el selector del sistema (lo que la gente ya conoce)
// y funciona con FormData sin estado extra.
export function Seleccion({
  etiqueta,
  nombre,
  error,
  opciones,
  className,
  ...props
}: {
  etiqueta: string
  nombre: string
  error?: string
  opciones: { valor: string; texto: string }[]
} & React.ComponentProps<"select">) {
  return (
    <Field data-invalid={Boolean(error)} className={cn("gap-1.5", className)}>
      <FieldLabel htmlFor={nombre} className="text-[13px] font-medium">
        {etiqueta}
      </FieldLabel>
      <select
        id={nombre}
        name={nombre}
        aria-invalid={Boolean(error)}
        className={cn(
          campo,
          "w-full appearance-none border border-input bg-transparent bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2216%22 height=%2216%22 fill=%22none%22 stroke=%22%23888%22 stroke-width=%222%22 viewBox=%220 0 24 24%22><path d=%22m7 10 5 5 5-5%22/></svg>')] bg-[right_0.6rem_center] bg-no-repeat pr-9 outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive"
        )}
        {...props}
      >
        {opciones.map((o) => (
          <option key={o.valor} value={o.valor}>
            {o.texto}
          </option>
        ))}
      </select>
      {error && <FieldError className="aparecer text-[13px]">{error}</FieldError>}
    </Field>
  )
}
