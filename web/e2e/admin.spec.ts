import { expect, test } from "@playwright/test";
import { API_URL, createCommissionViaApi, errorAlert, logIn, TINY_PNG, unique } from "./helpers";

test.describe("Artist admin", () => {
  test("admin pages redirect to login when logged out", async ({ page }) => {
    await page.goto("/admin/commissions");
    await expect(page).toHaveURL(/\/admin\/login\?next=%2Fadmin%2Fcommissions/);
  });

  test("wrong password is rejected", async ({ page }) => {
    await page.goto("/admin/login");
    await page.getByLabel("Email", { exact: true }).fill("admin@artvault.local");
    await page.getByLabel("Password", { exact: true }).fill("definitely-wrong");
    await page.getByRole("button", { name: "Log in" }).click();
    await expect(errorAlert(page)).toContainText("Wrong email or password");
  });

  test("upload, edit and delete an artwork", async ({ page, request }) => {
    const title = unique("E2E sketch");
    await logIn(page);

    // Upload
    await page.getByRole("link", { name: "Upload artwork" }).first().click();
    await page.getByLabel("Image").setInputFiles({ name: "sketch.png", mimeType: "image/png", buffer: TINY_PNG });
    await page.getByLabel("Title").fill(title);
    await page.getByLabel("Medium").fill("ink");
    await page.getByLabel("Tags").fill("E2E, Ink");
    await page.getByRole("button", { name: "Publish to gallery" }).click();
    await expect(page).toHaveURL(/\/artworks\/\d+/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
    await expect(page.getByRole("link", { name: "e2e", exact: true })).toBeVisible(); // tags are normalised to lowercase

    // Edit
    await page.goto("/admin/artworks");
    const row = page.getByRole("listitem").filter({ hasText: title });
    await row.getByRole("link", { name: "Edit" }).click();
    await page.getByLabel("Medium").fill("pencil");
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page).toHaveURL(/\/admin\/artworks$/);
    await expect(page.getByRole("listitem").filter({ hasText: title })).toContainText("pencil");

    // Delete (accept the confirm dialog)
    page.once("dialog", (d) => d.accept());
    await page.getByRole("listitem").filter({ hasText: title }).getByRole("button", { name: "Delete" }).click();
    await expect(page.getByRole("status")).toContainText(`Deleted "${title}"`);
    await expect(page.getByRole("listitem").filter({ hasText: title })).toHaveCount(0);

    // The "e2e" tag was only on this artwork, so it leaves the gallery's tag list too
    const tags = await (await request.get(`${API_URL}/api/tags`)).json();
    expect(tags).not.toContain("e2e");
  });

  test("commission moves through the workflow and the client sees each update", async ({ page, request }) => {
    const clientName = unique("E2E Client");
    const email = `e2e-${Date.now()}@example.com`;
    const code = await createCommissionViaApi(request, clientName, email);

    await logIn(page);
    await page.goto("/admin/commissions?status=REQUESTED");
    await page.getByRole("button", { name: new RegExp(clientName) }).click();
    await expect(page.getByRole("heading", { name: clientName })).toBeVisible();

    // Accept with a price and a note
    await page.getByLabel("Move to").selectOption("ACCEPTED");
    await page.getByLabel("Price in ₹").fill("3000");
    await page.getByLabel("Note to the client").fill("Happy to draw Bruno!");
    await page.getByRole("button", { name: "Save update" }).click();
    await expect(page.getByRole("status")).toContainText("Accepted");

    // Only valid next steps are offered now
    await expect(page.getByLabel("Move to").locator("option")).toHaveText(["In progress", "Declined"]);

    // The client sees it
    await page.goto(`/track?code=${code}&email=${encodeURIComponent(email)}`);
    await expect(page.getByText("₹3,000")).toBeVisible();
    await expect(page.getByText("Happy to draw Bruno!")).toBeVisible();
    await expect(page.locator('[aria-current="step"]')).toContainText("Accepted");
  });

  test("log out returns to the login page", async ({ page }) => {
    await logIn(page);
    await page.getByRole("button", { name: "Log out" }).click();
    await expect(page).toHaveURL(/\/admin\/login/);
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login/);
  });
});
