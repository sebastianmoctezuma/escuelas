import { Suspense } from "react"
import { getContexto } from "@/lib/contexto"
import { Migas } from "@/components/panel/migas"
import { BusquedaRapida } from "@/components/panel/busqueda-rapida"
import { MenuPrincipal } from "@/components/panel/menu-principal"
import { MenuUsuario } from "@/components/panel/menu-usuario"
import { SelectorEscuela } from "@/components/panel/selector-escuela"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarInset,
  SidebarMenuSkeleton,
  SidebarProvider,
  SidebarRail,
} from "@/components/ui/sidebar"
import { BotonCompactar, BotonMenu } from "@/components/panel/boton-menu"

// Cascarón del panel. Lo estático (menú, barra) se prerenderiza; lo que depende del
// usuario (escuelas, nombre) llega en streaming dentro de Suspense.
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider className="bg-[#f4f5f7] dark:bg-background">
      {/* Panel azul de altura completa, pegado al borde; la sombra hacia la derecha lo
          deja por encima del contenido sin despegarlo. */}
      <Sidebar
        variant="sidebar"
        collapsible="icon"
        className="border-r-0 shadow-[1px_0_0_rgb(0_0_0/0.08),8px_0_28px_-12px_oklch(0.31_0.085_258/0.45)]"
      >
        <SidebarHeader>
          {/* Selector de escuela + botón para encoger (como Yaqui). Encogido, el selector
              se oculta y el botón queda en su lugar, centrado en la franja. */}
          <div className="flex items-center gap-1">
            <div className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
              <Suspense fallback={<SidebarMenuSkeleton showIcon className="h-12" />}>
                <Selector />
              </Suspense>
            </div>
            <BotonCompactar />
          </div>
        </SidebarHeader>
        <SidebarContent>
          <MenuPrincipal />
        </SidebarContent>
        <SidebarFooter>
          <Suspense fallback={<SidebarMenuSkeleton showIcon className="h-12" />}>
            <Usuario />
          </Suspense>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset className="min-w-0 bg-transparent">
        {/* Barra superior translúcida: el contenido se desliza por debajo. */}
        {/* Barra superior translúcida, alineada con el contenido (mismo ancho y margen). */}
        <header className="sticky top-0 z-20 shrink-0 border-b border-black/[0.05] bg-[#f4f5f7]/80 backdrop-blur-xl backdrop-saturate-150 dark:bg-background/80">
          <div className="mx-auto flex h-14 w-full max-w-7xl items-center gap-2 px-4 sm:px-8">
            <div className="flex min-w-0 items-center gap-1.5 max-md:-ml-2">
              <BotonMenu />
              <Migas />
            </div>
            <div className="ml-auto shrink-0">
              <Suspense fallback={<div className="h-9 w-9 rounded-xl bg-black/[0.045] sm:w-56" />}>
                <Buscador />
              </Suspense>
            </div>
          </div>
        </header>
        <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-8 sm:py-8">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  )
}

async function Selector() {
  const { escuelas, actual } = await getContexto()
  return <SelectorEscuela escuelas={escuelas} actualId={actual?.id ?? null} />
}

async function Buscador() {
  const { escuelas, actual } = await getContexto()
  return <BusquedaRapida escuelas={escuelas.map((e) => ({ id: e.id, nombre: e.nombre }))} actualId={actual?.id ?? null} />
}

async function Usuario() {
  const { nombre, correo } = await getContexto()
  return <MenuUsuario nombre={nombre} correo={correo} />
}
