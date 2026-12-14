"use client"

import { ListIcon, SidebarSimpleIcon } from "@phosphor-icons/react/ssr"
import { useSidebar } from "@/components/ui/sidebar"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

// Como el backoffice de Yaqui:
//  - BotonCompactar vive DENTRO del panel, arriba a la derecha (solo escritorio).
//    Encogido, ocupa el lugar del selector y queda centrado en la franja de íconos.
//  - BotonMenu (☰) solo existe en celular / iPad vertical, en la barra de arriba,
//    para abrir el cajón.
export function BotonCompactar() {
  const { toggleSidebar, state } = useSidebar()
  const compacto = state === "collapsed"
  const texto = compacto ? "Mostrar menú" : "Ocultar menú"
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <button
            type="button"
            onClick={toggleSidebar}
            aria-label={texto}
            aria-expanded={!compacto}
            aria-keyshortcuts="Shift+Meta+S Shift+Control+S"
            className={cn(
              "hidden size-9 shrink-0 place-items-center rounded-xl text-sidebar-foreground/70 outline-none transition-[background-color,color,transform] duration-150 hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-sidebar-ring active:scale-[0.94] md:grid",
              compacto && "mx-auto size-11"
            )}
          />
        }
      >
        <SidebarSimpleIcon weight="fill" className="size-5" aria-hidden />
      </TooltipTrigger>
      <TooltipContent side={compacto ? "right" : "bottom"}>
        {texto} <span className="ml-1 opacity-60">⇧⌘S</span>
      </TooltipContent>
    </Tooltip>
  )
}

export function BotonMenu() {
  const { setOpenMobile, openMobile } = useSidebar()
  return (
    <button
      type="button"
      onClick={() => setOpenMobile(true)}
      aria-label="Abrir menú"
      aria-expanded={openMobile}
      className="grid size-10 shrink-0 place-items-center rounded-full text-foreground transition-[background-color,transform] duration-150 hover:bg-black/[0.05] active:scale-[0.94] md:hidden"
    >
      <ListIcon weight="bold" className="size-5" aria-hidden />
    </button>
  )
}
