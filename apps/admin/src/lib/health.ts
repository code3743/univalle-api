import { APP_ICONS, APP_ROUTES } from "@/lib/module-catalog"
import { isHidden, quickAccessModules } from "@/lib/modules"
import type { AppConfig, AppModule, PlatformVersion, WelcomeBanner } from "@/lib/types"
import { compareVersions, isPlaceholderStoreUrl, PLATFORM_LABELS, PLATFORMS } from "@/lib/version"

export interface Alert {
  id: string
  level: "danger" | "warning" | "info"
  title: string
  detail: string
  to: string
}

interface Snapshot {
  config: AppConfig
  versions: PlatformVersion[]
  modules: AppModule[]
  welcome: WelcomeBanner
}

const names = (modules: AppModule[]) => modules.map((m) => m.label).join(", ")

/** Everything here is derived from the live configuration, nothing is stored. */
export function getAlerts({ config, versions, modules, welcome }: Snapshot): Alert[] {
  const alerts: Alert[] = []
  const add = (level: Alert["level"], id: string, title: string, detail: string, to: string) =>
    alerts.push({ id, level, title, detail, to })

  if (config.maintenanceEnabled) {
    add("danger", "maintenance", "Modo mantenimiento activo", "Nadie puede usar la app en este momento.", "/maintenance")
    if (!config.maintenanceTitle.trim() || !config.maintenanceMessage.trim()) {
      add("info", "maintenance-text", "Mantenimiento sin texto propio", "La app muestra su título o mensaje por defecto.", "/maintenance")
    }
  }

  for (const platform of PLATFORMS) {
    const label = PLATFORM_LABELS[platform]
    const version = versions.find((v) => v.platform === platform)
    if (!version) {
      add("warning", `missing-${platform}`, `${label} sin configurar`, "La app trata la plataforma como deshabilitada.", "/versions")
      continue
    }
    if (compareVersions(version.minRequiredVersion, version.latestVersion) > 0) {
      add("danger", `min-${platform}`, `${label}: versión mínima mayor que la última`, `Exige ${version.minRequiredVersion}, pero la última es ${version.latestVersion}. Nadie podría cumplirla.`, "/versions")
    }
    if (!version.enabled) {
      add("info", `disabled-${platform}`, `${label} deshabilitada`, "Sus usuarios ven la pantalla de mantenimiento.", "/versions")
    } else if (isPlaceholderStoreUrl(version.storeUrl)) {
      add("warning", `store-${platform}`, `${label}: enlace de tienda genérico`, "Apunta a la portada de la tienda, no a Univalle App.", "/versions")
    }
  }

  const visible = modules.filter((m) => !isHidden(m))
  const unknownRoute = visible.filter((m) => !m.disabled && !APP_ROUTES.includes(m.route))
  if (unknownRoute.length) {
    add("warning", "routes", "Módulos sin pantalla en la app", `Al tocarlos se muestra «Próximamente»: ${names(unknownRoute)}.`, "/modules")
  }
  const blocked = modules.filter((m) => m.disabled)
  if (blocked.length) {
    add("info", "blocked", `${blocked.length} módulo(s) bloqueado(s)`, names(blocked), "/modules")
  }
  const hidden = modules.filter(isHidden)
  if (hidden.length) {
    add("info", "hidden", `${hidden.length} módulo(s) oculto(s) en ambas plataformas`, names(hidden), "/modules")
  }
  const unknownIcon = visible.filter((m) => !(m.icon in APP_ICONS))
  if (unknownIcon.length) {
    add("info", "icons", "Iconos que la app no incluye", `Se ven con un icono genérico: ${names(unknownIcon)}.`, "/modules")
  }

  const quick = quickAccessModules(modules)
  if (!quick.length) {
    add("info", "quick-empty", "Sin accesos rápidos", "El inicio de la app muestra los módulos en su orden general.", "/quick-access")
  }
  const quickBlocked = quick.filter((m) => m.disabled || isHidden(m))
  if (quickBlocked.length) {
    add("warning", "quick-blocked", "Accesos rápidos que no se muestran", `Están bloqueados u ocultos: ${names(quickBlocked)}.`, "/quick-access")
  }

  if (welcome.enabled && !welcome.title.trim()) {
    add("warning", "welcome", "Banner publicado sin título", "Los usuarios verían un diálogo incompleto.", "/welcome")
  }

  const order = { danger: 0, warning: 1, info: 2 }
  return alerts.sort((a, b) => order[a.level] - order[b.level])
}
