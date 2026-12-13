-- ════════════════════════════════════════════════════════════════════════════
-- Esquema inicial: multi-escuela con RLS.
--
--   cliente (quien paga el servicio)
--     └─ escuelas
--          └─ alumnos, ciclos, tarifas, cargos, pagos, becas, uniformes, gastos
--   usuario ──(membresía + rol)──> escuela
--
-- Un usuario puede tener membresía en varias escuelas (la dueña de 3 escuelas) o
-- solo en una (un cliente que quiere un usuario por escuela). Todo dato lleva
-- escuela_id y las políticas RLS solo dejan ver/escribir las escuelas del usuario.
-- ════════════════════════════════════════════════════════════════════════════

create extension if not exists pgcrypto;

-- ── Catálogos de valores ────────────────────────────────────────────────────
create type rol_escuela as enum ('dueno', 'admin', 'cajero', 'consulta');
create type concepto_cargo as enum ('inscripcion', 'colegiatura', 'uniforme', 'otro');
create type metodo_pago as enum ('efectivo', 'transferencia', 'tarjeta', 'deposito');
create type tipo_beca as enum ('porcentaje', 'monto');

-- ── Organización ────────────────────────────────────────────────────────────
create table clientes (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  created_at timestamptz not null default now()
);

create table escuelas (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid not null references clientes (id) on delete cascade,
  nombre text not null,
  nombre_corto text,
  -- Día del mes en que vence la colegiatura (configurable por escuela).
  dia_vencimiento smallint not null default 10 check (dia_vencimiento between 1 and 28),
  created_at timestamptz not null default now()
);
create index on escuelas (cliente_id);

create table membresias (
  usuario_id uuid not null references auth.users (id) on delete cascade,
  escuela_id uuid not null references escuelas (id) on delete cascade,
  rol rol_escuela not null default 'consulta',
  created_at timestamptz not null default now(),
  primary key (usuario_id, escuela_id)
);
create index on membresias (escuela_id);

-- Perfil visible (nombre) de cada usuario.
create table perfiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nombre text,
  created_at timestamptz not null default now()
);

-- ── Ciclo escolar y tarifas ─────────────────────────────────────────────────
create table ciclos (
  id uuid primary key default gen_random_uuid(),
  escuela_id uuid not null references escuelas (id) on delete cascade,
  nombre text not null,                 -- "2026-2027"
  inicio date not null,                 -- primer mes que se cobra
  meses smallint not null default 10 check (meses between 1 and 12),
  activo boolean not null default true,
  created_at timestamptz not null default now()
);
create index on ciclos (escuela_id);
-- Solo un ciclo activo por escuela.
create unique index ciclos_un_activo on ciclos (escuela_id) where activo;

create table tarifas (
  id uuid primary key default gen_random_uuid(),
  escuela_id uuid not null references escuelas (id) on delete cascade,
  ciclo_id uuid not null references ciclos (id) on delete cascade,
  nivel text not null,                  -- "Preescolar", "Primaria", "Secundaria"…
  inscripcion numeric(12, 2) not null default 0 check (inscripcion >= 0),
  colegiatura numeric(12, 2) not null default 0 check (colegiatura >= 0),
  unique (ciclo_id, nivel)
);
create index on tarifas (escuela_id);

-- ── Alumnos ─────────────────────────────────────────────────────────────────
create table alumnos (
  id uuid primary key default gen_random_uuid(),
  escuela_id uuid not null references escuelas (id) on delete cascade,
  nombre text not null,
  apellidos text not null,
  nivel text not null,
  grado text not null,
  grupo text,
  tutor_nombre text,
  tutor_telefono text,
  tutor_correo text,
  activo boolean not null default true,
  created_at timestamptz not null default now()
);
create index on alumnos (escuela_id, activo);

create table becas (
  id uuid primary key default gen_random_uuid(),
  escuela_id uuid not null references escuelas (id) on delete cascade,
  alumno_id uuid not null references alumnos (id) on delete cascade,
  ciclo_id uuid not null references ciclos (id) on delete cascade,
  tipo tipo_beca not null default 'porcentaje',
  valor numeric(12, 2) not null check (valor > 0),
  motivo text,
  -- ¿La beca también descuenta la inscripción? Por defecto solo colegiaturas.
  aplica_inscripcion boolean not null default false,
  created_at timestamptz not null default now(),
  unique (alumno_id, ciclo_id),
  check (tipo <> 'porcentaje' or valor <= 100)
);
create index on becas (escuela_id);

-- ── Cobranza ────────────────────────────────────────────────────────────────
-- Un cargo es lo que se le cobra al alumno (inscripción, cada colegiatura mensual,
-- un uniforme…). Los pagos se aplican a un cargo; puede haber pagos parciales.
create table cargos (
  id uuid primary key default gen_random_uuid(),
  escuela_id uuid not null references escuelas (id) on delete cascade,
  alumno_id uuid not null references alumnos (id) on delete cascade,
  ciclo_id uuid references ciclos (id) on delete set null,
  concepto concepto_cargo not null,
  periodo date,                         -- primer día del mes (colegiaturas)
  descripcion text not null,
  monto numeric(12, 2) not null check (monto >= 0),
  vence date not null,
  created_at timestamptz not null default now(),
  check (concepto <> 'colegiatura' or periodo is not null)
);
create index on cargos (escuela_id, vence);
create index on cargos (alumno_id);
create unique index cargos_colegiatura_unica on cargos (alumno_id, periodo) where concepto = 'colegiatura';
create unique index cargos_inscripcion_unica on cargos (alumno_id, ciclo_id) where concepto = 'inscripcion';

