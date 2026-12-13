import { CircleAlertIcon, CircleCheckIcon } from "lucide-react"
import { cn } from "@/lib/utils"

export function FormAlert({ tipo = "error", children }: { tipo?: "error" | "exito"; children: React.ReactNode }) {
  const Icono = tipo === "error" ? CircleAlertIcon : CircleCheckIcon
  return (
    <div
      role={tipo === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2.5 rounded-lg border px-3 py-2.5 text-sm",
        tipo === "error"
          ? "border-destructive/30 bg-destructive/5 text-destructive"
          : "border-emerald-600/30 bg-emerald-600/5 text-emerald-800 dark:text-emerald-300"
      )}
    >
      <Icono className="mt-0.5 size-4 shrink-0" aria-hidden />
      <div>{children}</div>
    </div>
  )
}
