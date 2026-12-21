import { expect, test } from "@playwright/test";
import { errorAlert } from "./helpers";

test.describe("Visitor browsing", () => {
  test("home page shows the intro and featured work", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("drawn by hand");
    await expect(page.getByRole("heading", { name: "Featured work" })).toBeVisible();
    await expect(page.locator("main figure").first()).toBeVisible();
  });

  test("gallery filters by tag and opens an artwork", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Browse the gallery" }).click();
    await expect(page.getByRole("heading", { name: "Gallery" })).toBeVisible();

    // Use whichever tag comes first after "All", so the test doesn't depend on what's in the gallery
    const filters = page.locator("button[aria-pressed]");
    await expect(filters.nth(1)).toBeVisible();
    const tagName = (await filters.nth(1).innerText()).trim();
    const tagButton = page.getByRole("button", { name: tagName, exact: true });
    await tagButton.click();
    await expect(page).toHaveURL(new RegExp(`/gallery\\?tag=${encodeURIComponent(tagName).replace(/%20/g, "(%20|\\+)")}`));
    await expect(tagButton).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByText(`tagged “${tagName}”`)).toBeVisible();

    await page.locator("main figure").first().click();
    await expect(page).toHaveURL(/\/artworks\/\d+/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("link", { name: "Request a commission like this" })).toBeVisible();
  });

  test("unknown artwork shows a friendly message", async ({ page }) => {
    await page.goto("/artworks/999999");
    await expect(errorAlert(page)).toContainText("doesn't exist");
  });
});

test.describe("Commission request and tracking", () => {
  test("shows field errors when the form is incomplete", async ({ page }) => {
    await page.goto("/commission");
    await page.getByRole("button", { name: "Send request" }).click();
    await expect(errorAlert(page)).toContainText("Some details need fixing");
    await expect(page.getByLabel("Your name")).toHaveAttribute("aria-invalid", "true");
  });

  test("visitor requests a commission and tracks it", async ({ page }) => {
    const email = `e2e-${Date.now()}@example.com`;
    await page.goto("/commission");
    await page.getByLabel("Your name").fill("E2E Visitor");
    await page.getByLabel("Email", { exact: true }).fill(email);
    await page.getByLabel("What kind of piece?").selectOption("portrait");
    await page.getByLabel("Describe what you'd like").fill("A pencil portrait of my grandmother from an old photo.");
    await page.getByLabel("Budget in ₹ (optional)").fill("2500");
    await page.getByRole("button", { name: "Send request" }).click();

    await expect(page.getByRole("heading", { name: "Request sent" })).toBeVisible();
    const code = (await page.getByTestId("tracking-code").textContent())?.trim() ?? "";
    expect(code).toMatch(/^AV-[A-Z2-9]{6}$/);

    await page.getByRole("link", { name: "Check the status" }).click();
    await expect(page.getByRole("heading", { name: code })).toBeVisible();
    await expect(page.getByText("Requested", { exact: true }).first()).toBeVisible();
  });

  test("tracking with the wrong email reveals nothing", async ({ page }) => {
    await page.goto("/track");
    await page.getByLabel("Tracking code").fill("AV-ZZZZZZ");
    await page.getByLabel("Email", { exact: true }).fill("nobody@example.com");
    await page.getByRole("button", { name: "Check status" }).click();
    await expect(errorAlert(page)).toContainText("No commission matches");
  });
});
