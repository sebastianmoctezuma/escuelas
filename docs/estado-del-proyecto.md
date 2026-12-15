# Escuelas: estado del proyecto

> Nombre provisional. Última actualización: 15 de diciembre de 2026.
> Este documento junta lo que se decidió, lo que está construido, cómo funciona y lo que
> falta. Para levantar el proyecto en local, ver el [README](../README.md).

---

## 1. Qué es

Un sistema web para administrar escuelas: alumnos e inscripciones, colegiaturas por mes,
becas, uniformes, gastos y adeudos.

- **Primer cliente:** una persona con **3 escuelas**. Necesita verlas por separado o juntas.
- **Meta:** venderlo después a otras escuelas (SaaS). Un mismo usuario puede entrar a varias
  escuelas, y otro cliente puede preferir un usuario por escuela. El modelo soporta las dos cosas.
- **Lo que pidieron al inicio:** inventario de uniformes; colegiaturas e inscripciones;
  registrar quién pagó y cómo; ver quién debe; dividir por meses; un área de gastos;
  separar por escuela; ver quién tiene beca.

## 2. Decisiones tomadas

| Tema | Decisión |
|---|---|
| Frontend | **Todo gratuito.** Sin componentes de paga (se descartaron MUI X Pro/Premium y Tailwind Plus) |
| Stack | Next.js 16 + TypeScript + Tailwind 4 + shadcn/ui (Base UI) + Supabase + Vercel |
| Despliegue | Vercel, cuenta personal. Mientras haya un cliente que pague, conviene el plan Pro (el gratis prohíbe uso comercial) |
| Dominio | Subdominio de `strok.com.mx` mientras no haya nombre definitivo |
| Nombre | Provisional: **"Escuelas"**. Se cambia en `src/config/app.ts` |
| Registro | **Sin registro abierto.** Los usuarios entran por invitación |
| Cajera | **No se va a agregar.** El rol existe en el modelo, pero no se usa |
| Pagos en línea (Stripe) | Fuera por ahora. Tampoco hay landing todavía |
| Corte de caja | Fuera del alcance |
| Recibos y facturas | Fuera del alcance: los maneja la escuela |
| Forma de pago | Se queda como dato del pago (efectivo, transferencia, tarjeta, depósito); no se pregunta |
| Colegiaturas | **Se cobran los 12 meses.** Algunas familias **difieren a 10 meses**. Falta la regla exacta (ver preguntas 11 y 12) |
| Diseño | Estilo Apple / Emil Kowalski, sobrio, un solo azul de marca. Panel lateral como el backoffice de Yaqui Pádel |

## 3. Arquitectura

### Organización de los datos (multi-escuela)

```
cliente (quien paga el servicio)
  └─ escuelas
       └─ alumnos, ciclos, tarifas, cargos, pagos, becas, uniformes, gastos

usuario ──(membresía + rol)──> escuela
```

- Todas las tablas llevan `escuela_id`, y las **reglas de acceso (RLS)** de Postgres solo dejan
  ver o escribir las escuelas del usuario.
- Roles por escuela: `dueno`, `admin`, `cajero`, `consulta`.
  - Ver: cualquier miembro.
  - Cobrar, inscribir y mover inventario: dueño, admin y cajero.
  - Gastos, ciclos, tarifas y borrar: dueño y admin.
- Un **cargo** es lo que se le cobra al alumno (inscripción, cada colegiatura, un uniforme).
  Los **pagos** se aplican a un cargo y pueden ser parciales.
- La vista `v_cargos` calcula beca, pagado, saldo y estado (`pagado`, `parcial`, `pendiente`,
  `vencido`). `v_saldos_alumno` suma por alumno.

### Migraciones (`supabase/migrations/`)

| Archivo | Contenido |
|---|---|
| `…_esquema_inicial.sql` | Tablas, RLS, `v_cargos`, `generar_cargos()` (inscripción y colegiaturas desde el mes en que entra el alumno), perfil automático |
| `…_resumenes.sql` | `v_saldos_alumno`, `resumen_mensual()`, `resumen_escuelas()`, `ajustar_existencia()` (inventario atómico) |
| `…_busqueda.sql` | Columna `alumnos.busqueda` (sin acentos: nombre, apellidos, tutor, nivel, grado, grupo) con índice de trigramas |

`supabase/seed.sql` carga datos de ejemplo: 3 escuelas (Norte, Centro, Sur), unos 70 alumnos con
pagos de septiembre a diciembre, becas, uniformes y gastos. Usuarios de prueba:
`admin@escuelas.test` (dueña de las 3) y `cajera@escuelas.test` (solo Norte). La contraseña de
los dos es `Escuelas2026`.

### Autenticación

| Pieza | Qué hace |
|---|---|
| `/login`, `/recuperar`, `/restablecer`, `/auth/confirm` | Iniciar sesión, recuperar contraseña e invitación. Los enlaces de los correos usan `token_hash`, así que funcionan en otro navegador |
| `src/proxy.ts` | Refresca la sesión y manda a `/login` a quien no la tiene |
| `src/lib/contexto.ts` | `getContexto()`: valida el token con `getClaims()` y lee las escuelas del usuario (en caché por usuario) y la escuela elegida (cookie `escuela`) |

