import { CircleAlertIcon, CircleCheckIcon } from "@/components/iconos"
import { cn } from "@/lib/utils"

export function FormAlert({ tipo = "error", children }: { tipo?: "error" | "exito"; children: React.ReactNode }) {
  const Icono = tipo === "error" ? CircleAlertIcon : CircleCheckIcon
  return (
    <div
      role={tipo === "error" ? "alert" : "status"}
      className={cn(
        "aparecer flex items-start gap-2.5 rounded-xl px-3.5 py-3 text-sm leading-snug",
        tipo === "error"
          ? "bg-destructive/[0.07] text-destructive"
          : "bg-emerald-600/[0.08] text-emerald-800 dark:text-emerald-300"
      )}
    >
      <Icono className="mt-px size-4 shrink-0" aria-hidden />
      <div>{children}</div>
    </div>
  )
}
