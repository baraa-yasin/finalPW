import { test, expect } from '@playwright/test';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import path from 'path';

// ── Reuse browser state saved by globalSetup (no login needed) ───────────────
test.use({ storageState: path.join(__dirname, '../playwright/.auth/user.json') });

test.describe('Remove From Cart Feature Tests', () => {
    let inventoryPage: InventoryPage;
    let cartPage: CartPage;

    test.beforeAll(async () => {
        console.log('▶ Starting Remove From Cart test suite...');
    });

    test.afterAll(async () => {
        console.log('✔ Completed Remove From Cart test suite.');
    });

    // Hook: navigate to inventory before each test
    test.beforeEach(async ({ page }) => {
        inventoryPage = new InventoryPage(page);
        cartPage = new CartPage(page);
        await inventoryPage.goto();
    });

    test.afterEach(async ({ page }, testInfo) => {
        if (testInfo.status !== testInfo.expectedStatus) {
            await page.screenshot({
                path: `test-results/remove-failure-${Date.now()}.png`,
            });
        }
    });

    test('should remove a single item from the cart and verify it', async () => {
        await inventoryPage.addToCart('sauce-labs-backpack');
        await inventoryPage.goToCart();
        await cartPage.removeItem('sauce-labs-backpack');

        await expect(cartPage.cartItems).toHaveCount(0);
        await expect(cartPage.cartBadge).toBeHidden();
    });

    test('should remove multiple items from the cart and verify them', async () => {
        await inventoryPage.addToCart('sauce-labs-backpack');
        await inventoryPage.addToCart('sauce-labs-bike-light');
        await inventoryPage.goToCart();

        await cartPage.removeItem('sauce-labs-backpack');
        await expect(cartPage.cartItems).toHaveCount(1);
        await expect(cartPage.cartItems.nth(0).locator('.inventory_item_name')).toHaveText('Sauce Labs Bike Light');

        await cartPage.removeItem('sauce-labs-bike-light');
        await expect(cartPage.cartItems).toHaveCount(0);
    });
});