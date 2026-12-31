import { useEffect, useMemo } from "react"
import { api } from "@/lib/api"

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024

/** Uploads the image and returns its public URL. */
export async function uploadImage(file: File) {
  const body = new FormData()
  body.append("file", file)
  const res = await api.post<{ url: string }>("/admin/uploads", body)
  return res.data.url
}

/** Temporary URL to preview a file that isn't uploaded yet. */
export function useObjectUrl(file: File | null) {
  const url = useMemo(() => (file ? URL.createObjectURL(file) : null), [file])
  useEffect(() => () => void (url && URL.revokeObjectURL(url)), [url])
  return url
}
