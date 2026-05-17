import { test, expect } from '@playwright/test';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import path from 'path';

// ── Reuse browser state saved by globalSetup (no login needed) ───────────────
test.use({ storageState: path.join(__dirname, '../playwright/.auth/user.json') });

test.describe('Add to Cart Feature Tests', () => {
    let inventoryPage: InventoryPage;
    let cartPage: CartPage;

    test.beforeAll(async () => {
        console.log('▶ Starting Add to Cart test suite...');
    });

    test.afterAll(async () => {
        console.log('✔ Completed Add to Cart test suite.');
    });

    // Hook: navigate to inventory before each test (already logged in via storageState)
    test.beforeEach(async ({ page }) => {
        inventoryPage = new InventoryPage(page);
        cartPage = new CartPage(page);
        await inventoryPage.goto();
    });

    test.afterEach(async ({ page }, testInfo) => {
        if (testInfo.status !== testInfo.expectedStatus) {
            await page.screenshot({
                path: `test-results/addToCart-failure-${Date.now()}.png`,
            });
        }
    });

    test('should add a single item to the cart and verify it', async () => {
        await inventoryPage.addToCart('sauce-labs-backpack');
        await inventoryPage.goToCart();

        const firstItem = cartPage.cartItems.first();
        await expect(firstItem).toBeVisible();
        await expect(firstItem.locator('.inventory_item_name')).toHaveText('Sauce Labs Backpack');
    });

    test('should add multiple items to the cart and verify them', async () => {
        await inventoryPage.addToCart('sauce-labs-backpack');
        await inventoryPage.addToCart('sauce-labs-bike-light');
        await inventoryPage.goToCart();

        await expect(cartPage.cartItems).toHaveCount(2);
        await expect(cartPage.cartItems.nth(0).locator('.inventory_item_name')).toHaveText('Sauce Labs Backpack');
        await expect(cartPage.cartItems.nth(1).locator('.inventory_item_name')).toHaveText('Sauce Labs Bike Light');
    });
});
