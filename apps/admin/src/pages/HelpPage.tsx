import { PageHeader } from "@/components/shared/PageHeader"
import { APP_ICONS, APP_ROUTES } from "@/lib/module-catalog"

const TOPICS = [
  {
    title: "¿Cuándo ven los usuarios un cambio?",
    items: [
      "Lo que publicas queda disponible de inmediato; la app lo recoge la próxima vez que consulta la configuración.",
      "No hace falta publicar una versión nueva en las tiendas.",
    ],
  },
  {
    title: "Ocultar, bloquear o eliminar un módulo",
    items: [
      "Ocultar (apagar Android o iOS): desaparece en esa plataforma.",
      "Bloquear: sigue listado con tu mensaje, no se puede abrir y sale de los accesos rápidos.",
      "Eliminar: se borra de forma permanente.",
    ],
  },
  {
    title: "Orden general y accesos rápidos",
    items: [
      "El orden general se define en Módulos; los accesos rápidos, en su propia pantalla.",
      "El inicio muestra 6: primero los accesos rápidos y, si sobran espacios, el resto según el orden general.",
    ],
  },
  {
    title: "Actualizaciones",
    items: [
      "Versión instalada menor que la mínima: actualización obligatoria, la app queda bloqueada.",
      "Menor que la última (pero no que la mínima): aviso opcional que se puede posponer.",
      "Plataforma deshabilitada: la app muestra la pantalla de mantenimiento.",
    ],
  },
  {
    title: "Qué pantalla tiene prioridad",
    items: ["Mantenimiento, luego plataforma deshabilitada, actualización obligatoria, actualización opcional y por último el banner de bienvenida."],
  },
  {
    title: "Valores que la app reconoce",
    items: [`Iconos: ${Object.keys(APP_ICONS).join(", ")}.`, `Rutas: ${APP_ROUTES.join(", ")}.`],
  },
]

export function HelpPage() {
  return (
    <>
      <PageHeader title="Ayuda" description="Cómo interpreta Univalle App lo que configuras aquí." />
      <div className="grid gap-3 md:grid-cols-2">
        {TOPICS.map((topic) => (
          <section key={topic.title} className="rounded-xl border bg-card p-5">
            <h2 className="font-medium">{topic.title}</h2>
            <ul className="mt-2 grid list-disc gap-1.5 pl-4 text-sm break-words text-muted-foreground">
              {topic.items.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </section>
        ))}
      </div>
    </>
  )
}
