import { useOutletContext } from "react-router"
import type { AppConfig } from "@/lib/types"

export interface AppStatus {
  config: AppConfig | null
  setConfig: (config: AppConfig) => void
  error: string | null
  reload: () => Promise<void>
}

/** Maintenance config shared by the header indicator and the pages under AppLayout. */
export const useAppStatus = () => useOutletContext<AppStatus>()
