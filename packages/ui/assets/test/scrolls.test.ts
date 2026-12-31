// What scrolls holds all that stands in it, so that nothing of a long page makes the page around it scroll.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { ASSETS, assetFile } from "../contract.ts";

/** Each rule of the stylesheets: what it is for, without what only lends it weight, and what it says. */
const rules = ASSETS.filter(({ type }) => type === "text/css").flatMap(({ name }) =>
  [
    ...readFileSync(assetFile(name), "utf8")
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .matchAll(/([^{}]+)\{([^{}]*)\}/g),
  ].flatMap(([, selectors = "", says = ""]) =>
    selectors.split(",").map((one) => ({ of: one.replace(":root:root ", "").trim(), says })),
  ),
);

test("every box that scrolls is placed, so that a label hidden for the eye in it hangs from it", () => {
  const scrolling = rules.filter(({ says }) => /overflow(-[xy])?:\s*(auto|scroll)/.test(says)).map(({ of }) => of);
  assert.ok(scrolling.includes(".cs-frame .cs-main"), "a member's page scrolls");
  const placed = new Set(rules.filter(({ says }) => /position:\s*(?!static)\w/.test(says)).map(({ of }) => of));
  assert.deepEqual(
    scrolling.filter((one) => !placed.has(one)),
    [],
  );
});
