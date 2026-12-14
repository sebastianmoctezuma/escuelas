import Link from "next/link"
import { normalizar, terminos } from "@/lib/consultas"

// Resalta en el texto las palabras buscadas, sin importar acentos ni mayúsculas
// ("sofia" resalta "Sofía"). Funciona en servidor: no agrega JavaScript al cliente.
export function Resaltar({ texto, q }: { texto: string; q?: string }) {
  const palabras = terminos(q)
  if (!palabras.length || !texto) return <>{texto}</>

  // Mapa carácter normalizado → posición en el original (los acentos no cambian la
  // longitud al quitarse por carácter, pero se calcula igual por seguridad).
  let norm = ""
  const origen: number[] = []
  for (let i = 0; i < texto.length; i++) {
    const n = normalizar(texto[i])
    for (let k = 0; k < n.length; k++) {
      norm += n[k]
      origen.push(i)
    }
  }

  const marcas = new Array<boolean>(texto.length).fill(false)
  for (const p of palabras) {
    let desde = 0
    for (let at = norm.indexOf(p, desde); at !== -1; at = norm.indexOf(p, desde)) {
      for (let j = at; j < at + p.length; j++) marcas[origen[j]] = true
      desde = at + p.length
    }
  }

  const partes: { t: string; m: boolean }[] = []
  for (let i = 0; i < texto.length; i++) {
    const ultima = partes.at(-1)
    if (ultima && ultima.m === marcas[i]) ultima.t += texto[i]
    else partes.push({ t: texto[i], m: marcas[i] })
  }
  return (
    <>
      {partes.map((p, i) =>
        p.m ? (
          <mark key={i} className="rounded-[3px] bg-[oklch(0.94_0.08_95)] px-px text-inherit dark:bg-[oklch(0.45_0.08_95)]">
            {p.t}
          </mark>
        ) : (
          <span key={i}>{p.t}</span>
        )
      )}
    </>
  )
}

// Línea de conteo arriba de la lista cuando hay búsqueda o filtro.
export function ConteoBusqueda({
  total,
  q,
  nivel,
  ruta,
  limite = 300,
}: {
  total: number
  q?: string
  nivel?: string
  ruta: string
  limite?: number
}) {
  if (!q?.trim() && !nivel) return null
  return (
    <p className="flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground" role="status">
      <span>
        <span className="font-medium text-foreground tabular-nums">
          {total >= limite ? `${limite}+` : total}
        </span>{" "}
        {total === 1 ? "resultado" : "resultados"}
        {q?.trim() && (
          <>
            {" "}
            para «<span className="text-foreground">{q.trim()}</span>»
          </>
        )}
        {nivel && ` en ${nivel}`}
      </span>
      <Link href={ruta} className="text-primary hover:underline">
        Quitar filtros
      </Link>
    </p>
  )
}
