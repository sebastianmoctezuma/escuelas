"use client"

import { PlusIcon } from "@/components/iconos"
import { Button } from "@/components/ui/button"
import { FormularioDialogo, Campo, Seleccion } from "./formulario"
import { registrarGasto } from "@/app/(app)/acciones"
import { METODOS } from "@/lib/formato"

export const CATEGORIAS_GASTO = ["Nómina", "Servicios", "Mantenimiento", "Materiales", "Renta", "Impuestos", "Otro"]

export function NuevoGasto({ escuelas, hoy }: { escuelas: { id: string; nombre: string }[]; hoy: string }) {
  return (
    <FormularioDialogo
      trigger={
        <Button className="h-9 rounded-xl">
          <PlusIcon /> Registrar gasto
        </Button>
      }
      abrirCon="nuevo"
      titulo="Registrar gasto"
      accion={registrarGasto}
      boton="Guardar gasto"
    >
      {(e) => (
        <>
          {escuelas.length > 1 ? (
            <Seleccion etiqueta="Escuela" nombre="escuela_id" error={e.escuela_id} opciones={escuelas.map((x) => ({ valor: x.id, texto: x.nombre }))} />
          ) : (
            <input type="hidden" name="escuela_id" value={escuelas[0]?.id} />
          )}
          <Campo etiqueta="Descripción" nombre="descripcion" placeholder="Recibo de luz de diciembre" error={e.descripcion} autoFocus />
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo etiqueta="Monto" nombre="monto" type="number" inputMode="decimal" step="0.01" min="0.01" error={e.monto} />
            <Campo etiqueta="Fecha" nombre="fecha" type="date" defaultValue={hoy} max={hoy} error={e.fecha} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Seleccion etiqueta="Categoría" nombre="categoria" error={e.categoria} opciones={CATEGORIAS_GASTO.map((c) => ({ valor: c, texto: c }))} />
            <Seleccion
              etiqueta="Método"
              nombre="metodo"
              defaultValue="transferencia"
              error={e.metodo}
              opciones={Object.entries(METODOS).map(([valor, texto]) => ({ valor, texto }))}
            />
          </div>
        </>
      )}
    </FormularioDialogo>
  )
}
