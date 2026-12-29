import { ImageIcon, Pencil, Trash2 } from "lucide-react"
import type { ReactNode } from "react"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { formatDateTime } from "@/lib/format"
import type { Announcement } from "@/lib/types"

interface AnnouncementCardProps {
  announcement: Announcement
  handle: ReactNode
  position: number
  onToggle: (active: boolean) => void
  onEdit: () => void
  onDelete: () => void
}

export function AnnouncementCard({ announcement: a, handle, position, onToggle, onEdit, onDelete }: AnnouncementCardProps) {
  return (
    <article className="flex gap-3 rounded-xl border bg-card p-3 transition-colors hover:border-foreground/20">
      <div className="flex flex-col items-center gap-1">
        <span className="text-xs font-semibold text-muted-foreground tabular-nums" title="Posición">
          {position}
        </span>
        {handle}
      </div>
      <div className="hidden size-20 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted sm:flex">
        {a.imageUrl ? (
          <img src={a.imageUrl} alt="" loading="lazy" referrerPolicy="no-referrer" className="size-full object-cover" />
        ) : (
          <ImageIcon className="size-5 text-muted-foreground/50" />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-medium break-words">{a.title}</h3>
          <StatusBadge tone={a.active ? "success" : "neutral"}>{a.active ? "Activo" : "Inactivo"}</StatusBadge>
        </div>
        <p className="mt-1 line-clamp-2 text-sm break-words text-muted-foreground">{a.description}</p>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-muted-foreground">Creado {formatDateTime(a.createdAt)}</span>
          <div className="flex items-center gap-1">
            <Switch size="sm" className="mr-2" checked={a.active} onCheckedChange={onToggle} aria-label={`Activar ${a.title}`} />
            <Button variant="ghost" size="icon" aria-label={`Editar ${a.title}`} title="Editar" onClick={onEdit}>
              <Pencil />
            </Button>
            <Button variant="ghost" size="icon" aria-label={`Eliminar ${a.title}`} title="Eliminar" onClick={onDelete}>
              <Trash2 />
            </Button>
          </div>
        </div>
      </div>
    </article>
  )
}
