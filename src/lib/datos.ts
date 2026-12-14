import "server-only"
import { cacheLife, cacheTag } from "next/cache"
import { supabaseServicio } from "@/lib/supabase/admin"
import { getContexto, tagEscuela } from "@/lib/contexto"
import { hoyMx } from "@/lib/formato"
import { terminos } from "@/lib/consultas"

// ════════════════════════════════════════════════════════════════════════════
// Capa de datos del panel, con caché del servidor.
//
// Patrón (de la guía de Next "authentication with Cache Components"):
//   función exportada  → getContexto() decide QUÉ escuelas puede ver el usuario
//   función interna    → "use cache", sin exportar, consulta solo esas escuelas
//
// Las internas usan el cliente de servicio (sin RLS) para que el caché se comparta
// entre todos los usuarios de una misma escuela: 5 cajeras de Norte leen la misma
// entrada. Por eso NO se exportan: la única forma de llegar es con escuelas ya
// validadas. Cada entrada lleva la etiqueta `escuela:<id>` y las Server Actions la
// invalidan (updateTag) al escribir: quien guarda ve su cambio en el acto.
//
// `hoy` va como argumento donde el resultado depende de la fecha (estados vencido /
// pendiente): al cambiar el día cambia la llave y no se sirve el estado de ayer.
// ════════════════════════════════════════════════════════════════════════════

const VIDA = { stale: 30, revalidate: 900, expire: 86_400 } as const

function etiquetar(ids: string[]) {
  cacheTag(...ids.map(tagEscuela))
  cacheLife(VIDA)
}

const db = () => supabaseServicio()

const sumarMeses = (iso: string, n: number) => {
  const [a, m] = iso.split("-").map(Number)
  return new Date(Date.UTC(a, m - 1 + n, 1)).toISOString().slice(0, 10)
}

// ── Resumen ─────────────────────────────────────────────────────────────────
export async function datosResumen() {
  const ctx = await getContexto()
  return resumen(ctx.ids, hoyMx())
}

async function resumen(ids: string[], hoy: string) {
  "use cache"
  etiquetar(ids)
  const mesActual = `${hoy.slice(0, 7)}-01`
  const mesAnterior = sumarMeses(mesActual, -1)
  const dia = Number(hoy.slice(8, 10))
  const [ap, mp] = mesAnterior.split("-").map(Number)
  const corte = [new Date(Date.UTC(ap, mp - 1, dia + 1)).toISOString().slice(0, 10), mesActual].sort()[0]

  const { data: ciclos } = await db().from("ciclos").select("inicio, meses, nombre").in("escuela_id", ids).eq("activo", true)
  const inicioCiclo = ciclos?.map((c) => c.inicio).sort()[0] ?? mesActual
  const finCiclo = ciclos?.map((c) => sumarMeses(c.inicio, c.meses - 1)).sort().at(-1) ?? mesActual

  const [mensual, porEscuela, pagosAntes, gastosAntes, colegiaturas, deudores] = await Promise.all([
    db().rpc("resumen_mensual", { p_escuelas: ids, p_desde: inicioCiclo, p_hasta: finCiclo }),
    db().rpc("resumen_escuelas", { p_escuelas: ids, p_mes: hoy }),
    db().from("pagos").select("monto").in("escuela_id", ids).gte("fecha", mesAnterior).lt("fecha", corte),
    db().from("gastos").select("monto").in("escuela_id", ids).gte("fecha", mesAnterior).lt("fecha", corte),
    db().from("v_cargos").select("total, saldo, estado").in("escuela_id", ids).eq("concepto", "colegiatura").eq("periodo", mesActual),
    db()
      .from("v_saldos_alumno")
      .select("alumno_id, nombre, apellidos, grado, nivel, vencido")
      .in("escuela_id", ids)
      .eq("activo", true)
      .gt("vencido", 0)
      .order("vencido", { ascending: false })
      .limit(6),
  ])

  return {
    hoy,
    dia,
    mesActual,
    mesAnterior,
    ciclo: ciclos?.[0]?.nombre ?? "",
    mensual: (mensual.data ?? []).map((m) => ({ mes: m.mes, ingresos: Number(m.ingresos), gastos: Number(m.gastos) })),
    porEscuela: (porEscuela.data ?? []).map((e) => ({
      escuelaId: e.escuela_id,
      alumnos: Number(e.alumnos),
      cobrado: Number(e.cobrado_mes),
      gastos: Number(e.gastos_mes),
      vencido: Number(e.vencido),
      conAdeudo: Number(e.alumnos_con_adeudo),
    })),
    antes: {
      cobrado: (pagosAntes.data ?? []).reduce((t, p) => t + Number(p.monto), 0),
      gastos: (gastosAntes.data ?? []).reduce((t, g) => t + Number(g.monto), 0),
    },
    colegiaturasMes: (colegiaturas.data ?? []).map((c) => ({ total: Number(c.total), saldo: Number(c.saldo), estado: c.estado })),
    deudores: deudores.data ?? [],
  }
}

