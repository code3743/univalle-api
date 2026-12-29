import {
  Calendar,
  IdCard,
  Layers,
  Library,
  Link2,
  Newspaper,
  NotebookText,
  Route,
  Star,
  Utensils,
  type LucideIcon,
} from "lucide-react"

/** Icons bundled with the mobile app. Any other name falls back to a generic link icon there. */
export const APP_ICONS: Record<string, LucideIcon> = {
  "notebook-text": NotebookText,
  "id-card": IdCard,
  layers: Layers,
  route: Route,
  star: Star,
  calendar: Calendar,
  library: Library,
  utensils: Utensils,
  newspaper: Newspaper,
}

export const FALLBACK_ICON = Link2

/** Routes the mobile app has screens for. Others show "Próximamente" when tapped. */
export const APP_ROUTES = [
  "/grades",
  "/digital-card",
  "/tabulated",
  "/resolution",
  "/progress",
  "/teacher-rating",
  "/schedule",
  "/library",
  "/restaurant",
  "/news",
]
