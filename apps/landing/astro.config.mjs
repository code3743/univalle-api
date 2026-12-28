// @ts-check
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import { SITE_URL } from "./site.config.mjs";

// https://astro.build/config
export default defineConfig({
  site: SITE_URL,
  trailingSlash: "ignore",
  build: { inlineStylesheets: "auto" },
  vite: {
    plugins: [tailwindcss()],
  },
});
