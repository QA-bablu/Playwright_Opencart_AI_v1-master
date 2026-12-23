import { test, expect } from '@playwright/test';
import Ajv from 'ajv';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { DataProvider } from '../../utils/DataReader';
import { RandomDataUtil } from '../../utils/dataGenerator';

dotenv.config();

type Product = {
    id: number;
    title: string;
    price: number;
    description: string;
    category: string;
    image: string;
    rating: {
        rate: number;
        count: number;
    };
};

const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
const PRODUCT_ID = Number(process.env.PRODUCT_ID ?? 1);
const LIMIT = Number(process.env.LIMIT ?? 3);

function expectProductContract(product: Product, expectedId?: number): void {
    expect(product.id, 'Product IDs should be numeric.').toEqual(expect.any(Number));
    expect(product.title, 'Products should include a title.').toEqual(expect.any(String));
    expect(product.price, 'Product prices should be numeric.').toEqual(expect.any(Number));
    expect(product.description, 'Products should include a description.').toEqual(expect.any(String));
    expect(product.category, 'Products should include a category.').toEqual(expect.any(String));
    expect(product.image, 'Products should include an image URL.').toEqual(expect.any(String));
    expect(product.rating.rate).toEqual(expect.any(Number));
    expect(product.rating.count).toEqual(expect.any(Number));

    if (expectedId !== undefined) {
        expect(product.id).toBe(expectedId);
    }
}

