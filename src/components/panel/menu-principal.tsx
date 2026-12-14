"use client"

import Link, { useLinkStatus } from "next/link"
import { Fragment, Suspense, useState } from "react"
import { usePathname } from "next/navigation"
import { SidebarGroup, SidebarGroupContent, SidebarMenu, SidebarMenuItem, useSidebar } from "@/components/ui/sidebar"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { NAVEGACION } from "./navegacion"
import { cn } from "@/lib/utils"

// Menú del panel azul, con el mismo comportamiento que el backoffice de Yaqui:
//  - Activo: pastilla blanca plana (texto azul). Estable al pasar el mouse: ya estás ahí.
//  - Hover: tinte blanco tenue y el ícono hace "pop" (escala 1.2); el texto no cambia.
//  - Al tocar, la pastilla se mueve ahí al instante, aunque la página tarde.
//  - Línea fina entre grupos (cobranza · alumnos · operación).
// usePathname en rutas dinámicas necesita Suspense con Cache Components.
export function MenuPrincipal() {
  return (
    <Suspense fallback={<Menu ruta="" />}>
      <MenuConRuta />
    </Suspense>
  )
}

function MenuConRuta() {
  return <Menu ruta={usePathname()} />
}

function Menu({ ruta }: { ruta: string }) {
  const { setOpenMobile, state, isMobile } = useSidebar()
  const compacto = state === "collapsed" && !isMobile
  const [destino, setDestino] = useState<{ href: string; desde: string } | null>(null)
  const actual = destino && destino.desde === ruta ? destino.href : ruta

  return (
    <SidebarGroup className="px-2.5 py-1 group-data-[collapsible=icon]:px-0">
      <SidebarGroupContent>
        <SidebarMenu className="gap-0.5">
          {NAVEGACION.map(({ titulo, href, icono: Icono, grupo }, i) => {
            const activo = actual === href || actual.startsWith(`${href}/`)
            const otroGrupo = i > 0 && grupo !== NAVEGACION[i - 1].grupo
            const enlace = (
              <Link
                href={href}
                aria-current={activo ? "page" : undefined}
                onClick={(e) => {
                  // Cmd/Ctrl + clic abre otra pestaña: la pastilla no se mueve.
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
                  if (ruta !== href) setDestino({ href, desde: ruta })
                  setOpenMobile(false)
                }}
                className={cn(
                  "nav-enlace relative flex h-10 items-center gap-3 rounded-xl px-3 text-[14px] font-semibold whitespace-nowrap outline-none",
                  "transition-[background-color,color,box-shadow] duration-150",
                  "focus-visible:ring-2 focus-visible:ring-sidebar-ring",
                  activo
                    ? "bg-white text-primary shadow-[0_1px_2px_rgb(0_0_0/0.18),inset_0_0_0_1px_rgb(0_0_0/0.04)]"
                    : "nav-inactivo text-sidebar-foreground",
                  compacto && "mx-auto size-11 justify-center px-0"
                )}
              >
                <span className="nav-icono grid size-5 shrink-0 place-items-center">
                  <Icono size={19} weight="fill" />
                </span>
                {!compacto && <span className="flex-1 truncate">{titulo}</span>}
                <Pendiente activo={activo} compacto={compacto} />
              </Link>
            )
            return (
              <Fragment key={href}>
                {otroGrupo && <li aria-hidden className={cn("my-1.5 h-px bg-sidebar-border", compacto ? "mx-auto w-7" : "mx-3")} />}
                <SidebarMenuItem>
                  {compacto ? (
                    <Tooltip>
                      <TooltipTrigger render={enlace} />
                      <TooltipContent side="right">{titulo}</TooltipContent>
                    </Tooltip>
                  ) : (
                    enlace
                  )}
                </SidebarMenuItem>
              </Fragment>
            )
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}

// Punto discreto mientras la página destino carga (solo si tarda más de 100 ms).
function Pendiente({ activo, compacto }: { activo: boolean; compacto: boolean }) {
  const { pending } = useLinkStatus()
  return (
    <span
      aria-hidden
      className={cn(
        "size-1.5 rounded-full transition-opacity duration-200",
        activo ? "bg-primary" : "bg-white",
        compacto && "absolute top-1.5 right-1.5",
        pending ? "animate-pulse opacity-100 delay-100" : "opacity-0"
      )}
    />
  )
}