### Caché (listo para datos reales)

- `src/lib/datos.ts` tiene todas las lecturas del panel con `"use cache"`.
- La función exportada primero resuelve **qué escuelas puede ver el usuario**. La interna, que no
  se exporta, consulta solo esas escuelas usando la llave de servicio. Así el caché se comparte
  entre todos los usuarios de una misma escuela.
- Cada entrada lleva la etiqueta `escuela:<id>`. Las acciones del servidor llaman
  `updateTag(...)` al escribir, y quien guardó ve su cambio de inmediato.
- `hoy` entra como argumento cuando el resultado depende de la fecha, para que no se sirvan
  los vencidos de ayer.
- Al iniciar o cerrar sesión se limpia el caché del navegador.
- En producción hace falta la variable `SUPABASE_SECRET_KEY` (solo servidor). Con mucho
  tráfico conviene pasar a `use cache: remote`.

## 4. Módulos construidos

| Módulo | Qué hace |
|---|---|
| **Resumen** | Saludo con lo importante del día; cobranza del mes (cobrado contra esperado) con accesos a Cobrar, Inscribir y Gasto; indicadores con tendencia contra el mismo periodo del mes anterior; gráfica del ciclo (Cobrado / Gastos / Balance); quién debe más; tarjeta de la escuela; lo que falta por cobrar. Cada tarjeta lleva a su módulo |
| **Alumnos** | Lista con búsqueda; inscribir alumno (genera sus cargos) |
| **Estado de cuenta** | Cargos del ciclo con beca aplicada, cobrar cada cargo, historial de pagos, asignar o cambiar beca |
| **Colegiaturas** | Cuadrícula alumno × mes; tocar un mes pendiente registra el pago. El estado se distingue por forma además de color |
| **Adeudos** | Quién debe, cuánto y desde cuándo; teléfono del tutor; copiar un recordatorio o la lista completa |
| **Becas** | Por porcentaje o monto fijo; lo que se deja de cobrar en el ciclo; retirar con confirmación |
| **Uniformes** | Pestañas por escuela con alertas; tabla prenda × talla; tocar una talla para −1 / +1 / +5 o fijar la cantidad; precio editable; filtro "Solo lo que falta" |
| **Gastos** | Por mes y categoría; registrar gasto |

### Navegación

- Panel lateral azul de altura completa. Pastilla activa blanca, grupos (cobranza · alumnos ·
  operación) y modo compacto con el botón dentro del panel (⇧⌘S), como en Yaqui. En celular
  se abre como cajón.
- Barra superior con la ruta (por ejemplo "Alumnos › Estado de cuenta") y **búsqueda rápida ⌘K**:
  módulos, alumnos de todas las escuelas, acciones y cambio de escuela.
- `?nuevo=1` abre el formulario de Inscribir o de Registrar gasto al llegar.
- "Volver" desde un alumno regresa a la lista de donde venías, con sus filtros.
- Buscadores (Alumnos, Colegiaturas, Adeudos): sin acentos y por palabras ("sofia cruz",
  "3° secundaria", "grupo b"), con índice en la base, coincidencias resaltadas, `/` para enfocar
  y `Esc` para limpiar.
- Esqueletos con la forma real de cada pantalla.

## 5. Diseño

- **Tipografía del sistema** (San Francisco en Apple). Títulos grandes con tracking negativo y
  números tabulares en las cifras.
- **Color:**
  - Azul tinta de marca para acciones, lo seleccionado y los íconos neutros o positivos.
  - Rojo para fugas que piden acción (vencido, adeudos).
  - Gris pizarra para salidas normales (gastos).
  - Verde, azul, gris y rojo solo para los estados de cobro.
- **Íconos sólidos** (Phosphor, peso fill) con el glifo blanco sobre un cuadro de color. Flechas
  y signos en peso bold.
- **Movimiento:** curvas ease-out propias, botones que responden al presionar (escala 0.97),
  la tarjeta de login "niega con la cabeza" si la contraseña es incorrecta, y se respeta
  "reducir movimiento".
- **Accesibilidad:**
  - Contraste de 4.5:1 en texto y 3:1 en las barras de la gráfica.
  - Nada menor a 12 px.
  - Foco visible para teclado.
  - Áreas táctiles de 44 px.
  - El estado nunca depende solo del color.

## 6. Rendimiento medido (producción, local)

| Medida | Resultado |
|---|---|
| Aparece la pantalla al cambiar de módulo | 25–40 ms |
| Respuesta del servidor con caché | 10–50 ms |
| Colegiaturas (70 alumnos × 10 meses) | Bajó de 956 KB a 619 KB con un solo diálogo de pago delegado y estilos en CSS |

## 7. Pendiente

