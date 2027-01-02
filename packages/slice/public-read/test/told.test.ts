// A case's page cut into the parts an AI reads, and the parts of one answer.
import assert from "node:assert/strict";
import { test } from "node:test";
import { partsFrom, partsOf } from "../src/told.ts";

/** A signed text as `slice/case-document` lays one out, its facts in the last line. */
const text = (...lines: readonly string[]): string =>
  `${["civicsmith-case/1", "", "# The harbor lease", "", "Edition 1", "", ...lines, "## The same facts, as data", ""].join("\n")}\n{"secret":1}\n`;

test("each section is a part under its heading, what stands above them under the title, and the facts in none", () => {
  assert.deepEqual(
    partsOf(text("## The claims", "", "- One.", "  - Beneath it.", "", "## What was left out", "", "No.", "")),
    [
      { heading: "The harbor lease", words: "Edition 1" },
      { heading: "The claims", words: "- One.\n  - Beneath it." },
      { heading: "What was left out", words: "No." },
    ],
  );
});

test("a long section goes on under its heading, cut before an item or a heading and never between it and what is beneath", () => {
  const item = (mark: string) => [`- ${mark}`, `  - ${"x".repeat(1_400)}`];
  const parts = partsOf(text("## The findings", "", ...item("a"), ...item("b"), ...item("c"), "")).slice(1);
  assert.deepEqual(
    parts.map(({ heading, words }) => [heading, words]),
    [
      ["The findings", [...item("a"), ...item("b")].join("\n")],
      ["The findings", item("c").join("\n")],
    ],
  );
  const under = ["### Finding 2", "", "y".repeat(1_000)];
  assert.deepEqual(
    partsOf(text("## The findings", "", "x".repeat(2_500), "", ...under, ""))
      .slice(1)
      .map(({ words }) => words),
    ["x".repeat(2_500), under.join("\n")],
  );
});

test("a line longer than a part is cut where a sentence ends, and not after a short title", () => {
  const first = `${"word ".repeat(590)}Mr. Smith left. `;
  const rest = `Nobody saw it ${"again ".repeat(20)}`.trim();
  assert.deepEqual(
    partsOf(text("## The account", "", `${first}${rest}`, ""))
      .slice(1)
      .map(({ words }) => words),
    [first, rest],
  );
});

test("an answer has as many parts as its room holds, one at least, and says where the next begins", () => {
  const parts = Array.from({ length: 6 }, (_, at) => ({ heading: "h", words: String(at).repeat(3_000) }));
  assert.deepEqual(partsFrom(parts, 0), { parts: parts.slice(0, 4), next: 4 });
  assert.deepEqual(partsFrom(parts, 4), { parts: parts.slice(4), next: null });
});
