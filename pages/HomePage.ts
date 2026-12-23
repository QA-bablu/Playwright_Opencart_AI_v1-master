import { Locator, Page } from '@playwright/test';

export class HomePage {
    private readonly page: Page;

    // Locators
    private readonly accountLink: Locator;
    private readonly searchField: Locator;
    private readonly shoppingCartLink: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.accountLink = page.getByRole('link', { name: /My Account/ }).first();
        this.searchField = page.getByRole('textbox', { name: 'Search' });
        this.shoppingCartLink = page.getByRole('link', { name: /Shopping Cart/ }).first();
    }

    /**
     * Opens the account menu and navigates to registration.
     * @returns Promise<void>
     */
    async openRegistration(): Promise<void> {
        await this.accountLink.click();
        await this.page.getByRole('link', { name: 'Register', exact: true }).first().click();
    }

    /**
     * Opens the account menu and navigates to login.
     * @returns Promise<void>
     */
    async openLogin(): Promise<void> {
        await this.accountLink.click();
        await this.page.getByRole('link', { name: 'Login', exact: true }).first().click();
    }

    /**
     * Searches the product catalog.
     * @param productName - Known product name to search for
     * @returns Promise<void>
     */
    async searchProduct(productName: string): Promise<void> {
        await this.searchField.fill(productName);
        await this.searchField.press('Enter');
    }

    /**
     * Opens the shopping cart.
     * @returns Promise<void>
     */
    async openShoppingCart(): Promise<void> {
        await this.shoppingCartLink.click();
    }
}
