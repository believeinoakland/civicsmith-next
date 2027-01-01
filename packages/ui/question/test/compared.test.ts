// What stands beside a thing cited: the words of a newer copy beside those cited, a figure with what it was taken from,
// which grade is missing, and what would earn it.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import { called, keysIn, type Reading, together } from "@civicsmith/ui-shell";
import type { Answer } from "../src/ops.ts";
import { supportShown, ungraded } from "../src/strength.ts";
import { type Leg, saidOf, type Told } from "../src/targets.ts";
import { asked, axis, counted, drawn, leg, naming, UNREAD, WAITING, worth, yes } from "./given.ts";

/** What an op answers as plain data, without the marks that tell one text from another. */
type Plain<T> = T extends number
  ? number
  : T extends { readonly charAt: unknown }
    ? string
    : T extends boolean | null | undefined
      ? T
      : { readonly [Key in keyof T]: Plain<T[Key]> };

const PLACE = { kind: "doc-para", ref: "¶2", para: 1 } as const;
const CITED: Plain<Answer<"readContent">> = {
  ...{ address: "a", document: "INFO-1", capture: "c1", place: PLACE, citedAs: "text", part: null, hidden: false },
  ...{ readInPart: false, wordsWider: false, chain: null, how: null, machineRead: false, typed: false },
  ...{ madeBy: "member", stale: false, current: true, withdrawn: null, unchecked: null },
  standing: {
    ...{ axis: "capture", document: null, attested: false, mayClaim: null },
    cap: { cap: "undetermined", why: "no_chain" },
  },
  ...{ useLimit: null, heldFrom: null, attestations: [], releases: [] },
  text: { words: "The pier stayed closed for 21 days.", stretches: [], digest: "d1", whole: true },
};
const NEWER: Plain<Answer<"readText">> = {
  items: [
    {
      ...{ unit: 2, kind: "body", says: "document", place: PLACE, text: "The pier stayed closed for 14 days." },
      ...{ lead: "", hidden: false, level: null, cell: null, anchor: null, lineRows: null, producers: [] },
      machineRead: false,
    },
  ],
  ...{ next: null, stillReading: false, releases: [] },
};

// canon:6g50yn — The member decides on newer versions of what they cited: adopt or keep
test("a passage and what is most like it in a newer copy are both shown, and where one can't be read that is said", () => {
  const compared = (survives: Plain<Answer<"newerCopiesNoticed">[number]["survives"]>, words: Reading<never>) =>
    drawn({
      readings: {
        question: naming(asked(), [yes({ of: "content", content: CITED }), WAITING]),
        strength: yes(worth()),
        newer: naming({ historyRead: true, more: false, newer: [{ document: "INFO-9", survives }] }, [WAITING, words]),
        noticed: naming([]),
      },
      memory: { doing: { leg: "1", version: null, what: "newer", document: "INFO-1", address: "a" } },
    });
  const like = { grade: "C", at: PLACE, likeness: 0.92 } as const;
  const both = compared(like, yes({ of: "words", read: NEWER }));
  assert.ok(both.says("screen.document.compared-cited") && both.says("screen.document.compared-newer"));
  assert.ok(both.says("screen.document.compared-alike") && both.says("screen.subject.words-begin"));
  assert.ok(!both.says("screen.document.compared-unread"));

  const unread = compared(like, UNREAD);
  assert.ok(unread.says("screen.document.compared-unread") && unread.acts.includes("adopt_newer_copy"));
  assert.ok(!compared(like, WAITING).says("screen.document.compared-unread"));
  // Where the words stand as they stood there is nothing to compare.
  assert.ok(!compared({ grade: "A" }, WAITING).says("screen.document.compared-cited"));
});