// ── Alumnos ─────────────────────────────────────────────────────────────────
export async function datosAlumnos(q: string, nivel: string) {
  const ctx = await getContexto()
  return alumnos(ctx.ids, q, nivel, hoyMx())
}

async function alumnos(ids: string[], q: string, nivel: string, hoy: string) {
  "use cache"
  etiquetar(ids)
  void hoy
  let consulta = db()
    .from("v_saldos_alumno")
    .select("alumno_id, escuela_id, nombre, apellidos, nivel, grado, grupo, tutor_nombre, vencido, cargos_vencidos")
    .in("escuela_id", ids)
    .eq("activo", true)
    .order("apellidos")
    .order("nombre")
    .limit(300)
  // Cada palabra debe aparecer (columna normalizada con índice de trigramas).
  for (const t of terminos(q)) consulta = consulta.ilike("busqueda", `%${t}%`)
  if (nivel) consulta = consulta.eq("nivel", nivel)
  const { data: lista } = await consulta
  const alumnoIds = (lista ?? []).map((a) => a.alumno_id!)
  const { data: becas } = alumnoIds.length
    ? await db().from("becas").select("alumno_id, tipo, valor").in("alumno_id", alumnoIds)
    : { data: [] }
  return { lista: lista ?? [], becas: becas ?? [] }
}

export async function datosCabeceraAlumnos() {
  const ctx = await getContexto()
  const escribibles = ctx.escribibles.map((e) => e.id)
  const r = await cabeceraAlumnos(ctx.ids, escribibles)
  return { ...r, ctx }
}

async function cabeceraAlumnos(ids: string[], escribibles: string[]) {
  "use cache"
  etiquetar(ids)
  const [{ count }, { data: tarifas }] = await Promise.all([
    db().from("alumnos").select("id", { count: "exact", head: true }).in("escuela_id", ids).eq("activo", true),
    escribibles.length
      ? db().from("tarifas").select("escuela_id, nivel, ciclos!inner(activo)").in("escuela_id", escribibles).eq("ciclos.activo", true).order("nivel")
      : Promise.resolve({ data: [] as { escuela_id: string; nivel: string }[] }),
  ])
  const niveles: Record<string, string[]> = {}
  for (const t of tarifas ?? []) (niveles[t.escuela_id] ??= []).push(t.nivel)
  return { total: count ?? 0, niveles }
}

// ── Estado de cuenta de un alumno ───────────────────────────────────────────
// Aquí el id viene de la URL: primero se lee (en caché) y luego se verifica que la
// escuela del alumno sea del usuario. Si no, se responde como si no existiera.
export async function datosEstadoDeCuenta(alumnoId: string) {
  const ctx = await getContexto()
  const r = await estadoDeCuenta(alumnoId, hoyMx())
  if (!r || !ctx.esMiembro(r.alumno.escuela_id)) return null
  return { ...r, ctx }
}

async function estadoDeCuenta(alumnoId: string, hoy: string) {
  "use cache"
  void hoy
  cacheLife(VIDA)
  const { data: alumno } = await db().from("alumnos").select("*").eq("id", alumnoId).maybeSingle()
  if (!alumno) return null
  cacheTag(tagEscuela(alumno.escuela_id))
  const [{ data: cargos }, { data: pagos }, { data: beca }] = await Promise.all([
    db().from("v_cargos").select("*").eq("alumno_id", alumnoId).order("vence"),
    db().from("pagos").select("id, monto, metodo, fecha, referencia, cargo_id").eq("alumno_id", alumnoId).order("fecha", { ascending: false }),
    db().from("becas").select("tipo, valor, motivo, aplica_inscripcion").eq("alumno_id", alumnoId).maybeSingle(),
  ])
  return { alumno, cargos: cargos ?? [], pagos: pagos ?? [], beca }
}

// ── Colegiaturas ────────────────────────────────────────────────────────────
export async function datosColegiaturas(q: string, nivel: string) {
  const ctx = await getContexto()
  return { ...(await colegiaturas(ctx.ids, q, nivel, hoyMx())), ctx }
}

async function colegiaturas(ids: string[], q: string, nivel: string, hoy: string) {
  "use cache"
  etiquetar(ids)
  void hoy
  let consulta = db()
    .from("alumnos")
    .select("id, escuela_id, nombre, apellidos, grado, nivel")
    .in("escuela_id", ids)
    .eq("activo", true)
    .order("apellidos")
    .limit(300)
  // Cada palabra debe aparecer (columna normalizada con índice de trigramas).
  for (const t of terminos(q)) consulta = consulta.ilike("busqueda", `%${t}%`)
  if (nivel) consulta = consulta.eq("nivel", nivel)
  const { data: lista } = await consulta
  if (!lista?.length) return { alumnos: [], cargos: [] }
  const { data: cargos } = await db()
    .from("v_cargos")
    .select("id, alumno_id, periodo, estado, saldo, total")
    .eq("concepto", "colegiatura")
    .in("alumno_id", lista.map((a) => a.id))
  return { alumnos: lista, cargos: cargos ?? [] }
}

