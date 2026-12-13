"use client"

import Link from "next/link"
import { useActionState } from "react"
import { ArrowLeftIcon, MailCheckIcon } from "lucide-react"
import { solicitarRecuperacion, type EstadoForm } from "../actions"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { SubmitButton } from "@/components/auth/submit-button"
import { FormAlert } from "@/components/auth/form-alert"

export function RecuperarForm() {
  const [estado, accion] = useActionState<EstadoForm, FormData>(solicitarRecuperacion, {})

  if (estado.exito) {
    return (
      <div className="flex flex-col gap-6" role="status">
        <span className="grid size-11 place-items-center rounded-full bg-primary/10 text-primary">
          <MailCheckIcon className="size-5" aria-hidden />
        </span>
        <div className="flex flex-col gap-1.5">
          <h1 className="text-2xl font-semibold tracking-tight">Revisa tu correo</h1>
          <p className="text-sm text-muted-foreground">
            Si <span className="font-medium text-foreground">{estado.exito}</span> tiene una cuenta, te llegará un
            enlace para elegir una contraseña nueva. Revisa también la carpeta de spam.
          </p>
        </div>
        <Link href="/login" className="inline-flex items-center gap-1.5 text-sm font-medium hover:underline">
          <ArrowLeftIcon className="size-4" aria-hidden /> Volver a iniciar sesión
        </Link>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-1.5">
        <h1 className="text-2xl font-semibold tracking-tight">¿Olvidaste tu contraseña?</h1>
        <p className="text-sm text-muted-foreground">Escribe tu correo y te mandamos un enlace para cambiarla.</p>
      </header>

      <form action={accion} noValidate className="flex flex-col gap-6">
        {estado.error && <FormAlert>{estado.error}</FormAlert>}
        <FieldGroup>
          <Field data-invalid={Boolean(estado.errores?.correo)}>
            <FieldLabel htmlFor="correo">Correo</FieldLabel>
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
              className="h-10"
            />
            {estado.errores?.correo && <FieldError id="correo-error">{estado.errores.correo}</FieldError>}
          </Field>
        </FieldGroup>
        <SubmitButton pendiente="Enviando…">Enviar enlace</SubmitButton>
        <Link
          href="/login"
          className="inline-flex items-center justify-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeftIcon className="size-4" aria-hidden /> Volver a iniciar sesión
        </Link>
      </form>
    </div>
  )
}
