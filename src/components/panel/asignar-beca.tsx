"use client"

import { useState } from "react"
import { FormularioDialogo, Campo, Seleccion } from "./formulario"
import { asignarBeca } from "@/app/(app)/acciones"

type Beca = { tipo: "porcentaje" | "monto"; valor: number; motivo: string | null; aplica_inscripcion: boolean } | null

export function AsignarBeca({
  alumnoId,
  alumno,
  beca,
  trigger,
}: {
  alumnoId: string
  alumno: string
  beca: Beca
  trigger: React.ReactElement
}) {
  const [tipo, setTipo] = useState<"porcentaje" | "monto">(beca?.tipo ?? "porcentaje")

  return (
    <FormularioDialogo
      trigger={trigger}
      titulo={beca ? "Cambiar beca" : "Asignar beca"}
      descripcion={`${alumno}. El descuento se aplica a sus colegiaturas del ciclo activo.`}
      accion={asignarBeca}
      boton="Guardar beca"
    >
      {(e) => (
        <>
          <input type="hidden" name="alumno_id" value={alumnoId} />
          <div className="grid grid-cols-2 gap-3">
            <Seleccion
              etiqueta="Tipo"
              nombre="tipo"
              value={tipo}
              onChange={(ev) => setTipo(ev.target.value as "porcentaje" | "monto")}
              opciones={[
                { valor: "porcentaje", texto: "Porcentaje" },
                { valor: "monto", texto: "Monto fijo" },
              ]}
            />
            <Campo
              etiqueta={tipo === "porcentaje" ? "Porcentaje" : "Monto por mes"}
              nombre="valor"
              type="number"
              inputMode="decimal"
              min="1"
              max={tipo === "porcentaje" ? 100 : undefined}
              defaultValue={beca?.valor}
              placeholder={tipo === "porcentaje" ? "50" : "500"}
              error={e.valor}
              autoFocus
            />
          </div>
          <Campo etiqueta="Motivo (opcional)" nombre="motivo" defaultValue={beca?.motivo ?? ""} placeholder="Excelencia académica, hermanos…" error={e.motivo} />
          <label className="flex items-center gap-2.5 text-sm">
            <input
              type="checkbox"
              name="aplica_inscripcion"
              defaultChecked={beca?.aplica_inscripcion}
              className="size-4 rounded accent-[var(--primary)]"
            />
            También descuenta la inscripción
          </label>
        </>
      )}
    </FormularioDialogo>
  )
}
