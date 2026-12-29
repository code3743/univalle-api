import { Plus, X } from "lucide-react"
import { useState, type FormEvent } from "react"
import { toast } from "sonner"
import { HomePreview } from "@/components/preview/HomePreview"
import { ModuleIcon } from "@/components/shared/ModuleIcon"
import { PageHeader } from "@/components/shared/PageHeader"
import { SaveBar } from "@/components/shared/SaveBar"
import { SegmentedControl } from "@/components/shared/SegmentedControl"
import { SortableList } from "@/components/shared/SortableList"
import { EmptyState, ErrorState, LoadingState } from "@/components/shared/States"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { Button } from "@/components/ui/button"
import { api, getApiErrorMessage } from "@/lib/api"
import { isHidden, quickAccessModules } from "@/lib/modules"
import type { AppModule, Platform } from "@/lib/types"
import { useResource } from "@/lib/use-resource"
import { PLATFORM_LABELS, PLATFORMS } from "@/lib/version"

export function QuickAccessPage() {
  const { data: modules, setData, error, reload } = useResource<AppModule[]>("/admin/modules")
  const [draft, setDraft] = useState<string[] | null>(null)
  const [saving, setSaving] = useState(false)
  const [platform, setPlatform] = useState<Platform>("ANDROID")

  const header = (
    <PageHeader title="Accesos rápidos" description="Qué módulos aparecen primero en el inicio de la app, y en qué orden." />
  )
  if (!modules) {
    return (
      <>
        {header}
        {error ? <ErrorState message={error} onRetry={reload} /> : <LoadingState />}
      </>
    )
  }

  const published = quickAccessModules(modules).map((m) => m.key)
  const keys = (draft ?? published).filter((key) => modules.some((m) => m.key === key))
  const dirty = draft !== null && draft.join() !== published.join()
  const included = keys.map((key) => modules.find((m) => m.key === key)!)
  const available = modules.filter((m) => !keys.includes(m.key))

  async function publish(event: FormEvent) {
    event.preventDefault()
    setSaving(true)
    try {
      const res = await api.put<AppModule[]>("/admin/modules/quick-access", { keys })
      setData(res.data)
      setDraft(null)
      toast.success("Accesos rápidos publicados")
    } catch (err) {
      toast.error(getApiErrorMessage(err, "No se pudieron publicar los accesos rápidos"))
      await reload()
    } finally {
      setSaving(false)
    }
  }

  const row = (module: AppModule) => (
    <>
      <ModuleIcon icon={module.icon} color={module.color} className="size-9" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{module.label}</p>
        {module.disabled ? (
          <StatusBadge tone="warning">Bloqueado: no se muestra</StatusBadge>
        ) : isHidden(module) ? (
          <StatusBadge tone="neutral">Oculto en ambas plataformas</StatusBadge>
        ) : (
          <p className="text-xs text-muted-foreground">
            {[module.enabledAndroid && "Android", module.enabledIos && "iOS"].filter(Boolean).join(" · ")}
          </p>
        )}
      </div>
    </>
  )

  return (
    <>
      {header}
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <form id="quick-access" onSubmit={publish} className="grid gap-6">
          <section className="grid gap-2">
            <h2 className="text-sm font-medium">En accesos rápidos ({included.length})</h2>
            {included.length === 0 ? (
              <EmptyState title="Ningún acceso rápido" description="Agrega módulos desde la lista de disponibles." />
            ) : (
              <SortableList
                items={included}
                getId={(m) => m.key}
                getLabel={(m) => m.label}
                onReorder={(next) => setDraft(next.map((m) => m.key))}
                renderItem={(module, handle, index) => (
                  <div className="flex items-center gap-3 rounded-xl border bg-card p-2.5">
                    {handle}
                    <span className="w-4 text-center text-sm font-semibold text-muted-foreground tabular-nums">{index + 1}</span>
                    {row(module)}
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Quitar ${module.label}`}
                      onClick={() => setDraft(keys.filter((k) => k !== module.key))}
                    >
                      <X />
                    </Button>
                  </div>
                )}
              />
            )}
          </section>

          <section className="grid gap-2">
            <h2 className="text-sm font-medium">Disponibles ({available.length})</h2>
            {available.length === 0 && <p className="text-sm text-muted-foreground">Todos los módulos ya están incluidos.</p>}
            <ul className="grid gap-2 sm:grid-cols-2">
              {available.map((module) => (
                <li key={module.key} className="flex items-center gap-3 rounded-xl border border-dashed p-2.5">
                  {row(module)}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={module.disabled}
                    aria-label={`Agregar ${module.label}`}
                    onClick={() => setDraft([...keys, module.key])}
                  >
                    <Plus />
                    Agregar
                  </Button>
                </li>
              ))}
            </ul>
          </section>
          <SaveBar dirty={dirty} saving={saving} formId="quick-access" label="Publicar" onDiscard={() => setDraft(null)} />
        </form>

        <aside className="grid justify-items-center gap-3 lg:sticky lg:top-20">
          <SegmentedControl
            label="Plataforma de la vista previa"
            value={platform}
            onChange={setPlatform}
            options={PLATFORMS.map((p) => ({ value: p, label: PLATFORM_LABELS[p] }))}
          />
          <HomePreview modules={modules} quickKeys={keys} platform={platform} />
        </aside>
      </div>
    </>
  )
}
