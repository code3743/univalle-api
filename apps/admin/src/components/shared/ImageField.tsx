import { Upload, X } from "lucide-react"
import { useRef, useState } from "react"
import { Field } from "@/components/shared/Form"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { MAX_IMAGE_BYTES } from "@/lib/upload"

interface ImageFieldProps {
  label: string
  hint: string
  error?: string | null
  url: string
  /** A chosen file takes precedence over the URL; it is uploaded on save. */
  file: File | null
  onUrlChange: (url: string) => void
  onFileChange: (file: File | null) => void
}

export function ImageField({ label, hint, error, url, file, onUrlChange, onFileChange }: ImageFieldProps) {
  const input = useRef<HTMLInputElement>(null)
  const [tooBig, setTooBig] = useState(false)

  return (
    <Field label={label} hint={hint} error={tooBig ? "La imagen no puede pesar más de 10 MB" : error}>
      {(p) => (
        <div className="flex gap-2">
          {file ? (
            <Input {...p} readOnly value={file.name} />
          ) : (
            <Input {...p} type="url" placeholder="https://…" value={url} onChange={(e) => onUrlChange(e.target.value.trim())} />
          )}
          {(file || url) && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Quitar imagen"
              onClick={() => (file ? onFileChange(null) : onUrlChange(""))}
            >
              <X />
            </Button>
          )}
          <Button type="button" variant="outline" onClick={() => input.current?.click()}>
            <Upload />
            Elegir archivo
          </Button>
          <input
            ref={input}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
            hidden
            onChange={(e) => {
              const chosen = e.target.files?.[0]
              e.target.value = ""
              if (!chosen) return
              setTooBig(chosen.size > MAX_IMAGE_BYTES)
              if (chosen.size <= MAX_IMAGE_BYTES) onFileChange(chosen)
            }}
          />
        </div>
      )}
    </Field>
  )
}
