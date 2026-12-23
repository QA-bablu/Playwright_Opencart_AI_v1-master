import { Locator, Page } from '@playwright/test';

export type CustomerRegistrationData = {
    firstName: string;
    lastName: string;
    email: string;
    telephone: string;
    password: string;
};

export class RegistrationPage {
    // Locators
    private readonly firstNameField: Locator;
    private readonly lastNameField: Locator;
    private readonly emailField: Locator;
    private readonly telephoneField: Locator;
    private readonly passwordField: Locator;
    private readonly passwordConfirmationField: Locator;
    private readonly privacyPolicyCheckbox: Locator;
    private readonly continueButton: Locator;
    private readonly continueLink: Locator;
    private readonly accountCreatedHeading: Locator;

    constructor(page: Page) {
        // Initialize locators with CSS selectors
        this.firstNameField = page.getByPlaceholder('First Name');
        this.lastNameField = page.getByPlaceholder('Last Name');
        this.emailField = page.getByPlaceholder('E-Mail');
        this.telephoneField = page.getByPlaceholder('Telephone');
        this.passwordField = page.getByPlaceholder('Password', { exact: true });
        this.passwordConfirmationField = page.getByPlaceholder('Password Confirm');
        this.privacyPolicyCheckbox = page.getByRole('checkbox');
        this.continueButton = page.getByRole('button', { name: 'Continue', exact: true });
        this.continueLink = page.getByRole('link', { name: 'Continue', exact: true });
        this.accountCreatedHeading = page.getByRole('heading', { name: 'Your Account Has Been Created!' });
    }

    /**
     * Completes and submits the customer registration form.
     * @param customer - Dynamically generated customer details
     * @returns Promise<void>
     */
    async completeRegistration(customer: CustomerRegistrationData): Promise<void> {
        await this.firstNameField.fill(customer.firstName);
        await this.lastNameField.fill(customer.lastName);
        await this.emailField.fill(customer.email);
        await this.telephoneField.fill(customer.telephone);
        await this.passwordField.fill(customer.password);
        await this.passwordConfirmationField.fill(customer.password);
        await this.privacyPolicyCheckbox.check();
        await this.continueButton.click();
    }

    /**
     * Checks whether the account-created confirmation is displayed.
     * @returns Promise<boolean>
     */
    async isAccountCreatedConfirmationDisplayed(): Promise<boolean> {
        return this.accountCreatedHeading.isVisible();
    }

    /**
     * Continues from the registration confirmation page.
     * @returns Promise<void>
     */
    async continueToAccount(): Promise<void> {
        await this.continueLink.click();
    }
}
