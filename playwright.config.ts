import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';
import path from 'path';

// ── Load environment variables from .env ─────────────────────────────────────
dotenv.config({ path: path.resolve(__dirname, '.env') });

export default defineConfig({
    testDir: './tests',
    timeout: 60000,
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 2 : 0,
    workers: process.env.CI ? 1 : undefined,
    reporter: 'html',

    // ── Global setup: login once and save browser state ─────────────────────
    globalSetup: require.resolve('./global-setup'),

    use: {
        baseURL: process.env.BASE_URL,
        trace: 'on-first-retry',
    },

    // ── Run on Chromium and Firefox (WebKit disabled - unstable on Windows) ──
    projects: [
        {
            name: 'chromium',
            use: { ...devices['Desktop Chrome'] },
        },
        {
            name: 'firefox',
            use: { ...devices['Desktop Firefox'] },
        },
        // WebKit is commented out because it crashes on Windows (error 0xC0000409)
        // {
        //   name: 'webkit',
        //   use: { ...devices['Desktop Safari'] },
        // },
    ],
});