### Depende de las respuestas de la escuela
- **Plan de pago por alumno:** 12 mensualidades o diferido a 10, y cómo se reparte el monto.
- **Ciclo de 12 meses** (hoy los datos de ejemplo usan 10, de septiembre a junio).
- Recargos, descuentos, otros cobros, precios especiales, reinscripción.
- Venta de uniforme cargada a la cuenta del alumno (si se puede pagar después).
- Gastos compartidos entre las 3 escuelas.
- Avisos de adeudo por WhatsApp a los papás (si lo quieren).

### No depende de ellos
- Pantalla de usuarios e invitaciones.
- Configurar ciclos y tarifas desde el panel.
- Importar alumnos y pagos desde Excel.
- Proyecto de Supabase en la nube, despliegue en Vercel y plantillas de correo en Supabase.

## 8. Preguntas para la escuela

Versión final, lista para mandar por WhatsApp:

```
Hola 👋 Para dejar el sistema como lo necesitan, te comparto unas preguntas. Puedes contestar breve.

1. Cómo se llama cada escuela y qué niveles tiene? (ej. preescolar, primaria, secundaria)
2. Qué datos piden al inscribir a un alumno? (ej. nombre, grado, grupo, nombre y teléfono del papá o mamá)
3. Cuánto cuesta la inscripción en cada escuela? O es igual en las 3?
4. Si un alumno entra a mitad del año, a partir de qué mes se le empieza a cobrar?
5. Si un alumno se da de baja, se le deja de cobrar a partir de ese mes?
6. Cuánto cuesta la colegiatura mensual en cada escuela? Cambia según el grado?
7. En qué mes empiezan y en qué mes terminan los 12 pagos?
8. Hasta qué día del mes tienen para pagar?
9. Si pagan tarde, se cobra un recargo? De cuánto?
10. Se permite pagar una parte del mes y el resto después?
11. Quien paga en 10 meses, paga el mismo total del año pero en pagos más altos? Ejemplo: en lugar de 12 pagos de $2,000, hace 10 pagos de $2,400.
12. En qué meses se hacen esos 10 pagos?
13. El plan (12 o 10 meses) se elige al inscribirse o se puede elegir después?
14. Se puede cambiar de plan a mitad del año?
15. Hay descuento si pagan el año completo por adelantado?
16. Además de inscripción, colegiatura y uniformes, cobran algo más? (ej. material, libros, eventos, transporte, graduación)
17. Hay alumnos con un precio especial que no sea beca? (ej. un acuerdo con la familia)
18. Hoy, cómo le avisan a una familia que tiene pagos atrasados?
19. Ese aviso es solo para ti o quieres que también les llegue a los papás por WhatsApp?
20. Las becas son por porcentaje (ej. 50 %) o por una cantidad fija?
21. Si un alumno con beca paga en 10 meses, el descuento se reparte en esos 10 pagos?
22. Hay descuento por hermanos? De cuánto?
23. El uniforme se paga al momento o se puede pagar después?
24. Las prendas y los precios del uniforme son los mismos en las 3 escuelas?
25. Qué prendas y tallas manejan, y cuántas piezas tienen hoy de cada una?
26. Tienen gastos que son de las 3 escuelas juntas? (ej. el contador o alguien que trabaja en todas) Si sí, se reparten entre las 3 o se manejan aparte?
27. Al terminar el año, hay reinscripción? Cuánto cuesta y cuándo se cobra?
28. Los alumnos pasan de grado todos o hay casos que repiten o no regresan?
29. Qué te gustaría ver primero al entrar al sistema cada día?
30. Tu contador necesita algún reporte? Cada cuánto?
31. Qué roles va a haber en el sistema? Solo administrador o también alguien más (ej. directora, contador)?
32. Hoy cómo llevan los pagos? (Excel, libreta u otro sistema) Nos puedes pasar esa información para cargarla?
33. Cargamos los pagos de este año desde el inicio o empezamos desde un mes en adelante?

¡Gracias! 🙌
```

**Indispensables para arrancar:** 1, 3, 6, 7, 11, 12, 19, 23 y 32.

## 9. Historial

| Commit | Qué se hizo |
|---|---|
| `cde147b` | Login con Supabase Auth: iniciar sesión, recuperar y restablecer contraseña |
| `6f1c860` | Login rediseñado al estilo Apple |
| `96c0750` | Panel multi-escuela con los 7 módulos y RLS |
| `86c712b` | Resumen rediseñado (cobranza del mes, tendencias, flujo del ciclo) |
| `9638bf5` | Íconos sólidos, navegación inmediata y caché por escuela |
| `b444ebf` | Revisión UI/UX: contraste, color no como único indicador, accesibilidad |
| `1b1a4d1` / `db09998` | Panel azul (primero flotante, luego de altura completa) y tonos con significado |
| `05af6fe` | Buscadores sin acentos, por palabras y con índice |
| `2ec6ec2` | Uniformes por escuela, tabla prenda × talla, precios editables |
| `996b4b8` | Búsqueda rápida ⌘K, migas, esqueletos y cuadrícula ligera |
| `d24cf3a` / `520e319` | Barra superior y panel compacto como en Yaqui |
