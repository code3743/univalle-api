import { Apple, ExternalLink, Smartphone } from "lucide-react"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { Button } from "@/components/ui/button"
import { formatDateTime, isHttpUrl } from "@/lib/format"
import type { Platform, PlatformVersion } from "@/lib/types"
import { compareVersions, isPlaceholderStoreUrl, PLATFORM_LABELS } from "@/lib/version"

export function PlatformVersionCard({
  platform,
  version,
  onEdit,
}: {
  platform: Platform
  version: PlatformVersion | null
  onEdit: () => void
}) {
  const Icon = platform === "IOS" ? Apple : Smartphone
  const sameVersion = version && compareVersions(version.minRequiredVersion, version.latestVersion) === 0
  const invalid = version && compareVersions(version.minRequiredVersion, version.latestVersion) > 0

  return (
    <article className="flex flex-col gap-5 rounded-xl border bg-card p-5">
      <header className="flex items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-xl bg-muted">
          <Icon className="size-5" />
        </span>
        <h2 className="flex-1 text-lg font-semibold">{PLATFORM_LABELS[platform]}</h2>
        {!version ? (
          <StatusBadge tone="warning">Sin configurar</StatusBadge>
        ) : (
          <StatusBadge tone={version.enabled ? "success" : "neutral"}>{version.enabled ? "Habilitada" : "Deshabilitada"}</StatusBadge>
        )}
      </header>

      {version ? (
        <>
          <dl className="grid grid-cols-2 gap-3">
            {[
              ["Última versión", version.latestVersion],
              ["Versión mínima", version.minRequiredVersion],
            ].map(([term, value]) => (
              <div key={term} className="rounded-lg bg-muted/60 p-3">
                <dt className="text-xs text-muted-foreground">{term}</dt>
                <dd className="font-mono text-2xl font-semibold tracking-tight">{value}</dd>
              </div>
            ))}
          </dl>

          <ul className="grid gap-2 text-sm">
            {!version.enabled ? (
              <li>La app está bloqueada en esta plataforma.</li>
            ) : invalid ? (
              <li className="text-destructive">La mínima supera a la última: corrige la configuración.</li>
            ) : (
              <>
                <li className="flex gap-2">
                  <StatusBadge tone="danger">Obligatoria</StatusBadge>
                  <span className="text-muted-foreground">por debajo de {version.minRequiredVersion}</span>
                </li>
                <li className="flex gap-2">
                  <StatusBadge tone="warning">Opcional</StatusBadge>
                  <span className="text-muted-foreground">
                    {sameVersion ? "ninguna: mínima y última coinciden" : `desde ${version.minRequiredVersion} y antes de ${version.latestVersion}`}
                  </span>
                </li>
              </>
            )}
          </ul>

          <div className="grid gap-1 text-sm">
            <span className="text-xs text-muted-foreground">Enlace de descarga</span>
            {isHttpUrl(version.storeUrl) ? (
              <a href={version.storeUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 break-all hover:underline">
                {version.storeUrl}
                <ExternalLink className="size-3.5 shrink-0" />
              </a>
            ) : (
              <span className="break-all">{version.storeUrl}</span>
            )}
            {isPlaceholderStoreUrl(version.storeUrl) && (
              <span className="text-xs text-warning">Es la portada de la tienda, no la ficha de Univalle App.</span>
            )}
          </div>
        </>
      ) : (
        <p className="text-sm text-muted-foreground">
          La app trata esta plataforma como deshabilitada hasta que la configures.
        </p>
      )}

      <footer className="mt-auto flex items-center justify-between gap-3 border-t pt-4">
        <span className="text-xs text-muted-foreground">{version && `Actualizado ${formatDateTime(version.updatedAt)}`}</span>
        <Button variant="outline" onClick={onEdit}>{version ? "Editar" : "Configurar"}</Button>
      </footer>
    </article>
  )
}
