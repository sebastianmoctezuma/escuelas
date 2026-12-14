"use client"

import Link from "next/link"
import { Suspense, useEffect, useSyncExternalStore } from "react"
import { usePathname, useSearchParams } from "next/navigation"
import { ChevronLeftIcon } from "@/components/iconos"
import { NAVEGACION } from "./navegacion"

// Recordar la última lista visitada (con su búsqueda y filtros) para que "Volver"
// regrese exactamente ahí: entras a un alumno desde Adeudos filtrado por "Primaria" y
// al volver sigues en Adeudos con "Primaria". Vive en sessionStorage: por pestaña.
const LLAVE = "escuelas:ultima-lista"
const AVISO = "escuelas:ultima-lista-cambio"

export function RecordarLista() {
  return (
    <Suspense fallback={null}>
      <Recordar />
    </Suspense>
  )
}

function Recordar() {
  const ruta = usePathname()
  const params = useSearchParams()
  useEffect(() => {
    try {
      sessionStorage.setItem(LLAVE, `${ruta}${params.size ? `?${params}` : ""}`)
      window.dispatchEvent(new Event(AVISO))
    } catch {
      // Sin storage (modo privado): "Volver" usa la lista por defecto.
    }
  }, [ruta, params])
  return null
}

function suscribir(aviso: () => void) {
  window.addEventListener(AVISO, aviso)
  return () => window.removeEventListener(AVISO, aviso)
}
const leer = () => {
  try {
    return sessionStorage.getItem(LLAVE)
  } catch {
    return null
  }
}

export function Volver({ porDefecto = "/alumnos" }: { porDefecto?: string }) {
  const guardada = useSyncExternalStore(suscribir, leer, () => null)
  const href = guardada ?? porDefecto
  const modulo = NAVEGACION.find((m) => href.startsWith(m.href))
  return (
    <Link href={href} className="-mb-2 inline-flex w-fit items-center gap-0.5 text-[13px] text-primary hover:underline">
      <ChevronLeftIcon className="size-4" /> {modulo?.titulo ?? "Alumnos"}
    </Link>
  )
}
