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

const pages = PAGES.map((page) => ({ page, html: readFileSync(page, "utf8") }));
const html = pages.map(({ html }) => html).join("\n");
const layout = readFileSync("scripts/components/layout.js", "utf8");
const shell = `${html}\n${layout}`;
const css = [
  "styles/tokens.css",
  "styles/base.css",
  "styles/components.css",
  "styles/layout.css",
  "styles/pages/home.css",
  "styles/pages/services.css",
  "styles/pages/works.css",
  "styles/pages/process.css",
  "styles/pages/about.css",
  "styles/chat.css",
  "styles/responsive.css",
]
  .map((file) => readFileSync(file, "utf8"))
  .join("\n");

test("brand assets exist in assets/brand/", () => {
  for (const file of [
    "assets/brand/sandikara-logo.svg",
    "assets/brand/sandikara-logo-reversed.svg",
    "assets/brand/sandikara-icon.svg",
    "assets/brand/sandikara-mascot.svg",
  ]) {
    assert.ok(existsSync(file), `${file} is missing`);
  }
});

test("no HTML page depends on a root public/ directory", () => {
  for (const { page, html } of pages) {
    assert.doesNotMatch(html, /public\//, `${page} still references public/`);
  }
  const checkSource = readFileSync("tools/check.mjs", "utf8");
  assert.match(
    checkSource,
    /includes\(["']public\/["']\)/,
    "check.mjs must reject public/ references"
  );
  const gitignore = readFileSync(".gitignore", "utf8");
  assert.match(gitignore, /^public\/$/m, ".gitignore should ignore public/");
});

test("navbar and footer use the real brand logo", () => {
  const logos = layout.match(/src="\/assets\/brand\/sandikara-logo\.svg"/g) || [];
  assert.ok(logos.length >= 2, "expected logo in navbar and footer");
  assert.doesNotMatch(shell, />\s*S\s*</, "placeholder S logo still present");
});

test("every page places the CTA mascot and Beranda keeps the hero mascot", () => {
  for (const { page, html } of pages) {
    assert.match(
      html,
      /class="cta__mascot"/,
      `${page} is missing the CTA mascot image`
    );
  }
  const home = pages.find(({ page }) => page === "index.html").html;
  assert.match(home, /class="hero__mascot"/, "Beranda is missing the hero mascot");
});

test("mascot is used in hero, CTA, chat header, and FAB with FAQ styles ready", () => {
  const mascots = shell.match(/src="\/assets\/brand\/sandikara-mascot\.svg"/g) || [];
  assert.ok(mascots.length >= 6, `expected at least 6 mascot uses, found ${mascots.length}`);
  for (const className of ["hero__mascot", "cta__mascot", "chat__face", "fab__face"]) {
    assert.match(shell, new RegExp(`class="${className}"`), `missing .${className} in page or layout markup`);
  }
  for (const className of [
    "hero__mascot",
    "faq__face",
    "cta__mascot",
    "chat__face",
    "fab__face",
  ]) {
    assert.match(css, new RegExp(`\\.${className}\\b`), `missing .${className} styles`);
  }
});

test("animations handle the hero mascot and idle motion", () => {
  const source = readFileSync("scripts/effects/animations.js", "utf8");
  assert.match(source, /hero__mascot/);
  assert.match(source, /Mascot|mascot/);
  assert.match(source, /prefers-reduced-motion/);
});

test("responsive styles include the legacy breakpoints", () => {
  const responsive = readFileSync("styles/responsive.css", "utf8");
  for (const width of ["1199", "1099", "899", "640", "520"]) {
    assert.match(
      responsive,
      new RegExp(`max-width:\\s*${width}px`),
      `missing ${width}px breakpoint`
    );
  }
});

test("check script requires the brand assets and every HTML page", () => {
  const source = readFileSync("tools/check.mjs", "utf8");
  for (const file of [
    "assets/brand/sandikara-logo.svg",
    "assets/brand/sandikara-logo-reversed.svg",
    "assets/brand/sandikara-icon.svg",
    "assets/brand/sandikara-mascot.svg",
  ]) {
    assert.ok(source.includes(`"${file}"`), `check.mjs does not require ${file}`);
  }
  for (const page of PAGES) {
    assert.ok(source.includes(`"${page}"`), `check.mjs does not require ${page}`);
  }
});

test("README documents the brand assets folder and tracked state", () => {
  const readme = readFileSync("README.md", "utf8");
  assert.match(readme, /assets\/brand\//, "README should mention assets/brand/");
  assert.match(readme, /1199/, "README should mention 1199px breakpoint");
});
