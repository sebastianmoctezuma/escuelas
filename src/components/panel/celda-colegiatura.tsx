import { dinero } from "@/lib/formato"

type Cargo = {
  id: string
  estado: "pagado" | "parcial" | "pendiente" | "vencido"
  saldo: number
  total: number
  alumno: string
  descripcion: string
}

// Estilos en globals.css (.cuota, .cuota-<estado>): forma + color por estado.

// Una celda de la cuadrícula (componente de servidor, sin JavaScript propio).
// Pagada: palomita. Con saldo: el monto; si se puede cobrar es un botón con sus datos
// en data-* y el diálogo único de <CobroEnTabla> lo atiende. Becas al 100 %: "Beca".
export function CeldaColegiatura({ cargo, puedeCobrar }: { cargo: Cargo; puedeCobrar: boolean }) {
  const base = `cuota cuota-${cargo.estado}`
  // Etiqueta corta: el mes ya lo anuncia el encabezado de la columna.
  const etiqueta = `${cargo.estado[0].toUpperCase()}${cargo.estado.slice(1)}${cargo.saldo > 0 ? `, debe ${dinero(cargo.saldo)}` : ""}`

  if (cargo.total <= 0) {
    return (
      <span className={base} aria-label={`${cargo.descripcion}: beca completa`}>
        Beca
      </span>
    )
  }
  if (cargo.estado === "pagado") {
    return (
      <span className={base} aria-label={etiqueta}>
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </span>
    )
  }
  const contenido = cargo.saldo >= 1000 ? `${(cargo.saldo / 1000).toFixed(1)}k` : Math.round(cargo.saldo).toString()
  if (!puedeCobrar) {
    return (
      <span className={base} aria-label={etiqueta}>
        {contenido}
      </span>
    )
  }
  return (
    <button
      type="button"
      aria-label={`Cobrar. ${etiqueta}`}
      aria-haspopup="dialog"
      data-cobrar={cargo.id}
      data-saldo={cargo.saldo}
      data-descripcion={cargo.descripcion}
      className={base}
    >
      {contenido}
    </button>
  )
}
