import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync("scripts/effects/animations.js", "utf8");

test("clean() tolerates a single Element before spreading", () => {
  assert.match(
    source,
    /targets\s+instanceof\s+Element\s*\?\s*\[targets\]/,
    "clean() must wrap a single Element in an array before iterating"
  );
});

test("h2 reveals pass a collection, not a bare element", () => {
  assert.doesNotMatch(
    source,
    /forEach\(\(heading\)\s*=>\s*reveal\(heading,\s*heading\)\)/,
    "reveal(heading, heading) passes a non-iterable element to clean()"
  );
  assert.match(
    source,
    /forEach\(\(heading\)\s*=>\s*reveal\(\[heading\],\s*heading\)\)/,
    "h2 reveals should pass [heading]"
  );
});

test("animations support sub-page .page-hero entrance reveals", () => {
  assert.match(
    source,
    /\.page-hero\b/,
    "animations.js must reveal sub-page .page-hero content"
  );
  assert.match(
    source,
    /function\s+initPageHero\s*\(/,
    "animations.js should isolate page hero animation in initPageHero()"
  );
});

test("page hero animation safely skips pages without a .page-hero element", () => {
  const pageHero = source.slice(source.indexOf("function initPageHero"));
  const body = pageHero.slice(0, pageHero.indexOf("\nfunction "));
  assert.match(
    body,
    /if\s*\(!hero\)\s*return\s*;/,
    "initPageHero() must return early when .page-hero is absent"
  );
  assert.doesNotMatch(
    body,
    /gsap\.timeline\(/,
    "do not build a timeline before verifying the page hero has targets"
  );
});
