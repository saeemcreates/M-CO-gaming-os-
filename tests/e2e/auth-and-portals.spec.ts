import { expect, test, type Page } from "@playwright/test";

// Users come from supabase/seed.sql (local only).
const PASSWORD = "Password123!";

async function signIn(page: Page, email: string, password = PASSWORD) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
}

test("signed-out visitors are sent to login from protected areas", async ({ page }) => {
  for (const path of ["/dashboard", "/ops", "/platform"]) {
    await page.goto(path);
    await expect(page).toHaveURL(new RegExp(`/login\\?next=${encodeURIComponent(path)}`));
  }
});

test("wrong password shows a generic error", async ({ page }) => {
  await signIn(page, "owner@pixelarena.test", "wrong-password");
  await expect(page.getByRole("alert").filter({ hasText: "incorrect" })).toHaveText("Email or password is incorrect.");
});

test("owner lands on the dashboard and sees their café and branches", async ({ page }) => {
  await signIn(page, "owner@pixelarena.test");
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Pixel Arena Lounge");
  await expect(page.getByRole("cell", { name: "Vijay Nagar" })).toBeVisible();
  await expect(page.getByRole("cell", { name: "Palasia" })).toBeVisible();
});

test("staff land on operations, cannot open the owner dashboard, and see only their branch", async ({ page }) => {
  await signIn(page, "staff@pixelarena.test");
  await expect(page).toHaveURL(/\/ops$/);
  await expect(page.getByText("Pixel Arena Lounge · Vijay Nagar").first()).toBeVisible();
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/ops$/);
  await page.goto("/platform");
  await expect(page).not.toHaveURL(/\/platform/);
});

test("platform admin reaches the platform console", async ({ page }) => {
  await signIn(page, "admin@mco.test");
  await expect(page).toHaveURL(/\/platform$/);
  await expect(page.getByRole("heading", { name: "Platform overview" })).toBeVisible();
});

test("open redirect via ?next is blocked", async ({ page }) => {
  await page.goto("/login?next=//evil.example");
  await page.getByLabel("Email").fill("owner@pixelarena.test");
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/localhost:3000\/dashboard$/);
});

test("sign out ends the session", async ({ page }) => {
  await signIn(page, "owner@pixelarena.test");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.getByRole("button", { name: "Sign out" }).filter({ visible: true }).first().click();
  await expect(page).toHaveURL(/\/login$/);
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login/);
});
