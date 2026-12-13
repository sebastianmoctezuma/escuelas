"use server"

import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import { RUTA_INICIO } from "@/config/app"
import { loginSchema, recuperarSchema, restablecerSchema, rutaSegura } from "@/lib/validaciones/auth"

export type EstadoForm = {
  error?: string
  errores?: Partial<Record<string, string>>
  exito?: string
  valores?: Record<string, string>
  // Cambia en cada respuesta: permite reaccionar (animar, enfocar) aunque el error se repita.
  id?: string
}

function erroresDeCampo(issues: { path: PropertyKey[]; message: string }[]) {
  const errores: Record<string, string> = {}
  for (const i of issues) {
    const campo = String(i.path[0])
    errores[campo] ??= i.message
  }
  return errores
}

function mensajeAuth(codigo: string | undefined, status: number | undefined) {
  if (codigo === "invalid_credentials") return "Correo o contraseña incorrectos."
  if (codigo === "email_not_confirmed") return "Tu cuenta aún no está activada. Revisa el correo de invitación."
  if (codigo === "user_banned") return "Tu acceso está suspendido. Habla con el administrador de tu escuela."
  if (codigo === "over_request_rate_limit" || status === 429)
    return "Demasiados intentos. Espera unos minutos y vuelve a intentar."
  if (codigo === "weak_password") return "Esa contraseña es muy débil. Usa letras y números, mínimo 8."
  if (codigo === "same_password") return "La contraseña nueva debe ser distinta a la anterior."
  return "No pudimos conectar. Revisa tu internet e inténtalo de nuevo."
}

export async function iniciarSesion(_prev: EstadoForm, formData: FormData): Promise<EstadoForm> {
  const datos = { correo: String(formData.get("correo") ?? ""), contrasena: String(formData.get("contrasena") ?? "") }
  const parsed = loginSchema.safeParse(datos)
  if (!parsed.success) return { errores: erroresDeCampo(parsed.error.issues), valores: { correo: datos.correo } }

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.correo,
    password: parsed.data.contrasena,
  })
  if (error) return { error: mensajeAuth(error.code, error.status), valores: { correo: datos.correo }, id: crypto.randomUUID() }

  // Limpia el caché del navegador: si antes hubo otra sesión en este equipo, no se ve nada suyo.
  revalidatePath("/", "layout")
  redirect(rutaSegura(formData.get("next"), RUTA_INICIO))
}

export async function solicitarRecuperacion(_prev: EstadoForm, formData: FormData): Promise<EstadoForm> {
  const correo = String(formData.get("correo") ?? "")
  const parsed = recuperarSchema.safeParse({ correo })
  if (!parsed.success) return { errores: erroresDeCampo(parsed.error.issues), valores: { correo } }

  const supabase = await createClient()
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.correo, {
    redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/confirm?next=/restablecer`,
  })
  // Mismo mensaje exista o no la cuenta: no revelamos qué correos están registrados.
  if (error && (error.code === "over_email_send_rate_limit" || error.status === 429)) {
    return { error: "Ya enviamos varios correos. Espera unos minutos antes de pedir otro.", valores: { correo } }
  }
  return { exito: parsed.data.correo }
}

export async function restablecerContrasena(_prev: EstadoForm, formData: FormData): Promise<EstadoForm> {
  const parsed = restablecerSchema.safeParse({
    contrasena: String(formData.get("contrasena") ?? ""),
    confirmacion: String(formData.get("confirmacion") ?? ""),
  })
  if (!parsed.success) return { errores: erroresDeCampo(parsed.error.issues) }

  const supabase = await createClient()
  const { data: sesion } = await supabase.auth.getUser()
  if (!sesion.user) return { error: "El enlace venció. Pide uno nuevo desde «¿Olvidaste tu contraseña?»." }

  const { error } = await supabase.auth.updateUser({ password: parsed.data.contrasena })
  if (error) return { error: mensajeAuth(error.code, error.status) }

  redirect(`${RUTA_INICIO}?contrasena=actualizada`)
}

export async function cerrarSesion() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  revalidatePath("/", "layout")
  redirect("/login")
}
