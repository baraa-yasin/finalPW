import { Page, Locator } from '@playwright/test';

export class InventoryPage {
    readonly page: Page;
    readonly sortContainer: Locator;
    readonly itemNames: Locator;
    readonly itemPrices: Locator;
    readonly cartLink: Locator;

    constructor(page: Page) {
        this.page = page;
        this.sortContainer = page.locator('[data-test="product-sort-container"]');
        this.itemNames = page.locator('.inventory_item_name');
        this.itemPrices = page.locator('.inventory_item_price');
        this.cartLink = page.locator('.shopping_cart_link');
    }

    async goto() {
        await this.page.goto(`${process.env.BASE_URL}/inventory.html`);
    }

    async addToCart(productId: string) {
        await this.page.click(`[data-test="add-to-cart-${productId}"]`);
    }

    async sortBy(value: string) {
        await this.sortContainer.selectOption(value);
        await this.page.waitForLoadState('networkidle');
    }

    async goToCart() {
        await this.cartLink.click();
    }
}
