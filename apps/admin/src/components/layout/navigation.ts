import {
  Blocks,
  CircleHelp,
  Construction,
  LayoutDashboard,
  Megaphone,
  Smartphone,
  Sparkles,
  UserRound,
  Zap,
} from "lucide-react"

export const NAV_GROUPS = [
  { label: "General", items: [{ to: "/", label: "Dashboard", icon: LayoutDashboard }] },
  {
    label: "Contenido de la app",
    items: [
      { to: "/modules", label: "Módulos", icon: Blocks },
      { to: "/quick-access", label: "Accesos rápidos", icon: Zap },
      { to: "/announcements", label: "Anuncios", icon: Megaphone },
      { to: "/welcome", label: "Bienvenida", icon: Sparkles },
    ],
  },
  {
    label: "Configuración",
    items: [
      { to: "/versions", label: "Actualizaciones", icon: Smartphone },
      { to: "/maintenance", label: "Mantenimiento", icon: Construction },
    ],
  },
  {
    label: "Sistema",
    items: [
      { to: "/help", label: "Ayuda", icon: CircleHelp },
      { to: "/account", label: "Cuenta", icon: UserRound },
    ],
  },
]
