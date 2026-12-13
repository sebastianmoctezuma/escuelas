import { BanknoteIcon, GraduationCapIcon, LayoutGridIcon, PercentIcon, ReceiptIcon, ShirtIcon, TriangleAlertIcon } from "lucide-react"

export const NAVEGACION = [
  { titulo: "Resumen", href: "/inicio", icono: LayoutGridIcon },
  { titulo: "Alumnos", href: "/alumnos", icono: GraduationCapIcon },
  { titulo: "Colegiaturas", href: "/colegiaturas", icono: BanknoteIcon },
  { titulo: "Adeudos", href: "/adeudos", icono: TriangleAlertIcon },
  { titulo: "Becas", href: "/becas", icono: PercentIcon },
  { titulo: "Uniformes", href: "/uniformes", icono: ShirtIcon },
  { titulo: "Gastos", href: "/gastos", icono: ReceiptIcon },
] as const
