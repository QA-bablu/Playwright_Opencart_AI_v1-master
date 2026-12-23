import { Locator, Page } from '@playwright/test';

export class CartPage {
    private readonly page: Page;

    // Locators
    private readonly cartHeading: Locator;
    private readonly totalRow: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.cartHeading = page.getByRole('heading', { name: /Shopping Cart/ });
        this.totalRow = page.getByRole('row', { name: /^Total:/ });
    }

    /**
     * Checks whether the shopping cart page is displayed.
     * @returns Promise<boolean>
     */
    async isShoppingCartDisplayed(): Promise<boolean> {
        return this.cartHeading.isVisible();
    }

    /**
     * Checks whether the expected product is present in the cart.
     * @param productName - Expected product name
     * @returns Promise<boolean>
     */
    async isProductInCart(productName: string): Promise<boolean> {
        return this.productRow(productName).isVisible();
    }

    /**
     * Reads the quantity of the expected cart product.
     * @param productName - Product name in the cart
     * @returns Promise<string>
     */
    async getProductQuantity(productName: string): Promise<string> {
        return this.productRow(productName).getByRole('textbox').inputValue();
    }

    /**
     * Reads the unit price of the expected cart product.
     * @param productName - Product name in the cart
     * @returns Promise<string>
     */
    async getProductUnitPrice(productName: string): Promise<string> {
        return (await this.productRow(productName).getByRole('cell').nth(4).innerText()).trim();
    }

    /**
     * Reads the final cart total, including applicable taxes.
     * @returns Promise<string>
     */
    async getCartTotal(): Promise<string> {
        return (await this.totalRow.getByRole('cell').nth(1).innerText()).trim();
    }

    private productRow(productName: string): Locator {
        return this.page.getByRole('row').filter({ hasText: productName });
    }
}
