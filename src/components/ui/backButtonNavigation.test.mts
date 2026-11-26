import assert from "node:assert/strict";
import test from "node:test";

test("shows global back navigation everywhere except Home", async () => {
  const navigation = await import("./backButtonNavigation.ts").catch(() => ({}));
  const shouldShowBackButton = "shouldShowBackButton" in navigation
    ? navigation.shouldShowBackButton
    : undefined;

  assert.equal(typeof shouldShowBackButton, "function", "shouldShowBackButton should be implemented");
  assert.equal(shouldShowBackButton!("/"), false);
  assert.equal(shouldShowBackButton!("/strip"), true);
  assert.equal(shouldShowBackButton!("/strip/camera"), true);
  assert.equal(shouldShowBackButton!("/about"), true);
});

test("uses fixed back destinations through the strip flow", async () => {
  const navigation = await import("./backButtonNavigation.ts");
  const getBackDestination = "getBackDestination" in navigation
    ? navigation.getBackDestination
    : undefined;

  assert.equal(typeof getBackDestination, "function", "getBackDestination should be implemented");
  assert.equal(getBackDestination!("/"), null);
  assert.equal(getBackDestination!("/strip"), "/");
  assert.equal(getBackDestination!("/strip/camera"), "/strip");
  assert.equal(getBackDestination!("/strip/collect"), "/strip/camera");
  assert.equal(getBackDestination!("/about"), undefined);
});
