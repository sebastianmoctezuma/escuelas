import "server-only"
import { cache } from "react"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { cacheLife, cacheTag } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import { supabaseServicio } from "@/lib/supabase/admin"
import type { Database } from "@/lib/supabase/database.types"

export const COOKIE_ESCUELA = "escuela"
export type Rol = Database["public"]["Enums"]["rol_escuela"]
export type EscuelaDelUsuario = { id: string; nombre: string; nombre_corto: string | null; rol: Rol }

export const tagUsuario = (id: string) => `usuario:${id}`
export const tagEscuela = (id: string) => `escuela:${id}`

// Membresías y nombre del usuario, en caché del servidor por usuario. Se invalida con
// updateTag(tagUsuario(id)) al cambiar sus accesos. Sin exportar: solo se llega aquí
// con el id ya verificado desde el token.
async function membresiasDe(usuarioId: string) {
  "use cache"
  cacheTag(tagUsuario(usuarioId))
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 })

  const db = supabaseServicio()
  const [{ data: membresias }, { data: perfil }] = await Promise.all([
    db.from("membresias").select("rol, escuelas!inner(id, nombre, nombre_corto)").eq("usuario_id", usuarioId),
    db.from("perfiles").select("nombre").eq("id", usuarioId).maybeSingle(),
  ])
  const escuelas: EscuelaDelUsuario[] = (membresias ?? [])
    .map((m) => ({ ...m.escuelas, rol: m.rol }))
    .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"))
  return { escuelas, nombre: perfil?.nombre ?? null }
}

// Sesión de cada request del panel: quién es (token verificado localmente con
// getClaims, sin ida al servidor de Auth), a qué escuelas entra y cuál eligió.
// `ids` son las escuelas a mostrar: la elegida, o todas con "Todas".
// Esto es la autorización de las lecturas en caché (lib/datos.ts): solo se consultan
// escuelas que salen de aquí. Las escrituras además pasan por RLS.
export const getContexto = cache(async () => {
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  const claims = data?.claims
  if (!claims?.sub) redirect("/login")

  const [{ escuelas, nombre }, cookieStore] = await Promise.all([membresiasDe(claims.sub), cookies()])
  const correo = typeof claims.email === "string" ? claims.email : ""

  const elegida = cookieStore.get(COOKIE_ESCUELA)?.value
  const actual = escuelas.length === 1 ? escuelas[0] : (escuelas.find((e) => e.id === elegida) ?? null)
  const ids = (actual ? [actual.id] : escuelas.map((e) => e.id)).sort()
  const escribibles = escuelas.filter((e) => e.rol !== "consulta" && ids.includes(e.id))
  const nombres = new Map(escuelas.map((e) => [e.id, e.nombre_corto ?? e.nombre]))

  return {
    usuarioId: claims.sub,
    correo,
    nombre: nombre ?? correo,
    escuelas,
    actual,
    ids,
    escribibles,
    esMiembro: (escuelaId: string) => escuelas.some((e) => e.id === escuelaId),
    puedeEscribir: (escuelaId: string) => escuelas.some((e) => e.id === escuelaId && e.rol !== "consulta"),
    esAdmin: (escuelaId: string) => escuelas.some((e) => e.id === escuelaId && (e.rol === "dueno" || e.rol === "admin")),
    nombreEscuela: (id: string) => nombres.get(id) ?? "",
  }
})
