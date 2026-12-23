import { Locator, Page } from '@playwright/test';

export class ProductPage {
    private readonly page: Page;

    // Locators
    private readonly searchResultsHeading: Locator;
    private readonly productPrice: Locator;
    private readonly quantityField: Locator;
    private readonly addToCartButton: Locator;
    private readonly productAddedMessage: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.searchResultsHeading = page.getByRole('heading', { name: 'Products meeting the search criteria' });
        this.productPrice = page.getByRole('heading', { level: 2 });
        this.quantityField = page.getByRole('textbox', { name: 'Qty' });
        this.addToCartButton = page.getByRole('button', { name: 'Add to Cart' });
        this.productAddedMessage = page.getByText(/Success: You have added/);
    }

    /**
     * Checks that the product search results are displayed.
     * @returns Promise<boolean>
     */
    async areSearchResultsDisplayed(): Promise<boolean> {
        return this.searchResultsHeading.isVisible();
    }

    /**
     * Checks that a specific product is present in search results.
     * @param productName - Expected product name
     * @returns Promise<boolean>
     */
    async isProductInSearchResults(productName: string): Promise<boolean> {
        return this.productLink(productName).isVisible();
    }

    /**
     * Opens a product from the search results.
     * @param productName - Product name to open
     * @returns Promise<void>
     */
    async openProductFromSearch(productName: string): Promise<void> {
        await this.productLink(productName).click();
    }

    /**
     * Checks whether the product detail title matches the expected product.
     * @param productName - Expected product name
     * @returns Promise<boolean>
     */
    async isProductDetailsDisplayed(productName: string): Promise<boolean> {
        const productHeading = this.page.getByRole('heading', { name: productName, exact: true, level: 1 });
        await productHeading.waitFor({ state: 'visible' });
        return productHeading.isVisible();
    }

    /**
     * Reads the displayed product price.
     * @returns Promise<string>
     */
    async getProductPrice(): Promise<string> {
        return (await this.productPrice.innerText()).trim();
    }

    /**
     * Adds the product to the cart with the requested quantity.
     * @param quantity - Number of units to add
     * @returns Promise<void>
     */
    async addToCart(quantity: string): Promise<void> {
        await this.quantityField.fill(quantity);
        await this.addToCartButton.click();
    }

    /**
     * Checks whether the product-added confirmation is displayed.
     * @returns Promise<boolean>
     */
    async isProductAddedConfirmationDisplayed(): Promise<boolean> {
        await this.productAddedMessage.waitFor({ state: 'visible' });
        return this.productAddedMessage.isVisible();
    }

    private productLink(productName: string): Locator {
        return this.page.getByText(productName, { exact: true }).first();
    }
}
