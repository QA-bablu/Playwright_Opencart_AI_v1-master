/**
 * Test Case: Complete customer shopping journey
 *
 * Tags: @master @sanity @regression @web @end-to-end
 *
 * Steps:
 * 1) Register a new customer with dynamically generated details
 * 2) Log out and authenticate again with the created credentials
 * 3) Search for the configured MacBook product and add it to the cart
 * 4) Validate the cart product, quantity, unit price, and total
 */

import { test, expect } from '../../fixtures/pageFixtures';
import { Helper } from '../../utils/helper';
import { RandomDataUtil } from '../../utils/dataGenerator';

test('Complete customer shopping journey @master @sanity @regression @web @end-to-end', async ({
    homePage,
    registrationPage,
    loginPage,
    accountPage,
    productPage,
    cartPage,
}) => {
    const customer = {
        firstName: RandomDataUtil.getFirstName(),
        lastName: RandomDataUtil.getLastName(),
        email: RandomDataUtil.getUniqueEmail(),
        telephone: RandomDataUtil.getPhoneNumber(),
        password: RandomDataUtil.getPassword(12),
    };
    const product = Helper.getProductDetails();

    await test.step('1) Register a new customer', async () => {
        await homePage.openRegistration();
        await registrationPage.completeRegistration(customer);

        expect(await registrationPage.isAccountCreatedConfirmationDisplayed()).toBeTruthy();
        await registrationPage.continueToAccount();
        expect(await accountPage.isAccountDashboardDisplayed()).toBeTruthy();
    });

    await test.step('2) Log out and sign in with the new credentials', async () => {
        await accountPage.logout();
        expect(await accountPage.isLogoutConfirmationDisplayed()).toBeTruthy();
        await accountPage.continueAfterLogout();

        await homePage.openLogin();
        await loginPage.login(customer.email, customer.password);
        expect(await accountPage.isAccountDashboardDisplayed()).toBeTruthy();
    });

    await test.step('3) Search for the known product and add it to the cart', async () => {
        await homePage.searchProduct(product.productName);
        expect(await productPage.areSearchResultsDisplayed()).toBeTruthy();
        expect(await productPage.isProductInSearchResults(product.productName)).toBeTruthy();

        await productPage.openProductFromSearch(product.productName);
        expect(await productPage.isProductDetailsDisplayed(product.productName)).toBeTruthy();
        expect(await productPage.getProductPrice()).toBe(product.totalPrice);

        await productPage.addToCart(product.productQuantity);
        expect(await productPage.isProductAddedConfirmationDisplayed()).toBeTruthy();
    });

    await test.step('4) Validate the cart product, quantity, and prices', async () => {
        await homePage.openShoppingCart();

        expect(await cartPage.isShoppingCartDisplayed()).toBeTruthy();
        expect(await cartPage.isProductInCart(product.productName)).toBeTruthy();
        expect(await cartPage.getProductQuantity(product.productName)).toBe(product.productQuantity);
        expect(await cartPage.getProductUnitPrice(product.productName)).toBe(product.totalPrice);
        expect(await cartPage.getCartTotal()).toBe(product.totalPrice);
    });

    console.log('✅ Completed customer registration, re-login, search, and cart validation.');
});
