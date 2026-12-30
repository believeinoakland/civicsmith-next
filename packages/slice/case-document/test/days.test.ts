// What a case says of when something was: a day alone, and what a reader is told of an unnamed source's material, whose
// hour is never given.

import assert from "node:assert/strict";
import { test } from "node:test";
import type { CaseMoment, Material } from "@civicsmith/slice-case-facts";
import { fixedWords } from "@civicsmith/slice-case-words";
import { CASE_FORMAT, caseEvidence, writeCaseDocument, writeFinding } from "../contract.ts";
import {
  ANA,
  caseOf,
  contentLeg,
  day,
  digest,
  document,
  facts,
  finding,
  instant,
  MINUTES,
  MINUTES_ID,
  unnamed,
} from "./support.ts";

const LETTER = digest("the letter");
const NOON = instant("2024-03-09T12:00:00Z");
const NINTH = day("2024-03-09");
const words = fixedWords(CASE_FORMAT);
/** What a fixed word begins with, before anything of the case's own. */
const opening = (key: keyof typeof words): string => words[key].slice(0, words[key].indexOf("{"));

/** A member's account that relays somebody who asked not to be named. */
const relayed: Extract<Material, { is: "observation"; earlierTimestamp: unknown }> = {
  is: "observation",
  sha256: LETTER,
  document: "OBS-2026-7h3k9m2x5q8d4w6r" as never,
  title: null,
  text: null,
  custody: [{ who: { member: ANA }, did: "wrote it", day: NINTH }],
  travels: { as: "whole", container: null },
  author: null,
  source: { withheld: true, reason: "They fear for their job", knows: { words: "They hold the key" } },
  origin: null,
  archivedCopy: null,
  attestations: [{ by: "member", day: NINTH, knowsSource: true, credit: ANA, signed: null }],
  earlierTimestamp: "none",
};

// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
// canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
// canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
test("an account that relays an unnamed source says so, and is a D as any account is, marked", () => {
  const leg = contentLeg(LETTER, relayed.document, "The gate was locked.", {
    facts: facts({ own: { capture: [], connection: [{ kind: "edge", letter: "B" }] } }),
  });
  const on = (source: object) =>
    caseOf({ chain: [finding({ legs: [leg] })], materials: [{ ...relayed, ...source } as Material] });
  const page = writeCaseDocument(on({}));
  assert.ok(page.includes(words["source.relayed"].replace("{reason}", "They fear for their job")));
  assert.ok(!writeCaseDocument(on({ source: null })).includes(opening("source.relayed")));
  for (const said of ["source.knows", "source.vouched", "source.marked", "source.supported_by_nothing"] as const)
    assert.ok(page.includes(words[said].split("}").at(-1) as string), said);
  assert.ok(page.includes("They hold the key"));
  const { strength } = on({}).findings[0] ?? assert.fail();
  assert.deepEqual([strength.testimony.letter, strength.connection.letter], ["D", "D"], "a person's word alone");
});

// canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
test("a reader is told of an earlier timestamp left out, and of none that can be shown, each only where it is so", () => {
  const { attestations } = unnamed(LETTER);
  const stamp = attestations.filter(({ by }) => by === "timestamp");
  for (const [earlierTimestamp, held, expected] of [
    ["left_out", stamp, ["timestamp.left_out"]],
    ["left_out", [], ["timestamp.left_out", "timestamp.none_shown"]],
    ["none", stamp, []],
    ["none", [], ["timestamp.none_shown"]],
  ] as const) {
    const page = writeCaseDocument(
      caseOf({ materials: [...caseOf().materials, unnamed(LETTER, { earlierTimestamp, attestations: held })] }),
    );
    const said = (["timestamp.left_out", "timestamp.none_shown"] as const).filter((key) => page.includes(words[key]));
    assert.deepEqual(said, expected);
  }
  const named = writeCaseDocument(caseOf());
  assert.ok(!named.includes(words["timestamp.none_shown"]), "of a named source's document nothing is said");
});

test("a day alone is said to be some time on that day, and is what a sentence may state", () => {
  const doc = caseOf({
    preparedAt: NINTH,
    materials: [document(MINUTES, MINUTES_ID, { attestations: [{ by: "project", at: NINTH }] })],
  });
  const some = words["label.some_time_on"].replace("{day}", words["label.day"].replace("{day}", NINTH));
  const page = writeCaseDocument(doc);
  assert.ok(
    page.includes(
      words["label.prepared"]
        .replace("{credit}", words["credit.name"].replace("{name}", "ana-ruiz"))
        .replace("{at}", some),
    ),
  );
  assert.ok(page.includes(words["label.attested_project"].replace("{at}", some)));
  assert.ok(caseEvidence(doc).of({ to: "material", material: MINUTES })?.texts.includes(NINTH));
});

// canon:wk1jx6 — Publishing writes nothing on a finding; what a case says of it is stated once, in the case document
test("a finding's own text is the same whether a case gives an instant or its day", () => {
  const at = (when: CaseMoment) =>
    writeFinding(
      finding({
        falsifier: { none: true, acceptedBy: ANA, acceptedAt: when },
        grounds: [{ label: "a", assertedBy: ANA, at: when, statement: null }],
      }),
      CASE_FORMAT,
    );
  assert.equal(at(NOON), at(NINTH));
  assert.notEqual(at(NOON), at(day("2024-03-10")));
  assert.ok(!at(NOON).includes("12:00"));
});
