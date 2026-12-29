import { CircleArrowUp, Megaphone, Wrench } from "lucide-react"
import { PreviewPanel } from "@/components/preview/PhoneFrame"

const RED = "bg-[#B30000]"

function RemoteImage({ url, className }: { url: string; className: string }) {
  // key: a new URL gets a fresh element, so an earlier load error doesn't stick.
  return (
    <img
      key={url}
      src={url}
      alt=""
      referrerPolicy="no-referrer"
      className={`w-full object-cover ${className}`}
      onError={(e) => (e.currentTarget.style.display = "none")}
    />
  )
}

export function WelcomePreview({ title, description, imageUrl, linkUrl }: { title: string; description: string; imageUrl: string; linkUrl: string }) {
  return (
    <PreviewPanel>
      <div className="flex flex-1 items-center justify-center bg-black/40 p-5">
        <div className="w-full overflow-hidden rounded-3xl bg-white text-center">
          {imageUrl && <RemoteImage url={imageUrl} className="h-32" />}
          <div className="grid gap-2 p-4">
            <p className="text-sm font-bold break-words">{title || "Título del banner"}</p>
            <p className="line-clamp-6 text-xs break-words text-neutral-600">{description || "Descripción del banner"}</p>
            {linkUrl && <span className={`mt-2 rounded-full py-2 text-xs font-medium text-white ${RED}`}>Ver más</span>}
            <span className="py-1 text-xs font-medium text-[#B30000]">Cerrar</span>
          </div>
        </div>
      </div>
    </PreviewPanel>
  )
}

/** The app's full-screen blocking view, with its own fallback texts. */
export function BlockingPreview({ kind, title, message }: { kind: "maintenance" | "update"; title?: string; message: string }) {
  const isUpdate = kind === "update"
  const Icon = isUpdate ? CircleArrowUp : Wrench
  return (
    <PreviewPanel>
      <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
        <Icon className="size-10 text-[#B30000]" />
        <p className="text-lg font-bold break-words">
          {isUpdate ? "Actualización requerida" : title || "Estamos en mantenimiento"}
        </p>
        <p className="text-sm break-words text-neutral-600">
          {message ||
            (isUpdate ? "Necesitás actualizar la app para seguir usándola." : "Volvemos pronto. Gracias por tu paciencia.")}
        </p>
        {isUpdate && <span className={`mt-3 rounded-full px-6 py-2 text-sm font-medium text-white ${RED}`}>Actualizar</span>}
      </div>
    </PreviewPanel>
  )
}

export function AnnouncementPreview({ title, description, imageUrl }: { title: string; description: string; imageUrl: string }) {
  return (
    <PreviewPanel>
      <div className="grid gap-3 overflow-hidden p-4">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <Megaphone className="size-4 text-[#B30000]" />
          Anuncios
        </p>
        <div className="overflow-hidden rounded-2xl bg-white shadow-xs">
          {imageUrl && <RemoteImage url={imageUrl} className="h-28" />}
          <div className="grid gap-1 p-3">
            <p className="text-sm font-semibold break-words">{title || "Título del anuncio"}</p>
            <p className="line-clamp-[10] text-xs break-words whitespace-pre-line text-neutral-600">
              {description || "Contenido del anuncio"}
            </p>
          </div>
        </div>
      </div>
    </PreviewPanel>
  )
}
