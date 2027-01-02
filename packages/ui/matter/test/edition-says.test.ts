// What a published edition states of a rule, as the page of its act shows it to whoever takes back what it rests on.
import assert from "node:assert/strict";
import test from "node:test";
import type { Reading } from "@civicsmith/ui-shell";
import { matter } from "../src/matter.ts";
import { namedByJudged } from "../src/matter-seen.ts";
import { drawn, whole } from "./drawn.ts";
import { AT, determination, laid, NO, NO_HARM, none, norm, OWN, question, yes } from "./given.ts";

const STATED = {
  ...{ thing: "DETR-1", case: "CASE-2026-0001-lease", edition: 2, title: "The Coliseum lease" },
  ...{ determination: "DETR-1", norm: "STD-1", portion: "7.2", reads: "not_followed", says: "WHAT THE EDITION SAYS." },
};
/** What was read of the editions that state a determination, and of the one before it. */
const read = (stated: readonly object[], before: object | null = null, change: object = {}) => ({
  given: { determination: determination(change) },
  each: [yes({ of: "stated", is: { stated } }), ...(before === null ? [] : [yes({ of: "before", is: before })])],
});
const WORD = {
  ...{ act: "act-1", by: "dev", at: AT, on: "2026-03-11" },
  from: { act: "act-1", words: "the Town Clerk's office", gone: null, drafted: null },
};
const HANDED = {
  ...{ said: WORD, agreed: null, known: null, cannotBe: null },
  ...{ maySay: true, mayAgree: false, mayTakeBack: ["act-1"], closed: null },
};
/** Matter on an act with one rule that its member's own word bears on. */
const page = (stated: Reading<never>, memory: object = {}, change: object = {}, rule = norm) => {
  const answers = [question("yes", { laid: [laid("L-1", { lays: "keeper", handed: HANDED })] })];
  const { keys, text, says, acts } = drawn(matter, {
    subject: "DETR-1",
    memory,
    readings: {
      own: yes(OWN),
      court: yes({ tell: false, told: [] }),
      judged: whole(
        { determination: determination({ norms: [rule("not_followed", { answers })], ...change }) },
        namedByJudged([]),
      ),
      harm: yes({ given: NO_HARM, each: [] }),
      stated,
    },
  });
  return { times: keys.filter((key) => key === "screen.matter.edition-says").length, text, says, acts };
};
const FORM = {
  ...{ nth: 0, looking: null, place: "question STD-1 7.2 amount", question: "amount" },
  of: { project: "PROJ-1", event: "EVT-1", office: "ENT-1", norm: "STD-1", portion: "7.2" },
};

// canon:ar00xf — A tension found after publication leaves the signed edition as it is
test("what an edition states stands beneath the rule's statement and before each act that takes something back", () => {
  const shown = page(yes(read([STATED])));
  assert.equal(shown.times, 2);
  assert.ok(shown.says("screen.matter.edition-says-then") && shown.acts.includes("take_back_handed"));
  for (const one of ["WHAT THE EDITION SAYS.", "/public/cases/CASE-2026-0001-lease/editions/2"])
    assert.ok(shown.text.includes(one), one);
  const handed = { ...FORM, does: "handed", document: "INFO-2" };
  assert.equal(page(yes(read([STATED])), { open: handed }).times, 3);
  const leave = { ...FORM, does: "leave", what: { laid: "L-1" }, shown: null, documents: [], why: null, shownBy: [] };
  assert.equal(page(yes(read([STATED])), { open: leave }).times, 3);
});

// canon:ar00xf — A tension found after publication leaves the signed edition as it is
test("an edition that names an earlier determination of the same act is told of, and no other rule or act", () => {
  const supersedes = { determination: "DETR-0", why: { act: "a", words: "x", gone: null, drafted: null } };
  const earlier = { ...STATED, thing: "DETR-0", determination: "DETR-0" };
  assert.equal(page(yes(read([], read([earlier])))).times, 2);
  const { act } = determination();
  assert.equal(page(yes(read([], read([earlier], null, { act: { ...act, office: "ENT-9" } })))).times, 0);
  assert.equal(page(yes(read([{ ...STATED, portion: "7.3" }]))).times, 0);
  assert.equal(page(yes(read([STATED])), {}, { supersedes }).times, 2);
});

// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("taking a word back waits until that is read, and where it can't be the page says so", () => {
  const waiting = page({ is: "waiting" });
  assert.ok(!waiting.acts.includes("take_back_handed") && waiting.says("screen.shell.loading"));
  const unread = page(NO("arguments_malformed"));
  assert.ok(unread.acts.includes("take_back_handed") && unread.says("screen.matter.edition-says-unread"));
  const nothing = page(yes(read([])));
  assert.ok(nothing.acts.includes("take_back_handed"));
  for (const key of ["edition-says-unread", "edition-says-then"]) assert.ok(!nothing.says(`screen.matter.${key}`), key);
});

// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
test("where the rule is withheld the edition is told of beside the act alone, and nothing of how the rule reads", () => {
  const withheld = (_reads: string, change?: object) => none("withheld", { withheld: true, ...change });
  const shown = page(yes(read([STATED])), {}, { withheld: true }, withheld);
  assert.equal(shown.times, 1);
  assert.ok(!shown.says("screen.matter.states"));
});
