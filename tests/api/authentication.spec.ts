import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { RandomDataUtil } from '../../utils/dataGenerator';

const environment = dotenv.config();

const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
const VALID_USERNAME = process.env.FAKESTORE_USERNAME || environment.parsed?.USERNAME;
const VALID_PASSWORD = process.env.FAKESTORE_PASSWORD || environment.parsed?.PASSWORD;

if (!VALID_USERNAME || !VALID_PASSWORD) {
    throw new Error('USERNAME and PASSWORD must be configured for FakeStore API authentication tests.');
}

test.describe('FakeStore Authentication API Tests', () => {
    test('POST - Successful login @master @sanity @api', async ({ request }) => {
        const response = await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, {
            data: {
                username: VALID_USERNAME,
                password: VALID_PASSWORD,
            },
        });

        expect(response.status(), 'Successful login should return HTTP 201.').toBe(201);

        const body = await response.json() as { token?: unknown };
        expect(typeof body.token, 'The login response should contain a token string.').toBe('string');
        expect((body.token as string).trim().length, 'The authentication token should not be empty.').toBeGreaterThan(0);
    });

    test('POST - Invalid login @master @regression @api', async ({ request }) => {
        const credentials = RandomDataUtil.generateInvalidLoginPayload();
        credentials.username = `invalid-${credentials.username}`;

        const response = await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, {
            data: credentials,
        });

        expect(response.status(), 'Invalid credentials should return HTTP 401.').toBe(401);
        expect(await response.text(), 'The API should explain why authentication failed.')
            .toBe('username or password is incorrect');
    });
});
