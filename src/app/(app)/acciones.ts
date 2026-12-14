"use server"

import { cookies } from "next/headers"
import { refresh, updateTag } from "next/cache"
import { z } from "zod"
import { getContexto, COOKIE_ESCUELA, tagEscuela } from "@/lib/contexto"
import { createClient } from "@/lib/supabase/server"
import { datosBuscarAlumnos } from "@/lib/datos"

export type Resultado = { ok?: string; error?: string; errores?: Record<string, string>; id?: string }

const uuid = z.uuid("Elige una opción.")
const montoPositivo = z.coerce.number({ error: "Escribe un monto." }).positive("El monto debe ser mayor a 0.").max(10_000_000)
const metodo = z.enum(["efectivo", "transferencia", "tarjeta", "deposito"], { error: "Elige un método." })
const fechaIso = z.iso.date("Fecha inválida.")

function errores(issues: { path: PropertyKey[]; message: string }[]) {
  const r: Record<string, string> = {}
  for (const i of issues) r[String(i.path[0])] ??= i.message
  return r
}

// Traduce errores de Postgres a algo que la persona entienda.
function mensajeDb(error: { code?: string; message: string }) {
  if (error.code === "42501") return "No tienes permiso para hacer esto en esta escuela."
  if (error.code === "23505") return "Ese registro ya existe."
  if (error.code === "23514") return "Algún dato no es válido."
  return "No se pudo guardar. Inténtalo de nuevo."
}

const listo = (ok: string): Resultado => ({ ok, id: crypto.randomUUID() })

// ── Escuela activa ──────────────────────────────────────────────────────────
export async function cambiarEscuela(id: string) {
  const ctx = await getContexto()
  const valido = id === "todas" || ctx.escuelas.some((e) => e.id === id)
  if (!valido) return
  const store = await cookies()
  store.set(COOKIE_ESCUELA, id, { path: "/", httpOnly: true, sameSite: "lax", maxAge: 60 * 60 * 24 * 365 })
  refresh()
}

// ── Pagos ───────────────────────────────────────────────────────────────────
const pagoSchema = z.object({
  cargo_id: uuid,
  monto: montoPositivo,
  metodo,
  fecha: fechaIso,
  referencia: z.string().trim().max(120).optional(),
})

export async function registrarPago(_: Resultado, formData: FormData): Promise<Resultado> {
  const parsed = pagoSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { errores: errores(parsed.error.issues) }
  const supabase = await createClient()

  const { data: cargo } = await supabase
    .from("v_cargos")
    .select("id, escuela_id, alumno_id, saldo")
    .eq("id", parsed.data.cargo_id)
    .single()
  if (!cargo?.id || !cargo.escuela_id || !cargo.alumno_id) return { error: "No encontramos ese cargo." }
  if (parsed.data.monto > Number(cargo.saldo) + 0.001) {
    return { errores: { monto: `El saldo de este cargo es de $${Number(cargo.saldo).toLocaleString("es-MX")}.` } }
  }

  const { error } = await supabase.from("pagos").insert({
    cargo_id: cargo.id,
    escuela_id: cargo.escuela_id,
    alumno_id: cargo.alumno_id,
    monto: parsed.data.monto,
    metodo: parsed.data.metodo,
    fecha: parsed.data.fecha,
    referencia: parsed.data.referencia || null,
  })
  if (error) return { error: mensajeDb(error) }
  updateTag(tagEscuela(cargo.escuela_id))
  return listo("Pago registrado.")
}

// ── Alumnos ─────────────────────────────────────────────────────────────────
const alumnoSchema = z.object({
  escuela_id: uuid,
  nombre: z.string().trim().min(1, "Escribe el nombre.").max(80),
  apellidos: z.string().trim().min(1, "Escribe los apellidos.").max(120),
  nivel: z.string().trim().min(1, "Elige el nivel."),
  grado: z.string().trim().min(1, "Escribe el grado.").max(20),
  grupo: z.string().trim().max(10).optional(),
  tutor_nombre: z.string().trim().max(120).optional(),
  tutor_telefono: z.string().trim().max(20).optional(),
  tutor_correo: z.union([z.literal(""), z.email("Correo inválido.")]).optional(),
})

export async function crearAlumno(_: Resultado, formData: FormData): Promise<Resultado> {
  const parsed = alumnoSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { errores: errores(parsed.error.issues) }
  const supabase = await createClient()
  const d = parsed.data

  const { data: alumno, error } = await supabase
    .from("alumnos")
    .insert({ ...d, grupo: d.grupo || null, tutor_correo: d.tutor_correo || null })
    .select("id")
    .single()
  if (error || !alumno) return { error: error ? mensajeDb(error) : "No se pudo guardar." }

  // Inscripción + colegiaturas del ciclo activo según la tarifa del nivel.
  const { error: errorCargos } = await supabase.rpc("generar_cargos", { p_alumno: alumno.id })
  updateTag(tagEscuela(d.escuela_id))
  if (errorCargos) {
    return { ok: "Alumno guardado, pero no se generaron sus cobros: revisa que el nivel tenga tarifa.", id: alumno.id }
  }
  return { ...listo("Alumno inscrito. Ya tiene sus colegiaturas del ciclo."), id: alumno.id }
}

// ── Becas ───────────────────────────────────────────────────────────────────
const becaSchema = z
  .object({
    alumno_id: uuid,
    tipo: z.enum(["porcentaje", "monto"]),
    valor: montoPositivo,
    motivo: z.string().trim().max(120).optional(),
    aplica_inscripcion: z.literal("on").optional(),
  })
  .refine((d) => d.tipo !== "porcentaje" || d.valor <= 100, { path: ["valor"], message: "Máximo 100 %." })

