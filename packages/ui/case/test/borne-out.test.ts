// What an owner reads on Docket where an entry says otherwise of something that the edition states and the record bears out
// again: which entry, and the ways to put it right; and never that the case would have to disclose something.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import type { Owed } from "@civicsmith/slice-docket-signing";
import { docket } from "../src/docket.ts";
import { AT, drawn, yes } from "./drawn.ts";

const [CASE, ACT] = ["CASE-2026-2k7m2p9qa3xtn6bw", "DETR-2026-2k7m2p9qa3xtn6bw"];
const SAYS = "The Board took its approval back.";
const facts = JSON.stringify({ title: "The lease", chain: [], materials: [] });
const edition = { case: CASE, edition: 1, project: "PROJ-1", document: { text: `words\n${facts}` } };
/** An id or an instant as its owner's type has it. */
const id = <T>(text: string): T => text as unknown as T;
const KEY = `outcome_over ${ACT} borne_out`;
const owed = (is: string, says: string | null): Owed => ({
  ...{ case: id(CASE), since: id(AT), owes: "late", edition: 1, entry: 4, mayBeDisclosed: false },
  late: {
    ...{ key: KEY, of: `outcome_over ${ACT}`, code: id("outcome_borne_out"), since: id(AT) },
    values: { is, says, determination: ACT },
    stated: { says, reads: "borne_out" },
  },
});
const shown = (one: Owed, position = "owner", memory: object = {}) => {
  const its = drawn(docket, {
    ...{ subject: CASE, memory },
    readings: {
      page: yes({ given: { editions: [], laterMissing: null, edition }, each: [yes({ name: "The lease", position })] }),
      owes: yes({ items: [one], next: null, untold: [] }),
    },
  });
  return { ...its, text: JSON.stringify(its.view) };
};
const OWN = ["entry-untrue", "entry-untrue-do", "take-back", "say-borne-out"].map((name) => `screen.docket.${name}`);

// canon:ar00xf — A tension found after publication leaves the signed edition as it is
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
test("the entry is named with the way to take it back, and what the edition says and its act with it", () => {
  const told = shown(owed("undone", SAYS));
  for (const key of [...OWN, codeWord("case-checks", "outcome_borne_out"), "screen.case.rule-see-act"])
    assert.ok(told.says(key), key);
  assert.ok(told.text.includes(SAYS) && told.text.includes(ACT) && told.text.includes('"n":4'));
  for (const untrue of [codeWord("docket-signing", "late"), "screen.docket.outcome-over", "screen.case.rule-to-act"])
    assert.ok(!told.says(untrue), untrue);
  // Of an act nothing has the words.
  const act = shown(owed("act", null));
  for (const key of OWN) assert.ok(act.says(key), key);
});

// canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
test("taking it back asks for the reason that is published, and nobody but an owner reads of it", () => {
  const reason = "screen.docket.reason";
  assert.ok(!shown(owed("undone", SAYS)).says(reason));
  assert.ok(shown(owed("undone", SAYS), "owner", { open: `untrue-${KEY}` }).says(reason));
  const member = shown(owed("undone", SAYS), "joined");
  for (const key of OWN) assert.ok(!member.says(key), key);
});
