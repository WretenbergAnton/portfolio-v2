import { readFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import type { Plugin } from 'vite'

/**
 * Sidorna har samma skript i <head>: det som sätter ljust eller mörkt före första bilden. Det står
 * en gång, i src/earlyTheme.js, och läggs in där en sida har raden <!-- early-theme -->.
 */
const earlyTheme = (): Plugin => ({
  name: 'early-theme',
  transformIndexHtml: (html) =>
    html.replace(
      '<!-- early-theme -->',
      () => `<script>\n${readFileSync(new URL('./src/earlyTheme.js', import.meta.url), 'utf8')}</script>`,
    ),
})

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), earlyTheme()],
  server: {
    // Det som byggs, och det testerna lämnar efter sig, ska inte ladda om sidan under utveckling.
    watch: { ignored: ['**/dist/**', '**/dist-e2e/**', '**/test-results/**', '**/playwright-report/**'] },
  },
  build: {
    // Två sidor: startsidan, och sidan om mig som ligger på /om/.
    rolldownOptions: { input: ['index.html', 'om/index.html'] },
  },
})
