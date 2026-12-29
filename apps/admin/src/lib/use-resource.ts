import { useCallback, useEffect, useState } from "react"
import { api, getApiErrorMessage } from "@/lib/api"

/** GET `url` and keep the result. `reload` refreshes without flashing the loading state. */
export function useResource<T>(url: string) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<string | null>(null)

  const reload = useCallback(async () => {
    try {
      const res = await api.get<T>(url)
      setData(res.data)
      setError(null)
    } catch (err) {
      setError(getApiErrorMessage(err, "No se pudieron cargar los datos"))
    }
  }, [url])

  useEffect(() => {
    reload()
  }, [reload])

  return { data, setData, error, reload, isLoading: data === null && error === null }
}
