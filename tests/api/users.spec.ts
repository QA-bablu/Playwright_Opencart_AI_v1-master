import { test, expect } from '@playwright/test';
import Ajv from 'ajv';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { DataProvider } from '../../utils/DataReader';
import { RandomDataUtil } from '../../utils/dataGenerator';

dotenv.config();

type User = {
    id: number;
    address: {
        geolocation: {
            lat: string;
            long: string;
        };
        city: string;
        street: string;
        number: number;
        zipcode: string;
    };
    email: string;
    username: string;
    password: string;
    name: {
        firstname: string;
        lastname: string;
    };
    phone: string;
    __v: number;
};

type UserUpdateResponse = Omit<User, 'id' | '__v'>;

const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
const USER_ID = Number(process.env.USER_ID ?? 1);
const LIMIT = Number(process.env.LIMIT ?? 3);

function expectUserContract(user: User, expectedId?: number): void {
    expect(user.id).toEqual(expect.any(Number));
    expect(user.email).toEqual(expect.any(String));
    expect(user.username).toEqual(expect.any(String));
    expect(user.name.firstname).toEqual(expect.any(String));
    expect(user.name.lastname).toEqual(expect.any(String));
    expect(user.address.city).toEqual(expect.any(String));
    expect(user.address.geolocation.lat).toEqual(expect.any(String));
    expect(user.phone).toEqual(expect.any(String));

    if (expectedId !== undefined) {
        expect(user.id).toBe(expectedId);
    }
}

test.describe('FakeStore Users API Tests', () => {
    test('GET - All users @master @sanity @api', async ({ request }) => {
        const response = await request.get(`${BASE_URL}${Routes.GET_ALL_USERS}`);

        expect(response.status(), 'Getting all users should return HTTP 200.').toBe(200);
        const users = await response.json() as User[];

        expect(Array.isArray(users)).toBeTruthy();
        expect(users.length, 'The users response should not be empty.').toBeGreaterThan(0);
        users.forEach((user) => expectUserContract(user));
    });

    test('GET - User by ID @master @sanity @api', async ({ request }) => {
        const route = Routes.GET_USER_BY_ID.replace('{id}', String(USER_ID));
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'Getting a user by ID should return HTTP 200.').toBe(200);
        const user = await response.json() as User;
        expectUserContract(user, USER_ID);
    });

    test('GET - Users with limit @master @regression @api', async ({ request }) => {
        const route = Routes.GET_USERS_WITH_LIMIT.replace('{limit}', String(LIMIT));
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'The limited user request should return HTTP 200.').toBe(200);
        const users = await response.json() as User[];

        expect(Array.isArray(users)).toBeTruthy();
        expect(users.length).toBe(LIMIT);
    });

    test('GET - Users sorted ascending @master @regression @api', async ({ request }) => {
        const route = Routes.GET_USERS_SORTED.replace('{order}', 'asc');
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'Ascending user sort should return HTTP 200.').toBe(200);
        const users = await response.json() as User[];
        const ids = users.map((user) => user.id);

        expect(ids.length).toBeGreaterThan(0);
        expect(ids).toEqual([...ids].sort((first, second) => first - second));
    });

    test('GET - Users sorted descending @master @regression @api', async ({ request }) => {
        const route = Routes.GET_USERS_SORTED.replace('{order}', 'desc');
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'Descending user sort should return HTTP 200.').toBe(200);
        const users = await response.json() as User[];
        const ids = users.map((user) => user.id);

        expect(ids.length).toBeGreaterThan(0);
        expect(ids).toEqual([...ids].sort((first, second) => second - first));
    });

    test('POST - Create user @master @regression @api', async ({ request }) => {
        const payload = RandomDataUtil.generateUserPayload();
        const response = await request.post(`${BASE_URL}${Routes.CREATE_USER}`, { data: payload });

        expect(response.status(), 'Creating a user should return HTTP 201.').toBe(201);
        const created = await response.json() as { id: number };

        expect(created.id, 'The API should return the created user ID.').toEqual(expect.any(Number));
    });

    test('PUT - Update user @master @regression @api', async ({ request }) => {
        const payload = RandomDataUtil.generateUserUpdatePayload();
        const route = Routes.UPDATE_USER.replace('{id}', String(USER_ID));
        const response = await request.put(`${BASE_URL}${route}`, { data: payload });

        expect(response.status(), 'Updating a user should return HTTP 200.').toBe(200);
        const updated = await response.json() as UserUpdateResponse;

        expect(updated).toMatchObject(payload);
    });

    test('DELETE - User @master @regression @api', async ({ request }) => {
        const route = Routes.DELETE_USER.replace('{id}', String(USER_ID));
        const response = await request.delete(`${BASE_URL}${route}`);

        expect(response.status(), 'Deleting a user should return HTTP 200.').toBe(200);
        const deleted = await response.json() as User;
        expect(deleted.id).toBe(USER_ID);
    });

    test('SCHEMA - User response @master @regression @api', async ({ request }) => {
        const route = Routes.GET_USER_BY_ID.replace('{id}', String(USER_ID));
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'The user schema request should return HTTP 200.').toBe(200);
        const user = await response.json();
        const schema = DataProvider.readJson('api/schemas/user_api_schema.json');
        const validate = new Ajv({ allErrors: true }).compile(schema);
        const isValid = validate(user);

        expect(isValid, `User schema errors: ${JSON.stringify(validate.errors)}`).toBeTruthy();
    });

    test('WORKFLOW - User create, update, and delete @master @regression @api', async ({ request }) => {
        const createPayload = RandomDataUtil.generateUserPayload();
        const createResponse = await request.post(`${BASE_URL}${Routes.CREATE_USER}`, { data: createPayload });

        expect(createResponse.status(), 'Workflow user creation should return HTTP 201.').toBe(201);
        const created = await createResponse.json() as { id: number };
        expect(created.id).toEqual(expect.any(Number));

        await test.step('Update the created user', async () => {
            const updatePayload = RandomDataUtil.generateUserUpdatePayload();
            const route = Routes.UPDATE_USER.replace('{id}', String(created.id));
            const updateResponse = await request.put(`${BASE_URL}${route}`, { data: updatePayload });

            expect(updateResponse.status(), 'Workflow user update should return HTTP 200.').toBe(200);
            const updated = await updateResponse.json() as UserUpdateResponse;
            expect(updated).toMatchObject(updatePayload);
        });

        await test.step('Delete the created user', async () => {
            const route = Routes.DELETE_USER.replace('{id}', String(created.id));
            const deleteResponse = await request.delete(`${BASE_URL}${route}`);

            expect(deleteResponse.status(), 'Workflow user deletion should return HTTP 200.').toBe(200);
        });
    });
});