// ── Adeudos ─────────────────────────────────────────────────────────────────
export async function datosAdeudos(q: string, nivel: string) {
  const ctx = await getContexto()
  return { lista: await adeudos(ctx.ids, q, nivel, hoyMx()), ctx }
}

async function adeudos(ids: string[], q: string, nivel: string, hoy: string) {
  "use cache"
  etiquetar(ids)
  void hoy
  let consulta = db()
    .from("v_saldos_alumno")
    .select("alumno_id, escuela_id, nombre, apellidos, nivel, grado, grupo, tutor_nombre, tutor_telefono, vencido, cargos_vencidos, vencido_desde")
    .in("escuela_id", ids)
    .eq("activo", true)
    .gt("vencido", 0)
    .order("vencido", { ascending: false })
    .limit(300)
  // Cada palabra debe aparecer (columna normalizada con índice de trigramas).
  for (const t of terminos(q)) consulta = consulta.ilike("busqueda", `%${t}%`)
  if (nivel) consulta = consulta.eq("nivel", nivel)
  const { data } = await consulta
  return data ?? []
}

// ── Becas ───────────────────────────────────────────────────────────────────
export async function datosBecas() {
  const ctx = await getContexto()
  return { ...(await becas(ctx.ids)), ctx }
}

async function becas(ids: string[]) {
  "use cache"
  etiquetar(ids)
  const { data: lista } = await db()
    .from("becas")
    .select("id, escuela_id, alumno_id, tipo, valor, motivo, aplica_inscripcion, alumnos(nombre, apellidos, grado, nivel)")
    .in("escuela_id", ids)
    .order("valor", { ascending: false })
  const { data: descuentos } = lista?.length
    ? await db().from("v_cargos").select("alumno_id, descuento").in("alumno_id", lista.map((b) => b.alumno_id)).gt("descuento", 0)
    : { data: [] }
  const porAlumno: Record<string, number> = {}
  for (const d of descuentos ?? []) porAlumno[d.alumno_id!] = (porAlumno[d.alumno_id!] ?? 0) + Number(d.descuento)
  return { lista: lista ?? [], descuentos: porAlumno }
}

// ── Uniformes ───────────────────────────────────────────────────────────────
export async function datosUniformes() {
  const ctx = await getContexto()
  return { lista: await uniformes(ctx.ids), ctx }
}

async function uniformes(ids: string[]) {
  "use cache"
  etiquetar(ids)
  const { data } = await db()
    .from("uniformes")
    .select("id, escuela_id, prenda, talla, precio, existencia, minimo")
    .in("escuela_id", ids)
    .order("prenda")
  return data ?? []
}

// ── Gastos ──────────────────────────────────────────────────────────────────
export async function datosGastos(ym: string) {
  const ctx = await getContexto()
  return { ...(await gastos(ctx.ids, ym)), ctx }
}

async function gastos(ids: string[], ym: string) {
  "use cache"
  etiquetar(ids)
  const desde = `${ym}-01`
  const hasta = sumarMeses(desde, 1)
  const [{ data: lista }, { data: anterior }] = await Promise.all([
    db()
      .from("gastos")
      .select("id, escuela_id, categoria, descripcion, monto, fecha, metodo")
      .in("escuela_id", ids)
      .gte("fecha", desde)
      .lt("fecha", hasta)
      .order("fecha", { ascending: false }),
    db().from("gastos").select("monto").in("escuela_id", ids).gte("fecha", sumarMeses(desde, -1)).lt("fecha", desde),
  ])
  return { lista: lista ?? [], totalAnterior: (anterior ?? []).reduce((t, g) => t + Number(g.monto), 0) }
}

// ── Búsqueda rápida (⌘K) ────────────────────────────────────────────────────
// Busca en TODAS las escuelas del usuario (no solo la elegida): desde la búsqueda
// rápida se puede saltar a un alumno de otra escuela.
export async function datosBuscarAlumnos(q: string) {
  const ctx = await getContexto()
  const ids = ctx.escuelas.map((e) => e.id).sort()
  if (!terminos(q).length || !ids.length) return []
  const filas = await buscarAlumnos(ids, terminos(q).join(" "))
  return filas.map((a) => ({ ...a, escuela: ctx.nombreEscuela(a.escuela_id) }))
}

async function buscarAlumnos(ids: string[], q: string) {
  "use cache"
  etiquetar(ids)
  let consulta = db()
    .from("alumnos")
    .select("id, escuela_id, nombre, apellidos, grado, nivel")
    .in("escuela_id", ids)
    .eq("activo", true)
    .order("apellidos")
    .limit(8)
  for (const t of terminos(q)) consulta = consulta.ilike("busqueda", `%${t}%`)
  const { data } = await consulta
  return data ?? []
}
