// Beneath a sentence taken from a published case stands the edition that was read, which leads to its public page.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import { keysIn, together } from "@civicsmith/ui-shell";
import { askNames, namesOf, publishedNamed, publishedStands } from "../src/beside.ts";
import { keysOf } from "./drawn.ts";
import { answered } from "./given.ts";

const CASE = "CASE-2026-aaaaaaaaaaaaaaaa";
const EDITION = `${CASE}/editions/2`;
const [RESTS, BY_EDITION, BY_ITSELF] = [
  "screen.assistant.rests-on",
  "screen.assistant.published-edition",
  codeWord("basis", "published_case"),
] as const;
const OTHERWISE = ["screen.document.a-document", "screen.assistant.a-thing"];

// canon:t5sg25 — A citation names an edition, and is never silently redirected
test("a quote of a published case names its edition, and what only a list told names the case", () => {
  const words = "The lease was approved without a vote.";
  const sentences = [
    { words, says: "quote", rests: [{ on: "words", document: EDITION, address: "The findings", quote: words }] },
    { words, says: "figure", rests: [{ on: "held", id: CASE }] },
  ];
  const named: readonly string[] = [RESTS, BY_EDITION, BY_ITSELF, ...OTHERWISE];
  assert.deepEqual(
    keysOf(null, { why: "finished" }, answered({ sentences })).filter((key) => named.includes(key)),
    [RESTS, BY_EDITION, RESTS, BY_ITSELF],
  );
});

test("each leads to the page of its own, and no other id does", () => {
  const leads = (id: string, to: string) => JSON.stringify(publishedNamed(id)).includes(`"href":"/public/cases/${to}"`);
  assert.ok(leads(EDITION, EDITION));
  assert.ok(leads(CASE, CASE));
  for (const id of ["INFO-1", `${CASE}/docket/1`, `${CASE}/editions/0`, `${CASE}"`])
    assert.equal(publishedNamed(id), null);
});

// canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
test("beneath it stands what became of the edition since, asked anew, and nothing where it stands", () => {
  assert.equal(askNames([EDITION]).length, 1);
  assert.equal(askNames([CASE]).length, 0);
  const shown = (standing: { newest: number | null; withdrawn: boolean }): readonly string[] =>
    keysIn(
      together(
        ...publishedStands(
          EDITION,
          namesOf([{ is: "read", value: { published: EDITION, standing: { ...standing, stamps: [] } } }]),
        ),
      ),
    );
  assert.deepEqual(shown({ newest: null, withdrawn: false }), []);
  assert.deepEqual(shown({ newest: 3, withdrawn: true }), [
    codeWord("public-docket", "withdrawn"),
    "screen.published.superseded",
    "screen.published.edition",
  ]);
  assert.deepEqual(publishedStands(EDITION, {}), []);
});
