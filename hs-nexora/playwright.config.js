import { defineConfig } from '@playwright/test';
export default defineConfig({
 testDir: './tests', testMatch: '**/*.spec.js', workers: 1, fullyParallel: false,
 use: { viewport: { width: 1440, height: 1000 }, headless: true, screenshot: 'only-on-failure', trace: 'retain-on-failure' },
 reporter: [['list']],
});
