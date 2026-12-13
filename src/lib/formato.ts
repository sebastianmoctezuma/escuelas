// Formatos en español de México. Los montos llegan de Postgres como number (numeric).

const mxn = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 })
const mxnExacto = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", minimumFractionDigits: 2 })
const compacto = new Intl.NumberFormat("es-MX", { notation: "compact", maximumFractionDigits: 1 })

export const dinero = (n: number | null | undefined) => mxn.format(Number(n ?? 0))
export const dineroExacto = (n: number | null | undefined) => mxnExacto.format(Number(n ?? 0))
export const dineroCompacto = (n: number) => `$${compacto.format(n)}`

// Las fechas de Postgres (date) vienen como "YYYY-MM-DD": se leen en UTC para que no
// se recorran un día por la zona horaria.
const aFecha = (iso: string) => new Date(`${iso.slice(0, 10)}T12:00:00Z`)

export const fecha = (iso: string) =>
  new Intl.DateTimeFormat("es-MX", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(aFecha(iso))
export const fechaCorta = (iso: string) =>
  new Intl.DateTimeFormat("es-MX", { day: "numeric", month: "short", timeZone: "UTC" }).format(aFecha(iso))
export const mes = (iso: string) =>
  new Intl.DateTimeFormat("es-MX", { month: "long", timeZone: "UTC" }).format(aFecha(iso))
export const mesCorto = (iso: string) =>
  new Intl.DateTimeFormat("es-MX", { month: "short", timeZone: "UTC" }).format(aFecha(iso)).replace(".", "")
export const capitalizar = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
export const mesAnio = (iso: string) =>
  capitalizar(new Intl.DateTimeFormat("es-MX", { month: "long", year: "numeric", timeZone: "UTC" }).format(aFecha(iso)))

// Hoy en la Ciudad de México como "YYYY-MM-DD". Llamar solo después de leer datos de
// la request (cookies/sesión): con Cache Components la hora es un valor "inestable".
export function hoyMx() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Mexico_City" }).format(new Date())
}
export const inicioDeMes = (iso: string) => `${iso.slice(0, 7)}-01`

export const METODOS = {
  efectivo: "Efectivo",
  transferencia: "Transferencia",
  tarjeta: "Tarjeta",
  deposito: "Depósito",
} as const

export const ROLES = { dueno: "Dueño", admin: "Administrador", cajero: "Cajero", consulta: "Solo consulta" } as const

export const nombreCompleto = (a: { nombre: string; apellidos: string }) => `${a.nombre} ${a.apellidos}`
