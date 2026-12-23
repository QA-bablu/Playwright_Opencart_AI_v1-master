import { Locator, Page } from '@playwright/test';

export class LoginPage {
    // Locators
    private readonly emailField: Locator;
    private readonly passwordField: Locator;
    private readonly loginButton: Locator;

    constructor(page: Page) {
        // Initialize locators with CSS selectors
        this.emailField = page.getByRole('textbox', { name: 'E-Mail Address' });
        this.passwordField = page.getByRole('textbox', { name: 'Password' });
        this.loginButton = page.getByRole('button', { name: 'Login', exact: true });
    }

    /**
     * Authenticates a customer with the supplied credentials.
     * @param email - Registered customer email
     * @param password - Registered customer password
     * @returns Promise<void>
     */
    async login(email: string, password: string): Promise<void> {
        await this.emailField.fill(email);
        await this.passwordField.fill(password);
        await this.loginButton.click();
    }
}
