"use client"

import { useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { toast } from "sonner"

// Muestra el aviso tras cambiar la contraseña y limpia el parámetro de la URL.
export function AvisoContrasena() {
  const router = useRouter()
  const params = useSearchParams()
  const actualizada = params.get("contrasena") === "actualizada"

  useEffect(() => {
    if (!actualizada) return
    toast.success("Contraseña actualizada.")
    router.replace("/inicio")
  }, [actualizada, router])

  return null
}
