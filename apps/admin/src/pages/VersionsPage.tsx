import { useState } from "react"
import { PageHeader } from "@/components/shared/PageHeader"
import { ErrorState, LoadingState } from "@/components/shared/States"
import { PlatformVersionCard } from "@/components/versions/PlatformVersionCard"
import { VersionEditorDialog } from "@/components/versions/VersionEditorDialog"
import { VersionHistory } from "@/components/versions/VersionHistory"
import type { Platform, PlatformVersion, VersionHistoryEntry } from "@/lib/types"
import { useResource } from "@/lib/use-resource"
import { PLATFORMS } from "@/lib/version"

export function VersionsPage() {
  const versions = useResource<PlatformVersion[]>("/admin/versions")
  const history = useResource<VersionHistoryEntry[]>("/admin/versions/history")
  const [editing, setEditing] = useState<Platform | null>(null)
  const find = (platform: Platform) => versions.data?.find((v) => v.platform === platform) ?? null

  return (
    <>
      <PageHeader
        title="Actualizaciones"
        description="La última versión invita a actualizar; la versión mínima obliga a hacerlo antes de usar la app."
      />
      {versions.error && !versions.data ? (
        <ErrorState message={versions.error} onRetry={versions.reload} />
      ) : !versions.data ? (
        <LoadingState rows={2} />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {PLATFORMS.map((platform) => (
            <PlatformVersionCard key={platform} platform={platform} version={find(platform)} onEdit={() => setEditing(platform)} />
          ))}
        </div>
      )}
      <VersionHistory entries={history.data} error={history.error} onRetry={history.reload} />
      {editing && (
        <VersionEditorDialog
          platform={editing}
          version={find(editing)}
          onClose={() => setEditing(null)}
          onSaved={async () => {
            await Promise.all([versions.reload(), history.reload()])
          }}
        />
      )}
    </>
  )
}
