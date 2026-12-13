import "server-only"
import { cache } from "react"
import { cookies } from "next/headers"
import { createClient } from "@/lib/supabase/server"
import { requerirUsuario } from "@/lib/auth"
import type { Database } from "@/lib/supabase/database.types"

export const COOKIE_ESCUELA = "escuela"
export type Rol = Database["public"]["Enums"]["rol_escuela"]
export type EscuelaDelUsuario = { id: string; nombre: string; nombre_corto: string | null; rol: Rol }

// Contexto de cada request del panel: quién es, a qué escuelas entra y cuál eligió.
// `ids` son las escuelas que se consultan: la elegida, o todas si eligió "Todas".
// La seguridad no depende de esto (la pone RLS); esto solo decide qué se muestra.
export const getContexto = cache(async () => {
  const usuario = await requerirUsuario()
  const supabase = await createClient()

  const [{ data: membresias }, { data: perfil }, cookieStore] = await Promise.all([
    supabase
      .from("membresias")
      .select("rol, escuelas!inner(id, nombre, nombre_corto)")
      .eq("usuario_id", usuario.id),
    supabase.from("perfiles").select("nombre").eq("id", usuario.id).maybeSingle(),
    cookies(),
  ])

  const escuelas: EscuelaDelUsuario[] = (membresias ?? [])
    .map((m) => ({ ...m.escuelas, rol: m.rol }))
    .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"))

  const elegida = cookieStore.get(COOKIE_ESCUELA)?.value
  const actual = escuelas.length === 1 ? escuelas[0] : (escuelas.find((e) => e.id === elegida) ?? null)
  const ids = actual ? [actual.id] : escuelas.map((e) => e.id)
  const escribibles = escuelas.filter((e) => e.rol !== "consulta" && ids.includes(e.id))

  return {
    supabase,
    usuario,
    nombre: perfil?.nombre ?? usuario.email ?? "",
    escuelas,
    actual,
    ids,
    escribibles,
    nombreEscuela: (id: string) => escuelas.find((e) => e.id === id)?.nombre_corto ?? escuelas.find((e) => e.id === id)?.nombre ?? "",
  }
})
