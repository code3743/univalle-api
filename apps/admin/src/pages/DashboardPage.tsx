import {
  Apple,
  Blocks,
  CircleAlert,
  CircleCheck,
  Construction,
  Info,
  Megaphone,
  Plus,
  Smartphone,
  Sparkles,
  TriangleAlert,
  Zap,
} from "lucide-react"
import { Link } from "react-router"
import { PageHeader } from "@/components/shared/PageHeader"
import { StatCard } from "@/components/shared/StatCard"
import { ErrorState, LoadingState } from "@/components/shared/States"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { buttonVariants } from "@/components/ui/button"
import { useAppStatus } from "@/lib/app-status"
import { formatDateTime } from "@/lib/format"
import { getAlerts } from "@/lib/health"
import { isHidden, quickAccessModules } from "@/lib/modules"
import type { Announcement, AppModule, PlatformVersion, WelcomeBanner } from "@/lib/types"
import { useResource } from "@/lib/use-resource"
import { PLATFORM_LABELS, PLATFORMS } from "@/lib/version"

const ALERT_STYLES = {
  danger: { icon: CircleAlert, color: "text-destructive" },
  warning: { icon: TriangleAlert, color: "text-warning" },
  info: { icon: Info, color: "text-muted-foreground" },
}

export function DashboardPage() {
  const status = useAppStatus()
  const versions = useResource<PlatformVersion[]>("/admin/versions")
  const modules = useResource<AppModule[]>("/admin/modules")
  const announcements = useResource<Announcement[]>("/admin/announcements")
  const welcome = useResource<WelcomeBanner>("/admin/welcome")

  const resources = [versions, modules, announcements, welcome, status]
  const error = resources.find((r) => r.error)?.error
  const ready =
    status.config && versions.data && modules.data && announcements.data && welcome.data

  const header = (
    <PageHeader title="Dashboard" description="Estado actual de la configuración que recibe Univalle App." />
  )

  if (!ready) {
    return (
      <>
        {header}
        {error ? (
          <ErrorState message={error} onRetry={() => resources.forEach((r) => r.reload())} />
        ) : (
          <LoadingState rows={4} />
        )}
      </>
    )
  }

  const config = status.config!
  const allModules = modules.data!
  const banner = welcome.data!
  const alerts = getAlerts({ config, versions: versions.data!, modules: allModules, welcome: banner })
  const enabledModules = allModules.filter((m) => !m.disabled && !isHidden(m))
  const active = announcements.data!.filter((a) => a.active)

  const changes = [
    ...announcements.data!.map((a) => ({ id: `a${a.id}`, label: `Anuncio «${a.title}»`, at: a.updatedAt, to: "/announcements" })),
    ...versions.data!.map((v) => ({ id: v.platform, label: `Versiones de ${PLATFORM_LABELS[v.platform]}`, at: v.updatedAt, to: "/versions" })),
    { id: "welcome", label: "Banner de bienvenida", at: banner.updatedAt, to: "/welcome" },
    { id: "config", label: "Mantenimiento", at: config.updatedAt, to: "/maintenance" },
  ]
    .filter((c): c is typeof c & { at: string } => Boolean(c.at))
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 6)

  const actions = [
    { to: "/maintenance?toggle=1", label: config.maintenanceEnabled ? "Desactivar mantenimiento" : "Activar mantenimiento", icon: Construction },
    { to: "/announcements?new=1", label: "Crear anuncio", icon: Plus },
    { to: "/modules?new=1", label: "Crear módulo", icon: Blocks },
    { to: "/versions", label: "Configurar versiones", icon: Smartphone },
    { to: "/welcome", label: "Editar bienvenida", icon: Sparkles },
  ]

  return (
    <>
      {header}

      <section
        className={`flex flex-wrap items-center justify-between gap-4 rounded-xl border p-5 ${
          config.maintenanceEnabled ? "border-destructive/40 bg-destructive/5" : "bg-card"
        }`}
      >
        <div className="flex items-center gap-4">
          {config.maintenanceEnabled ? (
            <Construction className="size-8 text-destructive" />
          ) : (
            <CircleCheck className="size-8 text-success" />
          )}
          <div>
            <h2 className="font-semibold">
              {config.maintenanceEnabled ? "La app está en mantenimiento" : "La app está disponible"}
            </h2>
            <p className="text-sm text-muted-foreground">
              {config.maintenanceEnabled
                ? "Los usuarios ven la pantalla de mantenimiento y no pueden entrar."
                : "El modo mantenimiento está desactivado."}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          {PLATFORMS.map((platform) => {
            const version = versions.data!.find((v) => v.platform === platform)
            return (
              <StatusBadge key={platform} tone={version?.enabled && !config.maintenanceEnabled ? "success" : "neutral"}>
                {PLATFORM_LABELS[platform]}: {!version ? "sin configurar" : version.enabled ? "habilitada" : "deshabilitada"}
              </StatusBadge>
            )
          })}
        </div>
      </section>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {PLATFORMS.map((platform) => {
          const version = versions.data!.find((v) => v.platform === platform)
          return (
            <StatCard
              key={platform}
              to="/versions"
              label={`Última versión ${PLATFORM_LABELS[platform]}`}
              icon={platform === "IOS" ? Apple : Smartphone}
              value={version?.latestVersion ?? "—"}
              hint={version ? `Mínima requerida: ${version.minRequiredVersion}` : "Sin configurar"}
            />
          )
        })}
        <StatCard
          to="/modules"
          label="Módulos habilitados"
          icon={Blocks}
          value={enabledModules.length}
          hint={`de ${allModules.length} registrados`}
        />
        <StatCard
          to="/quick-access"
          label="Accesos rápidos"
          icon={Zap}
          value={quickAccessModules(allModules).length}
          hint="El inicio de la app muestra hasta 6"
        />
        <StatCard
          to="/announcements"
          label="Anuncios activos"
          icon={Megaphone}
          value={active.length}
          hint={`${announcements.data!.length - active.length} inactivos`}
        />
        <StatCard
          to="/welcome"
          label="Banner de bienvenida"
          icon={Sparkles}
          value={banner.enabled ? "Publicado" : "Oculto"}
          hint={banner.title || "Sin título"}
        />
      </div>

      <section aria-labelledby="quick-actions">
        <h2 id="quick-actions" className="mb-3 text-sm font-medium">Acciones rápidas</h2>
        <div className="flex flex-wrap gap-2">
          {actions.map((action) => (
            <Link key={action.label} to={action.to} className={buttonVariants({ variant: "outline", size: "lg" })}>
              <action.icon />
              {action.label}
            </Link>
          ))}
        </div>
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
        <section className="rounded-xl border bg-card">
          <h2 className="border-b px-4 py-3 text-sm font-medium">Requiere atención ({alerts.length})</h2>
          {alerts.length === 0 ? (
            <p className="p-4 text-sm text-muted-foreground">Todo en orden: no hay configuraciones por revisar.</p>
          ) : (
            <ul className="divide-y">
              {alerts.map((alert) => {
                const { icon: Icon, color } = ALERT_STYLES[alert.level]
                return (
                  <li key={alert.id}>
                    <Link to={alert.to} className="flex gap-3 px-4 py-3 transition-colors hover:bg-muted/50">
                      <Icon className={`mt-0.5 size-4 shrink-0 ${color}`} />
                      <div>
                        <p className="text-sm font-medium">{alert.title}</p>
                        <p className="text-xs text-muted-foreground">{alert.detail}</p>
                      </div>
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        <section className="rounded-xl border bg-card">
          <h2 className="border-b px-4 py-3 text-sm font-medium">Últimas modificaciones</h2>
          {changes.length === 0 ? (
            <p className="p-4 text-sm text-muted-foreground">Aún no hay cambios registrados.</p>
          ) : (
            <ul className="divide-y">
              {changes.map((change) => (
                <li key={change.id}>
                  <Link to={change.to} className="block px-4 py-3 transition-colors hover:bg-muted/50">
                    <p className="truncate text-sm">{change.label}</p>
                    <p className="text-xs text-muted-foreground">{formatDateTime(change.at)}</p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  )
}
