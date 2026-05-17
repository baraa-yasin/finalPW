import { Page, Locator } from '@playwright/test';

export class CartPage {
    readonly page: Page;
    readonly cartItems: Locator;
    readonly cartBadge: Locator;
    readonly checkoutButton: Locator;

    constructor(page: Page) {
        this.page = page;
        this.cartItems = page.locator('.cart_item');
        this.cartBadge = page.locator('.shopping_cart_badge');
        this.checkoutButton = page.locator('[data-test="checkout"]');
    }

    async removeItem(productId: string) {
        await this.page.click(`[data-test="remove-${productId}"]`);
    }

    async checkout() {
        await this.checkoutButton.click();
    }
}
