// Texto de búsqueda seguro para el filtro `or` de PostgREST: comas y paréntesis rompen
// la sintaxis, y % _ * son comodines. Se reemplazan por espacios.
export const textoBusqueda = (q: string | undefined) =>
  (q ?? "")
    .replace(/[,()%_*\\]/g, " ")
    .trim()
    .slice(0, 60)

export const describirBeca = (b: { tipo: "porcentaje" | "monto"; valor: number }) =>
  b.tipo === "porcentaje" ? `${Number(b.valor)} %` : `$${Number(b.valor).toLocaleString("es-MX")}`
