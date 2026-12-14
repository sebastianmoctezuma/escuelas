"use client"

import { FormularioDialogo, Campo, Seleccion } from "./formulario"
import { registrarPago } from "@/app/(app)/acciones"
import { dinero, METODOS } from "@/lib/formato"

export type CargoParaPago = {
  id: string
  descripcion: string
  saldo: number
  alumno: string
}

// Registrar el pago de un cargo. El monto viene lleno con el saldo (el caso común es
// pagar completo); si pagan una parte, se cambia y el cargo queda "parcial".
export function RegistrarPago({
  cargo,
  trigger,
  hoy,
  abierto,
  onAbiertoChange,
}: {
  cargo: CargoParaPago
  trigger?: React.ReactElement
  hoy: string
  abierto?: boolean
  onAbiertoChange?: (abierto: boolean) => void
}) {
  return (
    <FormularioDialogo
      trigger={trigger}
      abierto={abierto}
      onAbiertoChange={onAbiertoChange}
      titulo="Registrar pago"
      descripcion={
        <>
          {cargo.alumno} · {cargo.descripcion}. Saldo: <span className="font-medium text-foreground">{dinero(cargo.saldo)}</span>
        </>
      }
      accion={registrarPago}
      boton="Registrar pago"
      pendiente="Registrando…"
    >
      {(e) => (
        <>
          <input type="hidden" name="cargo_id" value={cargo.id} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo
              etiqueta="Monto"
              nombre="monto"
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0.01"
              max={cargo.saldo}
              defaultValue={cargo.saldo}
              error={e.monto}
              autoFocus
            />
            <Campo etiqueta="Fecha" nombre="fecha" type="date" defaultValue={hoy} max={hoy} error={e.fecha} />
          </div>
          <Seleccion
            etiqueta="Método"
            nombre="metodo"
            defaultValue="efectivo"
            error={e.metodo}
            opciones={Object.entries(METODOS).map(([valor, texto]) => ({ valor, texto }))}
          />
          <Campo etiqueta="Referencia (opcional)" nombre="referencia" placeholder="Folio, últimos 4 dígitos…" error={e.referencia} />
        </>
      )}
    </FormularioDialogo>
  )
}
