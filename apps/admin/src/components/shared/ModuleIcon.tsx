import { APP_ICONS, FALLBACK_ICON } from "@/lib/module-catalog"
import { cn } from "@/lib/utils"

export function ModuleIcon({ icon, color, className }: { icon: string; color: string; className?: string }) {
  const Icon = APP_ICONS[icon] ?? FALLBACK_ICON
  return (
    <span
      className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", className)}
      style={{ color, backgroundColor: `${color}1f` }}
    >
      <Icon className="size-5" />
    </span>
  )
}
