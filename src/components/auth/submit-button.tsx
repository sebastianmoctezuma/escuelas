"use client"

import { useFormStatus } from "react-dom"
import { Loader2Icon } from "@/components/iconos"
import { Button } from "@/components/ui/button"

// El botón responde al presionar (scale 0.97 en el Button base) y, mientras el servidor
// contesta, cambia el texto con un difuminado corto en vez de un salto seco.
export function SubmitButton({ children, pendiente }: { children: React.ReactNode; pendiente: string }) {
  const { pending } = useFormStatus()
  return (
    <Button
      type="submit"
      size="lg"
      className="h-11 w-full rounded-xl text-[15px] font-medium"
      disabled={pending}
      aria-busy={pending}
    >
      <span
        key={pending ? "p" : "n"}
        className="aparecer inline-flex items-center gap-2"
      >
        {pending && <Loader2Icon className="size-4 animate-spin [animation-duration:600ms]" aria-hidden />}
        {pending ? pendiente : children}
      </span>
    </Button>
  )
}
