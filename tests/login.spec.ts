import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';

// ── Parameterized test data (values from .env via process.env) ──────────────
const loginTestData = [
    {
        description: 'valid credentials',
        username: process.env.USERNAME!,
        password: process.env.PASSWORD!,
        shouldSucceed: true,
        expectedURL: `${process.env.BASE_URL}/inventory.html`,
    },
    {
        description: 'invalid credentials',
        username: 'wrong_user',
        password: 'wrong_pass',
        shouldSucceed: false,
        expectedError: 'Epic sadface: Username and password do not match any user in this service',
    },
];

test.describe('Login Feature Tests', () => {
    let loginPage: LoginPage;

    // Hook: runs before every test in this describe block
    test.beforeEach(async ({ page }) => {
        loginPage = new LoginPage(page);
        await loginPage.goto();
    });

    // Hook: take screenshot on failure
    test.afterEach(async ({ page }, testInfo) => {
        if (testInfo.status !== testInfo.expectedStatus) {
            await page.screenshot({
                path: `test-results/login-failure-${testInfo.title}-${Date.now()}.png`,
            });
        }
    });

    // ── Parameterized loop ────────────────────────────────────────────────────
    for (const data of loginTestData) {
        test(`should handle login with ${data.description}`, async ({ page }) => {
            await loginPage.login(data.username, data.password);

            if (data.shouldSucceed) {
                await expect(page).toHaveURL(data.expectedURL!);
            } else {
                await expect(loginPage.errorMessage).toBeVisible();
                await expect(loginPage.errorMessage).toHaveText(data.expectedError!);
            }
        });
    }
});
