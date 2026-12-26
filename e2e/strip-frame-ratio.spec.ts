import { expect, test } from "@playwright/test";

const frames = [
  { name: "Vertical Photo Strip", width: 285, height: 1380, index: 0 },
  { name: "Grid Photo Strip", width: 642, height: 948, index: 1 },
  { name: "Horizontal Photo Strip", width: 1380, height: 460, index: 2 },
];

const photo = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jZQAAAABJRU5ErkJggg==";

for (const frame of frames) {
  test(`${frame.name} keeps every photo slot 3:4 through output`, async ({ page }) => {
    await page.goto("/strip");

    const option = page.getByRole("option", { name: frame.name });
    const previewSlots = option.getByRole("img", { name: frame.name }).locator("span[aria-hidden]");
    await expect(previewSlots).toHaveCount(4);
    for (const slot of await previewSlots.all()) {
      const box = await slot.boundingBox();
      expect(box).not.toBeNull();
      expect(Math.abs(box!.width / box!.height - 3 / 4)).toBeLessThan(0.01);
    }

    if (frame.index) {
      const wheel = page.getByRole("listbox", { name: "Strip layout" });
      const itemWidth = await wheel.evaluate((element) => element.clientWidth / 3);
      await wheel.hover();
      await page.mouse.wheel(frame.index * itemWidth, 0);
    }
    await expect(option).toHaveAttribute("aria-selected", "true");
    await page.getByRole("button", { name: "Next", exact: true }).click();
    await expect(page).toHaveURL(/\/strip\/camera$/);
    await page.evaluate((src) => {
      sessionStorage.setItem("snapmo.strip.photos", JSON.stringify([src, src, src, src]));
    }, photo);
    await page.goto("/strip/collect");

    const printedSlots = page.locator('img[alt^="Print "]');
    await expect(printedSlots).toHaveCount(4);
    for (const slot of await printedSlots.all()) {
      const box = await slot.boundingBox();
      expect(box).not.toBeNull();
      expect(Math.abs(box!.width / box!.height - 3 / 4)).toBeLessThan(0.01);
    }

    await page.getByRole("button", { name: "Collect your strip" }).click({ timeout: 6_000 });
    const output = page.getByRole("dialog").getByRole("img", { name: "Your snapmo photo strip" });
    await expect(output).toBeVisible();
    await expect.poll(() => output.evaluate((image: HTMLImageElement) => [image.naturalWidth, image.naturalHeight])).toEqual([
      frame.width,
      frame.height,
    ]);
  });
}

test("selects a strip with a mouse drag", async ({ page }) => {
  await page.goto("/strip");
  const wheel = page.getByRole("listbox", { name: "Strip layout" });
  const option = page.getByRole("option", { name: "Grid Photo Strip" });
  const box = await wheel.boundingBox();
  expect(box).not.toBeNull();
  const itemWidth = box!.width / 3;

  await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
  await page.mouse.down();
  await page.mouse.move(box!.x + box!.width / 2 - itemWidth, box!.y + box!.height / 2, { steps: 8 });
  await page.mouse.up();

  await expect(option).toHaveAttribute("aria-selected", "true");
});
