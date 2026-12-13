import "server-only"
import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"
import { io } from "next/cache"
import type { Database } from "./database.types"

// Cliente para Server Components, Server Actions y Route Handlers. Uno por request.
export async function createClient() {
  const cookieStore = await cookies()
  // Supabase lee la hora (Date.now) para revisar si el token venció. Con Partial
  // Prefetching las cookies pueden resolverse al prerenderizar; io() marca que lo que
  // sigue corre en cada request y evita el error "unstable value Date.now()".
  await io()

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      global: {
        // Ninguna llamada a Supabase debe dejar el login colgado: 10 s y error claro.
        fetch: (url, init) =>
          fetch(url, { ...init, signal: init?.signal ?? AbortSignal.timeout(10_000) }),
      },
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
          } catch {
            // En un Server Component las cookies son de solo lectura. El refresco real
            // de la sesión lo hace src/proxy.ts en cada navegación.
          }
        },
      },
    }
  )
}
