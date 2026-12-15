# Escuelas (nombre provisional)

> Decisiones, arquitectura, módulos, pendientes y preguntas para la escuela:
> [docs/estado-del-proyecto.md](docs/estado-del-proyecto.md)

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
supabase db reset       # migraciones + datos de ejemplo (supabase/seed.sql)
npm run dev             # http://localhost:3100
```

Usuarios de ejemplo (contraseña `Escuelas2026`):

| Usuario | Acceso |
|---|---|
| `admin@escuelas.test` | Dueña de las 3 escuelas (Norte, Centro, Sur) |
| `cajera@escuelas.test` | Cajera solo de Colegio Norte: no ve las otras ni registra gastos |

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
- La autorización de datos está en RLS de Postgres (por escuela y rol).
- El nombre de la app está en `src/config/app.ts`.

## Panel

| Módulo | Qué hace |
|---|---|
| Resumen | Cobrado, vencido, gastos y balance del mes; gráfica mensual; desglose por escuela |
| Alumnos | Lista con búsqueda; inscribir (genera inscripción y colegiaturas desde el mes actual) |
| Estado de cuenta | Cargos del ciclo con beca aplicada, cobrar, historial de pagos, asignar beca |
| Colegiaturas | Cuadrícula alumno × mes; tocar un mes pendiente registra el pago |
| Adeudos | Quién debe, cuánto y desde cuándo; copiar recordatorio o lista |
| Becas | Porcentaje o monto fijo; lo que se deja de cobrar en el ciclo |
| Uniformes | Inventario por prenda y talla con ajuste atómico (− / +) |
| Gastos | Por mes y categoría; registrar gasto (dueño/admin) |

El selector de escuela (arriba a la izquierda) elige una escuela o "Todas" (cookie `escuela`).

## Datos

- `supabase/migrations/`: esquema, RLS, vistas (`v_cargos`, `v_saldos_alumno`) y funciones
  (`generar_cargos`, `resumen_mensual`, `resumen_escuelas`, `ajustar_existencia`).
- Roles por escuela: `dueno`, `admin`, `cajero`, `consulta`. Ver: cualquier miembro. Cobrar,
  inscribir e inventario: dueño, admin y cajero. Gastos, ciclos, tarifas y borrar: dueño y admin.
- Tipos: `supabase gen types typescript --local > src/lib/supabase/database.types.ts`
