import { createBrowserRouter, Navigate } from "react-router"
import { AppLayout } from "@/components/layout/AppLayout"
import { ProtectedRoute } from "@/components/layout/ProtectedRoute"
import { AccountPage } from "@/pages/AccountPage"
import { AnnouncementsPage } from "@/pages/AnnouncementsPage"
import { DashboardPage } from "@/pages/DashboardPage"
import { HelpPage } from "@/pages/HelpPage"
import { LoginPage } from "@/pages/LoginPage"
import { MaintenancePage } from "@/pages/MaintenancePage"
import { ModulesPage } from "@/pages/ModulesPage"
import { QuickAccessPage } from "@/pages/QuickAccessPage"
import { VersionsPage } from "@/pages/VersionsPage"
import { WelcomePage } from "@/pages/WelcomePage"

export const router = createBrowserRouter([
  { path: "/login", element: <LoginPage /> },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <DashboardPage /> },
          { path: "modules", element: <ModulesPage /> },
          { path: "quick-access", element: <QuickAccessPage /> },
          { path: "announcements", element: <AnnouncementsPage /> },
          { path: "welcome", element: <WelcomePage /> },
          { path: "versions", element: <VersionsPage /> },
          { path: "maintenance", element: <MaintenancePage /> },
          { path: "help", element: <HelpPage /> },
          { path: "account", element: <AccountPage /> },
          { path: "config", element: <Navigate to="/maintenance" replace /> },
          { path: "*", element: <Navigate to="/" replace /> },
        ],
      },
    ],
  },
])
