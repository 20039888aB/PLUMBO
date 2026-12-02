import { test, expect } from "@playwright/test";

test("signed-in customer can manage their account menu", async ({ page }) => {
  const email = process.env.DYAD_TEST_USER_EMAIL;
  const password = process.env.DYAD_TEST_USER_PASSWORD;
  test.skip(!email || !password, "This flow requires the isolated Supabase test user.");

  await page.goto("/auth/sign-in");
  await page.getByLabel("Email address").fill(email!);
  await page.getByLabel("Password").fill(password!);
  await page.getByRole("button", { name: "Sign in" }).click();

  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("link", { name: "Sign in" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Sign up" })).toHaveCount(0);

  await page.getByRole("button", { name: "Profile menu", exact: true }).click();
  await expect(page.getByText("Customer account")).toBeVisible();
  await page.getByRole("button", { name: "Edit profile details" }).click();
  await page.getByLabel("Full name").fill("Plumbo Test Customer");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("button", { name: "Profile menu", exact: true })).toContainText("Plumbo Test Customer");

  await page.getByRole("button", { name: "Notifications" }).click();
  await expect(page.getByText("You’re all caught up")).toBeVisible();
  await page.getByRole("button", { name: "Profile menu", exact: true }).click();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByRole("link", { name: "Sign in" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Sign up" })).toBeVisible();
});

test("guest can reach sign in and sign up from the main navbar", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/auth\/sign-in$/);

  await page.goto("/");
  await page.getByRole("link", { name: "Sign up" }).click();
  await expect(page).toHaveURL(/\/auth\/signup$/);
});
