import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"
import { RUTA_INICIO, RUTAS_PUBLICAS } from "@/config/app"

// Corre en cada navegación: refresca la sesión de Supabase y manda a /login a quien
// no la tiene. Es una primera barrera de UX; la autorización real la hacen las páginas
// (getUser) y, para los datos, las reglas RLS de la base.
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options))
        },
      },
    }
  )

  // No meter lógica entre crear el cliente y esta línea. getClaims valida la firma del
  // token localmente y lo renueva si venció, sin ida y vuelta al servidor de Auth.
  let conSesion = false
  try {
    const { data } = await supabase.auth.getClaims()
    conSesion = Boolean(data?.claims)
  } catch {
    conSesion = false
  }

  const ruta = request.nextUrl.pathname
  const esPublica = RUTAS_PUBLICAS.some((r) => ruta === r || ruta.startsWith(`${r}/`))

  const redirigir = (destino: string, conservarRuta = false) => {
    const url = request.nextUrl.clone()
    url.pathname = destino
    url.search = ""
    if (conservarRuta && ruta !== "/") url.searchParams.set("next", ruta + request.nextUrl.search)
    const r = NextResponse.redirect(url)
    // Conserva las cookies que pudo haber renovado getClaims.
    response.cookies.getAll().forEach((c) => r.cookies.set(c))
    return r
  }

  if (!conSesion && !esPublica) return redirigir("/login", true)
  if (conSesion && (esPublica || ruta === "/")) return redirigir(RUTA_INICIO)

  return response
}

export const config = {
  // Fuera: estáticos, imágenes y /auth/* (ahí se canjea el enlace del correo por la
  // sesión; si el proxy también toca las cookies en paralelo, la sesión se pierde).
  matcher: ["/((?!_next/static|_next/image|favicon.ico|auth/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
}
