"use client"

import Link from "next/link"
import { useActionState, useEffect, useRef } from "react"
import { iniciarSesion, type EstadoForm } from "../actions"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { PasswordInput } from "@/components/auth/password-input"
import { SubmitButton } from "@/components/auth/submit-button"
import { FormAlert } from "@/components/auth/form-alert"
import { campoAuth } from "@/components/auth/auth-card"
import { negar } from "@/lib/movimiento"

export function LoginForm({ next, avisoInicial }: { next?: string; avisoInicial?: string }) {
  const [estado, accion] = useActionState<EstadoForm, FormData>(iniciarSesion, {})
  const formRef = useRef<HTMLFormElement>(null)
  const error = estado.error ?? (Object.keys(estado).length === 0 ? avisoInicial : undefined)

  // Contraseña incorrecta: la tarjeta niega con la cabeza y el cursor vuelve a la
  // contraseña, seleccionada, para reescribirla sin tocar el mouse.
  useEffect(() => {
    if (!estado.id) return
    negar(formRef.current?.closest<HTMLElement>("[data-tarjeta]") ?? formRef.current)
    const campo = formRef.current?.querySelector<HTMLInputElement>("#contrasena")
    campo?.focus()
    campo?.select()
  }, [estado.id])

  return (
    <form ref={formRef} action={accion} noValidate className="flex flex-col gap-5">
      {next && <input type="hidden" name="next" value={next} />}
      {error && <FormAlert key={estado.id}>{error}</FormAlert>}

      <FieldGroup className="gap-4">
        <Field data-invalid={Boolean(estado.errores?.correo)} className="gap-2">
          <FieldLabel htmlFor="correo" className="text-[13px] font-medium">
            Correo
          </FieldLabel>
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
            className={campoAuth}
          />
          {estado.errores?.correo && (
            <FieldError id="correo-error" className="aparecer text-[13px]">
              {estado.errores.correo}
            </FieldError>
          )}
        </Field>

        <Field data-invalid={Boolean(estado.errores?.contrasena)} className="gap-2">
          <div className="flex items-baseline justify-between">
            <FieldLabel htmlFor="contrasena" className="text-[13px] font-medium">
              Contraseña
            </FieldLabel>
            <Link
              href="/recuperar"
              className="rounded text-[13px] text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              ¿La olvidaste?
            </Link>
          </div>
          <PasswordInput
            id="contrasena"
            name="contrasena"
            autoComplete="current-password"
            required
            aria-invalid={Boolean(estado.errores?.contrasena)}
            aria-describedby={estado.errores?.contrasena ? "contrasena-error" : undefined}
            className={campoAuth}
          />
          {estado.errores?.contrasena && (
            <FieldError id="contrasena-error" className="aparecer text-[13px]">
              {estado.errores.contrasena}
            </FieldError>
          )}
        </Field>
      </FieldGroup>

      <div className="pt-1">
        <SubmitButton pendiente="Entrando…">Entrar</SubmitButton>
      </div>
    </form>
  )
}
