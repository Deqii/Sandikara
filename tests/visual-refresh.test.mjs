import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

const html = readFileSync("index.html", "utf8");
const css = ["tokens", "base", "components", "sections", "chat", "responsive"]
  .map((name) => readFileSync(`css/${name}.css`, "utf8"))
  .join("\n");

test("brand assets exist in public/", () => {
  for (const file of [
    "public/sandikara-logo.svg",
    "public/sandikara-logo-reversed.svg",
    "public/sandikara-icon.svg",
    "public/sandikara-mascot.svg",
  ]) {
    assert.ok(existsSync(file), `${file} is missing`);
  }
});

test("navbar and footer use the real brand logo", () => {
  const logos = html.match(/src="public\/sandikara-logo\.svg"/g) || [];
  assert.ok(logos.length >= 2, "expected logo in navbar and footer");
  assert.doesNotMatch(html, />\s*S\s*</, "placeholder S logo still present");
});

test("mascot is used in hero, FAQ, CTA, chat header, and FAB", () => {
  const mascots = html.match(/src="public\/sandikara-mascot\.svg"/g) || [];
  assert.ok(mascots.length >= 5, `expected at least 5 mascot uses, found ${mascots.length}`);
  for (const className of [
    "hero__mascot",
    "faq__face",
    "cta__mascot",
    "chat__face",
    "fab__face",
  ]) {
    assert.match(html, new RegExp(`class="${className}"`), `missing .${className} in index.html`);
    assert.match(css, new RegExp(`\\.${className}\\b`), `missing .${className} styles`);
  }
});

test("animations handle the hero mascot and idle motion", () => {
  const source = readFileSync("js/animations.js", "utf8");
  assert.match(source, /hero__mascot/);
  assert.match(source, /Mascot|mascot/);
  assert.match(source, /prefers-reduced-motion/);
});

test("responsive styles include the legacy breakpoints", () => {
  const responsive = readFileSync("css/responsive.css", "utf8");
  for (const width of ["1199", "1099", "899", "640", "520"]) {
    assert.match(
      responsive,
      new RegExp(`max-width:\\s*${width}px`),
      `missing ${width}px breakpoint`
    );
  }
});

test("check script requires the brand assets", () => {
  const source = readFileSync("scripts/check.mjs", "utf8");
  for (const file of [
    "public/sandikara-logo.svg",
    "public/sandikara-logo-reversed.svg",
    "public/sandikara-icon.svg",
    "public/sandikara-mascot.svg",
  ]) {
    assert.ok(source.includes(`"${file}"`), `check.mjs does not require ${file}`);
  }
});

test("README documents the brand assets folder and tracked state", () => {
  const readme = readFileSync("README.md", "utf8");
  assert.match(readme, /public\//, "README should mention public/");
  assert.match(readme, /1199/, "README should mention 1199px breakpoint");
});
