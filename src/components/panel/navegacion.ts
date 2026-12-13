import {
  GraduationCapIcon,
  MoneyIcon,
  PercentIcon,
  ReceiptIcon,
  SquaresFourIcon,
  TShirtIcon,
  WarningIcon,
} from "@phosphor-icons/react/ssr"
import type { Icon } from "@phosphor-icons/react"

// ── Jerarquía de color (sobria) ─────────────────────────────────────────────
// 1. Marca (azul tinta): íconos (glifo blanco sólido sobre azul), acciones principales
//    y lo seleccionado. Es el único color "de identidad".
// 2. Estado: verde pagado, azul parcial, gris pendiente, rojo vencido. Solo para
//    estados de cobro y tendencias; nunca decorativo.
// 3. Texto: negro para datos, gris para contexto.
export type ColorModulo = "marca" | "indigo" | "verde" | "rojo" | "morado" | "turquesa" | "naranja" | "gris"

// Todas las claves apuntan a la marca a propósito: un solo color en los íconos.
export const COLOR_MODULO: Record<ColorModulo, string> = {
  marca: "var(--primary)",
  indigo: "var(--primary)",
  verde: "var(--primary)",
  rojo: "var(--primary)",
  morado: "var(--primary)",
  turquesa: "var(--primary)",
  naranja: "var(--primary)",
  gris: "var(--primary)",
}

export type Modulo = { titulo: string; href: string; icono: Icon; color: ColorModulo }

export const NAVEGACION: Modulo[] = [
  { titulo: "Resumen", href: "/inicio", icono: SquaresFourIcon, color: "marca" },
  { titulo: "Alumnos", href: "/alumnos", icono: GraduationCapIcon, color: "indigo" },
  { titulo: "Colegiaturas", href: "/colegiaturas", icono: MoneyIcon, color: "verde" },
  { titulo: "Adeudos", href: "/adeudos", icono: WarningIcon, color: "rojo" },
  { titulo: "Becas", href: "/becas", icono: PercentIcon, color: "morado" },
  { titulo: "Uniformes", href: "/uniformes", icono: TShirtIcon, color: "turquesa" },
  { titulo: "Gastos", href: "/gastos", icono: ReceiptIcon, color: "naranja" },
]

export const modulo = (href: string) => NAVEGACION.find((m) => m.href === href)!
