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
const GLOBAL_CSS = [
  "/styles/tokens.css",
  "/styles/base.css",
  "/styles/components.css",
  "/styles/layout.css",
  "/styles/chat.css",
  "/styles/responsive.css",
];
const PAGE_CSS = {
  "index.html": ["/styles/pages/home.css"],
  "pages/layanan.html": ["/styles/pages/services.css"],
  "pages/karya.html": ["/styles/pages/works.css"],
  "pages/proses.html": ["/styles/pages/process.css"],
  "pages/tentang.html": ["/styles/pages/about.css"],
};
const ALL_PAGE_CSS = [
  "/styles/pages/home.css",
  "/styles/pages/services.css",
  "/styles/pages/works.css",
  "/styles/pages/process.css",
  "/styles/pages/about.css",
];

const headingLevels = (html) =>
  [...html.matchAll(/<h([1-6])\b[^>]*>/gi)].map((match) => Number(match[1]));

const attrValues = (html, attr) =>
  [...html.matchAll(new RegExp(`\\b${attr}="([^"]+)"`, "gi"))].map((m) => m[1]);

test("all site pages exist", () => {
  for (const page of PAGES) {
    assert.ok(existsSync(page), `${page} is missing`);
  }
});

test("each page has required landmarks, metadata, and accessible structure", () => {
  const titles = new Set();
  const descriptions = new Set();

  for (const page of PAGES) {
    const html = readFileSync(page, "utf8");

    assert.match(html, /<html\b[^>]*\blang="id"/i, `${page} must declare lang="id"`);
    assert.match(
      html,
      /<a\b[^>]*class="skip-link"[^>]*href="#main"/i,
      `${page} must have a skip link to #main`
    );
    assert.match(html, /<main\b[^>]*\bid="main"/i, `${page} must have <main id="main">`);

    const title = html.match(/<title>([^<]+)<\/title>/i);
    assert.ok(title && title[1].trim(), `${page} needs a non-empty <title>`);
    assert.ok(!titles.has(title[1]), `${page} title must be unique`);
    titles.add(title[1]);

    const descriptionTag = (html.match(/<meta\b[^>]*name="description"[^>]*>/i) || [])[0];
    const description = descriptionTag && descriptionTag.match(/content="([^"]+)"/i);
    assert.ok(description && description[1].trim(), `${page} needs a meta description`);
    assert.ok(!descriptions.has(description[1]), `${page} description must be unique`);
    descriptions.add(description[1]);

    assert.doesNotMatch(html, /\sstyle\s*=/i, `${page} must not use inline style attributes`);

    const levels = headingLevels(html);
    assert.equal(
      levels.filter((level) => level === 1).length,
      1,
      `${page} must contain exactly one h1`
    );
    assert.equal(levels[0], 1, `${page} should start headings with h1`);
    for (let index = 1; index < levels.length; index += 1) {
      assert.ok(
        levels[index] <= levels[index - 1] + 1,
        `${page} skips heading level ${levels[index - 1]} -> ${levels[index]}`
      );
    }

    const ids = attrValues(html, "id");
    const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
    assert.deepEqual(duplicates, [], `${page} has duplicate ids`);

    for (const tag of html.match(/<img\b[^>]*>/gi) || []) {
      assert.match(tag, /\balt=/, `${page} image missing alt: ${tag}`);
    }
    for (const tag of html.match(/<button\b[^>]*>/gi) || []) {
      assert.match(tag, /\btype=/, `${page} button missing type: ${tag}`);
    }

    for (const value of [...attrValues(html, "href"), ...attrValues(html, "src")]) {
      if (/^(?:https?:|mailto:|#|\/)/.test(value)) continue;
      assert.fail(`${page} has non-root-relative path: ${value}`);
    }
  }
});

test("each page loads global CSS, scripts, and only its own page stylesheet", () => {
  for (const page of PAGES) {
    const html = readFileSync(page, "utf8");
    const cssLinks = attrValues(html, "href").filter((href) => href.endsWith(".css"));

    for (const css of GLOBAL_CSS) {
      assert.ok(cssLinks.includes(css), `${page} must load ${css}`);
    }
    for (const css of PAGE_CSS[page]) {
      assert.ok(cssLinks.includes(css), `${page} must load ${css}`);
    }
    for (const css of ALL_PAGE_CSS) {
      if (PAGE_CSS[page].includes(css)) continue;
      assert.ok(!cssLinks.includes(css), `${page} should not load unrelated ${css}`);
    }

    assert.match(html, /https:\/\/cdn\.jsdelivr\.net\/npm\/gsap@[^"]+\/dist\/gsap\.min\.js/);
    assert.match(
      html,
      /https:\/\/cdn\.jsdelivr\.net\/npm\/gsap@[^"]+\/dist\/ScrollTrigger\.min\.js/
    );
    assert.match(html, /src="\/scripts\/core\/main\.js"/);
  }
});

test("referenced local styles, scripts, and assets exist", () => {
  for (const page of PAGES) {
    const html = readFileSync(page, "utf8");
    for (const tag of html.match(/<(?:link|script|img)\b[^>]*>/gi) || []) {
      const match = tag.match(/\b(?:href|src)="(\/[^"]+)"/i);
      if (!match) continue;
      const file = match[1].replace(/^\/+/, "");
      assert.ok(existsSync(file), `${page} references missing asset: ${match[1]}`);
    }
  }
});

test("Beranda is trimmed and links to /proses, /layanan, and /karya", () => {
  const html = readFileSync("index.html", "utf8");

  assert.match(html, /href="\/proses"/, "hero secondary CTA must point to /proses");
  assert.doesNotMatch(html, /href="#proses"/);
  assert.doesNotMatch(html, /href="#karya"/);
  assert.match(html, /href="\/layanan"/, "Beranda must link to /layanan");
  assert.match(html, /href="\/karya"/, "Beranda must link to /karya");

  assert.doesNotMatch(html, /id="layanan"/, "full layanan section must move off Beranda");
  assert.doesNotMatch(html, /process__grid-4/, "process section must move off Beranda");
  assert.doesNotMatch(html, /about__grid-16/, "about section must move off Beranda");
  assert.doesNotMatch(html, /faq__grid-4/, "FAQ section must move off Beranda");
  assert.match(html, /highlights__grid-2/, "Beranda should keep the 3 highlights");
});

test("Layanan page has page hero, all 6 services, consult triggers, and CTA", () => {
  const html = readFileSync("pages/layanan.html", "utf8");

  assert.match(html, /class="[^"]*\bpage-hero\b/, "Layanan needs .page-hero");
  assert.match(html, /services__grid/, "Layanan needs the services grid");

  for (const service of [
    "Website",
    "Aplikasi mobile",
    "Desain tampilan",
    "API dan integrasi",
    "Cloud dan DevOps",
    "Otomatisasi",
  ]) {
    assert.match(
      html,
      new RegExp(`<h3[^>]*>\\s*${service}\\s*</h3>`),
      `Layanan missing service card: ${service}`
    );
  }

  const consultTriggers = html.match(/data-modal="consult"/g) || [];
  assert.ok(consultTriggers.length >= 6, "each service needs a consult trigger");
  assert.match(html, /class="[^"]*\bcta__box-1\b/, "Layanan needs the bottom CTA banner");
});

test("Karya page has page hero, 3 expanded showcases, and no dead #karya links", () => {
  const html = readFileSync("pages/karya.html", "utf8");

  assert.match(html, /class="[^"]*\bpage-hero\b/, "Karya needs .page-hero");
  assert.match(html, /works__grid/, "Karya needs the works grid");

  for (const concept of ["Toko online", "Aplikasi pemesanan", "Company profile"]) {
    assert.match(
      html,
      new RegExp(`<h3[^>]*>\\s*${concept}\\s*</h3>`, "i"),
      `Karya missing concept showcase: ${concept}`
    );
  }

  assert.doesNotMatch(html, /href="#karya"/, "dead #karya links must be replaced");
  assert.match(html, /class="[^"]*\bworks__highlights\b/, "concepts need highlight details");
  const consultTriggers = html.match(/data-modal="consult"/g) || [];
  assert.ok(consultTriggers.length >= 3, "concept showcases need consultation CTAs");
  assert.match(html, /class="[^"]*\bcta__box-1\b/, "Karya needs the bottom CTA banner");
});

