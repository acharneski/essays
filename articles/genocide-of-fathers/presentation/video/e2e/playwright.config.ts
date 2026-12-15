import { defineConfig } from '@playwright/test';
import { createPlaywrightConfig } from '@cognotik/e2e-demo-kit';

export default defineConfig({
  ...createPlaywrightConfig({
    webgl: false,
    viewport: { width: 1920, height: 1080 },
  }),
  timeout: 1_500_000,
});
