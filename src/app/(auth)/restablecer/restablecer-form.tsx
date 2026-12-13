"use client"

import { useActionState, useState } from "react"
import { CheckIcon } from "lucide-react"
import { restablecerContrasena, type EstadoForm } from "../actions"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { PasswordInput } from "@/components/auth/password-input"
import { SubmitButton } from "@/components/auth/submit-button"
import { FormAlert } from "@/components/auth/form-alert"
import { cn } from "@/lib/utils"

const REGLAS = [
  { texto: "Al menos 8 caracteres", ok: (v: string) => v.length >= 8 },
  { texto: "Una letra", ok: (v: string) => /[a-zA-Z]/.test(v) },
  { texto: "Un número", ok: (v: string) => /[0-9]/.test(v) },
]

export function RestablecerForm() {
  const [estado, accion] = useActionState<EstadoForm, FormData>(restablecerContrasena, {})
  const [valor, setValor] = useState("")

  return (
    <form action={accion} noValidate className="flex flex-col gap-6">
      {estado.error && <FormAlert>{estado.error}</FormAlert>}
      <FieldGroup>
        <Field data-invalid={Boolean(estado.errores?.contrasena)}>
          <FieldLabel htmlFor="contrasena">Contraseña nueva</FieldLabel>
          <PasswordInput
            id="contrasena"
            name="contrasena"
            autoComplete="new-password"
            autoFocus
            required
            value={valor}
            onChange={(e) => setValor(e.target.value)}
            aria-invalid={Boolean(estado.errores?.contrasena)}
            aria-describedby="reglas-contrasena"
            className="h-10"
          />
          <ul id="reglas-contrasena" className="flex flex-col gap-1 text-xs">
            {REGLAS.map((r) => {
              const cumple = r.ok(valor)
              return (
                <li
                  key={r.texto}
                  className={cn(
                    "flex items-center gap-1.5 transition-colors",
                    cumple ? "text-emerald-700 dark:text-emerald-400" : "text-muted-foreground"
                  )}
                >
                  <CheckIcon className={cn("size-3.5", !cumple && "opacity-30")} aria-hidden />
                  {r.texto}
                  <span className="sr-only">{cumple ? "(cumple)" : "(falta)"}</span>
                </li>
              )
            })}
          </ul>
          {estado.errores?.contrasena && <FieldError>{estado.errores.contrasena}</FieldError>}
        </Field>
        <Field data-invalid={Boolean(estado.errores?.confirmacion)}>
          <FieldLabel htmlFor="confirmacion">Repite la contraseña</FieldLabel>
          <PasswordInput
            id="confirmacion"
            name="confirmacion"
            autoComplete="new-password"
            required
            aria-invalid={Boolean(estado.errores?.confirmacion)}
            aria-describedby={estado.errores?.confirmacion ? "confirmacion-error" : undefined}
            className="h-10"
          />
          {estado.errores?.confirmacion && (
            <FieldError id="confirmacion-error">{estado.errores.confirmacion}</FieldError>
          )}
        </Field>
      </FieldGroup>
      <SubmitButton pendiente="Guardando…">Guardar contraseña</SubmitButton>
    </form>
  )
}
