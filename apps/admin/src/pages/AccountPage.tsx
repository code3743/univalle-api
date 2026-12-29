import { LogOut } from "lucide-react"
import { useTheme } from "next-themes"
import { PageHeader } from "@/components/shared/PageHeader"
import { SegmentedControl } from "@/components/shared/SegmentedControl"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth"

export function AccountPage() {
  const { admin, logout } = useAuth()
  const { theme, setTheme } = useTheme()

  return (
    <>
      <PageHeader title="Cuenta" description="Tu sesión en este navegador." />
      <div className="grid max-w-xl divide-y rounded-xl border bg-card">
        <div className="flex flex-wrap items-center justify-between gap-3 p-5">
          <div>
            <h2 className="text-sm font-medium">Correo</h2>
            <p className="text-sm text-muted-foreground">{admin?.email}</p>
          </div>
          <Button variant="outline" onClick={logout}>
            <LogOut />
            Cerrar sesión
          </Button>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 p-5">
          <h2 className="text-sm font-medium">Tema</h2>
          <SegmentedControl
            label="Tema"
            value={theme ?? "system"}
            onChange={setTheme}
            options={[
              { value: "light", label: "Claro" },
              { value: "dark", label: "Oscuro" },
              { value: "system", label: "Sistema" },
            ]}
          />
        </div>
      </div>
    </>
  )
}
