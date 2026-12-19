import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

const read = (file) => readFileSync(file, "utf8");

test("vercel.json configures clean URLs and page rewrites", () => {
  assert.ok(existsSync("vercel.json"), "vercel.json is missing");
  const vercel = JSON.parse(read("vercel.json"));
  assert.equal(vercel.cleanUrls, true);
  assert.equal(vercel.trailingSlash, false);

  const rewrites = Object.fromEntries(
    vercel.rewrites.map(({ source, destination }) => [source, destination])
  );
  assert.equal(rewrites["/layanan"], "/pages/layanan");
  assert.equal(rewrites["/karya"], "/pages/karya");
  assert.equal(rewrites["/proses"], "/pages/proses");
  assert.equal(rewrites["/tentang"], "/pages/tentang");
  for (const [source, destination] of Object.entries(rewrites)) {
    assert.doesNotMatch(
      destination,
      /\.html?$/i,
      `rewrite ${source} destination must omit .html when cleanUrls is enabled`
    );
  }
});

test("config.js centralizes clean navigation and footer routes", async () => {
  const { config } = await import("../scripts/core/config.js");

  for (const route of ["/", "/layanan", "/karya", "/proses", "/tentang", "/tentang#faq"]) {
    assert.ok(
      JSON.stringify(config).includes(`"${route}"`),
      `config.js is missing clean route ${route}`
    );
  }

  assert.ok(Array.isArray(config.navItems), "config.navItems must be an array");
  assert.deepEqual(
    config.navItems.map((item) => item.href),
    ["/layanan", "/karya", "/proses", "/tentang"]
  );

  assert.ok(config.footerLinks, "config.footerLinks is required");
  const footerHrefs = Object.values(config.footerLinks)
    .flat()
    .map((item) => item.href);
  assert.ok(footerHrefs.includes("/tentang#faq"), "footer must link to /tentang#faq");
  assert.ok(footerHrefs.includes("/layanan"), "footer must link to /layanan");
});

test("layout.js mounts navbar, footer, and overlays synchronously", async () => {
  const { initLayout } = await import("../scripts/components/layout.js");
  const source = read("scripts/components/layout.js");
  assert.doesNotMatch(source, /\bfetch\s*\(/, "layout must not fetch partial HTML");

  const header = {};
  const footer = {};
  const overlays = {};
  const containers = {
    "#site-header": header,
    "#site-footer": footer,
    "#site-overlays": overlays,
  };
  const root = { querySelector: (selector) => containers[selector] ?? null };

  initLayout(root);

  assert.match(header.innerHTML, /class="navbar__box-1"/);
  assert.match(
    header.innerHTML,
    /<a[^>]*href="\/"[^>]*>[\s\S]*?src="\/assets\/brand\/sandikara-logo\.svg"/,
    "navbar brand logo must be wrapped in a link to /"
  );
  assert.match(header.innerHTML, /href="\/layanan"/);
  assert.match(header.innerHTML, /data-modal="consult"/);
  assert.match(header.innerHTML, /aria-controls="primary-nav"/);
  assert.match(header.innerHTML, /aria-expanded="false"/);

  assert.match(footer.innerHTML, /class="footer__box-1"/);
  assert.match(footer.innerHTML, /data-config="workingHours"/);
  assert.match(footer.innerHTML, /data-config="email"/);
  assert.match(footer.innerHTML, /data-config="whatsapp"/);
  assert.match(footer.innerHTML, /href="\/tentang#faq"/);
  assert.match(footer.innerHTML, /data-modal="privacy"/);

  assert.match(overlays.innerHTML, /id="consult-modal"/);
  assert.match(overlays.innerHTML, /id="privacy-modal"/);
  assert.match(overlays.innerHTML, /id="fab"/);
  assert.match(overlays.innerHTML, /id="chat"/);
  assert.match(overlays.innerHTML, /aria-modal="true"/);
  assert.match(overlays.innerHTML, /aria-controls="chat"/);
  assert.match(overlays.innerHTML, /aria-expanded="false"/);
  assert.match(overlays.innerHTML, /src="\/assets\/brand\/sandikara-mascot\.svg"/);

  assert.doesNotMatch(header.innerHTML, /(?:src|href)="(?!\/|#|https?:|mailto:)/);
  assert.doesNotMatch(footer.innerHTML, /(?:src|href)="(?!\/|#|https?:|mailto:)/);
  assert.doesNotMatch(overlays.innerHTML, /(?:src|href)="(?!\/|#|https?:|mailto:)/);
});

test("main.js initializes the shared layout before other initializers", () => {
  const source = read("scripts/core/main.js");
  const order = ["initLayout()", "applyConfig()", "initNav()", "initModal()", "initChatbot()"];
  const positions = order.map((call) => source.indexOf(call));

  positions.forEach((position, index) => {
    assert.ok(position >= 0, `${order[index]} is not called in main.js`);
  });
  for (let index = 1; index < positions.length; index += 1) {
    assert.ok(
      positions[index - 1] < positions[index],
      `${order[index - 1]} must run before ${order[index]}`
    );
  }
  assert.match(source, /import\s*\{[^}]*initLayout[^}]*\}\s*from\s*"\.\.\/components\/layout\.js"/);
});

test("index.html uses layout containers with root-relative paths and no shell duplication", () => {
  const html = read("index.html");

  assert.match(html, /id="site-header"/);
  assert.match(html, /id="site-footer"/);
  assert.match(html, /id="site-overlays"/);

  for (const duplicate of [
    'id="consult-modal"',
    'id="privacy-modal"',
    'id="fab"',
    'id="chat"',
    'class="navbar__box-1"',
    'class="footer__box-1"',
  ]) {
    assert.ok(!html.includes(duplicate), `index.html still duplicates shell markup: ${duplicate}`);
  }

  assert.doesNotMatch(html, /(?:href|src)="(?:assets|styles|scripts)\//);
  for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const target = match[1];
    if (/^(?:https?:|mailto:|#|\/)/.test(target)) continue;
    assert.fail(`index.html path is not root-relative: ${target}`);
  }
});

test("layout.css reserves header height and styles page heroes", () => {
  const css = read("styles/layout.css");
  const headerRule = css.match(/#site-header\s*\{([^}]*)\}/);
  assert.ok(headerRule, "layout.css must style #site-header");
  assert.match(headerRule[1], /min-height\s*:/, "#site-header needs a min-height");
  assert.match(css, /\.page-hero\b/, "layout.css must style .page-hero");
});
