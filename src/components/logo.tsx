import { APP_NAME } from "@/config/app"
import { cn } from "@/lib/utils"

export function Logo({ className, invertido = false }: { className?: string; invertido?: boolean }) {
  return (
    <span className={cn("flex items-center gap-2 font-semibold tracking-tight", className)}>
      <span
        aria-hidden
        className={cn(
          "grid size-7 place-items-center rounded-md text-sm font-bold",
          invertido ? "bg-primary-foreground text-primary" : "bg-primary text-primary-foreground"
        )}
      >
        {APP_NAME.charAt(0)}
      </span>
      {APP_NAME}
    </span>
  )
}
