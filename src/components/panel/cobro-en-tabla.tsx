"use client"

import { useState } from "react"
import { RegistrarPago, type CargoParaPago } from "./registrar-pago"

// Un SOLO diálogo de pago para toda la cuadrícula (delegación de eventos). Antes cada
// una de las ~700 celdas era un componente interactivo con su propio diálogo: la
// página pesaba ~1 MB y el navegador montaba 700 componentes al llegar. Ahora las
// celdas son botones HTML simples con sus datos en atributos data-* (el nombre del
// alumno va una vez en la fila), y este
// componente escucha los clics de toda la tabla.
export function CobroEnTabla({ hoy, children }: { hoy: string; children: React.ReactNode }) {
  const [cargo, setCargo] = useState<CargoParaPago | null>(null)
  const [abierto, setAbierto] = useState(false)

  return (
    <div
      onClick={(e) => {
        const b = (e.target as HTMLElement).closest<HTMLElement>("[data-cobrar]")
        if (!b) return
        setCargo({
          id: b.dataset.cobrar!,
          saldo: Number(b.dataset.saldo),
          alumno: b.closest<HTMLElement>("[data-alumno]")?.dataset.alumno ?? "",
          descripcion: b.dataset.descripcion ?? "",
        })
        setAbierto(true)
      }}
    >
      {children}
      {cargo && <RegistrarPago key={cargo.id} hoy={hoy} cargo={cargo} abierto={abierto} onAbiertoChange={setAbierto} />}
    </div>
  )
}