// canon:resv46 — A share and a ratio always carry their denominator, and a denominator of zero is undetermined
test("a figure worked out is told with what it was taken from, and accepted by whoever did", () => {
  type Calculation = Answer<"readCalculation">;
  type Trace = Plain<Calculation["results"]["trace"][number]>;
  const figure = (value: string) => ({ value, sign: "+", precision: "exact" }) as const;
  const cited = leg("1", { target: { kind: "calculation", calculation: "CALC-1" } }) as unknown as Leg;
  const said = (kind: "share" | "ratio" | "count", value: string, output: Trace["output"] | null, denominator = "") => {
    const step = { step: "s1", op: kind, inputRows: 200, setAside: [], method: "bio-calc/1" };
    const results: Plain<Calculation["results"]> = {
      value: { figure: figure(value) },
      denominator: denominator === "" ? null : figure(denominator),
      apart: { undetermined: 0, outOfView: 0, withdrawn: 0 },
      transfersBetweenFunds: false,
      figures: null,
      trace: output === null ? [] : [{ ...step, output }],
    };
    const calculation: Plain<Pick<Calculation, "question" | "kind" | "results" | "accepted">> = {
      ...{ question: "Closed in time", kind, results },
      accepted: { by: "ann", at: "2026-10-04T16:12:00.000Z" },
    };
    const told: Reading<Told> = yes({ of: "calculation", calculation });
    const view = together(...saidOf(cited, () => told, "INQ-1").from);
    return { keys: keysIn(view) as readonly string[], text: JSON.stringify(view) };
  };
  const of = { numerator: figure("124"), denominator: figure("200") };
  const share = said("share", "0.620000000000", { ...figure("0.620000000000"), ...of });
  assert.ok(share.keys.includes("screen.calculation.of") && share.text.includes('"62%"'));
  assert.ok(share.text.includes('"124"') && share.text.includes('"200"'));
  assert.ok(share.keys.includes("screen.question.accepted-by"));
  const ratio = said("ratio", "0.750000000000", { ...figure("0.750000000000"), ...of });
  assert.ok(ratio.keys.includes("screen.calculation.of") && ratio.text.includes('"0.75"'));
  const untold = { undetermined: true, why: "division_by_zero" } as const;
  const alone = said("share", "0.620000000000", { ...figure("0.62"), ...of, numerator: untold });
  assert.ok(!alone.keys.includes("screen.calculation.of") && !alone.text.includes('"62%"'));
  assert.ok(said("count", "124", null, "200").keys.includes("screen.calculation.out-of"));
});

// canon:x1cjnm — A member's letter, where a rule allows one, is bounded by a ceiling the record computes
test("a thing that the record gives no grade says so and what would earn one, where that can be told", () => {
  const none = (bounds: readonly object[]) => ({ state: "none", letter: null, bounds });
  const of = (over: object) => leg("1", over) as unknown as Leg;
  const NO = "screen.question.no-grade-yet";
  assert.deepEqual(ungraded(of({}), "capture"), []);
  const unread = none([{ kind: "text_derivation", letter: null }]);
  assert.deepEqual(ungraded(of({ capture: unread }), "capture"), [NO, "screen.question.raise-text"]);
  assert.deepEqual(ungraded(of({ connection: none([]) }), "connection"), [NO, "screen.question.raise-edge"]);
  // A rule has no connection that a link in a document could earn, and a finding brings its own strength.
  const rule = { kind: "standard", norm: "STD-1", portion: null };
  assert.deepEqual(ungraded(of({ target: rule, connection: none([]) }), "connection"), [NO]);
  const finding = { target: { kind: "inquiry", inquiry: "INQ-2" }, inherits: { version: null, strength: {} } };
  assert.deepEqual(ungraded(of({ ...finding, capture: none([]) }), "capture"), []);
});

// canon:ang3nk — Every finding in a case has at least one piece of evidence for it that counts
test("why a thing counts for nothing is said of each grade by its name", () => {
  const inert = (why: string) => axis("unrated", null, null, [{ ...counted("1", ""), state: "inert", why }]);
  const support = { state: "none_counts", legs: ["1"] };
  const read = worth({ support }, { capture: inert("not_established"), connection: inert("no_grade") });
  const shown = supportShown(read as unknown as Parameters<typeof supportShown>[0], () => called("The minutes"));
  assert.ok(shown !== null);
  assert.deepEqual(keysIn(shown), [
    "screen.question.nothing-for-it",
    codeWord("basis", "capture"),
    codeWord("basis", "not_established"),
    codeWord("basis", "connection"),
    codeWord("basis", "no_grade"),
  ]);
});
