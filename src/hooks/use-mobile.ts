import * as React from "react"

const MOBILE_BREAKPOINT = 768
const consulta = `(max-width: ${MOBILE_BREAKPOINT - 1}px)`

// Suscripción a matchMedia con useSyncExternalStore: sin setState dentro de un
// efecto y sin parpadeo al hidratar (en el servidor se asume escritorio).
function suscribir(alCambiar: () => void) {
  const mql = window.matchMedia(consulta)
  mql.addEventListener("change", alCambiar)
  return () => mql.removeEventListener("change", alCambiar)
}

export function useIsMobile() {
  return React.useSyncExternalStore(
    suscribir,
    () => window.matchMedia(consulta).matches,
    () => false
  )
}
