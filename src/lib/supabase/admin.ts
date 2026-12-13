import "server-only"
import { createClient } from "@supabase/supabase-js"
import type { Database } from "./database.types"

// Cliente con la llave secreta: IGNORA RLS. Solo se usa dentro de lib/datos.ts, en
// funciones de lectura en caché que reciben escuelas ya validadas por getSesion().
// Nunca para escribir y nunca importado desde un componente de cliente.
let cliente: ReturnType<typeof createClient<Database>> | null = null

export function supabaseServicio() {
  cliente ??= createClient<Database>(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: {
      fetch: (url, init) => fetch(url, { ...init, cache: "no-store", signal: init?.signal ?? AbortSignal.timeout(10_000) }),
    },
  })
  return cliente
}
