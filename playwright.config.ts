import { defineConfig } from "@playwright/test";
export default defineConfig({
  testMatch: "**/*.spec.ts",
  workers: 2,
  use: {
    baseURL: "http://127.0.0.1:4173",
    channel: process.env.PW_CHANNEL,
    reducedMotion: "reduce",
  },
  projects: [
    {
      name: "mobile",
      use: {
        viewport: { width: 375, height: 812 },
        isMobile: true,
        hasTouch: true,
      },
    },
    { name: "desktop", use: { viewport: { width: 1440, height: 900 } } },
  ],
  webServer: {
    command: "npx serve out -l tcp://127.0.0.1:4173 --no-clipboard",
    url: "http://127.0.0.1:4173",
    reuseExistingServer: true,
  },
});
