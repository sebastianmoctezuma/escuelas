-- ════════════════════════════════════════════════════════════════════════════
-- Datos de ejemplo para desarrollo local (supabase db reset). NO es producción.
--
--   admin@escuelas.test   / Escuelas2026  → dueña de las 3 escuelas
--   cajera@escuelas.test  / Escuelas2026  → cajera solo de la escuela Norte
-- ════════════════════════════════════════════════════════════════════════════

-- Usuarios (Auth local).
do $$
declare
  u record;
begin
  for u in
    select * from (values
      ('00000000-0000-0000-0000-0000000000a1'::uuid, 'admin@escuelas.test', 'Directora General'),
      ('00000000-0000-0000-0000-0000000000a2'::uuid, 'cajera@escuelas.test', 'Laura Cajera')
    ) as t(id, correo, nombre)
  loop
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, recovery_token, email_change_token_new, email_change
    ) values (
      '00000000-0000-0000-0000-000000000000', u.id, 'authenticated', 'authenticated', u.correo,
      crypt('Escuelas2026', gen_salt('bf')), now(),
      '{"provider":"email","providers":["email"]}', jsonb_build_object('nombre', u.nombre), now(), now(),
      '', '', '', ''
    );
    insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
    values (gen_random_uuid(), u.id, u.id::text, jsonb_build_object('sub', u.id::text, 'email', u.correo), 'email', now(), now(), now());
  end loop;
end $$;

-- Datos operativos.
do $$
declare
  cliente uuid;
  esc record;
  ciclo uuid;
  alumno uuid;
  nombres text[] := array['Sofía','Mateo','Valentina','Santiago','Regina','Sebastián','Ximena','Leonardo','Camila','Emiliano',
                          'Renata','Diego','Isabella','Daniel','Natalia','Alejandro','Victoria','Iker','Mariana','Gael',
                          'Fernanda','Andrés','Paula','Rodrigo','Lucía','Tomás','Andrea','Emilio','Daniela','Joaquín'];
  apellidos text[] := array['García López','Hernández Ruiz','Martínez Cruz','López Torres','González Reyes','Pérez Flores',
                            'Rodríguez Gómez','Sánchez Díaz','Ramírez Morales','Torres Vargas','Flores Castillo','Rivera Ortiz',
                            'Gómez Jiménez','Díaz Mendoza','Cruz Herrera','Morales Aguilar','Ortiz Medina','Castillo Ramos'];
  niveles text[] := array['Preescolar','Primaria','Secundaria'];
  grados jsonb := '{"Preescolar":["1°","2°","3°"],"Primaria":["1°","2°","3°","4°","5°","6°"],"Secundaria":["1°","2°","3°"]}';
  nivel text;
  grado text;
  perfil float;
  c record;
  i integer;
  metodos metodo_pago[] := array['efectivo','transferencia','transferencia','tarjeta','deposito']::metodo_pago[];
