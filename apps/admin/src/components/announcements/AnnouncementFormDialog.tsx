import { useState, type FormEvent } from "react"
import { toast } from "sonner"
import { AnnouncementPreview } from "@/components/preview/AppPreviews"
import { Field, SwitchField } from "@/components/shared/Form"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { api, getApiErrorMessage } from "@/lib/api"
import { isHttpUrl } from "@/lib/format"
import type { Announcement } from "@/lib/types"

interface AnnouncementFormDialogProps {
  onClose: () => void
  /** null creates a new announcement. */
  announcement: Announcement | null
  announcements: Announcement[]
  onSaved: () => Promise<void>
}

/** Mounted only while open, so its state starts fresh each time. */
export function AnnouncementFormDialog({ onClose, announcement, announcements, onSaved }: AnnouncementFormDialogProps) {
  const [values, setValues] = useState({
    title: announcement?.title ?? "",
    description: announcement?.description ?? "",
    imageUrl: announcement?.imageUrl ?? "",
    active: announcement?.active ?? true,
  })
  const [submitted, setSubmitted] = useState(false)
  const [saving, setSaving] = useState(false)
  const set = (patch: Partial<typeof values>) => setValues((v) => ({ ...v, ...patch }))

  const errors = {
    title: !values.title.trim(),
    description: !values.description.trim(),
    imageUrl: values.imageUrl !== "" && !isHttpUrl(values.imageUrl),
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setSubmitted(true)
    if (Object.values(errors).some(Boolean)) return

    const body = { ...values, imageUrl: values.imageUrl || null }
    setSaving(true)
    try {
      if (announcement) {
        await api.patch(`/admin/announcements/${announcement.id}`, body)
        toast.success("Anuncio actualizado")
      } else {
        // New announcements go first, so they're the first thing users read.
        const sortOrder = Math.min(1, ...announcements.map((a) => a.sortOrder)) - 1
        await api.post("/admin/announcements", { ...body, sortOrder })
        toast.success("Anuncio creado")
      }
      await onSaved()
      onClose()
    } catch (error) {
      toast.error(getApiErrorMessage(error, "No se pudo guardar el anuncio"))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !saving && onClose()}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-3xl">
        <form noValidate onSubmit={handleSubmit} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>{announcement ? "Editar anuncio" : "Nuevo anuncio"}</DialogTitle>
            <DialogDescription>Los anuncios activos se publican al guardar.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_260px]">
            <div className="grid content-start gap-4">
              <Field label="Título" error={submitted && errors.title ? "Escribe un título" : null}>
                {(p) => <Input {...p} value={values.title} onChange={(e) => set({ title: e.target.value })} />}
              </Field>
              <Field
                label="Contenido"
                hint={`${values.description.length} caracteres`}
                error={submitted && errors.description ? "Escribe el contenido" : null}
              >
                {(p) => (
                  <Textarea {...p} className="min-h-40" value={values.description} onChange={(e) => set({ description: e.target.value })} />
                )}
              </Field>
              <Field
                label="URL de imagen (opcional)"
                hint="Déjala vacía para publicar solo texto"
                error={errors.imageUrl ? "Debe ser una URL http o https" : null}
              >
                {(p) => <Input {...p} type="url" placeholder="https://…" value={values.imageUrl} onChange={(e) => set({ imageUrl: e.target.value.trim() })} />}
              </Field>
              <SwitchField
                label="Activo"
                hint="Visible para los usuarios de la app"
                checked={values.active}
                onCheckedChange={(active) => set({ active })}
              />
            </div>
            <AnnouncementPreview {...values} />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={saving}>Cancelar</Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Guardando…" : announcement ? "Guardar cambios" : "Crear anuncio"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
