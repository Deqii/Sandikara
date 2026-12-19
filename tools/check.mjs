import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const HTML_PAGES = [
  "index.html",
  "pages/layanan.html",
  "pages/karya.html",
  "pages/proses.html",
  "pages/tentang.html",
];

const required = [
  ".env.example",
  ".gitignore",
  "package.json",
  "vercel.json",
  ...HTML_PAGES,
  "assets/favicon.svg",
  "assets/apple-touch-icon.png",
  "assets/brand/sandikara-logo.svg",
  "assets/brand/sandikara-logo-reversed.svg",
  "assets/brand/sandikara-icon.svg",
  "assets/brand/sandikara-mascot.svg",
  "styles/tokens.css",
  "styles/base.css",
  "styles/components.css",
  "styles/layout.css",
  "styles/pages/home.css",
  "styles/pages/services.css",
  "styles/pages/works.css",
  "styles/pages/process.css",
  "styles/pages/about.css",
  "styles/responsive.css",
  "styles/chat.css",
  "scripts/core/main.js",
  "scripts/core/config.js",
  "scripts/components/layout.js",
  "scripts/components/nav.js",
  "scripts/components/chatbot.js",
  "scripts/effects/animations.js",
  "api/chat.js",
];
let failed = false;

for (const file of required) {
  if (!existsSync(file)) {
    console.error(`missing: ${file}`);
    failed = true;
  }
}

const walk = (dir) =>
  existsSync(dir)
    ? readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const path = join(dir, entry.name);
        return entry.isDirectory() ? walk(path) : [path];
      })
    : [];

let checked = 0;
for (const dir of ["scripts", "api", "tools"]) {
  for (const file of walk(dir)) {
    if (!file.endsWith(".js") && !file.endsWith(".mjs")) continue;
    execFileSync(process.execPath, ["--check", file], { stdio: "inherit" });
    checked += 1;
  }
}

for (const file of walk("styles")) {
  if (!file.endsWith(".css")) continue;
  const css = readFileSync(file, "utf8");
  if (css.includes("[style*=")) {
    console.error(`legacy attribute selector in ${file}`);
    failed = true;
  }
  let depth = 0;
  for (const char of css) {
    if (char === "{") depth += 1;
    else if (char === "}") depth -= 1;
    if (depth < 0) break;
  }
  if (depth !== 0) {
    console.error(`unbalanced braces in ${file}`);
    failed = true;
  }
  checked += 1;
}

for (const page of HTML_PAGES) {
  if (!existsSync(page)) continue;
  const html = readFileSync(page, "utf8");
  if (/\sstyle\s*=/.test(html)) {
    console.error(`inline style attribute found in ${page}`);
    failed = true;
  }
  if (html.includes("[style*=")) {
    console.error(`legacy [style*=...] selector found in ${page}`);
    failed = true;
  }
  if (html.includes("public/")) {
    console.error(`legacy public/ reference found in ${page}`);
    failed = true;
  }
  checked += 1;
}

if (failed) process.exit(1);
console.log(`check ok (${checked} file(s) validated)`);
