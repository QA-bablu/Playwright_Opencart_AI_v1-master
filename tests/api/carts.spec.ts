import { test, expect } from '@playwright/test';
import Ajv from 'ajv';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { DataProvider } from '../../utils/DataReader';
import { RandomDataUtil } from '../../utils/dataGenerator';

dotenv.config();

type CartProduct = {
    productId: number;
    quantity: number;
};

type Cart = {
    id: number;
    userId: number;
    date: string;
    products: CartProduct[];
    __v: number;
};

const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
const CART_ID = Number(process.env.CART_ID ?? 1);
const USER_ID = Number(process.env.USER_ID ?? 1);
const LIMIT = Number(process.env.LIMIT ?? 3);
const START_DATE = process.env.START_DATE || '2019-12-10';
const END_DATE = process.env.END_DATE || '2020-10-10';

function expectCartContract(cart: Cart, expectedId?: number): void {
    expect(cart.id).toEqual(expect.any(Number));
    expect(cart.userId).toEqual(expect.any(Number));
    expect(cart.date).toEqual(expect.any(String));
    expect(Array.isArray(cart.products)).toBeTruthy();
    cart.products.forEach((product) => {
        expect(product.productId).toEqual(expect.any(Number));
        expect(product.quantity).toEqual(expect.any(Number));
    });

    if (expectedId !== undefined) {
        expect(cart.id).toBe(expectedId);
    }
}