export async function asignarBeca(_: Resultado, formData: FormData): Promise<Resultado> {
  const parsed = becaSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { errores: errores(parsed.error.issues) }
  const supabase = await createClient()

  const { data: alumno } = await supabase.from("alumnos").select("id, escuela_id").eq("id", parsed.data.alumno_id).single()
  if (!alumno) return { error: "No encontramos al alumno." }
  const { data: ciclo } = await supabase
    .from("ciclos")
    .select("id")
    .eq("escuela_id", alumno.escuela_id)
    .eq("activo", true)
    .single()
  if (!ciclo) return { error: "La escuela no tiene un ciclo activo." }

  const { error } = await supabase.from("becas").upsert(
    {
      alumno_id: alumno.id,
      escuela_id: alumno.escuela_id,
      ciclo_id: ciclo.id,
      tipo: parsed.data.tipo,
      valor: parsed.data.valor,
      motivo: parsed.data.motivo || null,
      aplica_inscripcion: parsed.data.aplica_inscripcion === "on",
    },
    { onConflict: "alumno_id,ciclo_id" }
  )
  if (error) return { error: mensajeDb(error) }
  updateTag(tagEscuela(alumno.escuela_id))
  return listo("Beca guardada. Ya se refleja en sus colegiaturas.")
}

export async function quitarBeca(becaId: string): Promise<Resultado> {
  const supabase = await createClient()
  const { data: borrada, error } = await supabase.from("becas").delete().eq("id", becaId).select("escuela_id").maybeSingle()
  if (error) return { error: mensajeDb(error) }
  if (!borrada) return { error: "No tienes permiso para retirar esta beca." }
  updateTag(tagEscuela(borrada.escuela_id))
  return listo("Beca retirada.")
}

// ── Gastos ──────────────────────────────────────────────────────────────────
const gastoSchema = z.object({
  escuela_id: uuid,
  categoria: z.string().trim().min(1, "Elige una categoría.").max(60),
  descripcion: z.string().trim().min(1, "Describe el gasto.").max(200),
  monto: montoPositivo,
  fecha: fechaIso,
  metodo,
})

export async function registrarGasto(_: Resultado, formData: FormData): Promise<Resultado> {
  const parsed = gastoSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { errores: errores(parsed.error.issues) }
  const supabase = await createClient()
  const { error } = await supabase.from("gastos").insert(parsed.data)
  if (error) return { error: mensajeDb(error) }
  updateTag(tagEscuela(parsed.data.escuela_id))
  return listo("Gasto registrado.")
}

// ── Uniformes ───────────────────────────────────────────────────────────────
export async function ajustarExistencia(uniformeId: string, delta: number): Promise<Resultado> {
  if (!Number.isInteger(delta) || Math.abs(delta) > 1000) return { error: "Cantidad inválida." }
  const supabase = await createClient()
  // Atómico en Postgres: existencia = existencia + delta.
  const { data, error } = await supabase.rpc("ajustar_existencia", { p_uniforme: uniformeId, p_delta: delta })
  if (error?.code === "23514") return { error: "No hay suficientes piezas." }
  if (error) return { error: mensajeDb(error) }
  if (data === null) return { error: "No encontramos esa prenda o no tienes permiso." }
  const { data: u } = await supabase.from("uniformes").select("escuela_id").eq("id", uniformeId).single()
  if (u) updateTag(tagEscuela(u.escuela_id))
  return listo("Inventario actualizado.")
}

// Fijar la existencia exacta (conteo físico, pedido que llegó): se escribe el número.
export async function fijarExistencia(uniformeId: string, existencia: number): Promise<Resultado> {
  if (!Number.isInteger(existencia) || existencia < 0 || existencia > 100_000) return { error: "Escribe una cantidad válida." }
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("uniformes")
    .update({ existencia })
    .eq("id", uniformeId)
    .select("escuela_id")
    .maybeSingle()
  if (error) return { error: mensajeDb(error) }
  if (!data) return { error: "No encontramos esa prenda o no tienes permiso." }
  updateTag(tagEscuela(data.escuela_id))
  return listo("Inventario actualizado.")
}

// Precio de una prenda en una escuela: aplica a todas sus tallas.
const precioSchema = z.object({
  escuela_id: uuid,
  prenda: z.string().trim().min(1).max(60),
  precio: z.coerce.number({ error: "Escribe un precio." }).min(0, "El precio no puede ser negativo.").max(1_000_000),
})

export async function actualizarPrecioPrenda(escuelaId: string, prenda: string, precio: number): Promise<Resultado> {
  const parsed = precioSchema.safeParse({ escuela_id: escuelaId, prenda, precio })
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Precio inválido." }
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("uniformes")
    .update({ precio: parsed.data.precio })
    .eq("escuela_id", parsed.data.escuela_id)
    .eq("prenda", parsed.data.prenda)
    .select("id")
  if (error) return { error: mensajeDb(error) }
  if (!data?.length) return { error: "No tienes permiso para cambiar precios en esta escuela." }
  updateTag(tagEscuela(parsed.data.escuela_id))
  return listo(`Precio de ${parsed.data.prenda} actualizado.`)
}

// ── Búsqueda rápida (⌘K) ────────────────────────────────────────────────────
export async function buscarRapido(q: string) {
  return datosBuscarAlumnos(String(q ?? "").slice(0, 80))
}
