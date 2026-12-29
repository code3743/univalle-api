import { Megaphone, Plus } from "lucide-react"
import { useState } from "react"
import { useSearchParams } from "react-router"
import { toast } from "sonner"
import { AnnouncementCard } from "@/components/announcements/AnnouncementCard"
import { AnnouncementFormDialog } from "@/components/announcements/AnnouncementFormDialog"
import { ConfirmDialog } from "@/components/shared/ConfirmDialog"
import { PageHeader } from "@/components/shared/PageHeader"
import { SearchInput } from "@/components/shared/SearchInput"
import { SegmentedControl } from "@/components/shared/SegmentedControl"
import { SortableList } from "@/components/shared/SortableList"
import { EmptyState, ErrorState, LoadingState } from "@/components/shared/States"
import { Button } from "@/components/ui/button"
import { api, getApiErrorMessage } from "@/lib/api"
import { normalizeText } from "@/lib/format"
import type { Announcement } from "@/lib/types"
import { useResource } from "@/lib/use-resource"

type Filter = "all" | "active" | "inactive"

export function AnnouncementsPage() {
  const { data, setData, error, reload } = useResource<Announcement[]>("/admin/announcements")
  const [params, setParams] = useSearchParams()
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState<Filter>("all")
  const [editing, setEditing] = useState<Announcement | null | undefined>(undefined)
  const [deleting, setDeleting] = useState<Announcement | null>(null)

  const creating = params.get("new") === "1"
  const formOpen = creating || editing !== undefined
  const closeForm = () => {
    setEditing(undefined)
    if (creating) setParams({}, { replace: true })
  }

  async function toggle(announcement: Announcement, active: boolean) {
    try {
      await api.patch(`/admin/announcements/${announcement.id}`, { active })
      toast.success(active ? "Anuncio activado" : "Anuncio desactivado")
      await reload()
    } catch (err) {
      toast.error(getApiErrorMessage(err, "No se pudo cambiar el estado"))
    }
  }

  async function reorder(next: Announcement[]) {
    setData(next)
    try {
      const res = await api.put<Announcement[]>("/admin/announcements/order", { ids: next.map((a) => a.id) })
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
      await api.delete(`/admin/announcements/${deleting.id}`)
      toast.success("Anuncio eliminado")
      await reload()
    } catch (err) {
      toast.error(getApiErrorMessage(err, "No se pudo eliminar el anuncio"))
      return false
    }
  }

  const query = normalizeText(search)
  const filtered = (data ?? []).filter(
    (a) =>
      (filter === "all" || a.active === (filter === "active")) &&
      normalizeText(`${a.title} ${a.description}`).includes(query),
  )
  const isFiltered = Boolean(query) || filter !== "all"
  const activeCount = data?.filter((a) => a.active).length ?? 0

  return (
    <>
      <PageHeader
        title="Anuncios"
        description="Comunicados propios. La app muestra los activos en este orden; arrastra para cambiarlo."
        actions={
          <Button onClick={() => setEditing(null)} disabled={!data}>
            <Plus />
            Nuevo anuncio
          </Button>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <SearchInput label="Buscar anuncio" value={search} onChange={setSearch} />
        <SegmentedControl
          label="Filtrar por estado"
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: `Todos (${data?.length ?? 0})` },
            { value: "active", label: `Activos (${activeCount})` },
            { value: "inactive", label: `Inactivos (${(data?.length ?? 0) - activeCount})` },
          ]}
        />
      </div>

      {error && !data ? (
        <ErrorState message={error} onRetry={reload} />
      ) : !data ? (
        <LoadingState />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Megaphone}
          title={isFiltered ? "Sin resultados" : "Aún no hay anuncios"}
          description={isFiltered ? "Prueba con otra búsqueda o filtro." : "Publica el primer comunicado para tus usuarios."}
        />
      ) : (
        <>
          {isFiltered && <p className="text-xs text-muted-foreground">Quita la búsqueda y los filtros para reordenar.</p>}
          <SortableList
            items={filtered}
            getId={(a) => a.id}
            getLabel={(a) => a.title}
            disabled={isFiltered}
            onReorder={reorder}
            renderItem={(announcement, handle) => (
              <AnnouncementCard
                announcement={announcement}
                handle={handle}
                position={data.indexOf(announcement) + 1}
                onToggle={(active) => toggle(announcement, active)}
                onEdit={() => setEditing(announcement)}
                onDelete={() => setDeleting(announcement)}
              />
            )}
          />
        </>
      )}

      {formOpen && data && (
        <AnnouncementFormDialog announcement={editing ?? null} announcements={data} onClose={closeForm} onSaved={reload} />
      )}
      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="¿Eliminar anuncio?"
        description={`«${deleting?.title}» se borrará de forma permanente. Para ocultarlo temporalmente, desactívalo.`}
        confirmLabel="Eliminar"
        destructive
        onConfirm={remove}
      />
    </>
  )
}