test.describe('FakeStore Carts API Tests', () => {
    test('GET - All carts @master @sanity @api', async ({ request }) => {
        const response = await request.get(`${BASE_URL}${Routes.GET_ALL_CARTS}`);

        expect(response.status(), 'Getting all carts should return HTTP 200.').toBe(200);
        const carts = await response.json() as Cart[];

        expect(Array.isArray(carts)).toBeTruthy();
        expect(carts.length, 'The carts response should not be empty.').toBeGreaterThan(0);
        carts.forEach((cart) => expectCartContract(cart));
    });

    test('GET - Cart by ID @master @sanity @api', async ({ request }) => {
        const route = Routes.GET_CART_BY_ID.replace('{id}', String(CART_ID));
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'Getting a cart by ID should return HTTP 200.').toBe(200);
        const cart = await response.json() as Cart;
        expectCartContract(cart, CART_ID);
    });

    test('GET - Carts by date range @master @regression @api', async ({ request }) => {
        const route = Routes.GET_CARTS_BY_DATE_RANGE
            .replace('{startdate}', encodeURIComponent(START_DATE))
            .replace('{enddate}', encodeURIComponent(END_DATE));
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'Filtering carts by date range should return HTTP 200.').toBe(200);
        const carts = await response.json() as Cart[];

        expect(Array.isArray(carts)).toBeTruthy();
        const start = new Date(START_DATE).getTime();
        const end = new Date(END_DATE).getTime();
        carts.forEach((cart) => {
            const date = new Date(cart.date).getTime();
            expect(date).toBeGreaterThanOrEqual(start);
            expect(date).toBeLessThanOrEqual(end);
        });
    });

    test('GET - Carts by user @master @regression @api', async ({ request }) => {
        const route = Routes.GET_USER_CART.replace('{userId}', String(USER_ID));
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'Getting a user cart should return HTTP 200.').toBe(200);
        const carts = await response.json() as Cart[];

        expect(Array.isArray(carts)).toBeTruthy();
        expect(carts.length, 'The configured user should have at least one cart.').toBeGreaterThan(0);
        carts.forEach((cart) => expect(cart.userId).toBe(USER_ID));
    });

    test('GET - Carts with limit @master @regression @api', async ({ request }) => {
        const route = Routes.GET_CARTS_WITH_LIMIT.replace('{limit}', String(LIMIT));
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'The limited cart request should return HTTP 200.').toBe(200);
        const carts = await response.json() as Cart[];

        expect(Array.isArray(carts)).toBeTruthy();
        expect(carts.length).toBe(LIMIT);
    });

    test('GET - Carts sorted ascending @master @regression @api', async ({ request }) => {
        const route = Routes.GET_CARTS_SORTED.replace('{order}', 'asc');
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'Ascending cart sort should return HTTP 200.').toBe(200);
        const carts = await response.json() as Cart[];
        const ids = carts.map((cart) => cart.id);

        expect(ids.length).toBeGreaterThan(0);
        expect(ids).toEqual([...ids].sort((first, second) => first - second));
    });

    test('GET - Carts sorted descending @master @regression @api', async ({ request }) => {
        const route = Routes.GET_CARTS_SORTED.replace('{order}', 'desc');
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'Descending cart sort should return HTTP 200.').toBe(200);
        const carts = await response.json() as Cart[];
        const ids = carts.map((cart) => cart.id);

        expect(ids.length).toBeGreaterThan(0);
        expect(ids).toEqual([...ids].sort((first, second) => second - first));
    });

    test('POST - Create cart @master @regression @api', async ({ request }) => {
        const payload = RandomDataUtil.generateCartPayload(USER_ID);
        const response = await request.post(`${BASE_URL}${Routes.CREATE_CART}`, { data: payload });

        expect(response.status(), 'Creating a cart should return HTTP 201.').toBe(201);
        const created = await response.json() as Cart;

        expect(created.id).toEqual(expect.any(Number));
        expect(created).toMatchObject(payload);
    });

    test('PUT - Update cart @master @regression @api', async ({ request }) => {
        const payload = RandomDataUtil.generateUpdatedCartPayload(USER_ID);
        const route = Routes.UPDATE_CART.replace('{id}', String(CART_ID));
        const response = await request.put(`${BASE_URL}${route}`, { data: payload });

        expect(response.status(), 'Updating a cart should return HTTP 200.').toBe(200);
        const updated = await response.json() as Cart;

        expect(updated.id).toBe(CART_ID);
        expect(updated).toMatchObject(payload);
    });

    test('DELETE - Cart @master @regression @api', async ({ request }) => {
        const route = Routes.DELETE_CART.replace('{id}', String(CART_ID));
        const response = await request.delete(`${BASE_URL}${route}`);

        expect(response.status(), 'Deleting a cart should return HTTP 200.').toBe(200);
        const deleted = await response.json() as Cart;
        expect(deleted.id).toBe(CART_ID);
    });

    test('SCHEMA - Cart response @master @regression @api', async ({ request }) => {
        const route = Routes.GET_CART_BY_ID.replace('{id}', String(CART_ID));
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'The cart schema request should return HTTP 200.').toBe(200);
        const cart = await response.json();
        const schema = DataProvider.readJson('api/schemas/cart_api_schema.json');
        const validate = new Ajv({ allErrors: true }).compile(schema);
        const isValid = validate(cart);

        expect(isValid, `Cart schema errors: ${JSON.stringify(validate.errors)}`).toBeTruthy();
    });

    test('WORKFLOW - Cart create, update, and delete @master @regression @api', async ({ request }) => {
        const createPayload = RandomDataUtil.generateCartPayload(USER_ID);
        const createResponse = await request.post(`${BASE_URL}${Routes.CREATE_CART}`, { data: createPayload });

        expect(createResponse.status(), 'Workflow cart creation should return HTTP 201.').toBe(201);
        const created = await createResponse.json() as Cart;
        expect(created.id).toEqual(expect.any(Number));
        expect(created.userId).toBe(USER_ID);
        expect(created.products).toEqual(createPayload.products);

        await test.step('Update the created cart quantity', async () => {
            const updatePayload = RandomDataUtil.generateUpdatedCartPayload(USER_ID);
            const updatedQuantity = createPayload.products[0].quantity + 1;
            updatePayload.products[0].productId = createPayload.products[0].productId;
            updatePayload.products[0].quantity = updatedQuantity;
            const route = Routes.UPDATE_CART.replace('{id}', String(created.id));
            const updateResponse = await request.put(`${BASE_URL}${route}`, { data: updatePayload });

            expect(updateResponse.status(), 'Workflow cart update should return HTTP 200.').toBe(200);
            const updated = await updateResponse.json() as Cart;
            expect(updated.id).toBe(created.id);
            expect(updated.userId).toBe(USER_ID);
            expect(updated.products).toContainEqual(expect.objectContaining({ quantity: updatedQuantity }));
        });

        await test.step('Delete the created cart', async () => {
            const route = Routes.DELETE_CART.replace('{id}', String(created.id));
            const deleteResponse = await request.delete(`${BASE_URL}${route}`);

            expect(deleteResponse.status(), 'Workflow cart deletion should return HTTP 200.').toBe(200);
        });
    });
});
