// Normaliza como `public.normalizar` en Postgres: minúsculas y sin acentos.
export const normalizar = (t: string) =>
  t
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()

// Búsqueda → palabras. Cada palabra debe aparecer (en cualquier orden) en el nombre,
// apellidos, tutor, nivel, grado o grupo: "sofia cruz", "cruz sofía" y "3° secundaria"
// funcionan. Se quitan comodines de ilike (% _) y caracteres que rompen el filtro.
export function terminos(q: string | undefined) {
  return normalizar(q ?? "")
    .replace(/[%_*\\,()]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 5)
    .map((t) => t.slice(0, 30))
}

// Llave estable para el caché: "Sofía  Cruz" y "sofia cruz" son la misma búsqueda.
export const textoBusqueda = (q: string | undefined) => terminos(q).join(" ")

export const describirBeca = (b: { tipo: "porcentaje" | "monto"; valor: number }) =>
  b.tipo === "porcentaje" ? `${Number(b.valor)} %` : `$${Number(b.valor).toLocaleString("es-MX")}`
