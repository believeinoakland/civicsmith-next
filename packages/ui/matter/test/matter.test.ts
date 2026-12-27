// What Matter says and offers, drawn from given readings. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import * as review from "@civicsmith/intake-review";
import * as authority from "@civicsmith/kernel-authority";
import * as instance from "@civicsmith/kernel-instance";
import * as preparation from "@civicsmith/slice-case-preparation";
import * as content from "@civicsmith/slice-content";
import * as judged from "@civicsmith/slice-determinations";
import * as pursued from "@civicsmith/slice-escalation";
import * as find from "@civicsmith/slice-find";
import * as imported from "@civicsmith/slice-import";
import * as inquiry from "@civicsmith/slice-inquiry";
import * as publicRead from "@civicsmith/slice-public-read";
import * as reading from "@civicsmith/slice-question-reading";
import * as analysis from "@civicsmith/substrate-analysis";
import * as entities from "@civicsmith/substrate-entities";
import * as binding from "@civicsmith/substrate-norm-binding";
import * as norms from "@civicsmith/substrate-norms";
import * as time from "@civicsmith/substrate-time";
import { misnamed } from "@civicsmith/ui-shell";
import { inItsPlace } from "../src/again.ts";
import { matter } from "../src/matter.ts";
import { namedByJudged } from "../src/matter-seen.ts";
import { OPS } from "../src/ops.ts";
import { drawn, whole } from "./drawn.ts";
import { determination, NO, NO_HARM, norm, OWN, yes } from "./given.ts";

const HARM = yes({ given: NO_HARM, each: [] });
/** Matter on a determination as it stands with this changed. */
const judgedAs = (change: object = {}, own: object = OWN) =>
  drawn(matter, {
    subject: "DETR-1",
    readings: {
      own: yes(own),
      court: yes({ tell: false, told: [] }),
      judged: whole({ determination: determination(change) }, namedByJudged),
      harm: HARM,
    },
  });

// canon:rzqj80 — Every use of another package names an item of its contract
test("each op is named as its owner names it", () => {
  const all = {
    ...review,
    ...authority,
    ...instance,
    ...preparation,
    ...content,
    ...judged,
    ...pursued,
    ...find,
    ...imported,
    ...inquiry,
    ...publicRead,
    ...reading,
    ...analysis,
    ...entities,
    ...binding,
    ...norms,
    ...time,
  };
  assert.deepEqual(misnamed(OPS, all as never), []);
});

// canon:7kx8wp — A compliant determination is recorded with the same care as a noncompliant one, and may start a plan
test("an act that kept a rule is shown as fully as one that broke it, and nothing says it is a finding against anyone", () => {
  const { says } = judgedAs({ norms: [norm("compliant")] });
  for (const key of [
    codeWord("determinations", "compliant"),
    codeWord("determinations", "aligns"),
    "screen.matter.asks",
    "screen.matter.did",
    "screen.matter.binds",
    "screen.matter.act-shown-by",
  ])
    assert.ok(says(key), key);
  assert.ok(!says("screen.matter.published-form"));
});

// canon:nh6ewp — The published form of an obligation-against-act finding
test("a broken rule stands in its published form, with a cause that nothing shows said to be not established", () => {
  const { says, acts } = judgedAs();
  for (const part of ["criteria", "condition", "cause-not-established", "effect", "recommendation"])
    assert.ok(says(`screen.matter.${part}`), part);
  assert.ok(says(codeWord("determinations", "none_recorded")));
  assert.deepEqual(
    acts.filter((name) => name !== "expunge_from_determinations"),
    [],
  );
});

// canon:c4nwjv — A determination names one act and one or more norms, with an outcome for each norm
test("each rule has its own outcome, and that they differ is said", () => {
  const { says, keys } = judgedAs({ norms: [norm("noncompliant"), norm("compliant", { norm: "STD-2" })] });
  assert.ok(says("screen.matter.outcomes-differ"));
  assert.equal(keys.filter((key) => key === "screen.matter.outcome-is").length, 2);
});

// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed, or a norm it names didn't apply
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
test("one that something moved under reads undetermined with why, and can be looked at again", () => {
  const { says, acts } = judgedAs({
    standing: { is: "undetermined", because: ["check_void"] },
    norms: [norm("undetermined", { determined: "noncompliant" })],
  });
  assert.ok(says(codeWord("determinations", "check_void")) && says("screen.matter.found-before"));
  assert.ok(!says("screen.matter.published-form"));
  assert.ok(acts.includes("reevaluate_determination"));
});

test("one that a later one replaced says so, and is offered neither another look nor another in its place", () => {
  const { says, acts } = judgedAs({ standing: { is: "superseded", by: "DETR-2" }, stirred: ["flagged"] });
  assert.ok(says("screen.matter.superseded") && !says("screen.matter.replace"));
  assert.ok(!acts.includes("reevaluate_determination"));
});

test("whoever takes no part in its project is offered nothing", () => {
  assert.deepEqual(judgedAs({ stirred: ["flagged"] }, []).acts, []);
});

/** Matter where a determination is made for the project. */
const making = (memory: object, readings: object) =>
  drawn(matter, {
    subject: "new",
    within: "PROJ-1",
    memory,
    readings: {
      own: yes(OWN),
      court: yes({ tell: true, told: [] }),
      comparisons: yes({ given: [], each: [] }),
      ...readings,
    },
  });

// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("that there is no finding to rest on is said only once every list was read", () => {
  const none = yes({ given: { cases: [], items: [], next: null }, each: [] });
  assert.ok(making({}, { published: none, prepared: none, imported: none }).says("screen.matter.no-finding"));
  const unread = making({}, { published: none, prepared: none, imported: NO("arguments_malformed") });
  assert.ok(!unread.says("screen.matter.no-finding") && unread.says("screen.project.choices-unread"));
});

// canon:6skcb0 — Each team's administrator chooses whether members are told that a court order can still require material to be shown
test("a member's first determination is told what a court can reach", () => {
  const { says, acts } = making({}, {});
  assert.ok(says("screen.setup.court-says") && acts.includes("determine"));
});

// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
test("one recorded in another's place begins with its facts, and with no outcome", () => {
  const whole1 = { judged: determination(), things: { read: () => ({ is: "waiting" }) } };
  const begun = inItsPlace(whole1 as never);
  assert.deepEqual(
    begun.rules.map(({ outcome, portion, rows }) => [outcome, portion, rows.length]),
    [[null, "7.2", 1]],
  );
  assert.equal(begun.rested.length, 2);
});
