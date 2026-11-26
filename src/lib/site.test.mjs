import assert from "node:assert/strict";
import test from "node:test";

import { getSiteUrl } from "./site.ts";

test("uses the Vercel production domain as the HTTPS site URL", () => {
  assert.equal(getSiteUrl("snapmo.vercel.app").href, "https://snapmo.vercel.app/");
});

test("uses localhost when no production domain is available", () => {
  assert.equal(getSiteUrl().href, "http://localhost:3000/");
});
