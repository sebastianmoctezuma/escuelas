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

// grupo: el menú pone una línea fina entre grupos (como Vercel / el backoffice de Yaqui).
export type Modulo = { titulo: string; href: string; icono: Icon; color: ColorModulo; grupo: "cobranza" | "alumnos" | "operacion" }

export const NAVEGACION: Modulo[] = [
  { titulo: "Resumen", href: "/inicio", icono: SquaresFourIcon, color: "marca", grupo: "cobranza" },
  { titulo: "Colegiaturas", href: "/colegiaturas", icono: MoneyIcon, color: "verde", grupo: "cobranza" },
  { titulo: "Adeudos", href: "/adeudos", icono: WarningIcon, color: "rojo", grupo: "cobranza" },
  { titulo: "Alumnos", href: "/alumnos", icono: GraduationCapIcon, color: "indigo", grupo: "alumnos" },
  { titulo: "Becas", href: "/becas", icono: PercentIcon, color: "morado", grupo: "alumnos" },
  { titulo: "Uniformes", href: "/uniformes", icono: TShirtIcon, color: "turquesa", grupo: "operacion" },
  { titulo: "Gastos", href: "/gastos", icono: ReceiptIcon, color: "naranja", grupo: "operacion" },
]

export const modulo = (href: string) => NAVEGACION.find((m) => m.href === href)!
