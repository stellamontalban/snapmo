import { expect, test } from "@playwright/test";

for (const viewport of [{ width: 1280, height: 900 }, { width: 390, height: 844 }]) {
  test(`selects camera filters by dragging at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/strip");
    await page.getByRole("button", { name: "Next", exact: true }).click();
    await expect(page).toHaveURL(/\/strip\/camera$/);

    const filters = page.locator('[aria-label="Photo filters"]');
    const box = await filters.boundingBox();
    expect(box).not.toBeNull();
    const dragDistance = viewport.width < 640 ? 80 : 40;
    const startX = box!.x + box!.width / 2;
    const startY = box!.y + box!.height / 2;
    await page.mouse.move(startX, startY);
    await page.mouse.down();
    await page.mouse.move(
      startX - (viewport.width < 640 ? dragDistance : 0),
      startY - (viewport.width >= 640 ? dragDistance : 0),
      { steps: 8 },
    );
    await page.mouse.up();

    await expect(filters.locator('button[aria-pressed="true"]').first()).toHaveText("Filter 2");
  });
}
