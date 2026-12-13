# Escuelas (nombre provisional)

SaaS de administración escolar multi-escuela: alumnos e inscripciones, colegiaturas por mes,
becas, uniformes, gastos y adeudos. Un usuario puede entrar a varias escuelas (membresías con rol).

## Stack

Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind 4 + shadcn/ui · Supabase
(Postgres, Auth, RLS) · Zod · Vercel. Todo el frontend es gratuito.

## Desarrollo local

Requiere Docker.

```bash
npm install
supabase start          # Postgres + Auth + Mailpit locales (puertos 5532x)
npm run dev             # http://localhost:3100
scripts/crear-usuario.sh admin@escuelas.test Escuelas2026
```

- No hay registro abierto (`enable_signup = false`): los usuarios se dan de alta por invitación.
- Correos locales (recuperar contraseña, invitaciones): http://127.0.0.1:55324 (Mailpit).
- Plantillas de correo: `supabase/templates/`. En producción hay que pegarlas en
  Supabase → Authentication → Email Templates.

## Autenticación

| Ruta | Qué hace |
|---|---|
| `/login` | Correo + contraseña. Conserva `?next=` para volver a donde iba |
| `/recuperar` | Manda enlace para cambiar contraseña (no revela si el correo existe) |
| `/auth/confirm` | Canjea el enlace del correo (`token_hash` o `code`) por la sesión |
| `/restablecer` | Elegir contraseña nueva (recuperación o invitación) |
| `/inicio` | Panel (protegido) |

- `src/proxy.ts`: refresca la sesión y manda a `/login` a quien no la tiene (barrera de UX).
- `src/lib/auth.ts`: `requerirUsuario()` valida contra el servidor de Auth: la puerta real.
- La autorización de datos vivirá en RLS de Postgres (por escuela).
- El nombre de la app está en `src/config/app.ts`.
