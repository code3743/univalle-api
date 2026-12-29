import { useState, type FormEvent } from "react"
import { Field } from "@/components/shared/Form"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import type { AppModule } from "@/lib/types"

export function BlockModuleDialog({
  module,
  onClose,
  onBlock,
}: {
  module: AppModule
  onClose: () => void
  onBlock: (message: string) => Promise<boolean>
}) {
  const [message, setMessage] = useState(module.disabledMessage ?? "")
  const [submitted, setSubmitted] = useState(false)
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setSubmitted(true)
    if (!message.trim()) return
    setSaving(true)
    if (await onBlock(message.trim())) onClose()
    else setSaving(false)
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !saving && onClose()}>
      <DialogContent className="sm:max-w-md">
        <form noValidate onSubmit={handleSubmit} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>Bloquear «{module.label}»</DialogTitle>
            <DialogDescription>
              Seguirá visible, pero nadie podrá entrar y saldrá de los accesos rápidos.
            </DialogDescription>
          </DialogHeader>
          <Field
            label="Mensaje para el usuario"
            error={submitted && !message.trim() ? "Escribe el motivo" : null}
          >
            {(p) => <Textarea {...p} autoFocus value={message} onChange={(e) => setMessage(e.target.value)} />}
          </Field>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={saving}>Cancelar</Button>
            <Button type="submit" disabled={saving}>{saving ? "Bloqueando…" : "Bloquear módulo"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
