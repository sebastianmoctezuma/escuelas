"use client"

import Link from "next/link"
import { Suspense } from "react"
import { usePathname } from "next/navigation"
import { SidebarGroup, SidebarGroupContent, SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from "@/components/ui/sidebar"
import { NAVEGACION } from "./navegacion"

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
  return (
    <SidebarGroup>
      <SidebarGroupContent>
        <SidebarMenu className="gap-0.5">
          {NAVEGACION.map(({ titulo, href, icono: Icono }) => {
            const activo = ruta === href || ruta.startsWith(`${href}/`)
            return (
              <SidebarMenuItem key={href}>
                <SidebarMenuButton
                  isActive={activo}
                  tooltip={titulo}
                  render={<Link href={href} onClick={() => setOpenMobile(false)} />}
                  className="h-9 text-[14px]"
                >
                  <Icono />
                  <span>{titulo}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            )
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}
