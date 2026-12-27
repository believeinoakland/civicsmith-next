// What Matter says and offers, drawn from given readings. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import * as review from "@civicsmith/intake-review";
import * as text from "@civicsmith/intake-text";
import * as authority from "@civicsmith/kernel-authority";
import * as instance from "@civicsmith/kernel-instance";
import * as breaches from "@civicsmith/slice-breach-effects";
import * as preparation from "@civicsmith/slice-case-preparation";
import * as content from "@civicsmith/slice-content";
import * as acts from "@civicsmith/slice-determinations";
import * as pursued from "@civicsmith/slice-escalation";
import * as find from "@civicsmith/slice-find";
import * as imported from "@civicsmith/slice-import";
import * as answers from "@civicsmith/slice-norm-answers";
import * as publicRead from "@civicsmith/slice-public-read";
import * as reading from "@civicsmith/slice-question-reading";
import * as analysis from "@civicsmith/substrate-analysis";
import * as entities from "@civicsmith/substrate-entities";
import * as binding from "@civicsmith/substrate-norm-binding";
import * as norms from "@civicsmith/substrate-norms";
import * as organisations from "@civicsmith/substrate-organisations";
import * as time from "@civicsmith/substrate-time";
import { misnamed } from "@civicsmith/ui-shell";
import { inItsPlace } from "../src/again.ts";
import { emptyRow, type Making, NOTHING_YET, namedByRules } from "../src/making-seen.ts";
import { matter } from "../src/matter.ts";
import { alsoKnown, keepingOpened, type Memory, namedByJudged } from "../src/matter-seen.ts";
import { OPS } from "../src/ops.ts";
import { drawn, foldedUnder, whole } from "./drawn.ts";
import { AT, determination, laid, NO, NO_HARM, none, norm, OWN, question, SAYS, shows, yes } from "./given.ts";

const HARM = yes({ given: NO_HARM, each: [] });
/** Matter on a determination as it stands with this changed. */
const matterOn = (change: object = {}, own: object = OWN, memory: object = {}, harm = HARM, more: object = {}) =>
  drawn(matter, {
    subject: "DETR-1",
    memory,
    readings: {
      own: yes(own),
      court: yes({ tell: false, told: [] }),
      judged: whole({ determination: determination(change) }, namedByJudged([])),
      harm,
      ...more,
    },
  });
const times = (text: string, words: string): number => text.split(words).length - 1;
const OUTCOMES = ["followed", "not_followed", "asked_nothing", "undetermined", "no_measure"] as const;
/** Each outcome's own word that a text has. */
const worded = (text: string) => OUTCOMES.filter((one) => text.includes(`"${codeWord("rule-questions", one)}"`));

