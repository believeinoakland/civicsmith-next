import assert from "node:assert/strict";
import { test } from "node:test";
import { type Heading, headingsIn, parseHeading, sectionOf } from "../contract.ts";
import { refusedWith, value } from "./support.ts";

const h = (s: string): Heading => value(parseHeading(s));

test("a heading is two hashes, a space and text on one line", () => {
  for (const ok of ["## Summary", "## What This Does Not Enforce", "## A", "## Session Log", "## é 1"]) {
    assert.equal(value(parseHeading(ok)), ok);
  }
  for (const bad of [
    "",
    "##",
    "## ",
    "##Summary",
    "# Summary",
    "### Summary",
    " ## Summary",
    "## Summary ",
    "##  Summary",
    "## a\nb",
    "## a\r",
    null,
    2,
  ]) {
    refusedWith(parseHeading(bad), "heading_malformed", String(bad));
  }
});

// canon:mcxve1 — Prose section headings are literal constants per type
test("headingsIn gives every level-two heading line in order, exactly as written", () => {
  const body = "intro\n## Summary\ntext ## not one\n### Sub\n## Summary \r\n##NoSpace\n## Review Notes\r\n## Summary";
  assert.deepEqual(headingsIn(body), ["## Summary", "## Summary ", "## Review Notes", "## Summary"]);
  assert.deepEqual(headingsIn(""), []);
});

// canon:mcxve1 — Prose section headings are literal constants per type
test("a section runs from its heading to the next level-two heading or the end; null when absent", () => {
  const body = "## A\na1\n### sub\n## B\nb1\n## C";
  assert.equal(sectionOf(body, h("## A")), "## A\na1\n### sub");
  assert.equal(sectionOf(body, h("## B")), "## B\nb1");
  assert.equal(sectionOf(body, h("## C")), "## C");
  assert.equal(sectionOf(body, h("## D")), null);
  assert.equal(sectionOf("", h("## A")), null);
  assert.equal(sectionOf("## A\n## A2\n## B", h("## A")), "## A");
  assert.equal(sectionOf("pre\n## A\nx\n", h("## A")), "## A\nx\n");
  assert.equal(sectionOf("## A\r\nx\r\n## B\r\n", h("## A")), "## A\r\nx");
  // The first of two sections under one heading is the one sliced.
  assert.equal(sectionOf("## A\n1\n## A\n2", h("## A")), "## A\n1");
});

// canon:mcxve1 — Prose section headings are literal constants per type
test("a paraphrase, a heading inside a line or a heading with trailing text is not the heading", () => {
  assert.equal(sectionOf("x ## A\n## B", h("## A")), null);
  assert.equal(sectionOf("## A \nx", h("## A")), null);
  assert.equal(sectionOf("## a\nx", h("## A")), null);
  assert.equal(sectionOf("## Planning\nx", h("## Plan")), null);
  assert.equal(sectionOf("### A\nx", h("## A")), null);
});
