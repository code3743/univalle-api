import axios from "axios"

export const TOKEN_STORAGE_KEY = "univalle_admin_token"

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:3000/api",
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem(TOKEN_STORAGE_KEY)
      if (window.location.pathname !== "/login") {
        window.location.assign("/login")
      }
    }
    return Promise.reject(error)
  },
)

interface ApiErrorBody {
  error?: string
  message?: string
  details?: { formErrors?: string[]; fieldErrors?: Record<string, string[]> }
}

export function getApiErrorMessage(error: unknown, fallback = "Ocurrió un error inesperado") {
  if (!axios.isAxiosError(error)) return fallback
  if (!error.response) return `${fallback}: no hay conexión con la API`

  const data = error.response.data as ApiErrorBody | undefined
  const fields = Object.entries(data?.details?.fieldErrors ?? {}).map(
    ([field, messages]) => `${field}: ${messages.join(", ")}`,
  )
  const details = [...(data?.details?.formErrors ?? []), ...fields].join(" · ")
  if (details) return `${fallback} — ${details}`
  return data?.error ?? data?.message ?? fallback
}
