import { Plus } from "lucide-react"
import { useState } from "react"
import { useSearchParams } from "react-router"
import { toast } from "sonner"
import { BlockModuleDialog } from "@/components/modules/BlockModuleDialog"
import { ModuleCard } from "@/components/modules/ModuleCard"
import { ModuleFormDialog } from "@/components/modules/ModuleFormDialog"
import { ConfirmDialog } from "@/components/shared/ConfirmDialog"
import { PageHeader } from "@/components/shared/PageHeader"
import { SearchInput } from "@/components/shared/SearchInput"
import { SegmentedControl } from "@/components/shared/SegmentedControl"
import { SortableList } from "@/components/shared/SortableList"
import { EmptyState, ErrorState, LoadingState } from "@/components/shared/States"
import { Button } from "@/components/ui/button"
import { api, getApiErrorMessage } from "@/lib/api"
import { normalizeText } from "@/lib/format"
import { isHidden, quickAccessModules } from "@/lib/modules"
import type { AppModule } from "@/lib/types"
import { useResource } from "@/lib/use-resource"

type Filter = "all" | "blocked" | "hidden"

export function ModulesPage() {
  const { data: modules, setData, error, reload } = useResource<AppModule[]>("/admin/modules")
  const [params, setParams] = useSearchParams()
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState<Filter>("all")
  const [editing, setEditing] = useState<AppModule | null | undefined>(undefined)
  const [blocking, setBlocking] = useState<AppModule | null>(null)
  const [deleting, setDeleting] = useState<AppModule | null>(null)

  const creating = params.get("new") === "1"
  const formOpen = creating || editing !== undefined
  const closeForm = () => {
    setEditing(undefined)
    if (creating) setParams({}, { replace: true })
  }

  async function update(module: AppModule, patch: Partial<AppModule>, message: string) {
    try {
      await api.patch(`/admin/modules/${encodeURIComponent(module.key)}`, patch)
      toast.success(message)
      await reload()
      return true
    } catch (err) {
      toast.error(getApiErrorMessage(err, "No se pudo actualizar el módulo"))
      return false
    }
  }

  async function reorder(next: AppModule[]) {
    setData(next)
    try {
      const res = await api.put<AppModule[]>("/admin/modules/order", { keys: next.map((m) => m.key) })
      setData(res.data)
      toast.success("Orden publicado")
    } catch (err) {
      toast.error(getApiErrorMessage(err, "No se pudo guardar el orden"))
      await reload()
    }
  }

  async function remove() {
    if (!deleting) return
    try {
      await api.delete(`/admin/modules/${encodeURIComponent(deleting.key)}`)
      toast.success("Módulo eliminado")
      await reload()
    } catch (err) {
      toast.error(getApiErrorMessage(err, "No se pudo eliminar el módulo"))
      return false
    }
  }

  const query = normalizeText(search)
  const filtered = (modules ?? []).filter(
    (m) =>
      (filter === "all" || (filter === "blocked" ? m.disabled : isHidden(m))) &&
      normalizeText(`${m.label} ${m.key} ${m.route}`).includes(query),
  )
  const isFiltered = Boolean(query) || filter !== "all"
  const quickKeys = quickAccessModules(modules ?? []).map((m) => m.key)

  return (
    <>
      <PageHeader
        title="Módulos"
        description="Secciones de la app. Arrastra para cambiar su orden general; los accesos rápidos tienen su propio orden."
        actions={
          <Button onClick={() => setEditing(null)} disabled={!modules}>
            <Plus />
            Nuevo módulo
          </Button>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <SearchInput label="Buscar módulo" value={search} onChange={setSearch} />
        <SegmentedControl
          label="Filtrar por estado"
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: "Todos" },
            { value: "blocked", label: "Bloqueados" },
            { value: "hidden", label: "Ocultos" },
          ]}
        />
      </div>

      {error && !modules ? (
        <ErrorState message={error} onRetry={reload} />
      ) : !modules ? (
        <LoadingState rows={5} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title={isFiltered ? "Sin resultados" : "Aún no hay módulos"}
          description={isFiltered ? "Prueba con otra búsqueda o filtro." : "Crea el primer módulo de la app."}
        />
      ) : (
        <>
          {isFiltered && (
            <p className="text-xs text-muted-foreground">Quita la búsqueda y los filtros para reordenar.</p>
          )}
          <SortableList
            items={filtered}
            getId={(m) => m.key}
            getLabel={(m) => m.label}
            disabled={isFiltered}
            onReorder={reorder}
            renderItem={(module, handle) => (
              <ModuleCard
                module={module}
                handle={handle}
                quickPosition={quickKeys.includes(module.key) ? quickKeys.indexOf(module.key) + 1 : null}
                onToggle={(patch) => update(module, patch, `«${module.label}» actualizado`)}
                onBlock={() => setBlocking(module)}
                onEdit={() => setEditing(module)}
                onDelete={() => setDeleting(module)}
              />
            )}
          />
        </>
      )}

      {formOpen && modules && (
        <ModuleFormDialog module={editing ?? null} modules={modules} onClose={closeForm} onSaved={reload} />
      )}
      {blocking && (
        <BlockModuleDialog
          module={blocking}
          onClose={() => setBlocking(null)}
          onBlock={(message) =>
            update(blocking, { disabled: true, disabledMessage: message }, "Módulo bloqueado")
          }
        />
      )}
      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`¿Eliminar «${deleting?.label}»?`}
        description="Desaparecerá de la app de forma permanente. Si es algo temporal, mejor bloquéalo u ocúltalo."
        confirmLabel="Eliminar módulo"
        destructive
        onConfirm={remove}
      />
    </>
  )
}
