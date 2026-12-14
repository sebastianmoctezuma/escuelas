"use client"

import Link from "next/link"
import { Suspense } from "react"
import { usePathname } from "next/navigation"
import { CaretRightIcon } from "@phosphor-icons/react/ssr"
import { NAVEGACION } from "./navegacion"

// Ruta en la barra superior: "Alumnos › Estado de cuenta". Responde a "¿dónde estoy?"
// y el módulo es un enlace para subir un nivel.
export function Migas() {
  return (
    <Suspense fallback={null}>
      <MigasConRuta />
    </Suspense>
  )
}

function MigasConRuta() {
  const ruta = usePathname()
  const m = NAVEGACION.find((n) => ruta === n.href || ruta.startsWith(`${n.href}/`))
  if (!m) return null
  const detalle = ruta !== m.href ? (m.href === "/alumnos" ? "Estado de cuenta" : null) : null
  return (
    <nav aria-label="Ruta" className="flex min-w-0 items-center gap-1.5 text-sm">
      {detalle ? (
        <Link href={m.href} className="truncate text-muted-foreground transition-colors hover:text-foreground">
          {m.titulo}
        </Link>
      ) : (
        <span className="truncate font-medium" aria-current="page">
          {m.titulo}
        </span>
      )}
      {detalle && (
        <>
          <CaretRightIcon weight="bold" className="size-3 shrink-0 text-muted-foreground/60" aria-hidden />
          <span className="truncate font-medium" aria-current="page">
            {detalle}
          </span>
        </>
      )}
    </nav>
  )
}
