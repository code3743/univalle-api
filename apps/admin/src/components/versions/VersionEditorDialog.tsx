import { ArrowRight, TriangleAlert } from "lucide-react"
import { useState, type FormEvent } from "react"
import { toast } from "sonner"
import { BlockingPreview } from "@/components/preview/AppPreviews"
import { Field, FormSection, SwitchField } from "@/components/shared/Form"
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
import type { Platform, PlatformVersion } from "@/lib/types"
import { compareVersions, PLATFORM_LABELS, VERSION_PATTERN } from "@/lib/version"

const LABELS = {
  enabled: "Plataforma",
  latestVersion: "Última versión",
  minRequiredVersion: "Versión mínima",
  storeUrl: "Enlace",
  updateMessage: "Mensaje",
} as const

const show = (value: string | boolean | null | undefined) =>
  typeof value === "boolean" ? (value ? "Habilitada" : "Deshabilitada") : value || "—"

interface VersionEditorDialogProps {
  platform: Platform
  version: PlatformVersion | null
  onClose: () => void
  onSaved: () => Promise<void>
}

/** Two steps: edit, then review exactly what will change before publishing. */
export function VersionEditorDialog({ platform, version, onClose, onSaved }: VersionEditorDialogProps) {
  const [values, setValues] = useState({
    enabled: version?.enabled ?? true,
    latestVersion: version?.latestVersion ?? "",
    minRequiredVersion: version?.minRequiredVersion ?? "",
    storeUrl: version?.storeUrl ?? "",
    updateMessage: version?.updateMessage ?? "",
  })
  const [submitted, setSubmitted] = useState(false)
  const [reviewing, setReviewing] = useState(false)
  const [saving, setSaving] = useState(false)
  const set = (patch: Partial<typeof values>) => setValues((v) => ({ ...v, ...patch }))
  const label = PLATFORM_LABELS[platform]

  const latestValid = VERSION_PATTERN.test(values.latestVersion)
  const minValid = VERSION_PATTERN.test(values.minRequiredVersion)
  const errors = {
    latestVersion: latestValid ? null : "Usa el formato 1.2.3",
    minRequiredVersion: !minValid
      ? "Usa el formato 1.2.3"
      : latestValid && compareVersions(values.minRequiredVersion, values.latestVersion) > 0
        ? "No puede superar la última versión"
        : null,
    storeUrl: URL.canParse(values.storeUrl) ? null : "Escribe una URL completa, ej. https://…",
  }
  const changes = (Object.keys(LABELS) as (keyof typeof LABELS)[]).filter(
    (field) => !version || values[field] !== version[field],
  )

  const forcesUpdate =
    values.enabled && (!version || compareVersions(values.minRequiredVersion, version.minRequiredVersion) > 0)
  const blocks = !values.enabled && version?.enabled !== false

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setSubmitted(true)
    if (Object.values(errors).some(Boolean)) return
    if (!reviewing) {
      setReviewing(true)
      return
    }
    setSaving(true)
    try {
      await api.put(`/admin/versions/${platform.toLowerCase()}`, values)
      toast.success(`Configuración de ${label} publicada`)
      await onSaved()
      onClose()
    } catch (error) {
      toast.error(getApiErrorMessage(error, "No se pudo publicar la configuración"))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !saving && onClose()}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-lg">
        <form noValidate onSubmit={handleSubmit} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>{reviewing ? `Revisar cambios de ${label}` : `Configurar ${label}`}</DialogTitle>
            <DialogDescription>
              {reviewing ? "Se aplicará de inmediato a la app." : "La app consulta estos valores cada vez que se abre."}
            </DialogDescription>
          </DialogHeader>

          {reviewing ? (
            <>
              {changes.length === 0 ? (
                <p className="text-sm text-muted-foreground">No hay cambios respecto a lo publicado.</p>
              ) : (
                <dl className="grid divide-y rounded-lg border">
                  {changes.map((field) => (
                    <div key={field} className="grid gap-1 p-3">
                      <dt className="text-xs text-muted-foreground">{LABELS[field]}</dt>
                      <dd className="flex flex-wrap items-center gap-2 text-sm break-all">
                        <span className="text-muted-foreground line-through">{show(version?.[field])}</span>
                        <ArrowRight className="size-3.5 shrink-0" />
                        <span className="font-medium">{show(values[field])}</span>
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
              {(blocks || forcesUpdate) && (
                <p role="alert" className="flex gap-2 rounded-lg bg-warning/10 p-3 text-sm">
                  <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warning" />
                  {blocks
                    ? `Deshabilitar ${label} bloquea la app en todos sus dispositivos con la pantalla de mantenimiento.`
                    : `Quienes tengan una versión anterior a ${values.minRequiredVersion} no podrán usar la app hasta actualizar. Comprueba que esa versión ya esté en la tienda.`}
                </p>
              )}
              {forcesUpdate && <BlockingPreview kind="update" message={values.updateMessage} />}
            </>
          ) : (
            <>
              <SwitchField
                label="Plataforma habilitada"
                hint="Si la apagas, la app muestra mantenimiento en esta plataforma"
                checked={values.enabled}
                onCheckedChange={(enabled) => set({ enabled })}
              />
              <FormSection title="Versiones">
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Última versión" hint="Por debajo de esta se sugiere actualizar" error={submitted ? errors.latestVersion : null}>
                    {(p) => <Input {...p} className="font-mono" placeholder="1.2.0" value={values.latestVersion} onChange={(e) => set({ latestVersion: e.target.value.trim() })} />}
                  </Field>
                  <Field
                    label="Versión mínima"
                    hint="Por debajo de esta es obligatorio"
                    error={submitted || (latestValid && minValid) ? errors.minRequiredVersion : null}
                  >
                    {(p) => <Input {...p} className="font-mono" placeholder="1.0.0" value={values.minRequiredVersion} onChange={(e) => set({ minRequiredVersion: e.target.value.trim() })} />}
                  </Field>
                </div>
              </FormSection>
              <FormSection title="Actualización">
                <Field label={platform === "IOS" ? "Enlace de App Store" : "Enlace de tienda o descarga"} error={submitted ? errors.storeUrl : null}>
                  {(p) => <Input {...p} type="url" value={values.storeUrl} onChange={(e) => set({ storeUrl: e.target.value.trim() })} />}
                </Field>
                <Field label="Notas de la actualización (opcional)" hint="Se muestran al invitar a actualizar">
                  {(p) => <Textarea {...p} value={values.updateMessage} onChange={(e) => set({ updateMessage: e.target.value })} />}
                </Field>
              </FormSection>
            </>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" disabled={saving} onClick={reviewing ? () => setReviewing(false) : onClose}>
              {reviewing ? "Volver" : "Cancelar"}
            </Button>
            <Button type="submit" disabled={saving || (reviewing && changes.length === 0)}>
              {saving ? "Publicando…" : reviewing ? "Publicar" : "Revisar cambios"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
