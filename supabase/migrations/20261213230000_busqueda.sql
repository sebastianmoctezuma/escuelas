-- ════════════════════════════════════════════════════════════════════════════
-- Búsqueda de alumnos: sin acentos, por palabras y con índice.
--
-- Antes: `nombre ilike '%sofia%'` no encontraba "Sofía", "Sofía Cruz" no encontraba
-- nada (buscaba la frase en cada campo por separado) y cada búsqueda recorría toda la
-- tabla. Ahora cada alumno tiene `busqueda`: nombre, apellidos, tutor, nivel, grado y
-- grupo en minúsculas y sin acentos, con un índice de trigramas que hace rápido el
-- "contiene" (ilike '%…%') aunque haya decenas de miles de alumnos.
-- ════════════════════════════════════════════════════════════════════════════

create extension if not exists unaccent with schema extensions;
create extension if not exists pg_trgm with schema extensions;

-- unaccent no es "immutable" (depende del diccionario configurado); con el diccionario
-- explícito sí lo es, y así puede alimentar una columna generada y un índice.
create or replace function public.normalizar(t text)
returns text
language sql immutable parallel safe set search_path = ''
as $$
  select lower(extensions.unaccent('extensions.unaccent'::regdictionary, coalesce(t, '')));
$$;

alter table alumnos
  add column busqueda text generated always as (
    public.normalizar(
      nombre || ' ' || apellidos || ' ' || coalesce(tutor_nombre, '') || ' ' ||
      nivel || ' ' || grado || ' ' || coalesce('grupo ' || grupo, '')
    )
  ) stored;

create index alumnos_busqueda_trgm on alumnos using gin (busqueda extensions.gin_trgm_ops);

-- La vista de saldos expone `busqueda` (columna nueva al final: create or replace lo permite).
create or replace view v_saldos_alumno with (security_invoker = true) as
select
  a.id as alumno_id,
  a.escuela_id,
  a.nombre,
  a.apellidos,
  a.nivel,
  a.grado,
  a.grupo,
  a.tutor_nombre,
  a.tutor_telefono,
  a.activo,
  coalesce(sum(v.saldo) filter (where v.estado = 'vencido'), 0)::numeric(12, 2) as vencido,
  coalesce(sum(v.saldo) filter (where v.estado in ('pendiente', 'parcial')), 0)::numeric(12, 2) as por_vencer,
  count(v.id) filter (where v.estado = 'vencido')::int as cargos_vencidos,
  min(v.vence) filter (where v.estado = 'vencido') as vencido_desde,
  a.busqueda
from alumnos a
left join v_cargos v on v.alumno_id = a.id
group by a.id;
