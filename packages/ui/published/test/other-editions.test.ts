// The other editions of a case at the head of one of them: what became of another is never read as said of this one.
import assert from "node:assert/strict";
import test from "node:test";
import { keysIn } from "@civicsmith/ui-shell";
import { editionAddress } from "../src/addresses.ts";
import { headOf } from "../src/case.ts";

const CASE = "CASE-2026-0001-harbor-lease";
const AT = "2026-09-18T17:00:00.000Z";
const edition = (n: number, withdrawn = false) => ({
  ...{ edition: n, document: "a".repeat(64), publishedAt: AT },
  standing: { newest: 3, withdrawn, stamps: [] },
});
const head = (...editions: readonly object[]) => {
  const own = { case: CASE, edition: 2, signedAt: AT, publishedAt: AT };
  const view = headOf({ edition: own, editions } as never, { title: "The lease" } as never);
  return { keys: keysIn(view) as readonly string[], text: JSON.stringify(view) };
};
/** The mark of something that changed, as a stamp on the edition itself has it. */
const MARK = '"cs-changed"';

// canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
test("another edition that was withdrawn is said to be so in brackets behind it, beneath the line of this one", () => {
  const { keys, text } = head(edition(1, true), edition(2), edition(3));
  const [line = "", others = ""] = text.split('"screen.published.other-editions"');
  assert.ok(!line.includes("withdrawn") && !others.includes(MARK));
  const at = (n: number): number => others.indexOf(`"${editionAddress({ case: CASE, edition: n })}"`);
  const withdrawn = others.indexOf('"public-docket.withdrawn"');
  assert.ok(at(1) >= 0 && at(1) < withdrawn && withdrawn < at(3));
  assert.ok(others.includes('" ("') && others.includes('")"'));
  assert.equal(keys.filter((key) => key === "public-docket.withdrawn").length, 1);
  assert.ok(!text.includes(editionAddress({ case: CASE, edition: 2 })));
});

// canon:bas156 — Published case
test("a case of one edition names no others", () => {
  assert.ok(!head(edition(2)).keys.includes("screen.published.other-editions"));
});
