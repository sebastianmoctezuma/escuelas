"use client"

import { useState, useTransition } from "react"
import { toast } from "sonner"
import { Loader2Icon } from "@/components/iconos"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { quitarBeca } from "@/app/(app)/acciones"

// Retirar una beca cambia lo que se le cobra a la familia: se confirma antes.
export function QuitarBeca({ becaId, alumno }: { becaId: string; alumno: string }) {
  const [abierto, setAbierto] = useState(false)
  const [pendiente, startTransition] = useTransition()

  return (
    <Dialog open={abierto} onOpenChange={setAbierto}>
      <DialogTrigger render={<Button variant="ghost" size="sm" className="rounded-lg text-muted-foreground" />}>Retirar</DialogTrigger>
      <DialogContent showCloseButton={false} className="sm:max-w-sm">
        <DialogHeader className="gap-1">
          <DialogTitle className="text-lg font-semibold tracking-[-0.015em]">¿Retirar la beca?</DialogTitle>
          <DialogDescription>
            A {alumno} se le cobrará la colegiatura completa desde ahora, incluidos los meses que aún debe.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2 sm:gap-2">
          <Button variant="outline" className="h-10 flex-1 rounded-xl" onClick={() => setAbierto(false)}>
            Cancelar
          </Button>
          <Button
            variant="destructive"
            className="h-10 flex-1 rounded-xl"
            disabled={pendiente}
            onClick={() =>
              startTransition(async () => {
                const r = await quitarBeca(becaId)
                if (r.error) toast.error(r.error)
                else {
                  toast.success(r.ok)
                  setAbierto(false)
                }
              })
            }
          >
            {pendiente && <Loader2Icon className="animate-spin" />}
            Retirar beca
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
