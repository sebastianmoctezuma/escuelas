import { z } from "zod"

const correo = z.email("Escribe un correo válido.").trim().toLowerCase()

export const loginSchema = z.object({
  correo,
  contrasena: z.string().min(1, "Escribe tu contraseña."),
})

export const recuperarSchema = z.object({ correo })

export const restablecerSchema = z
  .object({
    contrasena: z
      .string()
      .min(8, "Usa al menos 8 caracteres.")
      .regex(/[a-zA-Z]/, "Incluye al menos una letra.")
      .regex(/[0-9]/, "Incluye al menos un número."),
    confirmacion: z.string(),
  })
  .refine((d) => d.contrasena === d.confirmacion, {
    path: ["confirmacion"],
    message: "Las contraseñas no coinciden.",
  })

// Solo rutas internas: evita que ?next= mande a alguien a otro sitio (open redirect).
export function rutaSegura(next: unknown, porDefecto: string) {
  if (typeof next !== "string" || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) {
    return porDefecto
  }
  return next
}
