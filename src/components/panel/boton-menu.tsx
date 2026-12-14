"use client"

import { SidebarSimpleIcon } from "@phosphor-icons/react/ssr"
import { useSidebar } from "@/components/ui/sidebar"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

// Botón para encoger/expandir el panel (en celular abre el cajón). Ícono sólido como
// el resto del panel; el tooltip enseña el atajo (⇧⌘S).
export function BotonMenu() {
  const { toggleSidebar, state, isMobile, openMobile } = useSidebar()
  const abierto = isMobile ? openMobile : state === "expanded"
  const texto = isMobile ? "Abrir menú" : abierto ? "Ocultar menú" : "Mostrar menú"
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <button
            type="button"
            onClick={toggleSidebar}
            aria-label={texto}
            aria-expanded={abierto}
            aria-keyshortcuts="Shift+Meta+S Shift+Control+S"
            className="grid size-9 shrink-0 place-items-center rounded-xl text-muted-foreground transition-[background-color,color,transform] duration-150 hover:bg-black/[0.05] hover:text-foreground active:scale-[0.94]"
          />
        }
      >
        <SidebarSimpleIcon weight="fill" className="size-5" aria-hidden />
      </TooltipTrigger>
      <TooltipContent side="bottom">
        {texto} {!isMobile && <span className="ml-1 opacity-60">⇧⌘S</span>}
      </TooltipContent>
    </Tooltip>
  )
}
