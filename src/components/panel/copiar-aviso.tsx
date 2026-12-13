"use client"

import { useState } from "react"
import { CheckIcon, CopyIcon } from "@/components/iconos"
import { Button } from "@/components/ui/button"

// Copia un recordatorio de pago listo para pegar en un mensaje o un aviso. El ícono
// cambia a palomita un momento para confirmar (sin toast: es una acción frecuente).
export function CopiarAviso({ texto, etiqueta = "Copiar aviso" }: { texto: string; etiqueta?: string }) {
  const [copiado, setCopiado] = useState(false)
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="rounded-lg"
      onClick={async () => {
        await navigator.clipboard.writeText(texto)
        setCopiado(true)
        setTimeout(() => setCopiado(false), 1600)
      }}
    >
      <span key={copiado ? "si" : "no"} className="aparecer inline-flex items-center gap-1.5">
        {copiado ? <CheckIcon /> : <CopyIcon />}
        {copiado ? "Copiado" : etiqueta}
      </span>
    </Button>
  )
}
