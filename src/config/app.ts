// Nombre provisional. Cambiarlo aquí cambia el título, los textos y los correos de la app
// (los correos de Supabase viven en supabase/templates/).
export const APP_NAME = "Escuelas"
export const APP_DESCRIPTION = "Administración escolar: alumnos, colegiaturas, becas, uniformes y gastos."

// Rutas a donde se puede entrar sin sesión. Todo lo demás exige login.
export const RUTAS_PUBLICAS = ["/login", "/recuperar"] as const
export const RUTA_INICIO = "/inicio"
