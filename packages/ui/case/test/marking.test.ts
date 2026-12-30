// An owner's word on how the parts of a case are marked, as fact or as somebody's own.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import { ceremony } from "../src/ceremony.ts";
import * as F from "./a-draft.ts";
import { drawn, yes } from "./drawn.ts";

const SAYS = "The Board doesn't care about the shops.";
const REASON = { at: "statements.scope[0].text", as: "own_reason", says: "We looked at one lease." };
const OPINION = { at: "account[1].text", as: "opinion", says: SAYS };
const SEEMS = { ...OPINION, why: ["reads_as_fact"] };
const wanting = (seems: readonly object[]) => {
  const want = { want: "marking_confirmed", told: "owners", own: [REASON, OPINION], seems, shown: "x" };
  return F.beside(F.checked({ ready: false, wants: [want], replaces: null, over: "o" }));
};
const preparing = (check: ReturnType<typeof wanting>, position = "owner") =>
  drawn(ceremony, {
    ...{ subject: F.PROJECT, within: F.DRAFT, memory: { kept: { is: "read", held: null } } },
    readings: {
      ...{ standing: F.standing(position), draft: yes(F.draft()), copy: F.copy(), drafts: yes(F.page([])) },
      ...{ court: yes({ tell: false, told: [] }), roster: yes([]), people: yes([]), check },
      ...{ prepared: F.beside(F.page([])), signings: yes(F.page([])) },
    },
  });

// canon:1ps0f1 — Civicsmith checks the marking of facts and opinions in a case, and then its publisher confirms it
// canon:cg6zej — Publication ceremony
test("before an owner confirms how a case is marked they read all that isn't fact, what seems wrong, and that not all is found", () => {
  const shown = preparing(wanting([SEEMS]));
  for (const key of [
    codeWord("case-document", "own_reason"),
    codeWord("case-document", "scope"),
    codeWord("case-document", "opinion"),
    codeWord("case-judging.seems", "reads_as_fact"),
    "screen.publish.marking-is-opinion",
    "screen.publish.marking-change",
    "screen.publish.marking-misses",
  ] as const)
    assert.ok(shown.says(key), key);
  assert.ok(shown.acts.includes("acknowledge_for_case"));
  const nothing = preparing(wanting([]));
  assert.ok(nothing.acts.includes("acknowledge_for_case") && nothing.says("screen.publish.marking-misses"));
  assert.ok(nothing.says("screen.publish.marking-own") && !nothing.says("screen.publish.marking-seems"));
  const settled = preparing(F.beside(F.checked({ replaces: null, over: "o" })));
  assert.ok(settled.says("screen.publish.marking-done") && !settled.acts.includes("acknowledge_for_case"));
  assert.ok(!preparing(F.refused("not_an_owner"), "joined").says("screen.publish.marking"));
});

// canon:1ps0f1 — Civicsmith checks the marking of facts and opinions in a case, and then its publisher confirms it
test("in the draft the sentence that seems to be marked wrongly says why, and Case leads to where it is confirmed", () => {
  const account = F.part([F.sentence("It met in May."), F.sentence(SAYS, [], "opinion")]);
  const on = (as: string) =>
    F.at({
      ...{ standing: F.standing("owner"), check: wanting([{ ...SEEMS, as }]) },
      draft: yes(F.draft({ account })),
    });
  const { keys, says, acts } = on("opinion");
  assert.equal(keys.filter((one) => one === "screen.case.marking-hint").length, 1);
  assert.ok(says("screen.case.marking-way") && !acts.includes("acknowledge_for_case"));
  // What was marked otherwise since isn't told of by what was found before.
  assert.ok(!on("question").says("screen.case.marking-hint"));
});

// canon:1ps0f1 — Civicsmith checks the marking of facts and opinions in a case, and then its publisher confirms it
test("of a reviewer's comment that says that a rule was broken it is told what its writer can do", () => {
  const of = { at: "comments[0].text", words: "broke the law", question: null, material: null };
  const accusing = (at: string) => {
    const faults = [F.fault("words_accuse", { about: null, of: { ...of, at } })];
    return F.at({ standing: F.standing("owner"), check: F.beside(F.checked({ ready: false, faults })) });
  };
  assert.ok(accusing("comments[0].text").says("screen.case.comment-accuses"));
  assert.ok(!accusing("title").says("screen.case.comment-accuses"));
});
