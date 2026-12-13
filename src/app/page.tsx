import { redirect } from "next/navigation"
import { RUTA_INICIO } from "@/config/app"

export default function Home() {
  redirect(RUTA_INICIO)
}
