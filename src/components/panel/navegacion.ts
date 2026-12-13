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
// 1. Íconos (glifo blanco sólido) en solo tres tonos, cada uno con significado:
//      azul de marca → neutro o positivo (cobranza, balance, alumnos)
//      rojo          → fuga que pide acción (vencido, adeudos)
//      gris pizarra  → salida normal de operación (gastos)
// 2. Estado: verde pagado, azul parcial, gris pendiente, rojo vencido. Solo para
//    estados de cobro y tendencias; nunca decorativo.
// 3. Texto: negro para datos, gris para contexto.
export type ColorModulo = "marca" | "indigo" | "verde" | "rojo" | "morado" | "turquesa" | "naranja" | "gris"

// Las claves de identidad (indigo, verde…) apuntan a la marca a propósito.
// Solo "rojo" (fuga) y "naranja"/"gris" (salida normal) cambian de tono.
const FUGA = "oklch(0.58 0.2 25)"
const SALIDA = "oklch(0.52 0.025 255)"
export const COLOR_MODULO: Record<ColorModulo, string> = {
  marca: "var(--primary)",
  indigo: "var(--primary)",
  verde: "var(--primary)",
  morado: "var(--primary)",
  turquesa: "var(--primary)",
  rojo: FUGA,
  naranja: SALIDA,
  gris: SALIDA,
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
