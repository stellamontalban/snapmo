import assert from "node:assert/strict";
import test from "node:test";

import * as stripLayout from "./stripLayout.ts";

test("all collected strip layouts use the smaller preview scale", () => {
  const getClass = stripLayout.getCollectedStripPreviewClass;

  assert.ok(getClass);
  assert.match(getClass(), /56dvh/);
});
