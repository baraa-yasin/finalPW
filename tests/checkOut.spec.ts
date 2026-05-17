import { test, expect } from '@playwright/test';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import path from 'path';

// ── Reuse browser state saved by globalSetup (no login needed) ───────────────
test.use({ storageState: path.join(__dirname, '../playwright/.auth/user.json') });

test.describe('Checkout Feature Tests', () => {
    let inventoryPage: InventoryPage;
    let cartPage: CartPage;
    let checkoutPage: CheckoutPage;

    test.beforeAll(async () => {
        console.log('▶ Starting Checkout test suite...');
    });

    test.afterAll(async () => {
        console.log('✔ Completed Checkout test suite.');
    });

    // Hook: navigate to inventory before each test
    test.beforeEach(async ({ page }) => {
        inventoryPage = new InventoryPage(page);
        cartPage = new CartPage(page);
        checkoutPage = new CheckoutPage(page);
        await inventoryPage.goto();
    });

    test.afterEach(async ({ page }, testInfo) => {
        if (testInfo.status !== testInfo.expectedStatus) {
            await page.screenshot({
                path: `test-results/checkout-failure-${Date.now()}.png`,
            });
        }
    });

    test('should checkout with a single item in the cart', async () => {
        await inventoryPage.addToCart('sauce-labs-backpack');
        await inventoryPage.goToCart();
        await cartPage.checkout();

        // Shipping info from .env via process.env
        await checkoutPage.fillShippingInfo(
            process.env.FIRST_NAME!,
            process.env.LAST_NAME!,
            process.env.POSTAL_CODE!
        );

        await expect(checkoutPage.summaryInfo).toBeVisible();
        const totalText = await checkoutPage.totalLabel.textContent();
        expect(totalText?.trim()).toBe('Total: $32.39');
    });

    test('should checkout with multiple items in the cart', async () => {
        await inventoryPage.addToCart('sauce-labs-backpack');
        await inventoryPage.addToCart('sauce-labs-bike-light');
        await inventoryPage.goToCart();
        await cartPage.checkout();

        await checkoutPage.fillShippingInfo(
            process.env.FIRST_NAME!,
            process.env.LAST_NAME!,
            process.env.POSTAL_CODE!
        );

        await expect(checkoutPage.summaryInfo).toBeVisible();
        const totalText = await checkoutPage.totalLabel.textContent();
        expect(totalText?.trim()).toBe('Total: $43.18');
    });
});