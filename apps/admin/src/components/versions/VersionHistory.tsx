import { History } from "lucide-react"
import { EmptyState, ErrorState, LoadingState } from "@/components/shared/States"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { formatDateTime, isHttpUrl } from "@/lib/format"
import type { VersionHistoryEntry } from "@/lib/types"
import { PLATFORM_LABELS } from "@/lib/version"

export function VersionHistory({
  entries,
  error,
  onRetry,
}: {
  entries: VersionHistoryEntry[] | null
  error: string | null
  onRetry: () => void
}) {
  return (
    <section className="grid gap-3">
      <div>
        <h2 className="font-semibold">Historial de publicaciones</h2>
        <p className="text-sm text-muted-foreground">Cambios publicados desde que se activó el historial (últimos 100).</p>
      </div>
      {error && !entries ? (
        <ErrorState message={error} onRetry={onRetry} />
      ) : !entries ? (
        <LoadingState rows={2} />
      ) : entries.length === 0 ? (
        <EmptyState icon={History} title="Sin publicaciones todavía" description="El próximo cambio que publiques aparecerá aquí." />
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Publicado</TableHead>
                <TableHead>Plataforma</TableHead>
                <TableHead>Última / mínima</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Notas</TableHead>
                <TableHead>Enlace</TableHead>
                <TableHead>Por</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entries.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell>{formatDateTime(entry.createdAt)}</TableCell>
                  <TableCell>{PLATFORM_LABELS[entry.platform]}</TableCell>
                  <TableCell className="font-mono">{entry.latestVersion} / {entry.minRequiredVersion}</TableCell>
                  <TableCell>{entry.enabled ? "Habilitada" : "Deshabilitada"}</TableCell>
                  <TableCell className="max-w-56 truncate" title={entry.updateMessage}>{entry.updateMessage || "—"}</TableCell>
                  <TableCell>
                    {isHttpUrl(entry.storeUrl) ? (
                      <a href={entry.storeUrl} target="_blank" rel="noreferrer" className="underline underline-offset-4">Abrir</a>
                    ) : (
                      entry.storeUrl
                    )}
                  </TableCell>
                  <TableCell className="text-muted-foreground">{entry.changedBy ?? "—"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </section>
  )
}