begin
  perform setseed(0.42);

  insert into clientes (nombre) values ('Grupo Educativo (demo)') returning id into cliente;

  for esc in
    select * from (values
      ('Colegio Norte', 'Norte', 28, 2300, 2700, 3100),
      ('Colegio Centro', 'Centro', 24, 2100, 2500, 2900),
      ('Colegio Sur', 'Sur', 18, 1900, 2300, 2700)
    ) as t(nombre, corto, n_alumnos, c_pre, c_pri, c_sec)
  loop
    declare
      escuela uuid;
    begin
      insert into escuelas (cliente_id, nombre, nombre_corto) values (cliente, esc.nombre, esc.corto) returning id into escuela;

      insert into membresias (usuario_id, escuela_id, rol) values ('00000000-0000-0000-0000-0000000000a1', escuela, 'dueno');
      if esc.corto = 'Norte' then
        insert into membresias (usuario_id, escuela_id, rol) values ('00000000-0000-0000-0000-0000000000a2', escuela, 'cajero');
      end if;

      insert into ciclos (escuela_id, nombre, inicio, meses) values (escuela, '2026-2027', '2026-09-01', 10) returning id into ciclo;
      insert into tarifas (escuela_id, ciclo_id, nivel, inscripcion, colegiatura) values
        (escuela, ciclo, 'Preescolar', 3200, esc.c_pre),
        (escuela, ciclo, 'Primaria', 3600, esc.c_pri),
        (escuela, ciclo, 'Secundaria', 4000, esc.c_sec);

      for i in 1 .. esc.n_alumnos loop
        nivel := niveles[1 + floor(random() * 3)::int];
        grado := (grados -> nivel ->> floor(random() * jsonb_array_length(grados -> nivel))::int);
        insert into alumnos (escuela_id, nombre, apellidos, nivel, grado, grupo, tutor_nombre, tutor_telefono, tutor_correo)
        values (
          escuela,
          nombres[1 + floor(random() * array_length(nombres, 1))::int],
          apellidos[1 + floor(random() * array_length(apellidos, 1))::int],
          nivel, grado, (array['A','B'])[1 + floor(random() * 2)::int],
          'Tutor ' || i, '833' || lpad((floor(random() * 10000000))::text, 7, '0'), 'tutor' || i || '@correo.test'
        ) returning id into alumno;

        perform generar_cargos(alumno, '2026-09-01');
        -- La inscripción se cobró antes de iniciar el ciclo.
        update cargos set vence = '2026-08-20' where alumno_id = alumno and concepto = 'inscripcion';

        -- Becas: ~15 % de los alumnos.
        if random() < 0.15 then
          insert into becas (escuela_id, alumno_id, ciclo_id, tipo, valor, motivo)
          values (escuela, alumno, ciclo, 'porcentaje', (array[25, 50, 100])[1 + floor(random() * 3)::int],
                  (array['Excelencia académica', 'Hermanos', 'Hijo de personal', 'Apoyo socioeconómico'])[1 + floor(random() * 4)::int]);
        end if;

        -- Perfil de pago: puntual (65 %), se atrasa (25 %), moroso (10 %).
        perfil := random();
        for c in
          select * from v_cargos where alumno_id = alumno and vence <= '2026-12-31' order by vence
        loop
          if c.total <= 0 then continue; end if;
          if perfil < 0.65
             or (perfil < 0.90 and (c.periodo is null or c.periodo < '2026-11-01'))
             or (perfil >= 0.90 and c.concepto = 'inscripcion') then
            -- Diciembre: solo la mitad de los puntuales ya pagó.
            if c.periodo = '2026-12-01' and random() < 0.45 then continue; end if;
            insert into pagos (escuela_id, alumno_id, cargo_id, monto, metodo, fecha, referencia)
            values (escuela, alumno, c.id, c.total, metodos[1 + floor(random() * 5)::int],
                    least(c.vence - floor(random() * 8)::int, current_date), null);
          elsif perfil < 0.90 and c.periodo = '2026-11-01' and random() < 0.5 then
            -- Pago parcial de noviembre.
            insert into pagos (escuela_id, alumno_id, cargo_id, monto, metodo, fecha)
            values (escuela, alumno, c.id, round(c.total / 2), 'efectivo', c.vence + 5);
          end if;
        end loop;
      end loop;

      -- Uniformes.
      insert into uniformes (escuela_id, prenda, talla, precio, existencia, minimo)
      select escuela, p.prenda, t.talla, p.precio, floor(random() * 25)::int, 5
      from (values ('Playera polo', 320), ('Pants deportivo', 480), ('Suéter', 550), ('Falda', 390), ('Pantalón', 420)) as p(prenda, precio)
      cross join (values ('4'), ('6'), ('8'), ('10'), ('12'), ('14'), ('CH'), ('M'), ('G')) as t(talla);

      -- Gastos de septiembre a diciembre.
      insert into gastos (escuela_id, categoria, descripcion, monto, fecha, metodo)
      select escuela, g.categoria, g.descripcion, round((g.base * (0.85 + random() * 0.3))::numeric, 0), (m::date + g.dia), g.metodo::metodo_pago
      from generate_series('2026-09-01'::date, '2026-12-01'::date, interval '1 month') as m
      cross join (values
        ('Nómina', 'Nómina docentes', esc.n_alumnos * 900, 14, 'transferencia'),
        ('Nómina', 'Nómina administrativa', 12000, 14, 'transferencia'),
        ('Servicios', 'Luz (CFE)', 4200, 5, 'transferencia'),
        ('Servicios', 'Agua e internet', 2100, 7, 'transferencia'),
        ('Mantenimiento', 'Limpieza y mantenimiento', 5500, 20, 'efectivo'),
        ('Materiales', 'Papelería y material didáctico', 3000, 3, 'tarjeta')
      ) as g(categoria, descripcion, base, dia, metodo)
      where (m::date + g.dia) <= current_date;
    end;
  end loop;
end $$;
