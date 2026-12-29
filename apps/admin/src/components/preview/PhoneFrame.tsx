import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

/** Rough mock of the app screen. Always light, like the app itself. */
export function PreviewPanel({
  children,
  note = "Vista aproximada: tamaños y tipografías pueden variar en el dispositivo.",
  className,
}: {
  children: ReactNode
  note?: string
  className?: string
}) {
  return (
    <figure className={cn("mx-auto w-full max-w-[280px]", className)}>
      <div className="rounded-[2.25rem] border-6 border-neutral-900 bg-neutral-900 shadow-xl dark:border-neutral-700 dark:bg-neutral-700">
        <div className="relative flex h-[500px] flex-col overflow-hidden rounded-[1.9rem] bg-[#F7F7F9] text-neutral-900">
          <div className="mx-auto mt-2 h-4 w-20 shrink-0 rounded-full bg-neutral-900" />
          {children}
        </div>
      </div>
      <figcaption className="mt-3 text-center text-xs text-muted-foreground">{note}</figcaption>
    </figure>
  )
}
