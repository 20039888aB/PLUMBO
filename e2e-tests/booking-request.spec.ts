import { test, expect } from "@playwright/test";

 test("customer can submit a plumbing service request", async ({ page }) => {
  await page.goto("/book");

  await expect(page.getByRole("heading", { name: /let's get it/i })).toBeVisible();
  await page.getByRole("button", { name: "Schedule a visit" }).click();
  await page.getByLabel("What do you need help with?").selectOption({ label: "Leak & pipe repair" });
  await page.getByLabel("Your name").fill("Amina Otieno");
  await page.getByLabel("Kenyan phone number").fill("+254 712 345 678");
  await page.getByLabel("Email address").fill("amina.otieno@example.com");
  await page.getByLabel("City or town").fill("Nairobi");
  await page.getByLabel("Service address").fill("Kilimani, Nairobi");
  await page.getByLabel("Preferred date").fill("2030-06-15");
  await page.getByLabel("Best time").selectOption({ label: "Morning (8am–12pm EAT)" });
  await page.getByLabel("Anything else we should know?").fill("The kitchen sink is leaking under the cabinet.");
  await page.getByRole("button", { name: "Submit booking request" }).click();

  await expect(page.getByRole("heading", { name: "You're in good hands." })).toBeVisible();
  await expect(page.getByText(/Your request reference is/i)).toBeVisible();
});
