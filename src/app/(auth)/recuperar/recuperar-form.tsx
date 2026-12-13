"use client"

import Link from "next/link"
import { useActionState } from "react"
import { ChevronLeftIcon, MailCheckIcon } from "@/components/iconos"
import { solicitarRecuperacion, type EstadoForm } from "../actions"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { SubmitButton } from "@/components/auth/submit-button"
import { FormAlert } from "@/components/auth/form-alert"
import { AuthCard, campoAuth } from "@/components/auth/auth-card"

function Volver() {
  return (
    <Link
      href="/login"
      className="inline-flex items-center justify-center gap-0.5 rounded text-[13px] text-primary outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <ChevronLeftIcon className="size-4" aria-hidden />
      Volver a iniciar sesión
    </Link>
  )
}

export function RecuperarForm() {
  const [estado, accion] = useActionState<EstadoForm, FormData>(solicitarRecuperacion, {})

  if (estado.exito) {
    return (
      <AuthCard
        key="enviado"
        titulo="Revisa tu correo"
        subtitulo={
          <>
            Si <span className="font-medium text-foreground">{estado.exito}</span> tiene cuenta, te llegará un enlace
            para elegir una contraseña nueva.
          </>
        }
      >
        <div className="flex flex-col items-center gap-5 text-center" role="status">
          <span className="grid size-12 place-items-center rounded-full bg-primary/10 text-primary">
            <MailCheckIcon className="size-5" aria-hidden />
          </span>
          <p className="text-sm text-muted-foreground">
            El enlace vence en una hora. Si no lo ves, busca en la carpeta de spam.
          </p>
          <Volver />
        </div>
      </AuthCard>
    )
  }

  return (
    <AuthCard titulo="¿Olvidaste tu contraseña?" subtitulo="Escribe tu correo y te mandamos un enlace para cambiarla.">
      <form action={accion} noValidate className="flex flex-col gap-5">
        {estado.error && <FormAlert>{estado.error}</FormAlert>}
        <FieldGroup>
          <Field data-invalid={Boolean(estado.errores?.correo)} className="gap-2">
            <FieldLabel htmlFor="correo" className="text-[13px] font-medium">
              Correo
            </FieldLabel>
            <Input
              id="correo"
              name="correo"
              type="email"
              inputMode="email"
              autoComplete="email"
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
        </FieldGroup>
        <div className="pt-1">
          <SubmitButton pendiente="Enviando…">Enviar enlace</SubmitButton>
        </div>
        <Volver />
      </form>
    </AuthCard>
  )
}
