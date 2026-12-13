"use client"

import { useActionState, useState } from "react"
import { CheckIcon } from "@/components/iconos"
import { restablecerContrasena, type EstadoForm } from "../actions"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { PasswordInput } from "@/components/auth/password-input"
import { SubmitButton } from "@/components/auth/submit-button"
import { FormAlert } from "@/components/auth/form-alert"
import { cn } from "@/lib/utils"
import { campoAuth } from "@/components/auth/auth-card"

const REGLAS = [
  { texto: "Al menos 8 caracteres", ok: (v: string) => v.length >= 8 },
  { texto: "Una letra", ok: (v: string) => /[a-zA-Z]/.test(v) },
  { texto: "Un número", ok: (v: string) => /[0-9]/.test(v) },
]

export function RestablecerForm() {
  const [estado, accion] = useActionState<EstadoForm, FormData>(restablecerContrasena, {})
  const [valor, setValor] = useState("")

  return (
    <form action={accion} noValidate className="flex flex-col gap-5">
      {estado.error && <FormAlert>{estado.error}</FormAlert>}
      <FieldGroup>
        <Field data-invalid={Boolean(estado.errores?.contrasena)} className="gap-2">
          <FieldLabel htmlFor="contrasena" className="text-[13px] font-medium">Contraseña nueva</FieldLabel>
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
            className={campoAuth}
          />
          <ul id="reglas-contrasena" className="flex flex-col gap-1 text-xs">
            {REGLAS.map((r) => {
              const cumple = r.ok(valor)
              return (
                <li
                  key={r.texto}
                  className={cn(
                    "flex items-center gap-1.5 transition-colors duration-200",
                    cumple ? "text-emerald-700 dark:text-emerald-400" : "text-muted-foreground"
                  )}
                >
                  <CheckIcon
                    className={cn(
                      "size-3.5 transition-[opacity,transform] duration-200 ease-[var(--ease-out)]",
                      cumple ? "scale-100 opacity-100" : "scale-75 opacity-30"
                    )}
                    aria-hidden
                  />
                  {r.texto}
                  <span className="sr-only">{cumple ? "(cumple)" : "(falta)"}</span>
                </li>
              )
            })}
          </ul>
          {estado.errores?.contrasena && <FieldError>{estado.errores.contrasena}</FieldError>}
        </Field>
        <Field data-invalid={Boolean(estado.errores?.confirmacion)} className="gap-2">
          <FieldLabel htmlFor="confirmacion" className="text-[13px] font-medium">Repite la contraseña</FieldLabel>
          <PasswordInput
            id="confirmacion"
            name="confirmacion"
            autoComplete="new-password"
            required
            aria-invalid={Boolean(estado.errores?.confirmacion)}
            aria-describedby={estado.errores?.confirmacion ? "confirmacion-error" : undefined}
            className={campoAuth}
          />
          {estado.errores?.confirmacion && (
            <FieldError id="confirmacion-error">{estado.errores.confirmacion}</FieldError>
          )}
        </Field>
      </FieldGroup>
      <div className="pt-1">
        <SubmitButton pendiente="Guardando…">Guardar contraseña</SubmitButton>
      </div>
    </form>
  )
}
