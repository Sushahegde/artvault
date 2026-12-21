import { expect, type Page, type APIRequestContext } from "@playwright/test";

export const API_URL = process.env.E2E_API_URL ?? "http://localhost:8080";
export const ADMIN_EMAIL = process.env.E2E_ADMIN_EMAIL ?? "admin@artvault.local";
export const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD ?? "admin12345";

/** A tiny valid PNG, so the upload test doesn't depend on a file on disk. */
export const TINY_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
  "base64",
);

export function unique(prefix: string) {
  return `${prefix} ${Date.now().toString(36)}`;
}

export async function logIn(page: Page) {
  await page.goto("/admin/login");
  await page.getByLabel("Email", { exact: true }).fill(ADMIN_EMAIL);
  await page.getByLabel("Password", { exact: true }).fill(ADMIN_PASSWORD);
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
}

/** Creates a commission straight through the API (faster than the form) and returns its tracking code. */
export async function createCommissionViaApi(request: APIRequestContext, clientName: string, clientEmail: string) {
  const res = await request.post(`${API_URL}/api/commissions`, {
    data: {
      clientName,
      clientEmail,
      commissionType: "pet",
      description: "Ink drawing of my dog Bruno sitting on the balcony",
      budget: 2000,
    },
  });
  expect(res.status()).toBe(201);
  return (await res.json()).trackingCode as string;
}

/** The app's error banner. Skips Next.js's hidden route announcer, which also has role="alert". */
export function errorAlert(page: Page) {
  return page.locator('[role="alert"]:not(#__next-route-announcer__)');
}
