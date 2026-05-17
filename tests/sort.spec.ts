import { test, expect } from '@playwright/test';
import { InventoryPage } from '../pages/InventoryPage';
import path from 'path';

// ── Reuse browser state saved by globalSetup (no login needed) ───────────────
test.use({ storageState: path.join(__dirname, '../playwright/.auth/user.json') });

test.describe('Sort Feature Tests', () => {
    let inventoryPage: InventoryPage;

    test.beforeAll(async () => {
        console.log('▶ Starting Sort Feature test suite...');
    });

    test.afterAll(async () => {
        console.log('✔ Completed Sort Feature test suite.');
    });

    // Hook: navigate to inventory before each test
    test.beforeEach(async ({ page }) => {
        inventoryPage = new InventoryPage(page);
        await inventoryPage.goto();
    });

    test.afterEach(async ({ page }, testInfo) => {
        if (testInfo.status !== testInfo.expectedStatus) {
            await page.screenshot({
                path: `test-results/sort-failure-${Date.now()}.png`,
            });
        }
    });

    test('should sort items from A-Z and verify', async () => {
        await inventoryPage.sortBy('az');

        const count = await inventoryPage.itemNames.count();
        const itemTexts: (string | null)[] = [];
        for (let i = 0; i < count; i++) {
            itemTexts.push(await inventoryPage.itemNames.nth(i).textContent());
        }
        const sortedTexts = [...itemTexts].sort();
        expect(itemTexts).toEqual(sortedTexts);
    });

    test('should sort items from Price: High to Low and verify', async () => {
        await inventoryPage.sortBy('hilo');

        const count = await inventoryPage.itemPrices.count();
        const itemPrices: number[] = [];
        for (let i = 0; i < count; i++) {
            const priceText = await inventoryPage.itemPrices.nth(i).textContent();
            itemPrices.push(parseFloat(priceText?.replace('$', '') || '0'));
        }
        const sortedPrices = [...itemPrices].sort((a, b) => b - a);
        expect(itemPrices).toEqual(sortedPrices);
    });
});