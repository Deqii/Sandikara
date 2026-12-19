import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

const PAGES = [
  "index.html",
  "pages/layanan.html",
  "pages/karya.html",
  "pages/proses.html",
  "pages/tentang.html",
];

const attr = (tag, name) => {
  const match = tag.match(new RegExp(`\\b${name}="([^"]*)"`, "i"));
  return match ? match[1] : null;
};

const iconLinks = (html) =>
  [...html.matchAll(/<link\b[^>]*>/gi)]
    .map((match) => match[0])
    .filter((tag) => /\brel="(?:icon|apple-touch-icon)"/i.test(tag));

test("favicon svg asset exists and uses brand blue", () => {
  assert.ok(existsSync("assets/favicon.svg"), "assets/favicon.svg is missing");
  const svg = readFileSync("assets/favicon.svg", "utf8");
  assert.match(svg, /<svg\b/i);
  assert.match(svg, /viewBox="0 0 32 32"/i);
  assert.match(svg, /#005a9c/i);
});

test("apple-touch-icon is a 180x180 png", () => {
  assert.ok(existsSync("assets/apple-touch-icon.png"), "assets/apple-touch-icon.png is missing");
  const png = readFileSync("assets/apple-touch-icon.png");
  assert.equal(png.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  assert.equal(png.readUInt32BE(16), 180);
  assert.equal(png.readUInt32BE(20), 180);
});

for (const page of PAGES) {
  test(`${page} links the brand svg favicon and apple-touch-icon`, () => {
    const links = iconLinks(readFileSync(page, "utf8"));

    const svgLink = links.find(
      (tag) =>
        attr(tag, "rel") === "icon" &&
        attr(tag, "href") === "/assets/brand/sandikara-icon.svg"
    );
    assert.ok(
      svgLink,
      `${page} missing <link rel="icon" href="/assets/brand/sandikara-icon.svg">`
    );
    assert.equal(attr(svgLink, "type"), "image/svg+xml");

    const appleLink = links.find(
      (tag) =>
        attr(tag, "rel") === "apple-touch-icon" &&
        attr(tag, "href") === "/assets/apple-touch-icon.png"
    );
    assert.ok(appleLink, `${page} missing apple-touch-icon link`);
  });

  test(`${page} declares navy theme-color`, () => {
    const html = readFileSync(page, "utf8");
    const meta = html.match(/<meta\b[^>]*name="theme-color"[^>]*>/i);
    assert.ok(meta, `${page} missing <meta name="theme-color">`);
    assert.match(meta[0], /content="#0b2239"/i);
  });

  test(`${page} icon links resolve to existing assets (no 404)`, () => {
    const links = iconLinks(readFileSync(page, "utf8"));
    assert.ok(links.length > 0, `no icon links found in ${page}`);
    for (const tag of links) {
      const href = attr(tag, "href");
      assert.ok(href, `${page} icon link without href: ${tag}`);
      const file = href.replace(/^\/+/, "");
      assert.ok(existsSync(file), `${page} icon link points to missing file: ${href}`);
    }
  });
}
