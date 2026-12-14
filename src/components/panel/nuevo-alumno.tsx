"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { PlusIcon } from "@/components/iconos"
import { Button } from "@/components/ui/button"
import { FormularioDialogo, Campo, Seleccion } from "./formulario"
import { crearAlumno } from "@/app/(app)/acciones"

type Escuela = { id: string; nombre: string; niveles: string[] }

export function NuevoAlumno({ escuelas }: { escuelas: Escuela[] }) {
  const router = useRouter()
  const [escuelaId, setEscuelaId] = useState(escuelas[0]?.id ?? "")
  const niveles = escuelas.find((e) => e.id === escuelaId)?.niveles ?? []

  return (
    <FormularioDialogo
      trigger={
        <Button className="h-9 rounded-xl">
          <PlusIcon /> Nuevo alumno
        </Button>
      }
      abrirCon="nuevo"
      titulo="Inscribir alumno"
      descripcion="Se generan su inscripción y las colegiaturas del ciclo según la tarifa de su nivel."
      accion={crearAlumno}
      boton="Inscribir"
      pendiente="Inscribiendo…"
      alGuardar={(r) => r.id && router.push(`/alumnos/${r.id}`)}
    >
      {(e) => (
        <>
          {escuelas.length > 1 ? (
            <Seleccion
              etiqueta="Escuela"
              nombre="escuela_id"
              value={escuelaId}
              onChange={(ev) => setEscuelaId(ev.target.value)}
              error={e.escuela_id}
              opciones={escuelas.map((x) => ({ valor: x.id, texto: x.nombre }))}
            />
          ) : (
            <input type="hidden" name="escuela_id" value={escuelaId} />
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo etiqueta="Nombre" nombre="nombre" autoComplete="off" error={e.nombre} autoFocus />
            <Campo etiqueta="Apellidos" nombre="apellidos" autoComplete="off" error={e.apellidos} />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Seleccion
              etiqueta="Nivel"
              nombre="nivel"
              key={escuelaId}
              error={e.nivel}
              opciones={niveles.map((n) => ({ valor: n, texto: n }))}
            />
            <Campo etiqueta="Grado" nombre="grado" placeholder="1°" error={e.grado} />
            <Campo etiqueta="Grupo" nombre="grupo" placeholder="A" error={e.grupo} />
          </div>
          <fieldset className="flex flex-col gap-3 rounded-2xl bg-muted/60 p-4">
            <legend className="sr-only">Tutor</legend>
            <p className="text-[13px] font-medium text-muted-foreground">Tutor</p>
            <Campo etiqueta="Nombre" nombre="tutor_nombre" autoComplete="off" error={e.tutor_nombre} />
            <div className="grid gap-3 sm:grid-cols-2">
              <Campo etiqueta="Teléfono" nombre="tutor_telefono" type="tel" inputMode="tel" error={e.tutor_telefono} />
              <Campo etiqueta="Correo" nombre="tutor_correo" type="email" error={e.tutor_correo} />
            </div>
          </fieldset>
        </>
      )}
    </FormularioDialogo>
  )
}