// canon:rzqj80 — Every use of another package names an item of its contract
test("each op is named as its owner names it", () => {
  const all = {
    ...review,
    ...authority,
    ...instance,
    ...preparation,
    ...content,
    ...acts,
    ...pursued,
    ...find,
    ...imported,
    ...answers,
    ...breaches,
    ...organisations,
    ...text,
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

// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
// canon:7kx8wp — A compliant determination is recorded with the same care as a noncompliant one, and may start a plan
test("whatever the evidence shows, the statement stands as it was given, with no outcome beside it but its own", () => {
  for (const reads of OUTCOMES) {
    const { text, keys } = matterOn({ norms: [norm(reads)] });
    assert.ok(text.includes(SAYS), reads);
    assert.deepEqual(worded(text), [reads]);
    assert.equal(keys.includes("screen.matter.because-missing"), reads === "undetermined", reads);
    assert.equal(keys.filter((key) => key === "screen.matter.outcome-is").length, 1);
  }
});

// canon:qqqxdc — A norm without a published list gets no outcome: its words stand beside the facts
test("where no outcome is stated the page says why, what to do about it, and no outcome", () => {
  const codes = ["no_list", "other_wording", "other_citation", "other_body", "words_unread", "overridden"] as const;
  for (const code of codes) {
    const { text, says } = matterOn({ norms: [none(code)] });
    assert.ok(says(codeWord("norm-answers", code)) && says("screen.matter.none-stated"), code);
    assert.deepEqual([worded(text), text.includes(SAYS)], [[], false], code);
  }
  assert.ok(matterOn({ norms: [none("no_list")] }).says("screen.matter.set-beside-done"));
});

// canon:m3nb22 — A count is a disclosure
test("of a rule whose answers are withheld the page tells no outcome, no reading and no history, nor which question is concerned", () => {
  const had = [{ outcome: "not_followed", list: null, from: AT, until: AT, moved: "answer", by: [] }];
  const asked = [{ needs: { question: "amount" }, question: "INQ-2" }];
  const withheldAt = (nth: number) =>
    matterOn({
      norms: [
        none("withheld", {
          withheld: true,
          had,
          asked,
          answers: [0, 1].map((at) =>
            question(at === nth ? null : "yes", { question: `q${at}`, withheld: at === nth, laid: [laid(`L-${at}`)] }),
          ),
        }),
      ],
    });
  const { text, says } = withheldAt(0);
  assert.ok(says("screen.matter.questions"));
  assert.deepEqual(worded(text), []);
  for (const told of [
    "screen.matter.reads-",
    "outcomes-had",
    "72000",
    "not_followed",
    "screen.matter.asked-for-it",
    "INQ-2",
  ])
    assert.ok(!text.includes(told), told);
  assert.equal(withheldAt(1).text, text);
  // Where an outcome is told all the same, something less is kept back, and it is said once.
  const less = matterOn({ norms: [norm("followed", { withheld: true, answers: [question("yes", { laid: [] })] })] });
  assert.equal(times(less.text, "screen.matter.more-withheld"), 1);
  assert.ok(less.text.includes(SAYS) && !less.says("screen.matter.nothing-laid"));
  // Harm recorded under the withheld rule would tell that it wasn't followed: beside another rule nothing differs by it.
  const beside = (parts: readonly object[]) =>
    matterOn(
      { norms: [norm("not_followed"), none("withheld", { norm: "STD-2", withheld: true })], withheld: true },
      OWN,
      {},
      yes({
        given: { ...NO_HARM, parts, addressed: parts.length === 0 ? "none_recorded" : "not_addressed" },
        each: [],
      }),
    );
  assert.ok(beside([]).says("screen.matter.effect"));
  assert.equal(beside([{ norm: "STD-2", portion: "7.2" }]).text, beside([]).text);
  assert.ok(!beside([{ norm: "STD-1", portion: "7.2" }]).says(codeWord("breach-effects", "none_recorded")));
});

// canon:fgqh1e — A norm that changed since a member last looked is marked beside it, though the determination still holds
test("a rule that came to read otherwise while the page stood open says so, and not after the member's own act", async () => {
  let memory: Partial<Memory> = {};
  const asked: string[] = [];
  const isRead = (norms: readonly object[]) => ({ determination: determination({ norms }) });
  keepingOpened({
    window: { location: { pathname: "/app/matter/DETR-1" } },
    remember: (some: Partial<Memory>) => {
      memory = { ...memory, ...some };
    },
    ask: async (ask: { readonly request: { readonly op: string } }) => {
      asked.push(ask.request.op);
      return yes(isRead([norm("undetermined")]));
    },
  } as never);
  await new Promise((resolve) => setImmediate(resolve));
  assert.deepEqual(asked, ["read_determination"]);
  const readAs = (reads: string) => whole(isRead([norm(reads)]), namedByJudged([]));
  const isTold = (judged: ReturnType<typeof readAs>, known: object) =>
    matterOn({}, OWN, known, HARM, { judged }).says("screen.matter.changed-while-open");
  assert.deepEqual([isTold(readAs("undetermined"), memory), isTold(readAs("followed"), memory)], [false, true]);
  // After an act of their own the page is drawn once as it was before it, and then anew.
  const drawnNow = readAs("undetermined");
  const view = { address: { subject: "DETR-1" }, memory: { whole: [], ...memory }, readings: { judged: drawnNow } };
  const now = { opened: alsoKnown(view as never, { norms: [norm("followed")] } as never) };
  assert.deepEqual(
    [drawnNow, readAs("followed"), readAs("not_followed"), readAs("undetermined")].map((one) => isTold(one, now)),
    [false, false, true, true],
  );
});

// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
// canon:n6hchy — Reaching a determination: the evidence answers the norm's questions, and the outcome follows, norm by norm
test("no act, field or choice of the page or of its form takes an outcome, a yes or a no", () => {
  const RULE = {
    key: "r0",
    norm: "STD-1",
    shown: { is: "text", text: "the lease" },
    texts: [],
    portion: "7.2",
    rows: [emptyRow("r0-0")],
    found: [],
  };
  const form = {
    ...NOTHING_YET,
    office: { id: "ENT-1", shown: RULE.shown },
    event: { id: "EVT-1", shown: RULE.shown },
    rules: [RULE],
  };
  const again = { ...form, inPlaceOf: "DETR-1", project: "PROJ-1" };
  const pages = [
    matterOn({ norms: [norm("not_followed"), none("no_list")], stirred: ["outcome_moved"] }),
    matterOn({}, OWN, { causing: { by: [], looking: null } }),
    matterOn({}, OWN, { making: again }),
    making({ making: form }, {}),
  ];
  const TAKEN = [...OUTCOMES, "compliant", "noncompliant", "unclear", "yes", "no", "aligns", "diverges", "open"];
  for (const { fields } of pages) {
    assert.ok(fields.length > 0);
    for (const { name, takes } of fields) {
      assert.ok(!/outcome|reading|verdict/.test(name), name);
      for (const one of TAKEN) assert.ok(!JSON.stringify(takes).includes(`"value":"${one}"`), `${name} takes ${one}`);
      assert.ok(!/rule-questions\.|reads-(yes|no)/.test(JSON.stringify(takes)), name);
    }
  }
  assert.deepEqual([...new Set(pages.flatMap(({ acts }) => acts))].sort(), [
    "ask_for_comparison",
    "begin_determination",
    "expunge_from_determinations",
    "reevaluate_determination",
    "state_cause",
    "supersede_determination",
  ]);
});

// canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
test("while a finding fell each rule reads undetermined, and the statement stands only in the layer of what the documents show", () => {
  const { says, acts, text } = matterOn({
    standing: { is: "undetermined", because: ["check_void"] },
    norms: [norm("not_followed", { reads: "undetermined" })],
  });
  assert.ok(says(codeWord("determinations", "check_void")) && says("screen.matter.since-fell"));
  const layer = foldedUnder(text, "screen.matter.meanwhile");
  assert.equal(layer.length, 1);
  assert.deepEqual([times(text, SAYS), times(layer.join(), SAYS)], [1, 1]);
  assert.deepEqual(worded(text), ["undetermined"]);
  assert.ok(!says("screen.matter.published-form") && !says("screen.matter.why-it-happened"));
  assert.ok(acts.includes("reevaluate_determination"));
});

// canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
// canon:k1g17w — A determination reads each norm it names as in force at the date of the act
test("the form says how a rule reads by what was laid already, but not in the place of one whose finding fell, and that one overridden that day can't be named", () => {
  const shown = { is: "text", text: "the lease" };
  const rule = { key: "r0", norm: "STD-1", shown, texts: [], portion: "7.2", rows: [], found: [] };
  const made = {
    ...NOTHING_YET,
    project: "PROJ-1",
    office: { id: "ENT-1", shown },
    event: { id: "EVT-1", shown },
    rules: [rule],
  } as unknown as Making;
  const formOn = (standing: object, answers: object) =>
    matterOn({ standing }, OWN, { making: { ...made, inPlaceOf: "DETR-1" } }, HARM, {
      parts: whole([{ id: "STD-1" }], namedByRules(made, "PROJ-1"), answers),
    });
  const [live, fallen] = [{ is: "live" }, { is: "undetermined", because: ["check_void"] }];
  assert.deepEqual(worded(formOn(live, norm("followed")).text), ["not_followed", "followed"].sort());
  assert.deepEqual(worded(formOn(fallen, norm("followed")).text), ["undetermined"]);
  assert.ok(!formOn(live, norm("followed")).says("screen.matter.overridden-then"));
  const over = { answer: "overridden", reason: { overriddenBy: { norm: "STD-2", path: "1" } }, version: null };
  assert.ok(formOn(live, norm("followed", { inForce: over })).says("screen.matter.overridden-then"));
});

// canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
test("a declared benchmark reads undetermined and compared only, with its difference in the statement alone", () => {
  const { says, text } = matterOn({
    norms: [
      norm("undetermined", {
        shows: shows("undetermined", { compares: "not_as_it_asks" }),
        binds: { answer: "benchmark", restsOn: [{ benchmark: "NBF-1" }], removed: [] },
      }),
    ],
  });
  assert.ok(says("screen.matter.because-missing") && says("screen.matter.compared-only"));
  assert.ok(text.includes(SAYS) && !text.includes(codeWord("rule-questions", "not_as_it_asks")));
  assert.ok(says("screen.matter.criteria-compared") && !says("screen.matter.criteria"));
});

// canon:nh6ewp — The published form of an obligation-against-act finding
test("why it happened is asked and told only while a rule wasn't followed, and what was said of it can still be removed", () => {
  const { says, acts } = matterOn();
  for (const part of ["criteria", "condition", "cause-not-established", "effect", "say-cause"])
    assert.ok(says(`screen.matter.${part}`), part);
  assert.ok(says(codeWord("breach-effects", "none_recorded")) && !acts.includes("expunge_from_determinations"));
  assert.ok(!matterOn({ norms: [norm("not_followed", { says: null })] }).says("screen.matter.why-it-happened"));
  const later = matterOn({ norms: [norm("followed")], causesSaid: ["act-1"] });
  assert.ok(!later.says("screen.matter.why-it-happened") && !later.says("screen.matter.published-form"));
  assert.ok(later.says("screen.matter.cause-said-before") && later.acts.includes("expunge_from_determinations"));
});

test("one that a later one replaced says so, and is offered neither another look nor another in its place", () => {
  const { says, acts } = matterOn({ standing: { is: "superseded", by: "DETR-2" }, stirred: ["flagged"] });
  assert.ok(says("screen.matter.superseded") && !says("screen.matter.replace"));
  assert.deepEqual(acts, []);
});

test("whoever takes no part in its project is offered nothing", () => {
  assert.deepEqual(matterOn({ stirred: ["flagged"], causesSaid: ["act-1"] }, []).acts, []);
});

/** Matter where an act is set beside its rules for the project. */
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
  assert.ok(says("screen.setup.court-says") && acts.includes("begin_determination"));
});

// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
test("one recorded in another's place begins with its facts, and with no note of the earlier one", () => {
  const whole1 = { judged: determination({ norms: [none("no_list")] }), things: { read: () => ({ is: "waiting" }) } };
  const begun = inItsPlace(whole1 as never);
  assert.deepEqual(
    begun.rules.map(({ portion, rows }) => [portion, rows.map((row) => Object.keys(row).sort())]),
    [["7.2", [["calculation", "did", "how", "key", "requires"]]]],
  );
  assert.equal(begun.rested.length, 2);
});
