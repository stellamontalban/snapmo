import assert from "node:assert/strict";
import test from "node:test";

test("uses a saved theme before the system preference", async () => {
  const themeModule = await import("./theme.ts").catch(() => ({}));
  const resolveTheme = "resolveTheme" in themeModule ? themeModule.resolveTheme : undefined;

  assert.equal(typeof resolveTheme, "function", "resolveTheme should be implemented");
  assert.equal(resolveTheme!("light", true), "light");
  assert.equal(resolveTheme!("dark", false), "dark");
  assert.equal(resolveTheme!(null, true), "dark");
  assert.equal(resolveTheme!(null, false), "light");
});
