// What an owner reads on Docket of an outcome that an edition states and the team stands by no longer; and the mark of a
// filing whose entry was taken back.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import { docket } from "../src/docket.ts";
import { AT, drawn, yes } from "./drawn.ts";

const [CASE, ACT] = ["CASE-2026-2k7m2p9qa3xtn6bw", "DETR-2026-2k7m2p9qa3xtn6bw"];
const facts = JSON.stringify({ title: "The lease", chain: [], materials: [] });
const edition = { case: CASE, edition: 1, project: "PROJ-1", document: { text: `words\n${facts}` } };
const whole = (readings: object) =>
  drawn(docket, {
    subject: CASE,
    readings: {
      page: yes({
        given: { editions: [], laterMissing: null, edition },
        each: [yes({ name: "The lease", position: "owner" })],
      }),
      ...readings,
    },
  });
const late = (code: string, values: object) => ({
  ...{ case: CASE, since: AT, owes: "late", edition: 1, mayBeDisclosed: false },
  late: { key: `${code} 1`, code, values, since: AT },
});
const owing = (...items: readonly object[]) => whole({ owes: yes({ items, next: null, untold: [] }) });

// canon:ar00xf — A tension found after publication leaves the signed edition as it is
test("an outcome that is over is told by what the edition says, why, the act and what an owner can do", () => {
  const says = "The Board took its approval back.";
  const told = owing(late("outcome_over", { is: "undone", says, why: "link_ended", determination: ACT }));
  for (const key of [
    codeWord("case-checks", "outcome_over"),
    codeWord("case-checks.over-is", "undone"),
    codeWord("case-checks.over-why", "link_ended"),
    "screen.case.rule-to-act",
    "screen.docket.outcome-over",
    "screen.docket.disclose",
  ])
    assert.ok(told.says(key), key);
  for (const one of [ACT, says]) assert.ok(JSON.stringify(told.view).includes(one), one);
  const success = owing(late("outcome_over", { is: "success", says: null, why: "replaced", determination: null }));
  assert.ok(success.says(codeWord("case-checks.over-why", "replaced")) && !success.says("screen.case.rule-to-act"));
  const other = owing(late("issue_flagged", { finding: "one", leg: 0, issue: "FLAG-1" }));
  assert.ok(other.says(codeWord("case-checks", "issue_flagged")) && !other.says("screen.docket.outcome-over"));
});

// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
test("a filing is marked as signed only while its entry stands", () => {
  const filed = (takenBackBy: number | null) => {
    const states = { case: CASE, edition: 1, kind: "disclosure", says: "The mayor is a cousin of ours.", origin: null };
    const filing = {
      ...{ filing: "DFIL-1", kind: "disclosure", case: CASE, edition: 1, states, removed: null, kept: null },
      ...{ document: null, item: null, found: "member", by: "dev", at: AT, withdrawn: null, pressure: null },
      ...{ stands: { is: "placed", entry: 4, takenBackBy }, owed: takenBackBy !== null },
    };
    const { view } = whole({ filed: yes({ given: { items: [filing], next: null }, each: [] }) });
    return JSON.stringify(view).split('"signed"').length;
  };
  assert.equal(filed(null) - filed(7), 1);
});
