import { Locator, Page } from '@playwright/test';

export class AccountPage {
    private readonly page: Page;

    // Locators
    private readonly accountLink: Locator;
    private readonly accountHeading: Locator;
    private readonly logoutHeading: Locator;
    private readonly continueLink: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.accountLink = page.getByRole('link', { name: /My Account/ }).first();
        this.accountHeading = page.getByRole('heading', { name: 'My Account', exact: true, level: 2 });
        this.logoutHeading = page.getByRole('heading', { name: 'Account Logout' });
        this.continueLink = page.getByRole('link', { name: 'Continue', exact: true });
    }

    /**
     * Checks whether the authenticated account dashboard is displayed.
     * @returns Promise<boolean>
     */
    async isAccountDashboardDisplayed(): Promise<boolean> {
        return this.accountHeading.isVisible();
    }

    /**
     * Logs the customer out through the account menu.
     * @returns Promise<void>
     */
    async logout(): Promise<void> {
        await this.accountLink.click();
        await this.page.getByRole('link', { name: 'Logout', exact: true }).first().click();
    }

    /**
     * Checks whether the account logout confirmation is displayed.
     * @returns Promise<boolean>
     */
    async isLogoutConfirmationDisplayed(): Promise<boolean> {
        return this.logoutHeading.isVisible();
    }

    /**
     * Continues from the logout confirmation page.
     * @returns Promise<void>
     */
    async continueAfterLogout(): Promise<void> {
        await this.continueLink.click();
    }
}
