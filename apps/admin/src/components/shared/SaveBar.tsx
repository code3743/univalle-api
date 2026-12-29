import { useEffect } from "react"
import { useBlocker } from "react-router"
import { ConfirmDialog } from "@/components/shared/ConfirmDialog"
import { Button } from "@/components/ui/button"

/** Sticky actions for page forms. Also guards against leaving with unsaved changes. */
export function SaveBar({
  dirty,
  saving,
  formId,
  label = "Guardar cambios",
  onDiscard,
}: {
  dirty: boolean
  saving: boolean
  formId: string
  label?: string
  onDiscard: () => void
}) {
  const blocker = useBlocker(dirty)

  useEffect(() => {
    if (!dirty) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [dirty])

  return (
    <>
      {dirty && (
        <div className="sticky bottom-4 z-10 flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-popover/95 p-3 shadow-lg backdrop-blur animate-in fade-in slide-in-from-bottom-2">
          <span className="text-sm text-muted-foreground">Tienes cambios sin publicar</span>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={onDiscard} disabled={saving}>
              Descartar
            </Button>
            <Button type="submit" form={formId} disabled={saving}>
              {saving ? "Guardando…" : label}
            </Button>
          </div>
        </div>
      )}
      <ConfirmDialog
        open={blocker.state === "blocked"}
        onOpenChange={(open) => !open && blocker.reset?.()}
        title="¿Salir sin guardar?"
        description="Perderás los cambios que todavía no has publicado."
        confirmLabel="Salir sin guardar"
        destructive
        onConfirm={() => blocker.proceed?.()}
      />
    </>
  )
}
