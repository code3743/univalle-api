import { PreviewPanel } from "@/components/preview/PhoneFrame"
import { APP_ICONS, FALLBACK_ICON } from "@/lib/module-catalog"
import type { AppModule, Platform } from "@/lib/types"

/** Mirrors the app: visible, unblocked modules, quick access first, then the rest; six fit on Home. */
export function HomePreview({ modules, quickKeys, platform }: { modules: AppModule[]; quickKeys: string[]; platform: Platform }) {
  const available = modules.filter(
    (m) => !m.disabled && (platform === "IOS" ? m.enabledIos : m.enabledAndroid),
  )
  const quick = quickKeys.flatMap((key) => available.find((m) => m.key === key) ?? [])
  const shown = [...quick, ...available.filter((m) => !quickKeys.includes(m.key))].slice(0, 6)

  return (
    <PreviewPanel note="Vista aproximada del inicio. Si faltan accesos, la app completa los 6 espacios con el orden general.">
      <div className="grid gap-3 p-4">
        <div className="h-4 w-28 rounded bg-neutral-300" />
        <div className="h-20 rounded-2xl bg-white shadow-xs" />
        <div className="mt-2 flex items-center justify-between">
          <span className="text-sm font-semibold">Accesos rápidos</span>
          <span className="text-[10px] text-[#B30000]">Ver todos ›</span>
        </div>
        {shown.length === 0 && <p className="text-center text-xs text-neutral-500">Sin módulos disponibles</p>}
        <div className="grid grid-cols-3 gap-2">
          {shown.map((module) => {
            const Icon = APP_ICONS[module.icon] ?? FALLBACK_ICON
            return (
              <div key={module.key} className="flex aspect-[0.85] flex-col items-center justify-center gap-1.5 rounded-2xl bg-white p-1 text-center shadow-xs">
                <span className="flex size-8 items-center justify-center rounded-full" style={{ color: module.color, backgroundColor: `${module.color}1f` }}>
                  <Icon className="size-4" />
                </span>
                <span className="line-clamp-2 text-[10px] leading-tight">{module.label}</span>
              </div>
            )
          })}
        </div>
      </div>
    </PreviewPanel>
  )
}
