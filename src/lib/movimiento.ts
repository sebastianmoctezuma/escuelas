// "Negar con la cabeza" (contraseña incorrecta). WAAPI en lugar de una clase para poder
// repetirla en cada intento sin remontar el formulario. Respeta movimiento reducido.
export function negar(el: HTMLElement | null) {
  if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
  el.animate(
    [
      { transform: "translateX(0)" },
      { transform: "translateX(-8px)" },
      { transform: "translateX(7px)" },
      { transform: "translateX(-4px)" },
      { transform: "translateX(2px)" },
      { transform: "translateX(0)" },
    ],
    { duration: 420, easing: "cubic-bezier(0.23, 1, 0.32, 1)" }
  )
}
