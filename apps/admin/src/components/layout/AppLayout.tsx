import { Construction } from "lucide-react"
import { useEffect } from "react"
import { Link, Outlet, useLocation } from "react-router"
import { AppSidebar } from "@/components/layout/AppSidebar"
import { NAV_GROUPS } from "@/components/layout/navigation"
import { ThemeToggle } from "@/components/layout/ThemeToggle"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import type { AppStatus } from "@/lib/app-status"
import type { AppConfig } from "@/lib/types"
import { useResource } from "@/lib/use-resource"

export function AppLayout() {
  const { pathname } = useLocation()
  const { data: config, setData: setConfig, error, reload } = useResource<AppConfig>("/admin/config")
  const group = NAV_GROUPS.find((g) => g.items.some((i) => i.to === pathname))
  const page = group?.items.find((i) => i.to === pathname)

  useEffect(() => {
    document.title = page ? `${page.label} · Univalle Admin` : "Univalle Admin"
    // Another admin may have toggled maintenance since the last visit.
    reload()
  }, [page, reload])

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 border-b bg-background/85 px-4 backdrop-blur">
          <SidebarTrigger aria-label="Contraer menú" />
          <nav aria-label="Ubicación" className="flex min-w-0 items-center gap-2 text-sm">
            <span className="hidden text-muted-foreground sm:inline">{group?.label}</span>
            <span className="hidden text-muted-foreground/50 sm:inline">/</span>
            <span className="truncate font-medium">{page?.label}</span>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            {config &&
              (config.maintenanceEnabled ? (
                <Link
                  to="/maintenance"
                  className="flex h-7 items-center gap-1.5 rounded-full bg-destructive px-3 text-xs font-semibold text-white"
                >
                  <Construction className="size-3.5" />
                  En mantenimiento
                </Link>
              ) : (
                <StatusBadge tone="success">App en línea</StatusBadge>
              ))}
            <ThemeToggle />
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto grid w-full max-w-6xl grid-cols-[minmax(0,1fr)] content-start gap-6">
            <Outlet context={{ config, setConfig, error, reload } satisfies AppStatus} />
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
