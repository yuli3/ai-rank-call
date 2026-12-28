// @ts-check
import sitemap from "@astrojs/sitemap"
import { defineConfig } from "astro/config"

export default defineConfig({
  site: "https://tools.oiyo.net",
  output: "static",
  redirects: { "/": "/ko/ai-rank-call/" },
  integrations: [sitemap()],
})
