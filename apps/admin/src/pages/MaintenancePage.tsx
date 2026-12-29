import { CircleCheck, Construction } from "lucide-react"
import { useState, type FormEvent } from "react"
import { useSearchParams } from "react-router"
import { toast } from "sonner"
import { BlockingPreview } from "@/components/preview/AppPreviews"
import { ConfirmDialog } from "@/components/shared/ConfirmDialog"
import { Field } from "@/components/shared/Form"
import { PageHeader } from "@/components/shared/PageHeader"
import { SaveBar } from "@/components/shared/SaveBar"
import { ErrorState, LoadingState } from "@/components/shared/States"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { api, getApiErrorMessage } from "@/lib/api"
import { useAppStatus } from "@/lib/app-status"
import type { AppConfig } from "@/lib/types"

export function MaintenancePage() {
  const { config, setConfig, error, reload } = useAppStatus()
  const [draft, setDraft] = useState<{ maintenanceTitle: string; maintenanceMessage: string } | null>(null)
  const [saving, setSaving] = useState(false)
  const [params, setParams] = useSearchParams()
  const [confirming, setConfirming] = useState(false)

  const header = (
    <PageHeader title="Mantenimiento" description="Bloquea la app temporalmente y explica a los usuarios por qué." />
  )
  if (!config) {
    return (
      <>
        {header}
        {error ? <ErrorState message={error} onRetry={reload} /> : <LoadingState rows={2} />}
      </>
    )
  }

  const active = config.maintenanceEnabled
  const values = draft ?? { maintenanceTitle: config.maintenanceTitle, maintenanceMessage: config.maintenanceMessage }
  const dirty =
    values.maintenanceTitle !== config.maintenanceTitle || values.maintenanceMessage !== config.maintenanceMessage
  const confirmOpen = confirming || params.get("toggle") === "1"

  async function patch(body: Partial<AppConfig>, success: string) {
    try {
      const res = await api.patch<AppConfig>("/admin/config", body)
      setConfig(res.data)
      setDraft(null)
      toast.success(success)
      return true
    } catch (err) {
      toast.error(getApiErrorMessage(err, "No se pudo guardar"))
      return false
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setSaving(true)
    await patch(values, "Mensaje publicado")
    setSaving(false)
  }

  return (
    <>
      {header}
      <section
        className={`flex flex-wrap items-center justify-between gap-4 rounded-xl border p-5 ${
          active ? "border-destructive/40 bg-destructive/5" : "bg-card"
        }`}
      >
        <div className="flex items-center gap-4">
          {active ? <Construction className="size-8 text-destructive" /> : <CircleCheck className="size-8 text-success" />}
          <div>
            <h2 className="font-semibold">{active ? "Mantenimiento ACTIVO" : "Mantenimiento desactivado"}</h2>
            <p className="text-sm text-muted-foreground">
              {active ? "Nadie puede usar la app." : "La app funciona con normalidad."}
            </p>
          </div>
        </div>
        <Button variant={active ? "default" : "destructive"} size="lg" onClick={() => setConfirming(true)}>
          {active ? "Desactivar mantenimiento" : "Activar mantenimiento"}
        </Button>
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <form id="maintenance" onSubmit={handleSubmit} className="grid gap-4">
          <div className="grid gap-4 rounded-xl border bg-card p-5">
            <Field label="Título" hint="Vacío: «Estamos en mantenimiento»">
              {(p) => <Input {...p} value={values.maintenanceTitle} onChange={(e) => setDraft({ ...values, maintenanceTitle: e.target.value })} />}
            </Field>
            <Field label="Mensaje para el usuario" hint="Indica, si puedes, cuándo volverá el servicio">
              {(p) => <Textarea {...p} className="min-h-28" value={values.maintenanceMessage} onChange={(e) => setDraft({ ...values, maintenanceMessage: e.target.value })} />}
            </Field>
          </div>
          <SaveBar dirty={dirty} saving={saving} formId="maintenance" label="Publicar mensaje" onDiscard={() => setDraft(null)} />
        </form>
        <aside className="lg:sticky lg:top-20">
          <BlockingPreview kind="maintenance" title={values.maintenanceTitle} message={values.maintenanceMessage} />
        </aside>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={(open) => {
          setConfirming(open)
          if (!open && params.has("toggle")) setParams({}, { replace: true })
        }}
        title={active ? "¿Desactivar el mantenimiento?" : "¿Activar el mantenimiento?"}
        description={
          active
            ? "Los usuarios podrán volver a usar la app."
            : `Todos los usuarios, en Android y iOS, quedarán fuera de la app y verán este mensaje${dirty ? " (incluidos los cambios que aún no has publicado)" : ""}.`
        }
        confirmLabel={active ? "Desactivar" : "Activar mantenimiento"}
        destructive={!active}
        onConfirm={() =>
          patch(
            active ? { maintenanceEnabled: false } : { ...values, maintenanceEnabled: true },
            active ? "Mantenimiento desactivado" : "Mantenimiento activado",
          )
        }
      />
    </>
  )
}
