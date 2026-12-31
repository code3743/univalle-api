import { useState, type FormEvent } from "react"
import { toast } from "sonner"
import { WelcomePreview } from "@/components/preview/AppPreviews"
import { Field, FormSection, SwitchField } from "@/components/shared/Form"
import { ImageField } from "@/components/shared/ImageField"
import { PageHeader } from "@/components/shared/PageHeader"
import { SaveBar } from "@/components/shared/SaveBar"
import { ErrorState, LoadingState } from "@/components/shared/States"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { api, getApiErrorMessage } from "@/lib/api"
import { formatDateTime, isHttpUrl } from "@/lib/format"
import type { WelcomeBanner } from "@/lib/types"
import { uploadImage, useObjectUrl } from "@/lib/upload"
import { useResource } from "@/lib/use-resource"

const toForm = (banner: WelcomeBanner) => ({
  enabled: banner.enabled,
  title: banner.title,
  description: banner.description,
  imageUrl: banner.imageUrl ?? "",
  linkUrl: banner.linkUrl ?? "",
})

export function WelcomePage() {
  const { data, setData, error, reload } = useResource<WelcomeBanner>("/admin/welcome")
  const [draft, setDraft] = useState<ReturnType<typeof toForm> | null>(null)
  const [saving, setSaving] = useState(false)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const filePreview = useObjectUrl(imageFile)

  const header = (
    <PageHeader
      title="Bienvenida"
      description="Diálogo que aparece en el inicio de la app."
      actions={data && <StatusBadge tone={data.enabled ? "success" : "neutral"}>{data.enabled ? "Publicado" : "Oculto"}</StatusBadge>}
    />
  )
  if (!data) {
    return (
      <>
        {header}
        {error ? <ErrorState message={error} onRetry={reload} /> : <LoadingState />}
      </>
    )
  }

  const saved = toForm(data)
  const values = draft ?? saved
  const dirty = imageFile !== null || JSON.stringify(values) !== JSON.stringify(saved)
  const set = (patch: Partial<typeof values>) => setDraft({ ...values, ...patch })
  const errors = {
    title: values.enabled && !values.title.trim() ? "Un banner publicado necesita título" : null,
    imageUrl: !imageFile && values.imageUrl && !isHttpUrl(values.imageUrl) ? "Debe ser una URL http o https" : null,
    linkUrl: values.linkUrl && !URL.canParse(values.linkUrl) ? "Escribe una URL completa" : null,
  }

  async function publish(event: FormEvent) {
    event.preventDefault()
    if (Object.values(errors).some(Boolean)) {
      toast.error("Revisa los campos marcados")
      return
    }
    setSaving(true)
    try {
      const res = await api.patch<WelcomeBanner>("/admin/welcome", {
        ...values,
        imageUrl: imageFile ? await uploadImage(imageFile) : values.imageUrl || null,
        linkUrl: values.linkUrl || null,
      })
      setData(res.data)
      setDraft(null)
      setImageFile(null)
      toast.success("Banner publicado")
    } catch (err) {
      toast.error(getApiErrorMessage(err, "No se pudo guardar el banner"))
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      {header}
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <form id="welcome" noValidate onSubmit={publish} className="grid gap-4">
          <div className="grid gap-4 rounded-xl border bg-card p-5">
            <SwitchField
              label="Mostrar el banner"
              hint="Cada usuario lo ve una vez; vuelve a aparecer si cambias título, descripción o imagen"
              checked={values.enabled}
              onCheckedChange={(enabled) => set({ enabled })}
            />
            <FormSection title="Contenido">
              <Field label="Título" error={errors.title}>
                {(p) => <Input {...p} value={values.title} onChange={(e) => set({ title: e.target.value })} />}
              </Field>
              <Field label="Descripción">
                {(p) => <Textarea {...p} className="min-h-28" value={values.description} onChange={(e) => set({ description: e.target.value })} />}
              </Field>
            </FormSection>
            <FormSection title="Imagen y enlace" description="Ambos son opcionales.">
              <ImageField
                label="Imagen"
                hint="Pega una URL o elige un archivo; ocupa todo el ancho del diálogo"
                error={errors.imageUrl}
                url={values.imageUrl}
                file={imageFile}
                onUrlChange={(imageUrl) => set({ imageUrl })}
                onFileChange={setImageFile}
              />
              <Field label="URL de destino" hint="Añade el botón «Ver más»" error={errors.linkUrl}>
                {(p) => <Input {...p} type="url" placeholder="https://…" value={values.linkUrl} onChange={(e) => set({ linkUrl: e.target.value.trim() })} />}
              </Field>
            </FormSection>
          </div>
          {data.updatedAt && <p className="text-xs text-muted-foreground">Última publicación: {formatDateTime(data.updatedAt)}</p>}
          <p className="text-xs text-muted-foreground">
            Si hay una actualización opcional pendiente, la app muestra ese aviso en lugar del banner.
          </p>
          <SaveBar dirty={dirty} saving={saving} formId="welcome" label="Guardar y publicar" onDiscard={() => { setDraft(null); setImageFile(null) }} />
        </form>
        <aside className="lg:sticky lg:top-20">
          <WelcomePreview {...values} imageUrl={filePreview ?? values.imageUrl} />
        </aside>
      </div>
    </>
  )
}
