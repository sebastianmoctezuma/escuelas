import "server-only"
import type { getContexto } from "@/lib/contexto"

type Ctx = Awaited<ReturnType<typeof getContexto>>

// Texto de búsqueda seguro para el filtro `or` de PostgREST: comas y paréntesis rompen
// la sintaxis, y % _ * son comodines. Se reemplazan por espacios.
export const textoBusqueda = (q: string | undefined) =>
  (q ?? "")
    .replace(/[,()%_*\\]/g, " ")
    .trim()
    .slice(0, 60)

// Niveles con tarifa en el ciclo activo, por escuela (para formularios y filtros).
export async function nivelesPorEscuela(ctx: Ctx, ids = ctx.ids) {
  const { data } = await ctx.supabase
    .from("tarifas")
    .select("escuela_id, nivel, ciclos!inner(activo)")
    .in("escuela_id", ids)
    .eq("ciclos.activo", true)
    .order("nivel")
  const mapa = new Map<string, string[]>()
  for (const t of data ?? []) mapa.set(t.escuela_id, [...(mapa.get(t.escuela_id) ?? []), t.nivel])
  return mapa
}

export const describirBeca = (b: { tipo: "porcentaje" | "monto"; valor: number }) =>
  b.tipo === "porcentaje" ? `${Number(b.valor)} %` : `$${Number(b.valor).toLocaleString("es-MX")}`
