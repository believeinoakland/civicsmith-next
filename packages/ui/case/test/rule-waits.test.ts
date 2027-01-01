// What an owner is told of a rule whose finding isn't published yet, and where it is said how a document came in.
import assert from "node:assert/strict";
import test from "node:test";
import { at, beside, CHOSEN, checked, copy, draft, evidence, fault, RULES, standing } from "./a-draft.ts";
import { yes } from "./drawn.ts";

const WAITS = { notice: "waits_for_publication", what: { determination: "DETR-1" } };
const HELD = { from: "held", preparation: "PREP-1", as: { case: "CASE-1", edition: 1 }, finding: "INQ-1" };
/** The act of the rule chosen, which rests on this. */
const acting = (rests: readonly object[], withheld = false) => {
  const given = {
    ...{ determination: "DETR-1", act: { event: "EVT-1", office: "ENT-1" }, standing: { is: "live" } },
    ...{ supersedes: null, rests, withheld },
    norms: [{ norm: "NORM-1", portion: null, reads: null, says: null, shows: { by: {}, part: null }, answers: [] }],
  };
  const acts = [{ determination: CHOSEN.determination, act: yes({ given, each: [] }) }];
  const its = beside(draft({ rules: RULES }), [{ acts, stated: [], isPart: false }]);
  return yes({ given: { position: "owner" }, each: [its] });
};
const shown = (rests: readonly object[], more: object = {}, notices: readonly object[] = [WAITS], withheld = false) =>
  at({
    ...{ standing: standing("owner"), draft: yes(draft({ rules: RULES }, more)) },
    ...{ ruled: acting(rests, withheld), check: beside(checked({ notices })) },
  });

// canon:pqeqn9 — A determination may rest on findings of a held case, and says so
// canon:m6s7s4 — Holding has no time limit, is shown as a state, and nothing of it is public
test("a rule whose finding this edition first publishes is told to go into the next one, and of any other finding no more than that it waits", () => {
  const [next, after] = ["screen.case.rule-next-edition", "screen.case.rule-after-publication"];
  const own = shown([HELD]);
  assert.ok(own.says(next) && !own.says(after));
  const ofNext = { stands: { as: "next_edition", case: "CASE-2", edition: 2 } };
  for (const other of [
    shown([HELD, { ...HELD, finding: "INQ-9" }]),
    shown([HELD], {}, [WAITS], true),
    shown([HELD], ofNext),
    shown([{ ...HELD, as: { case: "CASE-3", edition: 2 } }]),
  ])
    assert.ok(other.says(after) && !other.says(next));
});

// canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
test("that nothing is missing isn't said alone while a rule put into the case waits", () => {
  const [nothing, waits] = ["screen.case.needs-nothing", "screen.case.needs-nothing-rule-waits"];
  const one = shown([HELD]);
  assert.ok(one.says(waits) && !one.says(nothing));
  const none = shown([HELD], {}, []);
  assert.ok(none.says(nothing) && !none.says(waits));
});

// canon:877fx6 — Consent is obtained for any source identity a case would reveal
test("beside a document of which it isn't said how it came in an owner is led to its page, where the evidence names it", () => {
  const SHA = "a".repeat(64);
  const lease = {
    document: "INFO-1",
    sha256: SHA,
    title: "Lease",
    is: "document",
    travels: { as: "whole" },
    source: null,
  };
  const facts = evidence({ materials: [lease] });
  const of = (material: string, position = "owner") => {
    const faults = [fault("custody_incomplete", { material })];
    const missing = { judged: "whole", missing: faults, more: false };
    return at({
      standing: standing(position),
      copy: copy({ copy: { evidence: { facts, undrawn: [] }, missing } }),
      ...(position === "owner" && { check: beside(checked({ ready: false, faults })) }),
    });
  };
  assert.ok(of(SHA).says("screen.case.say-who-gave"));
  assert.ok(!of("b".repeat(64)).says("screen.case.say-who-gave"));
  assert.ok(!of(SHA, "joined").says("screen.case.say-who-gave"));
});
