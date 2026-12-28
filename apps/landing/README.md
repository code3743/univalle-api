# Univalle Landing

> Parte del monorepo [univalle-platform](../../README.md). Este README cubre solo `apps/landing`.

Sitio público de [Univalle App](https://github.com/code3743/univalle_app). Astro 7 (estático) + Tailwind CSS 4 + TypeScript.

## Rutas

| Ruta | Contenido |
|---|---|
| `/` | Landing |
| `/arquitectura` | Documentación técnica resumida |
| `/privacidad` | Política de privacidad (**enlazada desde Google Play: no cambiar la URL**) |
| `/terminos` | Términos y condiciones |
| `/licencia` | Licencia MIT de la app |
| `/sitemap.xml`, `/robots.txt` | SEO |

## Estructura

```
site.config.mjs        dominio público (o variable SITE_URL al compilar)
src/
├── config/site.ts     enlaces, contacto, navegación y datos legales
├── data/              funciones, sistemas/arquitectura y preguntas frecuentes
├── components/        piezas compartidas; sections/ = secciones de la landing
├── layouts/           Layout (SEO) y DocLayout (páginas de texto)
├── pages/
└── assets/            logo, mascota, iconos y capturas
```

## Desarrollo

```bash
pnpm dev:landing      # desde la raíz del monorepo
pnpm build:landing    # genera apps/landing/dist
```

Variables opcionales:

| Variable | Uso |
|---|---|
| `PUBLIC_API_URL` | Si se define, el navegador consulta `GET /app/config` para actualizar el enlace de Google Play o mostrar App Store. Sin ella, se usa el enlace fijo de `src/config/site.ts`. |
| `SITE_URL` | Dominio para canonical, Open Graph, sitemap y robots. |

## Antes de publicar

Completa los campos `null` de `legal` en `src/config/site.ts`; mientras tanto, las páginas legales muestran marcadores «Por completar».

## Capturas

Las de `src/assets/screens/` son las vistas reales de la app renderizadas con `flutter test` y **datos ficticios**. Para reemplazarlas por capturas de un dispositivo, conserva los nombres (relación 412 × 876, sin barra de estado).

## Al cambiar la app

Si cambia el tratamiento de datos (nueva integración, permiso o analítica), actualiza `privacidad.astro`, `data/architecture.ts`, la sección de privacidad y `legal.updatedAt`.

`public/og.png` es una imagen estática: regénérala si cambia la identidad visual. `public/banners/` no forma parte del sitio nuevo y se conserva por si algo externo la enlaza.
