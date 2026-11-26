import assert from "node:assert/strict";
import test from "node:test";

test("ready prints stop masking the finished photo effect", async () => {
  const captureStrip = await import("./printDevelopment.ts").catch(() => ({}));
  const getDevelopment = captureStrip.getPrintDevelopment;

  assert.ok(getDevelopment);
  assert.deepEqual(getDevelopment(false, 2), {
    className: "animate-print-develop",
    animationDelay: "0.9s",
  });
  assert.deepEqual(getDevelopment(true, 2), {
    className: "",
    animationDelay: undefined,
  });
});
