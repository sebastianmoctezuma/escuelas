"use client"

import { useFormStatus } from "react-dom"
import { Loader2Icon } from "lucide-react"
import { Button } from "@/components/ui/button"

export function SubmitButton({ children, pendiente }: { children: React.ReactNode; pendiente: string }) {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" size="lg" className="h-10 w-full" disabled={pending} aria-busy={pending}>
      {pending ? (
        <>
          <Loader2Icon className="animate-spin" aria-hidden />
          {pendiente}
        </>
      ) : (
        children
      )}
    </Button>
  )
}
