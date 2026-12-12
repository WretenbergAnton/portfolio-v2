import { defineConfig, devices } from '@playwright/test'

/** Porten som testerna kör sidan på, så att de inte krockar med utvecklingsservern. */
const PORT = 4317

/** Mappen som sidan byggs till för testerna, så att det vanliga bygget i dist får vara i fred. */
const BUILD = 'dist-e2e'

/**
 * Testerna i tests/ kör den byggda sidan i riktiga webbläsare: Chromium, Firefox och WebKit
 * (Safaris motor) i ett datorfönster, och WebKit i en telefons storlek.
 *
 * Sidan byggs utan Mapbox-token. Då visas den ritade jordgloben i stället för kartan, så att
 * testerna inte behöver nätet och går likadant här som i CI.
 */
export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    { name: 'telefon', use: { ...devices['iPhone 15'] } },
  ],
  webServer: {
    // Vite vägrar annars starta en förhandsvisning till om `npm run preview` redan är igång.
    command: `npx vite build --outDir ${BUILD} && npx vite preview --outDir ${BUILD} --port ${PORT} --strictPort --bypass-lock`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    env: { VITE_MAPBOX_TOKEN: '' },
  },
})