test.describe('FakeStore Products API Tests', () => {
    test('GET - All products @master @sanity @api', async ({ request }) => {
        const response = await request.get(`${BASE_URL}${Routes.GET_ALL_PRODUCTS}`);

        expect(response.status(), 'Getting all products should return HTTP 200.').toBe(200);
        const products = await response.json() as Product[];

        expect(Array.isArray(products)).toBeTruthy();
        expect(products.length, 'The product catalog should not be empty.').toBeGreaterThan(0);
        products.forEach((product) => expectProductContract(product));
    });

    test('GET - Product by ID @master @sanity @api', async ({ request }) => {
        const route = Routes.GET_PRODUCT_BY_ID.replace('{id}', String(PRODUCT_ID));
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'Getting a product by ID should return HTTP 200.').toBe(200);
        const product = await response.json() as Product;
        expectProductContract(product, PRODUCT_ID);
    });

    test('GET - Products with limit @master @regression @api', async ({ request }) => {
        const route = Routes.GET_PRODUCTS_WITH_LIMIT.replace('{limit}', String(LIMIT));
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'The limited product request should return HTTP 200.').toBe(200);
        const products = await response.json() as Product[];

        expect(Array.isArray(products)).toBeTruthy();
        expect(products.length, 'The number of returned products should match the requested limit.').toBe(LIMIT);
    });

    test('GET - Products sorted ascending @master @regression @api', async ({ request }) => {
        const route = Routes.GET_PRODUCTS_SORTED.replace('{order}', 'asc');
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'Ascending product sort should return HTTP 200.').toBe(200);
        const products = await response.json() as Product[];
        const ids = products.map((product) => product.id);

        expect(ids.length).toBeGreaterThan(0);
        expect(ids).toEqual([...ids].sort((first, second) => first - second));
    });

    test('GET - Products sorted descending @master @regression @api', async ({ request }) => {
        const route = Routes.GET_PRODUCTS_SORTED.replace('{order}', 'desc');
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'Descending product sort should return HTTP 200.').toBe(200);
        const products = await response.json() as Product[];
        const ids = products.map((product) => product.id);

        expect(ids.length).toBeGreaterThan(0);
        expect(ids).toEqual([...ids].sort((first, second) => second - first));
    });

    test('GET - Product categories @master @sanity @api', async ({ request }) => {
        const response = await request.get(`${BASE_URL}${Routes.GET_ALL_CATEGORIES}`);

        expect(response.status(), 'Getting product categories should return HTTP 200.').toBe(200);
        const categories = await response.json() as string[];

        expect(Array.isArray(categories)).toBeTruthy();
        expect(categories.length, 'At least one product category should be returned.').toBeGreaterThan(0);
        categories.forEach((category) => expect(category).toEqual(expect.any(String)));
    });

    test('GET - Products by category @master @regression @api', async ({ request }) => {
        const category = 'electronics';
        const route = Routes.GET_PRODUCTS_BY_CATEGORY.replace('{category}', encodeURIComponent(category));
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'Filtering products by category should return HTTP 200.').toBe(200);
        const products = await response.json() as Product[];

        expect(Array.isArray(products)).toBeTruthy();
        expect(products.length).toBeGreaterThan(0);
        products.forEach((product) => expect(product.category).toBe(category));
    });

    test('POST - Create product @master @regression @api', async ({ request }) => {
        const payload = RandomDataUtil.generateProductPayload();
        const response = await request.post(`${BASE_URL}${Routes.CREATE_PRODUCT}`, { data: payload });

        expect(response.status(), 'Creating a product should return HTTP 201.').toBe(201);
        const created = await response.json() as Product;

        expect(created.id, 'The created product should have an ID.').toEqual(expect.any(Number));
        expect(created).toMatchObject(payload);
    });

    test('PUT - Update product @master @regression @api', async ({ request }) => {
        const payload = RandomDataUtil.generateUpdatedProductPayload();
        const route = Routes.UPDATE_PRODUCT.replace('{id}', String(PRODUCT_ID));
        const response = await request.put(`${BASE_URL}${route}`, { data: payload });

        expect(response.status(), 'Updating a product should return HTTP 200.').toBe(200);
        const updated = await response.json() as Product;

        expect(updated.id).toBe(PRODUCT_ID);
        expect(updated).toMatchObject(payload);
    });

    test('DELETE - Product @master @regression @api', async ({ request }) => {
        const route = Routes.DELETE_PRODUCT.replace('{id}', String(PRODUCT_ID));
        const response = await request.delete(`${BASE_URL}${route}`);

        expect(response.status(), 'Deleting a product should return HTTP 200.').toBe(200);
        const deleted = await response.json() as Product;
        expect(deleted.id, 'The response should identify the deleted product.').toBe(PRODUCT_ID);
    });

    test('SCHEMA - Product response @master @regression @api', async ({ request }) => {
        const route = Routes.GET_PRODUCT_BY_ID.replace('{id}', String(PRODUCT_ID));
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'The product schema request should return HTTP 200.').toBe(200);
        const product = await response.json();
        const schema = DataProvider.readJson('api/schemas/product_api_schema.json');
        const validate = new Ajv({ allErrors: true }).compile(schema);
        const isValid = validate(product);

        expect(isValid, `Product schema errors: ${JSON.stringify(validate.errors)}`).toBeTruthy();
    });

    test('WORKFLOW - Product create, update, and delete @master @regression @api', async ({ request }) => {
        const createPayload = RandomDataUtil.generateProductPayload();
        const createResponse = await request.post(`${BASE_URL}${Routes.CREATE_PRODUCT}`, { data: createPayload });

        expect(createResponse.status(), 'Workflow product creation should return HTTP 201.').toBe(201);
        const created = await createResponse.json() as Product;
        expect(created.id).toEqual(expect.any(Number));
        expect(created).toMatchObject(createPayload);

        await test.step('Update the created product', async () => {
            const updatePayload = RandomDataUtil.generateUpdatedProductPayload();
            const route = Routes.UPDATE_PRODUCT.replace('{id}', String(created.id));
            const updateResponse = await request.put(`${BASE_URL}${route}`, { data: updatePayload });

            expect(updateResponse.status(), 'Workflow product update should return HTTP 200.').toBe(200);
            const updated = await updateResponse.json() as Product;
            expect(updated.id).toBe(created.id);
            expect(updated).toMatchObject(updatePayload);
        });

        await test.step('Delete the created product', async () => {
            const route = Routes.DELETE_PRODUCT.replace('{id}', String(created.id));
            const deleteResponse = await request.delete(`${BASE_URL}${route}`);

            expect(deleteResponse.status(), 'Workflow product deletion should return HTTP 200.').toBe(200);
        });
    });
});
