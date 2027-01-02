// What the page of a matter says outside what folds of a paper that waits for this reader's agreement, and why a question
// isn't known while nobody has said who gave one.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import { matter } from "../src/matter.ts";
import { namedByJudged } from "../src/matter-seen.ts";
import { drawn, foldedUnder, whole } from "./drawn.ts";
import { AT, determination, laid, NO_HARM, none, norm, OWN, question, read, yes } from "./given.ts";

const SAID = {
  ...{ act: "act-1", by: "dev", at: AT, on: "2026-03-11" },
  from: { act: "act-1", words: "the Town Clerk's office", gone: null, drafted: null },
};
const NOTHING = {
  ...{ said: null, agreed: null, known: null, cannotBe: null },
  ...{ maySay: false, mayAgree: false, mayTakeBack: [], closed: null },
};
const asked = (reads: string, handed: object, change: object = {}) =>
  question(reads, { laid: [laid("L-1", { lays: "keeper", handed: { ...NOTHING, ...handed } })], ...change });
const page = (rule: object, change: object = {}) =>
  drawn(matter, {
    subject: "DETR-1",
    readings: {
      ...{ own: yes(OWN), court: yes({ tell: false, told: [] }), harm: yes({ given: NO_HARM, each: [] }) },
      judged: whole({ determination: determination({ norms: [rule], ...change }) }, namedByJudged([])),
    },
  });
const WAITS = "screen.matter.question-waits";
const WANTED = "screen.matter.handed-wanted";

// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
test("a question in which the reader may agree stands open and says so in its title, and folds for anybody else", () => {
  const answered = (handed: object) => page(norm("not_followed", { answers: [asked("no", handed)] }));
  const waits = answered({ said: SAID, mayAgree: true });
  assert.ok(waits.says(WAITS) && waits.says("screen.matter.reads-no"));
  assert.deepEqual(foldedUnder(waits.text, "screen.matter.question-reads"), []);
  const other = answered({ said: SAID });
  assert.ok(!other.says(WAITS) && !other.says(WANTED));
  assert.equal(foldedUnder(other.text, "screen.matter.question-reads").length, 1);
});

// canon:m3nb22 — A count is a disclosure
test("of a rule that is withheld no question says that something waits, and of one whose finding fell it stands beside what folds", () => {
  const answers = [asked("not_known", { said: SAID, mayAgree: true })];
  assert.ok(!page(none("withheld", { answers, withheld: true }), { withheld: true }).says(WAITS));
  const fell = page(norm("undetermined", { answers }), { standing: { is: "undetermined", because: [] } });
  const count = (text: string): number => text.split(`"${WANTED}"`).length - 1;
  const [layer = ""] = foldedUnder(fell.text, "screen.matter.meanwhile");
  assert.equal(count(fell.text), count(layer) + 1);
});

// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
test("while nobody has said who gave a paper that alone is why, and the days only where one was said that can't be", () => {
  const gave = [{ by: "L-1", why: "handing_unsaid", sentences: [] }];
  const why = (handed: object) => {
    const reads = read("not_known", { why: ["handing_unsaid"], gave });
    const { says } = page(norm("undetermined", { answers: [asked("not_known", handed, { reads })] }));
    return [says("screen.matter.because-handing-unsaid"), says(codeWord("rule-questions", "handing_unsaid"))];
  };
  assert.deepEqual(why({}), [true, false]);
  const cannotBe = { why: "before_its_day", day: null };
  for (const handed of [{ said: SAID, cannotBe }, { known: "the Town Clerk's office" }, { closed: "team_of_one" }])
    assert.deepEqual(why(handed), [false, true]);
});
