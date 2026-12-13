"use client"

import { useState } from "react"
import { EyeIcon, EyeOffIcon } from "@/components/iconos"
import { Input } from "@/components/ui/input"

type Props = Omit<React.ComponentProps<typeof Input>, "type">

// Contraseña con botón de mostrar/ocultar y aviso de Bloq Mayús, el error más común
// cuando "la contraseña no entra".
export function PasswordInput({ className, ...props }: Props) {
  const [visible, setVisible] = useState(false)
  const [mayusculas, setMayusculas] = useState(false)

  const revisarMayus = (e: React.KeyboardEvent<HTMLInputElement>) =>
    setMayusculas(e.getModifierState?.("CapsLock") ?? false)

  return (
    <div className="flex flex-col gap-1.5">
      <div className="relative">
        <Input
          {...props}
          type={visible ? "text" : "password"}
          className={`pr-11 ${className ?? ""}`}
          onKeyUp={revisarMayus}
          onKeyDown={revisarMayus}
          onBlur={() => setMayusculas(false)}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
          aria-pressed={visible}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-xl text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {visible ? <EyeOffIcon className="size-4" /> : <EyeIcon className="size-4" />}
        </button>
      </div>
      {mayusculas && (
        <p className="text-xs text-amber-700 dark:text-amber-400" aria-live="polite">
          Bloq Mayús está activado.
        </p>
      )}
    </div>
  )
}
