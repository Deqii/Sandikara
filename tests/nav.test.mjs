import test from "node:test";
import assert from "node:assert/strict";
import { normalizeRoute, isActiveRoute } from "../scripts/components/nav.js";

test("normalizeRoute handles root, trailing slashes, and .html fallbacks", () => {
  assert.equal(normalizeRoute("/"), "/");
  assert.equal(normalizeRoute(""), "/");
  assert.equal(normalizeRoute("/layanan"), "/layanan");
  assert.equal(normalizeRoute("/layanan/"), "/layanan");
  assert.equal(normalizeRoute("/layanan.html"), "/layanan");
  assert.equal(normalizeRoute("/pages/layanan.html"), "/layanan");
  assert.equal(normalizeRoute("/tentang#faq"), "/tentang");
  assert.equal(normalizeRoute("/index.html"), "/");
});

test("isActiveRoute matches the active route across URL variants", () => {
  assert.equal(isActiveRoute("/layanan", "/layanan"), true);
  assert.equal(isActiveRoute("/layanan/", "/layanan"), true);
  assert.equal(isActiveRoute("/layanan.html", "/layanan"), true);
  assert.equal(isActiveRoute("/pages/layanan.html", "/layanan"), true);
  assert.equal(isActiveRoute("/tentang#faq", "/tentang"), true);
  assert.equal(isActiveRoute("/karya", "/layanan"), false);
  assert.equal(isActiveRoute("/", "/layanan"), false);
});

test("active route link helper works when pathname has a trailing slash", () => {
  assert.equal(isActiveRoute("/proses", "/proses/"), true);
  assert.equal(isActiveRoute("/pages/proses.html", "/proses/"), true);
});