create table pagos (
  id uuid primary key default gen_random_uuid(),
  escuela_id uuid not null references escuelas (id) on delete cascade,
  alumno_id uuid not null references alumnos (id) on delete cascade,
  cargo_id uuid not null references cargos (id) on delete restrict,
  monto numeric(12, 2) not null check (monto > 0),
  metodo metodo_pago not null,
  fecha date not null default current_date,
  referencia text,
  registrado_por uuid references auth.users (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);
create index on pagos (escuela_id, fecha);
create index on pagos (cargo_id);
create index on pagos (alumno_id);

-- ── Uniformes ───────────────────────────────────────────────────────────────
create table uniformes (
  id uuid primary key default gen_random_uuid(),
  escuela_id uuid not null references escuelas (id) on delete cascade,
  prenda text not null,
  talla text not null,
  precio numeric(12, 2) not null default 0 check (precio >= 0),
  existencia integer not null default 0 check (existencia >= 0),
  minimo integer not null default 5 check (minimo >= 0),
  unique (escuela_id, prenda, talla)
);

-- ── Gastos ──────────────────────────────────────────────────────────────────
create table gastos (
  id uuid primary key default gen_random_uuid(),
  escuela_id uuid not null references escuelas (id) on delete cascade,
  categoria text not null,
  descripcion text not null,
  monto numeric(12, 2) not null check (monto > 0),
  fecha date not null default current_date,
  metodo metodo_pago not null default 'transferencia',
  registrado_por uuid references auth.users (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);
create index on gastos (escuela_id, fecha);

-- ════════════════════════════════════════════════════════════════════════════
-- Vista de cargos con beca, pagado, saldo y estado. security_invoker: respeta el
-- RLS de quien consulta (no el del dueño de la vista).
-- ════════════════════════════════════════════════════════════════════════════
create view v_cargos with (security_invoker = true) as
with base as (
  select
    c.*,
    coalesce((select sum(p.monto) from pagos p where p.cargo_id = c.id), 0)::numeric(12, 2) as pagado,
    case
      when b.id is null then 0
      when c.concepto = 'colegiatura' or (c.concepto = 'inscripcion' and b.aplica_inscripcion) then
        case b.tipo
          when 'porcentaje' then round(c.monto * b.valor / 100, 2)
          else least(b.valor, c.monto)
        end
      else 0
    end::numeric(12, 2) as descuento
  from cargos c
  left join becas b on b.alumno_id = c.alumno_id and b.ciclo_id = c.ciclo_id
)
select
  base.*,
  (monto - descuento)::numeric(12, 2) as total,
  greatest(monto - descuento - pagado, 0)::numeric(12, 2) as saldo,
  case
    when monto - descuento - pagado <= 0 then 'pagado'
    when vence < current_date then 'vencido'
    when pagado > 0 then 'parcial'
    else 'pendiente'
  end as estado
from base;

-- ════════════════════════════════════════════════════════════════════════════
-- Seguridad (RLS)
-- ════════════════════════════════════════════════════════════════════════════

-- security definer + search_path fijo: consulta membresías sin pasar por su propio
-- RLS (evita recursión) y sin riesgo de que alguien cambie el search_path.
create or replace function es_miembro(p_escuela uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.membresias
    where usuario_id = (select auth.uid()) and escuela_id = p_escuela
  );
$$;

create or replace function puede_escribir(p_escuela uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.membresias
    where usuario_id = (select auth.uid()) and escuela_id = p_escuela
      and rol in ('dueno', 'admin', 'cajero')
  );
$$;

create or replace function es_admin(p_escuela uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.membresias
    where usuario_id = (select auth.uid()) and escuela_id = p_escuela
      and rol in ('dueno', 'admin')
  );
$$;

alter table clientes enable row level security;
alter table escuelas enable row level security;
alter table membresias enable row level security;
alter table perfiles enable row level security;
alter table ciclos enable row level security;
alter table tarifas enable row level security;
alter table alumnos enable row level security;
alter table becas enable row level security;
alter table cargos enable row level security;
alter table pagos enable row level security;
alter table uniformes enable row level security;
alter table gastos enable row level security;

create policy "ver mis clientes" on clientes for select to authenticated
  using (exists (select 1 from escuelas e where e.cliente_id = clientes.id and es_miembro(e.id)));

create policy "ver mis escuelas" on escuelas for select to authenticated using (es_miembro(id));
create policy "admin edita escuela" on escuelas for update to authenticated using (es_admin(id)) with check (es_admin(id));

create policy "ver membresías de mis escuelas" on membresias for select to authenticated using (es_miembro(escuela_id));
create policy "admin gestiona membresías" on membresias for all to authenticated
  using (es_admin(escuela_id)) with check (es_admin(escuela_id));

create policy "ver perfiles" on perfiles for select to authenticated using (
  id = (select auth.uid())
  or exists (select 1 from membresias m where m.usuario_id = perfiles.id and es_miembro(m.escuela_id))
);
create policy "editar mi perfil" on perfiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Tablas operativas: ver = miembro; escribir = dueño/admin/cajero.
do $$
declare t text;
begin
  foreach t in array array['alumnos', 'becas', 'cargos', 'pagos', 'uniformes']
  loop
    execute format('create policy "ver" on %I for select to authenticated using (es_miembro(escuela_id))', t);
    execute format('create policy "crear" on %I for insert to authenticated with check (puede_escribir(escuela_id))', t);
    execute format('create policy "editar" on %I for update to authenticated using (puede_escribir(escuela_id)) with check (puede_escribir(escuela_id))', t);
  end loop;
  -- Borrar y configurar (ciclos, tarifas, gastos): solo dueño/admin.
  foreach t in array array['alumnos', 'becas', 'cargos', 'pagos', 'uniformes']
  loop
    execute format('create policy "borrar" on %I for delete to authenticated using (es_admin(escuela_id))', t);
  end loop;
  foreach t in array array['ciclos', 'tarifas', 'gastos']
  loop
    execute format('create policy "ver" on %I for select to authenticated using (es_miembro(escuela_id))', t);
    execute format('create policy "administrar" on %I for all to authenticated using (es_admin(escuela_id)) with check (es_admin(escuela_id))', t);
  end loop;
end $$;

-- Un pago debe pertenecer a la misma escuela y alumno que su cargo (evita que alguien
-- con acceso a dos escuelas cruce datos por error).
create or replace function validar_pago()
returns trigger language plpgsql set search_path = '' as $$
begin
  if not exists (
    select 1 from public.cargos c
    where c.id = new.cargo_id and c.escuela_id = new.escuela_id and c.alumno_id = new.alumno_id
  ) then
    raise exception 'El pago no corresponde al cargo indicado';
  end if;
  return new;
end $$;
create trigger pagos_validar before insert or update on pagos for each row execute function validar_pago();

-- ════════════════════════════════════════════════════════════════════════════
-- Generar los cargos del ciclo (inscripción + una colegiatura por mes) para un alumno.
-- Corre con los permisos de quien llama (security invoker): el RLS decide.
-- ════════════════════════════════════════════════════════════════════════════
-- p_desde: primer mes a cobrar. Por defecto el mes actual: quien se inscribe a
-- medio ciclo no debe los meses en que no estuvo.
create or replace function generar_cargos(p_alumno uuid, p_desde date default null)
returns integer
language plpgsql set search_path = ''
as $$
declare
  a public.alumnos;
  ci public.ciclos;
  ta public.tarifas;
  dia smallint;
  n integer := 0;
  mes date;
begin
  select * into a from public.alumnos where id = p_alumno;
  if a.id is null then raise exception 'Alumno no encontrado'; end if;

  select * into ci from public.ciclos where escuela_id = a.escuela_id and activo;
  if ci.id is null then raise exception 'La escuela no tiene ciclo activo'; end if;

  select * into ta from public.tarifas where ciclo_id = ci.id and nivel = a.nivel;
  if ta.id is null then raise exception 'No hay tarifa para el nivel %', a.nivel; end if;

  select dia_vencimiento into dia from public.escuelas where id = a.escuela_id;

  if ta.inscripcion > 0 then
    insert into public.cargos (escuela_id, alumno_id, ciclo_id, concepto, descripcion, monto, vence)
    values (a.escuela_id, a.id, ci.id, 'inscripcion', 'Inscripción ' || ci.nombre, ta.inscripcion, greatest(current_date, ci.inicio))
    on conflict do nothing;
    n := n + 1;
  end if;

  for i in 0 .. ci.meses - 1 loop
    mes := (date_trunc('month', ci.inicio) + make_interval(months => i))::date;
    continue when mes < date_trunc('month', coalesce(p_desde, current_date));
    insert into public.cargos (escuela_id, alumno_id, ciclo_id, concepto, periodo, descripcion, monto, vence)
    values (a.escuela_id, a.id, ci.id, 'colegiatura', mes, 'Colegiatura', ta.colegiatura, mes + (dia - 1))
    on conflict do nothing;
    n := n + 1;
  end loop;

  return n;
end $$;

-- Perfil automático al crear un usuario.
create or replace function crear_perfil()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.perfiles (id, nombre) values (new.id, new.raw_user_meta_data ->> 'nombre')
  on conflict do nothing;
  return new;
end $$;
create trigger al_crear_usuario after insert on auth.users for each row execute function crear_perfil();

-- Permisos de las funciones: solo usuarios con sesión.
revoke execute on function es_miembro, puede_escribir, es_admin, generar_cargos from public, anon;
grant execute on function es_miembro, puede_escribir, es_admin, generar_cargos to authenticated;
