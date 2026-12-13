import "server-only"
import { cache } from "react"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"

// La puerta de verdad: valida la sesión contra el servidor de Auth (getUser), no solo
// la firma del token. `cache` evita repetir la llamada dentro del mismo request.
export const getUsuario = cache(async () => {
  const supabase = await createClient()
  const { data } = await supabase.auth.getUser()
  return data.user
})

export async function requerirUsuario() {
  const usuario = await getUsuario()
  if (!usuario) redirect("/login")
  return usuario
}
