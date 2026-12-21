import { expect, test } from "@playwright/test";

const routes = ["/", "/about", "/faq", "/privacy", "/contact", "/strip", "/preview"];

for (const route of routes) {
  test(`${route} loads without browser console errors`, async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") consoleErrors.push(message.text());
    });

    const response = await page.goto(route, { waitUntil: "networkidle" });
    expect(response?.status()).toBe(200);
    expect(consoleErrors).toEqual([]);
  });
}
