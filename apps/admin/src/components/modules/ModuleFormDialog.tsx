import { useState, type FormEvent } from "react"
import { toast } from "sonner"
import { Field, FormSection, SwitchField } from "@/components/shared/Form"
import { ModuleIcon } from "@/components/shared/ModuleIcon"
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
import { normalizeText } from "@/lib/format"
import { APP_ICONS, APP_ROUTES } from "@/lib/module-catalog"
import type { AppModule } from "@/lib/types"
import { cn } from "@/lib/utils"

interface ModuleFormDialogProps {
  onClose: () => void
  /** null creates a new module. */
  module: AppModule | null
  modules: AppModule[]
  onSaved: () => Promise<void>
}

const toKey = (label: string) =>
  normalizeText(label).replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "")

/** Mounted only while open, so its state starts fresh each time. */
export function ModuleFormDialog({ onClose, module, modules, onSaved }: ModuleFormDialogProps) {
  const [values, setValues] = useState({
    key: module?.key ?? "",
    label: module?.label ?? "",
    description: module?.description ?? "",
    icon: module?.icon ?? "notebook-text",
    color: module?.color ?? "#FF0000",
    route: module?.route ?? "",
    enabledAndroid: module?.enabledAndroid ?? true,
    enabledIos: module?.enabledIos ?? true,
    disabled: module?.disabled ?? false,
    disabledMessage: module?.disabledMessage ?? "",
  })
  const [keyTouched, setKeyTouched] = useState(Boolean(module))
  const [submitted, setSubmitted] = useState(false)
  const [saving, setSaving] = useState(false)

  const set = (patch: Partial<typeof values>) => setValues((v) => ({ ...v, ...patch }))
  const required = (value: string) => (submitted && !value.trim() ? "Este campo es obligatorio" : null)

  const errors = {
    label: !values.label.trim(),
    key: !values.key.trim() || (!module && modules.some((m) => m.key === values.key)),
    icon: !values.icon.trim(),
    color: !/^#[0-9A-Fa-f]{6}$/.test(values.color),
    route: !values.route.startsWith("/"),
    disabledMessage: values.disabled && !values.disabledMessage.trim(),
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setSubmitted(true)
    if (Object.values(errors).some(Boolean)) return

    const { key, disabledMessage, ...rest } = values
    const body = { ...rest, disabledMessage: values.disabled ? disabledMessage.trim() : undefined }
    setSaving(true)
    try {
      if (module) {
        // Order and quick access are managed from their own screens, so they're left untouched.
        await api.patch(`/admin/modules/${encodeURIComponent(module.key)}`, body)
        toast.success("Módulo actualizado")
      } else {
        const sortOrder = Math.max(-1, ...modules.map((m) => m.sortOrder)) + 1
        await api.post("/admin/modules", { ...body, key, sortOrder, quickAccessOrder: null })
        toast.success("Módulo creado")
      }
      await onSaved()
      onClose()
    } catch (error) {
      toast.error(getApiErrorMessage(error, "No se pudo guardar el módulo"))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !saving && onClose()}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-xl">
        <form noValidate onSubmit={handleSubmit} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>{module ? `Editar «${module.label}»` : "Nuevo módulo"}</DialogTitle>
            <DialogDescription>Cómo se ve y se comporta esta sección en la app.</DialogDescription>
          </DialogHeader>

          <div className="flex items-center gap-3 rounded-lg bg-muted/60 p-3">
            <ModuleIcon icon={values.icon} color={errors.color ? "#888888" : values.color} />
            <div className="min-w-0">
              <p className="truncate font-medium">{values.label || "Nombre del módulo"}</p>
              <p className="truncate text-xs text-muted-foreground">{values.route || "/ruta"}</p>
            </div>
          </div>

          <FormSection title="Identidad">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Nombre" error={required(values.label)}>
                {(p) => (
                  <Input
                    {...p}
                    value={values.label}
                    onChange={(e) =>
                      set({ label: e.target.value, ...(keyTouched ? {} : { key: toKey(e.target.value) }) })
                    }
                  />
                )}
              </Field>
              <Field
                label="Identificador"
                hint={module ? "No se puede cambiar" : "Único; la app lo usa como referencia"}
                error={
                  required(values.key) ??
                  (submitted && errors.key ? "Ya existe un módulo con este identificador" : null)
                }
              >
                {(p) => (
                  <Input
                    {...p}
                    className="font-mono"
                    disabled={Boolean(module)}
                    value={values.key}
                    onChange={(e) => {
                      setKeyTouched(true)
                      set({ key: e.target.value })
                    }}
                  />
                )}
              </Field>
            </div>
            <Field label="Descripción (opcional)" hint="Solo se ve en el panel">
              {(p) => <Textarea {...p} value={values.description} onChange={(e) => set({ description: e.target.value })} />}
            </Field>
          </FormSection>

          <FormSection title="Apariencia">
            <div role="group" aria-label="Iconos incluidos en la app" className="flex flex-wrap gap-1.5">
              {Object.entries(APP_ICONS).map(([name, Icon]) => (
                <button
                  key={name}
                  type="button"
                  title={name}
                  aria-label={name}
                  aria-pressed={values.icon === name}
                  onClick={() => set({ icon: name })}
                  className={cn(
                    "flex size-9 items-center justify-center rounded-lg border outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50",
                    values.icon === name && "border-foreground bg-muted",
                  )}
                >
                  <Icon className="size-4" />
                </button>
              ))}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field
                label="Nombre del icono"
                hint={values.icon in APP_ICONS ? "Incluido en la app" : "La app mostrará un icono genérico"}
                error={required(values.icon)}
              >
                {(p) => <Input {...p} value={values.icon} onChange={(e) => set({ icon: e.target.value })} />}
              </Field>
              <Field label="Color" error={submitted && errors.color ? "Usa el formato #RRGGBB" : null}>
                {(p) => (
                  <div className="flex gap-2">
                    <Input
                      type="color"
                      aria-label="Selector de color"
                      className="w-12 p-1"
                      value={errors.color ? "#000000" : values.color}
                      onChange={(e) => set({ color: e.target.value.toUpperCase() })}
                    />
                    <Input {...p} className="font-mono" value={values.color} onChange={(e) => set({ color: e.target.value })} />
                  </div>
                )}
              </Field>
            </div>
          </FormSection>

          <FormSection title="Navegación">
            <Field
              label="Ruta en la app"
              hint={
                !values.route || APP_ROUTES.includes(values.route)
                  ? "Pantalla que se abre al tocar el módulo"
                  : "La app no tiene esta pantalla: mostrará «Próximamente»"
              }
              error={submitted && errors.route ? "La ruta debe empezar por /" : null}
            >
              {(p) => (
                <>
                  <Input {...p} list="app-routes" value={values.route} onChange={(e) => set({ route: e.target.value })} />
                  <datalist id="app-routes">
                    {APP_ROUTES.map((route) => <option key={route} value={route} />)}
                  </datalist>
                </>
              )}
            </Field>
          </FormSection>

          <FormSection title="Disponibilidad">
            <div className="grid gap-3 sm:grid-cols-2">
              <SwitchField label="Visible en Android" checked={values.enabledAndroid} onCheckedChange={(v) => set({ enabledAndroid: v })} />
              <SwitchField label="Visible en iOS" checked={values.enabledIos} onCheckedChange={(v) => set({ enabledIos: v })} />
            </div>
            <SwitchField
              label="Bloqueado temporalmente"
              hint="Sigue visible, pero no se puede entrar y sale de los accesos rápidos"
              checked={values.disabled}
              onCheckedChange={(v) => set({ disabled: v })}
            />
            {values.disabled && (
              <Field label="Mensaje para el usuario" error={required(values.disabledMessage)}>
                {(p) => (
                  <Textarea
                    {...p}
                    placeholder="Ej. Estamos mejorando esta sección"
                    value={values.disabledMessage}
                    onChange={(e) => set({ disabledMessage: e.target.value })}
                  />
                )}
              </Field>
            )}
          </FormSection>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={saving}>Cancelar</Button>
            <Button type="submit" disabled={saving}>{saving ? "Guardando…" : module ? "Guardar cambios" : "Crear módulo"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
