"use client"

import { useOptimistic, useTransition } from "react"
import { CheckIcon, ChevronsUpDownIcon, Loader2Icon, SchoolIcon } from "@/components/iconos"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar"
import { cambiarEscuela } from "@/app/(app)/acciones"
import { ROLES } from "@/lib/formato"
import type { EscuelaDelUsuario } from "@/lib/contexto"

// Cambia la escuela activa. Optimista: el nombre cambia al instante y los datos llegan
// en el mismo viaje al servidor (la acción escribe la cookie y refresca la ruta).
export function SelectorEscuela({ escuelas, actualId }: { escuelas: EscuelaDelUsuario[]; actualId: string | null }) {
  const [pendiente, startTransition] = useTransition()
  const [optimista, setOptimista] = useOptimistic(actualId)
  const actual = escuelas.find((e) => e.id === optimista)
  const unaSola = escuelas.length === 1

  const elegir = (id: string) =>
    startTransition(async () => {
      setOptimista(id === "todas" ? null : id)
      await cambiarEscuela(id)
    })

  const contenido = (
    <>
      <span className="grid size-8 shrink-0 place-items-center rounded-[10px] bg-white text-primary shadow-[0_1px_2px_rgb(0_0_0/0.2)]">
        {pendiente ? <Loader2Icon className="size-4 animate-spin" /> : <SchoolIcon className="size-4" />}
      </span>
      <span className="grid flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
        <span className="truncate text-sm font-semibold text-white">{actual?.nombre ?? "Todas las escuelas"}</span>
        <span className="truncate text-xs text-sidebar-foreground/60">
          {actual ? ROLES[actual.rol] : `${escuelas.length} escuelas`}
        </span>
      </span>
    </>
  )

  if (unaSola) {
    return (
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton size="lg" className="pointer-events-none">
            {contenido}
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    )
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={<SidebarMenuButton size="lg" className="data-popup-open:bg-sidebar-accent" />}
          >
            {contenido}
            <ChevronsUpDownIcon className="ml-auto size-4 text-sidebar-foreground/50 group-data-[collapsible=icon]:hidden" />
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-(--anchor-width) min-w-60" align="start">
            <DropdownMenuGroup>
              <DropdownMenuLabel className="text-xs text-muted-foreground">Ver datos de</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => elegir("todas")} className="gap-2">
                <span className="flex-1">Todas las escuelas</span>
                {optimista === null && <CheckIcon className="size-4" />}
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              {escuelas.map((e) => (
                <DropdownMenuItem key={e.id} onClick={() => elegir(e.id)} className="gap-2">
                  <span className="flex-1 truncate">{e.nombre}</span>
                  {optimista === e.id && <CheckIcon className="size-4" />}
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