test("Proses page has page hero, 4 process steps with config durations, and CTA", () => {
  const html = readFileSync("pages/proses.html", "utf8");

  assert.match(html, /class="[^"]*\bpage-hero\b/, "Proses needs .page-hero");
  assert.match(html, /class="[^"]*\bprocess__steps\b/, "Proses needs .process__steps");

  for (const step of ["Riset", "Desain", "Pengembangan", "Peluncuran dan dukungan"]) {
    assert.match(
      html,
      new RegExp(`<h3[^>]*>\\s*${step}\\s*</h3>`),
      `Proses missing step: ${step}`
    );
  }

  for (let index = 0; index < 4; index += 1) {
    assert.match(
      html,
      new RegExp(`\\bdata-duration="${index}"`),
      `Proses missing data-duration="${index}"`
    );
  }

  assert.match(html, /class="[^"]*\bcta__box-1\b/, "Proses needs the bottom CTA banner");
});

test("Tentang page has story, values, team, FAQ anchor, and CTA", () => {
  const html = readFileSync("pages/tentang.html", "utf8");

  assert.match(html, /class="[^"]*\bpage-hero\b/, "Tentang needs .page-hero");
  assert.match(html, /class="[^"]*\babout__stats\b/, "Tentang needs the sandi + kara story");
  assert.match(html, /sandi/i);
  assert.match(html, /kara/i);

  for (const value of [
    "Kode terdokumentasi dan mudah diwariskan",
    "Rilis bertahap dengan progres yang selalu terlihat",
    "Dukungan dan perawatan setelah peluncuran",
  ]) {
    assert.match(html, new RegExp(value), `Tentang missing value: ${value}`);
  }

  for (const member of ["Tio Prayuda", "Nadia MF"]) {
    assert.match(html, new RegExp(member), `Tentang missing team member: ${member}`);
  }

  assert.match(html, /\bid="faq"/, "Tentang needs the #faq anchor");
  assert.match(html, /class="[^"]*\bfaq__cta\b/, "Tentang needs the FAQ CTA card");
  assert.equal(
    (html.match(/class="q(?:\s+open)?"/g) || []).length,
    8,
    "Tentang needs 8 FAQ items"
  );
  assert.equal((html.match(/class="qh"/g) || []).length, 8, "FAQ items need .qh buttons");
  assert.equal((html.match(/class="qa"/g) || []).length, 8, "FAQ items need .qa panels");
  assert.match(html, /class="[^"]*\bcta__box-1\b/, "Tentang needs the bottom CTA banner");
});

test("Proses and Tentang pages have dedicated layout and FAQ styles", () => {
  const processCss = readFileSync("styles/pages/process.css", "utf8");
  const aboutCss = readFileSync("styles/pages/about.css", "utf8");

  assert.match(processCss, /\.process__grid-4\b/);
  assert.match(aboutCss, /\.about__grid-2\b/);
  assert.match(aboutCss, /\.faq__box-1\b/, "Tentang must load FAQ styles from about.css");
  assert.match(aboutCss, /\.faq__grid-4\b/, "Tentang must load FAQ grid styles from about.css");
});
