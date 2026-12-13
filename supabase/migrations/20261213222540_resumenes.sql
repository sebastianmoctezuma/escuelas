-- Agregados que calcula Postgres (no la app): escalan aunque haya miles de cargos.
-- Todas con security_invoker / security invoker: respetan el RLS de quien consulta.

-- Saldo por alumno: lo vencido, lo pendiente por vencer y cuántos cargos debe.
create view v_saldos_alumno with (security_invoker = true) as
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
  min(v.vence) filter (where v.estado = 'vencido') as vencido_desde
from alumnos a
left join v_cargos v on v.alumno_id = a.id
group by a.id;

-- Ingresos (pagos) y gastos por mes para un conjunto de escuelas.
create or replace function resumen_mensual(p_escuelas uuid[], p_desde date, p_hasta date)
returns table (mes date, ingresos numeric, gastos numeric)
language sql stable security invoker set search_path = ''
as $$
  with meses as (
    select generate_series(date_trunc('month', p_desde), date_trunc('month', p_hasta), interval '1 month')::date as mes
  )
  select
    m.mes,
    coalesce((select sum(p.monto) from public.pagos p
              where p.escuela_id = any (p_escuelas) and date_trunc('month', p.fecha) = m.mes), 0),
    coalesce((select sum(g.monto) from public.gastos g
              where g.escuela_id = any (p_escuelas) and date_trunc('month', g.fecha) = m.mes), 0)
  from meses m
  order by m.mes;
$$;

-- Indicadores por escuela para el mes indicado.
create or replace function resumen_escuelas(p_escuelas uuid[], p_mes date)
returns table (escuela_id uuid, alumnos bigint, cobrado_mes numeric, gastos_mes numeric, vencido numeric, alumnos_con_adeudo bigint)
language sql stable security invoker set search_path = ''
as $$
  select
    e.id,
    (select count(*) from public.alumnos a where a.escuela_id = e.id and a.activo),
    coalesce((select sum(p.monto) from public.pagos p
              where p.escuela_id = e.id and date_trunc('month', p.fecha) = date_trunc('month', p_mes)), 0),
    coalesce((select sum(g.monto) from public.gastos g
              where g.escuela_id = e.id and date_trunc('month', g.fecha) = date_trunc('month', p_mes)), 0),
    coalesce((select sum(s.vencido) from public.v_saldos_alumno s where s.escuela_id = e.id), 0),
    (select count(*) from public.v_saldos_alumno s where s.escuela_id = e.id and s.vencido > 0)
  from public.escuelas e
  where e.id = any (p_escuelas)
  order by e.nombre;
$$;

revoke execute on function resumen_mensual, resumen_escuelas from public, anon;
grant execute on function resumen_mensual, resumen_escuelas to authenticated;

-- Ajuste atómico de inventario: suma/resta en una sola sentencia (dos personas
-- vendiendo a la vez no se pisan). El check de la tabla impide quedar en negativo.
create or replace function ajustar_existencia(p_uniforme uuid, p_delta integer)
returns integer
language sql volatile security invoker set search_path = ''
as $$
  update public.uniformes set existencia = existencia + p_delta
  where id = p_uniforme
  returning existencia;
$$;
revoke execute on function ajustar_existencia from public, anon;
grant execute on function ajustar_existencia to authenticated;
