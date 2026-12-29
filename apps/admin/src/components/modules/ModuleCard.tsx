import { Lock, LockOpen, Pencil, Trash2, Zap } from "lucide-react"
import { useId, type ReactNode } from "react"
import { ModuleIcon } from "@/components/shared/ModuleIcon"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { isHidden } from "@/lib/modules"
import type { AppModule } from "@/lib/types"

interface ModuleCardProps {
  module: AppModule
  handle: ReactNode
  quickPosition: number | null
  onToggle: (patch: Partial<AppModule>) => void
  onBlock: () => void
  onEdit: () => void
  onDelete: () => void
}

export function ModuleCard({ module, handle, quickPosition, onToggle, onBlock, onEdit, onDelete }: ModuleCardProps) {
  const id = useId()

  return (
    <article className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-xl border bg-card p-3 transition-colors hover:border-foreground/20">
      <div className="flex min-w-60 flex-1 items-center gap-3">
        {handle}
        <ModuleIcon icon={module.icon} color={module.color} />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-medium">{module.label}</h3>
            {module.disabled ? (
              <StatusBadge tone="warning">Bloqueado</StatusBadge>
            ) : isHidden(module) ? (
              <StatusBadge tone="neutral">Oculto</StatusBadge>
            ) : (
              <StatusBadge tone="success">Activo</StatusBadge>
            )}
            {quickPosition !== null && (
              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground" title="Posición en accesos rápidos">
                <Zap className="size-3" />#{quickPosition}
              </span>
            )}
          </div>
          <p className="truncate text-xs text-muted-foreground">
            {module.disabled ? `«${module.disabledMessage}»` : (module.description || module.route)}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-4 text-xs">
        {([["enabledAndroid", "Android"], ["enabledIos", "iOS"]] as const).map(([field, label]) => (
          <label key={field} htmlFor={`${id}-${field}`} className="flex items-center gap-1.5">
            <Switch
              id={`${id}-${field}`}
              size="sm"
              checked={module[field]}
              onCheckedChange={(checked) => onToggle({ [field]: checked })}
            />
            {label}
          </label>
        ))}
      </div>

      <div className="ml-auto flex">
        <Button
          variant="ghost"
          size="icon"
          aria-label={module.disabled ? `Desbloquear ${module.label}` : `Bloquear ${module.label}`}
          title={module.disabled ? "Desbloquear" : "Bloquear"}
          onClick={module.disabled ? () => onToggle({ disabled: false }) : onBlock}
        >
          {module.disabled ? <Lock className="text-warning" /> : <LockOpen />}
        </Button>
        <Button variant="ghost" size="icon" aria-label={`Editar ${module.label}`} title="Editar" onClick={onEdit}>
          <Pencil />
        </Button>
        <Button variant="ghost" size="icon" aria-label={`Eliminar ${module.label}`} title="Eliminar" onClick={onDelete}>
          <Trash2 />
        </Button>
      </div>
    </article>
  )
}
