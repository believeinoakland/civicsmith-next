// What a case says of a duty whose law had ended, and of an event that its owners left out of the timeline.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { CaseLeg, CitedOccurrence } from "@civicsmith/slice-case-facts";
import { fixedWords } from "@civicsmith/slice-case-words";
import { CASE_FORMAT, caseEvidence, type LeftOutOfCase, readCaseDocument, writeCaseDocument } from "../contract.ts";
import { caseOf, contentLeg, digest, facts, finding, LEASE, MINUTES, MINUTES_ID, target } from "./support.ts";

const words = fixedWords(CASE_FORMAT);
const duty = (over: Partial<CitedOccurrence>): CaseLeg => ({
  target: target({ kind: "occurrence", obligation: "DUT-2026-0001-post-agenda", occurrence: "2024-03-01" }),
  ...{ role: "supports", ground: null, facts: facts() },
  occurrence: { duty: "Post the agenda", owedBy: "The clerk", owedTo: null, due: null, heldIn: [MINUTES], ...over },
});
const holding = (over: Partial<CitedOccurrence>, leftOut: LeftOutOfCase | null = null) =>
  caseOf({
    chain: [finding({ legs: [contentLeg(MINUTES, MINUTES_ID, "Approved."), duty(over)] })],
    ...(leftOut === null ? {} : { leftOut }),
  });
/** The text of a case, which reads back as the case it was written from. */
function written(document: ReturnType<typeof holding>): string {
  const text = writeCaseDocument(document);
  const read = readCaseDocument(text);
  if (!read.ok) assert.fail(`refused with ${read.code}`);
  assert.deepEqual(read.value, document);
  return text;
}
const count = (text: string, said: string): number => text.split(said).length - 1;

// canon:xpbt1b — What would fall due after its source ended is no longer owed
test("a duty whose law had ended says so and on what day, with the document of the case that shows it", () => {
  const ended = { lastDay: "2024-02-29", exact: true, shownIn: [LEASE] };
  const exact = words["label.due_ended"].replace("{day}", "2024-02-29");
  const latest = words["label.due_ended_latest"].replace("{day}", "2024-02-29");
  const shown = words["label.ended_shown"].replace("{documents}", "document 2");
  const text = written(holding({ ended }));
  assert.deepEqual(
    [exact, latest, shown, words["label.due_none"]].map((said) => count(text, said)),
    [1, 0, 1, 0],
  );
  const unsure = holding({ ended: { ...ended, exact: false, shownIn: [] } });
  assert.deepEqual(
    [exact, latest, "That it ended is shown by"].map((said) => count(written(unsure), said)),
    [0, 1, 0],
  );
  // A sentence that says so is borne out by the leg.
  assert.ok(caseEvidence(unsure).of({ to: "leg", finding: "lease", leg: 1 })?.texts.includes(latest));

  const due = { value: "2024-03", precision: "edtf", zone: "America/Los_Angeles" } as const;
  for (const [wrong, at] of [
    [{ due, ended }, "due"],
    [{ ended: { ...ended, lastDay: "2024-02-30" } }, "ended.lastDay"],
  ] as const) {
    const read = readCaseDocument(writeCaseDocument(holding(wrong)));
    if (read.ok || read.code !== "case_malformed") assert.fail(`${at} is taken`);
    assert.equal(read.at, `chain[0].legs[1].occurrence.${at}`);
  }
});

// canon:2jr8tk — A finding asserts no completeness, so it can be reused; a case asserts it about its claims, so it can be trusted
// canon:wg1gr8 — The timeline of the case's findings is fixed at signing, and keeps what they did apart from what we did
test("an event left out of the timeline, and what shows that a law ended, are named among what is left out", () => {
  const when = { value: "2024-02-20", precision: "day", zone: "America/Los_Angeles" } as const;
  const ordinance = { is: "document", title: "Ordinance 12", sha256: digest("the ordinance"), place: null } as const;
  const text = written(
    holding(
      { ended: { lastDay: "2024-02-29", exact: true, shownIn: [] } },
      {
        ...{ rules: [], evidence: [], suggestions: [], others: false, othersAside: false },
        events: [{ when, what: "Contract, concerning Pier One.", source: { material: LEASE } }],
        ends: [{ finding: "lease", leg: 1, thing: ordinance }],
      },
    ),
  );
  for (const said of [
    "Left out of the timeline by its owners, though it bears on a claim of this case: 2024-02-20 (America/Los_Angeles): Contract, concerning Pier One.",
    "Leg 2 of finding lease rests on an obligation whose law or order ended. What shows that isn't in this case: Ordinance 12.",
  ])
    assert.equal(count(text, said), 1, said);
  assert.equal(count(text, words["rule.left_out_others"]), 0);
});
