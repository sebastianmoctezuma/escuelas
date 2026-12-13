"use client"

import Link from "next/link"
import { useActionState } from "react"
import { iniciarSesion, type EstadoForm } from "../actions"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { PasswordInput } from "@/components/auth/password-input"
import { SubmitButton } from "@/components/auth/submit-button"
import { FormAlert } from "@/components/auth/form-alert"

export function LoginForm({ next, avisoInicial }: { next?: string; avisoInicial?: string }) {
  const [estado, accion] = useActionState<EstadoForm, FormData>(iniciarSesion, {})
  const error = estado.error ?? (Object.keys(estado).length === 0 ? avisoInicial : undefined)

  return (
    <form action={accion} noValidate className="flex flex-col gap-6">
      {next && <input type="hidden" name="next" value={next} />}
      {error && <FormAlert>{error}</FormAlert>}

      <FieldGroup>
        <Field data-invalid={Boolean(estado.errores?.correo)}>
          <FieldLabel htmlFor="correo">Correo</FieldLabel>
          <Input
            id="correo"
            name="correo"
            type="email"
            inputMode="email"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            autoFocus
            required
            placeholder="tucorreo@escuela.mx"
            defaultValue={estado.valores?.correo}
            aria-invalid={Boolean(estado.errores?.correo)}
            aria-describedby={estado.errores?.correo ? "correo-error" : undefined}
            className="h-10"
          />
          {estado.errores?.correo && <FieldError id="correo-error">{estado.errores.correo}</FieldError>}
        </Field>

        <Field data-invalid={Boolean(estado.errores?.contrasena)}>
          <div className="flex items-center justify-between">
            <FieldLabel htmlFor="contrasena">Contraseña</FieldLabel>
            <Link
              href="/recuperar"
              className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              ¿Olvidaste tu contraseña?
            </Link>
          </div>
          <PasswordInput
            id="contrasena"
            name="contrasena"
            autoComplete="current-password"
            required
            aria-invalid={Boolean(estado.errores?.contrasena)}
            aria-describedby={estado.errores?.contrasena ? "contrasena-error" : undefined}
            className="h-10"
          />
          {estado.errores?.contrasena && <FieldError id="contrasena-error">{estado.errores.contrasena}</FieldError>}
        </Field>
      </FieldGroup>

      <SubmitButton pendiente="Entrando…">Entrar</SubmitButton>
    </form>
  )
}
