"use client"

import Link, { useLinkStatus } from "next/link"
import { Suspense, useState } from "react"
import { usePathname } from "next/navigation"
import { SidebarGroup, SidebarGroupContent, SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from "@/components/ui/sidebar"
import { NAVEGACION } from "./navegacion"
import { IconoChip } from "./icono"
import { cn } from "@/lib/utils"

// usePathname en rutas dinámicas (/alumnos/[id]) necesita Suspense con Cache
// Components. Mientras llega, se ve el mismo menú sin la sección activa marcada.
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
  const { setOpenMobile } = useSidebar()
  // Respuesta en el instante del clic (no al terminar de navegar): la sección se marca
  // como activa de inmediato. Se descarta en cuanto la ruta real cambia.
  const [destino, setDestino] = useState<{ href: string; desde: string } | null>(null)
  const actual = destino && destino.desde === ruta ? destino.href : ruta

  return (
    <SidebarGroup>
      <SidebarGroupContent>
        <SidebarMenu className="gap-0.5">
          {NAVEGACION.map(({ titulo, href, icono, color }) => {
            const activo = actual === href || actual.startsWith(`${href}/`)
            return (
              <SidebarMenuItem key={href}>
                <SidebarMenuButton
                  isActive={activo}
                  tooltip={titulo}
                  render={
                    <Link
                      href={href}
                      onClick={() => {
                        if (ruta !== href) setDestino({ href, desde: ruta })
                        setOpenMobile(false)
                      }}
                    />
                  }
                  className={cn(
                    "h-10 gap-3 rounded-xl px-2 text-[14px] transition-[background-color,box-shadow,color] duration-150",
                    "data-active:bg-white dark:data-active:bg-sidebar-accent data-active:font-semibold data-active:text-foreground data-active:shadow-[0_1px_2px_rgb(0_0_0/0.06),0_0_0_1px_rgb(0_0_0/0.04)]",
                    "group-data-[collapsible=icon]:size-10! group-data-[collapsible=icon]:p-2!"
                  )}
                >
                  {activo ? (
                    <IconoChip icono={icono} color={color} tamano="xs" />
                  ) : (
                    <span className="grid size-6 shrink-0 place-items-center text-sidebar-foreground/55">
                      <Glifo icono={icono} />
                    </span>
                  )}
                  <span className="flex-1 truncate">{titulo}</span>
                  <Pendiente />
                </SidebarMenuButton>
              </SidebarMenuItem>
            )
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}

function Glifo({ icono: I }: { icono: (typeof NAVEGACION)[number]["icono"] }) {
  return <I size={18} weight="fill" />
}

// Indicador discreto mientras la página destino carga (solo si tarda).
function Pendiente() {
  const { pending } = useLinkStatus()
  return (
    <span
      aria-hidden
      className={cn(
        "size-1.5 rounded-full bg-primary transition-opacity duration-200 group-data-[collapsible=icon]:hidden",
        pending ? "animate-pulse opacity-100 delay-100" : "opacity-0"
      )}
    />
  )
}
