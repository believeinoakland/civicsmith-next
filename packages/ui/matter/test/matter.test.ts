// What Matter says and offers, drawn from given readings. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import * as review from "@civicsmith/intake-review";
import * as text from "@civicsmith/intake-text";
import * as authority from "@civicsmith/kernel-authority";
import * as instance from "@civicsmith/kernel-instance";
import * as actions from "@civicsmith/slice-action";
import * as actionDates from "@civicsmith/slice-action-dates";
import * as breaches from "@civicsmith/slice-breach-effects";
import * as preparation from "@civicsmith/slice-case-preparation";
import * as content from "@civicsmith/slice-content";
import * as acts from "@civicsmith/slice-determinations";
import * as pursued from "@civicsmith/slice-escalation";
import * as find from "@civicsmith/slice-find";
import * as imported from "@civicsmith/slice-import";
import * as inquiry from "@civicsmith/slice-inquiry";
import * as answers from "@civicsmith/slice-norm-answers";
import * as replies from "@civicsmith/slice-plan-replies";
import * as plansOf from "@civicsmith/slice-plans";
import * as stances from "@civicsmith/slice-project-stances";
import * as publicRead from "@civicsmith/slice-public-read";
import * as reading from "@civicsmith/slice-question-reading";
import * as successes from "@civicsmith/slice-success-records";
import * as analysis from "@civicsmith/substrate-analysis";
import * as entities from "@civicsmith/substrate-entities";
import * as money from "@civicsmith/substrate-money";
import * as binding from "@civicsmith/substrate-norm-binding";
import * as norms from "@civicsmith/substrate-norms";
import * as duties from "@civicsmith/substrate-obligations";
import * as organisations from "@civicsmith/substrate-organisations";
import * as time from "@civicsmith/substrate-time";
import { misnamed } from "@civicsmith/ui-shell";
import { inItsPlace } from "../src/again.ts";
import { daysOf } from "../src/dates.ts";
import type { Open } from "../src/laying-seen.ts";
import {
  emptyRow,
  type Making,
  NOTHING_YET,
  namedByComparisons,
  namedByEvents,
  namedByRules,
} from "../src/making-seen.ts";
import { matter } from "../src/matter.ts";
import { alsoKnown, keepingOpened, type Memory, namedByHarm, namedByJudged } from "../src/matter-seen.ts";
import { OPS } from "../src/ops.ts";
import { namedByEscalation } from "../src/pursued-seen.ts";
import { namedBySuccess } from "../src/successes-seen.ts";
import { namedByFacts, namedByLater } from "../src/telling-seen.ts";
import { drawn, foldedUnder, givenTo, whole } from "./drawn.ts";
import {
  AT,
  CASES,
  carried,
  cure,
  determination,
  escalation,
  FORM,
  facts,
  HAD_ONCE,
  harm,
  laid,
  look,
  moneyFact,
  NO,
  NO_HARM,
  none,
  norm,
  OWN,
  PART,
  part,
  pursuedNorm,
  question,
  read,
  SAYS,
  shows,
  success,
  UNDONE,
  yes,
} from "./given.ts";

const HARM = yes({ given: NO_HARM, each: [] });
/** Matter on a determination as it stands with this changed. */
const matterOn = (
  change: object = {},
  own: object = OWN,
  memory: object = {},
  harm = HARM,
  more: object = {},
  remember: (change: object) => void = () => {},
) =>
  drawn(matter, {
    subject: "DETR-1",
    memory,
    remember,
    readings: {
      own: yes(own),
      court: yes({ tell: false, told: [] }),
      judged: whole({ determination: determination(change) }, namedByJudged([])),
      harm,
      ...more,
    },
  });
/** A form of the rule's question as it is open, with this changed. */
const opened = (change: object) =>
  ({
    nth: 0,
    looking: null,
    place: "question STD-1 7.2 amount",
    of: PAIR,
    question: "amount",
    ...change,
  }) as unknown as Open;
const PAIR = { project: "PROJ-1", event: "EVT-1", office: "ENT-1", norm: "STD-1", portion: "7.2" };
const words = (text: string) => ({ document: "INFO-2", address: "c2", shown: { is: "text", text } });
const PAPER = {
  document: "INFO-2",
  shown: { is: "text", text: "the notice" },
  as: "minutes",
  marks: [],
  dated: null,
  isKept: false,
};
/** The form for a passage, with its document, its kind and its words chosen. */
const passage = (form: object, change: object = {}) =>
  opened({
    does: "lay",
    lays: "passage",
    isMended: false,
    form: { ...FORM, ...form },
    paper: PAPER,
    shows: words("the vote"),
    day: null,
    votes: { inFavor: null, against: null, present: null },
    ...change,
  });
/** What one act or press of Matter is given while a form is open, and what the screen then keeps. */
const pressed = (open: Open | null, change: object, name: string) => {
  const kept: Partial<Memory>[] = [];
  const { view } = drawn(matter, {
    subject: "DETR-1",
    memory: { open },
    remember: (some) => kept.push(some),
    readings: {
      own: yes(OWN),
      court: yes({ tell: false, told: [] }),
      judged: whole({ determination: determination(change) }, namedByJudged([])),
    },
  });
  const options = givenTo<{
    readonly does: () => void;
    readonly args: (given: object) => { readonly missing?: string; readonly lays?: object; readonly drafted?: object };
    readonly then: (answer: object) => void;
    readonly refused?: (refusal: object) => void;
  }>(view, name);
  return { kept, options };
};
/** The field that asks which kind of document it is, and what the screen keeps once one is chosen. */
const chosenKind = (open: Open, change: object, kind: string) => {
  const kept: Partial<Memory>[] = [];
  const { fields } = matterOn(change, OWN, { open }, HARM, {}, (some) => kept.push(some));
  const field = fields.find(({ name }) => name === `kind-${open.nth}`) as unknown as {
    readonly atOnce: { readonly stands: string; readonly choose: (value: string) => void };
  };
  field.atOnce.choose(kind);
  return { kept, field };
};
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
    ...inquiry,
    ...answers,
    ...actions,
    ...actionDates,
    ...breaches,
    ...organisations,
    ...text,
    ...publicRead,
    ...replies,
    ...plansOf,
    ...stances,
    ...reading,
    ...analysis,
    ...successes,
    ...money,
    ...entities,
    ...binding,
    ...norms,
    ...duties,
    ...time,
  };
  assert.deepEqual(misnamed(OPS, all as never), []);
});

// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
// canon:7kx8wp — A compliant determination is recorded with the same care as a noncompliant one, and may start a plan
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
test("whatever the evidence shows, the statement stands as it was given, with no outcome beside it but its own and its part", () => {
  const spoken = (text: string) => times(text, PART.speaksOf);
  for (const reads of OUTCOMES) {
    const { text, keys } = matterOn({ norms: [norm(reads)] });
    assert.ok(text.includes(SAYS), reads);
    assert.deepEqual(worded(text), [reads]);
    assert.equal(keys.includes("screen.matter.because-missing"), reads === "undetermined", reads);
    assert.equal(keys.filter((key) => key === "screen.matter.outcome-is").length, 1);
    // The line at the top has no room for the part and for what wasn't looked at, and gives no outcome.
    assert.ok(keys.includes("screen.matter.an-outcome"), reads);
    assert.equal(spoken(text), 1);
    assert.ok(text.includes(PART.notLookedAt.join("; ")), reads);
    // One that it had before is told on its own part, whatever the part is now.
    const was = [{ ...HAD_ONCE, outcome: reads, part: null }, HAD_ONCE];
    const then = matterOn({ norms: [norm(reads, { shows: { ...shows(reads), part: null }, had: was })] });
    assert.deepEqual([spoken(then.text), times(then.text, "screen.matter.speaks-of-all")], [1, 2]);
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

// canon:k1g17w — A determination reads each norm it names as in force at the date of the act
// canon:exh7c2 — Every world date-time is held with its precision and its zone
test("the days that an outcome goes by stand with it where the event gives others, and that it goes by none is said of the act", () => {
  const ZONE = "America/Los_Angeles";
  const at = (days: object | null, change: object = {}, more: object = {}) =>
    matterOn({ norms: [norm("not_followed", { dated: { zone: ZONE, days }, ...change })], ...more });
  const told = ({ keys }: { readonly keys: readonly string[] }) =>
    keys
      .filter((key) => /goes-by-days?(-alone)?$|act-(undated|canceled)$/.test(key))
      .map((key) => key.split(".").at(-1));
  assert.deepEqual(told(at({ first: "2024-03-12", last: "2024-03-12" })), []);
  const before = at({ first: "2024-03-11", last: "2024-03-11" });
  assert.deepEqual(told(before), ["goes-by-day"]);
  assert.ok(before.text.includes("2024-03-11") && before.text.includes(ZONE));
  assert.deepEqual(told(at({ first: "2024-03-12", last: "2024-03-14" })), ["goes-by-days"]);
  // Where the event gives no day, nothing is said of another.
  const of = (event: string) => ({ act: { ...determination().act, event } });
  const undated = of("EVT-2");
  assert.deepEqual(told(at({ first: "2024-03-12", last: "2024-03-12" }, {}, undated)), ["goes-by-day-alone"]);
  // A time held in UTC, of an evening there, tells no day of the place, so none is said to be another.
  const evening = at({ first: "2024-03-12", last: "2024-03-12" }, {}, of("EVT-3"));
  assert.deepEqual(told(evening), ["goes-by-day-alone"]);
  assert.ok(evening.text.includes("2024-03-13T02:00:00Z"));
  assert.deepEqual(told(at(null)), ["act-undated"]);
  assert.deepEqual(told(at(null, {}, of("EVT-4"))), ["act-canceled"]);
  // While one rule goes by a day, the act isn't said to have none.
  const [one, other] = [{ first: "2024-03-12", last: "2024-03-12" }, null].map((days, n) =>
    norm("undetermined", { norm: `STD-${n + 1}`, dated: { zone: ZONE, days } }),
  );
  assert.deepEqual(told(matterOn({ norms: [one, other] })), []);
  assert.deepEqual(told(at(null, { withheld: true })), []);
  // An outcome that isn't given has no days beside it, and while a finding fell they stand in its layer.
  assert.deepEqual(told(at({ first: "2024-03-11", last: "2024-03-11" }, { says: null })), []);
  const fell = at({ first: "2024-03-11", last: "2024-03-11" }, {}, { standing: { is: "undetermined", because: [] } });
  assert.ok(foldedUnder(fell.text, "screen.matter.meanwhile").some((one) => one.includes("goes-by-day")));
  assert.deepEqual(
    ["2024", "2024-02", "2024-03-10/2024-03-11", "2024-03-10/.."].map((date) => daysOf(date)),
    [
      { first: "2024-01-01", last: "2024-12-31" },
      { first: "2024-02-01", last: "2024-02-29" },
      { first: "2024-03-10", last: "2024-03-11" },
      null,
    ],
  );
});

// canon:m3nb22 — A count is a disclosure
test("of a rule whose answers are withheld the page tells no outcome, no reading and no history, nor which question is concerned", () => {
  const had = [HAD_ONCE];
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
  assert.equal(beside([part({ norm: "STD-2" })]).text, beside([]).text);
  assert.ok(!beside([part()]).says(codeWord("breach-effects", "none_recorded")));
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
    matterOn({}, OWN, { causing: { nth: 0, by: [], looking: null } }),
    matterOn({}, OWN, { making: again }),
    making({ making: form }, {}),
    matterOn({}, OWN, { open: passage({ votes: "counts" }) }),
    matterOn({}, OWN, {
      open: opened({
        does: "leave",
        what: { document: "INFO-1" },
        shown: RULE.shown,
        documents: ["INFO-1"],
        why: null,
        shownBy: [],
      }),
    }),
    matterOn({ norms: [norm("followed", { answers: [question("yes", { sums: [SUM] })] })] }, OWN, {
      open: opened({ does: "sums", document: "INFO-2" }),
    }),
    matterOn({ norms: [norm("undetermined")] }, OWN, {
      open: opened({
        does: "ask",
        place: 'missing STD-1 7.2 {"question":"amount"}',
        needs: { question: "amount" },
        by: "new",
      }),
    }),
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
    "ask_for_missing",
    "begin_determination",
    "expunge_from_determinations",
    "lay",
    "leave_out",
    "reevaluate_determination",
    "say_of_sums",
    "state_cause",
    "supersede_determination",
  ]);
});

const SUM = { document: "INFO-2", sum: "+4000 USD", read: "$4,000", said: null, by: null, at: null };
const RECORD = {
  calls: "the approved minutes",
  listed: { document: "calendar", calls: "the calendar of meetings", holds: [], fromBody: false },
  each: { document: "minutes", calls: "the minutes", holds: [], fromBody: true },
  keeper: { document: "certificate", calls: "the clerk's certificate", holds: ["I certify"], fromBody: true },
  terms: [
    { term: "name", calls: "the contract", needed: true, most: 6, own: null },
    { term: "word", calls: "a waiver", needed: false, most: null, own: ["waiver"] },
  ],
};

// canon:0bwqpp — What a norm turns on is asked in one published list of questions, the same for everybody
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
test("the form for a question asks for what the list takes for it, and nothing more", () => {
  const at = (open: Open) => matterOn({}, OWN, { open });
  const asked = (open: Open) => {
    const { says } = at(open);
    return [
      "which-kind",
      "gives-day",
      "gives-in-favor",
      "gives-against",
      "gives-present",
      "shows-kind",
      "gives-date-if",
    ].filter((one) => says(`screen.matter.${one}`));
  };
  assert.deepEqual(asked(passage({ day: false })), ["which-kind", "gives-date-if"]);
  assert.deepEqual(asked(passage({ day: true })), ["which-kind", "gives-day", "gives-date-if"]);
  assert.deepEqual(asked(passage({ day: false, votes: "counts" })), [
    "which-kind",
    "gives-in-favor",
    "gives-against",
    "gives-date-if",
  ]);
  assert.ok(asked(passage({ votes: "counts_and_present" })).includes("gives-present"));
  assert.ok(asked(passage({ kinds: [{ ...FORM.kinds[0], holds: ["not to exceed"] }] })).includes("shows-kind"));
  const keeper = passage(
    { record: RECORD, day: true, votes: "counts" },
    { lays: "keeper", paper: { ...PAPER, as: "certificate" } },
  );
  assert.deepEqual(asked(keeper), ["shows-kind", "gives-date-if"]);
  // Nobody has said which kind a new document is until the member does, and without that nothing is sent.
  const { options } = pressed(passage({}, { paper: { ...PAPER, as: null } }), {}, "lay");
  assert.equal(options.args({}).missing, "screen.matter.kind-needed");
  // A search and a keeper's words are offered only where the list has a record, and nothing where no document answers.
  const keys = (form: object) =>
    ["lay", "look-through", "lay-keeper"].filter((one) =>
      matterOn({ norms: [norm("followed", { answers: [question("yes", { form: { ...FORM, ...form } })] })] }).says(
        `screen.matter.${one}`,
      ),
    );
  assert.deepEqual(
    [keys({}), keys({ record: RECORD }), keys({ takes: "judgment" })],
    [["lay"], ["lay", "look-through", "lay-keeper"], []],
  );
});

// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
test("a search of a record begins from the one that stands, with all that it holds, and a day that isn't held is told", () => {
  const form = { ...FORM, record: RECORD };
  const change = { norms: [norm("followed", { answers: [question("yes", { form, laid: [look("K-1")] })] })] };
  const { kept, options } = pressed(null, change, "look question STD-1 7.2 amount");
  options.does();
  const [open] = kept.flatMap((one) => (one.open ? [one.open] : []));
  assert.ok(open !== undefined);
  assert.deepEqual(pressed(open, change, "lay").options.args({}).lays, look("K-1").asLaid);
  const answer = { reads: null, sums: [], question: read("not_known", { missing: ["2024-03-19"] }) };
  const none = { notReadWhole: [], notChecked: [] };
  const tried = yes({ ...answer, ...none });
  // Each paper that wasn't read whole is named, and no other; and so is each that a machine read and nobody checked.
  const NAMES = ["Rent adjustment notice, March 12, 2024", "Coliseum lease, 2004"];
  for (const [which, key] of [
    ["notReadWhole", "screen.matter.not-read-whole"],
    ["notChecked", "screen.matter.not-checked"],
  ] as const) {
    const named = (papers: readonly string[]) => {
      const { text } = matterOn(change, OWN, { open }, HARM, { tried: yes({ ...answer, ...none, [which]: papers }) });
      return [times(text, key), ...NAMES.map((name) => times(text, name))];
    };
    const [all, lacking] = [named([]), named(["INFO-2"])];
    assert.deepEqual([all[0], lacking[0], lacking[2]], [0, 1, all[2]]);
    assert.ok((lacking[1] ?? 0) > (all[1] ?? 0));
  }
  const { says, text } = matterOn(change, OWN, { open }, HARM, { tried });
  assert.ok(says("screen.matter.not-held") && text.includes("2024-03-19") && text.includes("2024-03-05"));
  // Of a long one the names are read once the form is open, and stand there then.
  assert.ok(kept.some(({ whole }) => whole?.includes("papers K-1")));
  assert.ok(open.does === "look");
  const unread = open.held.map(({ day, paper }) => ({ day, paper: { ...paper, shown: words("NOT READ YET").shown } }));
  const unnamed = { ...open, held: unread } as unknown as Open;
  assert.ok(!matterOn(change, OWN, { open: unnamed }).text.includes("NOT READ YET"));
  // One that was left out for a wrong paper gives another search all it held, of which that paper can be taken out.
  const why = { act: "a1", words: "One paper is of another body.", gone: null, drafted: null };
  const left = {
    what: { laid: look("K-1") },
    why: "other_kind",
    checked: true,
    says: why,
    shownBy: [],
    by: "dev",
    at: AT,
  };
  const after = { norms: [norm("followed", { answers: [question("yes", { form, laid: [], leftOut: [left] })] })] };
  const again = pressed(null, after, "from K-1");
  again.options.does();
  const [other] = again.kept.flatMap((one) => (one.open?.does === "look" ? [one.open] : []));
  assert.ok(other !== undefined);
  assert.deepEqual(pressed(other, after, "lay").options.args({}).lays, look("K-1").asLaid);
  assert.ok(![...other.listed, ...other.held.map(({ paper }) => paper)].some(({ isKept }) => isKept));
  assert.deepEqual(other.keptTerms, []);
});

// canon:y353p0 — Alive means live: what changes shows promptly, unless the update would disrupt the member
test("a form stays where it was opened though what it was opened for is missing no more, or is withheld", () => {
  const place = 'missing STD-1 7.2 {"question":"amount"}';
  const asking = opened({ does: "ask", place, needs: { question: "amount" }, by: "new" });
  const forms = [asking, passage({}, { place })].map((open) =>
    [norm("undetermined"), norm("followed"), none("withheld", { withheld: true })].map(
      (one) =>
        matterOn({ norms: [one] }, OWN, { open }).keys.filter((key) => key === "screen.matter.close-form").length,
    ),
  );
  assert.deepEqual(forms, [
    [1, 1, 1],
    [1, 1, 1],
  ]);
  // Of a question that folds it stands beneath it, and not in what folds.
  const { text } = matterOn({ norms: [norm("followed")] }, OWN, { open: passage({}) });
  // Nor in the layer of a rule whose finding fell meanwhile.
  const fell = { norms: [norm("undetermined")], standing: { is: "undetermined", because: [] } };
  for (const open of [passage({}), passage({}, { place }), asking]) {
    const { text, keys } = matterOn(fell, OWN, { open });
    assert.equal(keys.filter((key) => key === "screen.matter.close-form").length, 1);
    assert.ok(!foldedUnder(text, "screen.matter.meanwhile").some((one) => one.includes("screen.matter.close-form")));
  }
  assert.ok(!foldedUnder(text, "screen.matter.question-reads").some((one) => one.includes("screen.matter.close-form")));
});

// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
test("a document in which the assistant found something is labeled so on the page, among the choices and once it is chosen", () => {
  const found = [{ norm: "STD-1", portion: "7.2", question: "amount", lays: laid("L-9").asLaid, drafted: null }];
  const labels = (machine: boolean, open: Open | null) =>
    matterOn(
      {
        norms: [norm("followed", { answers: [question("yes", { unread: ["INFO-2"] })] })],
        comparison: { proposal: "P-1", machine, found },
      },
      OWN,
      { open },
    ).keys.filter((key) => key === "screen.matter.comparison-found-says").length;
  assert.deepEqual(
    [
      labels(true, null),
      labels(true, passage({}, { paper: null, shows: null })),
      labels(true, passage({})),
      labels(false, passage({})),
    ],
    [1, 2, 2, 0],
  );
});

// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
test("what the assistant found is offered as its finding with no kind chosen, and is brought with its mark", () => {
  const lays = {
    ...laid("L-9").asLaid,
    of: { document: "INFO-2", as: "notice", marks: [{ document: "INFO-2", address: "c1" }], dated: null },
  };
  const drafted = { draft: "D-1", edited: false };
  const found = [{ norm: "STD-1", portion: "7.2", question: "amount", lays, drafted }];
  const change = {
    norms: [norm("undetermined", { answers: [question("not_known", { laid: [] })] })],
    comparison: { proposal: "P-1", machine: true, found },
  };
  const { says } = matterOn(change);
  assert.ok(says("screen.matter.lay-found") && says("screen.matter.found-not-counted"));
  const press = pressed(null, change, `found ${JSON.stringify(lays)}`);
  press.options.does();
  const [open] = press.kept.flatMap((one) => (one.open?.does === "lay" ? [one.open] : []));
  assert.ok(open?.paper != null);
  assert.deepEqual([open.paper.as, open.paper.marks, open.shows?.address], [null, [], "c2"]);
  assert.ok(matterOn(change, OWN, { open }).says("screen.matter.found-passage-as"));
  const as = (kind: string) => {
    const { kept, field } = chosenKind(open, change, kind);
    assert.equal(field.atOnce.stands, "");
    return kept.flatMap((one) => (one.open ? [one.open] : []))[0] as typeof open;
  };
  const sent = (made: Open) => {
    const given = pressed(made, change, "lay").options.args({});
    return [given.lays, given.drafted];
  };
  assert.deepEqual(sent(as("notice")), [lays, drafted]);
  assert.deepEqual(sent(as("minutes"))[1], { draft: "D-1", edited: true });
  const other = { document: "INFO-2", address: "c7", shown: open.paper.shown };
  assert.equal(sent({ ...as("notice"), shows: other })[1], null);
  // A search is its finding while a paper of it is left.
  const search = look("K-9").asLaid;
  const withLook = {
    ...change,
    norms: [
      norm("undetermined", { answers: [question("not_known", { laid: [], form: { ...FORM, record: RECORD } })] }),
    ],
    comparison: { proposal: "P-1", machine: true, found: [{ ...found[0], lays: search }] },
  };
  const begins = pressed(null, withLook, `found ${JSON.stringify(search)}`);
  begins.options.does();
  const [made] = begins.kept.flatMap((one) => (one.open?.does === "look" ? [one.open] : []));
  assert.ok(made !== undefined && matterOn(withLook, OWN, { open: made }).says("screen.matter.found-look"));
  const marked = (one: Open) => pressed(one, withLook, "lay").options.args({}).drafted;
  assert.deepEqual([marked(made), marked({ ...made, held: [] })], [drafted, { draft: "D-1", edited: true }]);
  const own = made.listed.map((paper) => ({ ...paper, document: "INFO-7" }));
  assert.equal(marked({ ...made, listed: own, held: [] }), null);
});

// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
test("what began as the assistant's finding keeps its mark when it is set right, gone on with, or begun again", () => {
  const drafted = { draft: "D-1", edited: false };
  const marks = (laidThere: object, form: object, name: string) =>
    [{ drafted }, {}].map((mark) => {
      const its = { ...laidThere, ...mark };
      const isLeft = name.startsWith("from");
      const left = {
        ...{ what: { laid: its }, why: "other_kind", checked: true, shownBy: [], by: "dev", at: AT },
        says: { act: "a1", words: "One paper is of another body.", gone: null, drafted: null },
      };
      const asked = question("yes", { form, laid: isLeft ? [] : [its], leftOut: isLeft ? [left] : [] });
      const change = { norms: [norm("followed", { answers: [asked] })] };
      const begun = pressed(null, change, name);
      begun.options.does();
      const [open] = begun.kept.flatMap((one) => (one.open ? [one.open] : []));
      assert.ok(open !== undefined);
      const made = open.does === "lay" ? ({ ...open, day: words("5 March 2024") } as unknown as Open) : open;
      const { says } = matterOn(change, OWN, { open: made });
      return [
        pressed(made, change, "lay").options.args({}).drafted,
        says("screen.matter.found-passage") || says("screen.matter.found-look"),
      ];
    });
  const searched = { ...FORM, record: RECORD };
  assert.deepEqual(marks(laid("L-1"), FORM, "mend L-1"), [
    [{ draft: "D-1", edited: true }, true],
    [null, false],
  ]);
  for (const name of ["go-on K-1", "look question STD-1 7.2 amount", "from K-1"])
    assert.deepEqual(marks(look("K-1"), searched, name), [
      [drafted, true],
      [null, false],
    ]);
});

test("a reason to leave something out tells what is looked for, and nothing read there of a rule that is withheld", () => {
  const kinds = [{ ...FORM.kinds[1], holds: ["rent adjustment"] }];
  const as = (why: string, rule: object) => {
    const open = opened({
      does: "leave",
      what: { laid: "L-1" },
      shown: words("the notice").shown,
      documents: ["INFO-2"],
      why,
      shownBy: [],
    });
    return matterOn({ norms: [rule] }, OWN, { open });
  };
  const answers = [
    question("yes", {
      form: { ...FORM, kinds },
      laid: [laid("L-1", { reads: { value: { words: "adopted" }, day: null } })],
    }),
  ];
  assert.ok(as("other_kind", norm("followed", { answers })).text.includes("rent adjustment"));
  assert.ok(as("says_nothing", norm("followed", { answers })).text.includes("adopted"));
  assert.ok(!as("says_nothing", none("withheld", { withheld: true, answers })).text.includes("adopted"));
  assert.ok(as("another_act", norm("followed", { answers })).says("screen.matter.leave-shows-act"));
  // Of a search one wrong paper is enough, so it isn't said that finding the words in one keeps it.
  const minutes = [{ ...FORM.kinds[0], holds: ["adjourned"] }];
  const searched = norm("followed", {
    answers: [question("yes", { form: { ...FORM, kinds: minutes, record: RECORD }, laid: [look("L-1")] })],
  });
  const { says } = as("other_kind", searched);
  assert.deepEqual(
    ["", "-each"].map((one) => says(`screen.matter.leave-looks${one}`)),
    [false, true],
  );
});

// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
test("before a passage is brought the form tells what would be read there, and no outcome, though the program gave one", () => {
  const tried = yes({
    outcome: "not_followed",
    norm: norm("not_followed"),
    reads: { value: { words: "adopted" }, day: null },
    question: read("no"),
    sums: [SUM],
    notReadWhole: [],
    notChecked: [],
  });
  const at = (change: object) => matterOn(change, OWN, { open: passage({}) }, HARM, { tried });
  const { says, text } = at({ norms: [norm("followed")] });
  for (const one of ["then-question", "leaves-sums", "then-stated"]) assert.ok(says(`screen.matter.${one}`), one);
  assert.ok(text.includes("adopted"));
  assert.deepEqual(worded(text), ["followed"]);
  // Of a rule that is withheld it doesn't say how the question would read either.
  assert.ok(!at({ norms: [none("withheld", { withheld: true })] }).text.includes("screen.matter.reads-"));
});

// canon:33xz5s — Every act has four beats: choose, see what it will refuse, author the reason, get a receipt
test("a refusal keeps what was chosen, and an answer closes the form", () => {
  const { kept, options } = pressed(passage({}), {}, "lay");
  options.refused?.({ code: "laid_already" });
  assert.equal(kept.length, 0);
  options.then({ written: { norm: norm("followed") } });
  assert.equal(kept.at(-1)?.open, null);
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
test("the form says how a rule reads by what was laid already, but not in the place of one whose finding fell, and that one overridden that day may not be", () => {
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
  assert.deepEqual(worded(formOn(live, norm("followed")).text), ["followed"]);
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

// canon:3va9ag — An office outside a body's policies, laws or adopted standards is recorded once, with the passage that shows it
// canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
test("a rule that the office stands outside of is said not to reach it and is set against it nowhere, though it was declared a benchmark; one that binds it as a part of another, or since it relied on it, binds", () => {
  const outside = { outside: { fact: "NBF-2", lines: [] } };
  const compares = { shows: shows("undetermined", { compares: "not_as_it_asks" }) };
  const apart = matterOn({
    norms: [
      norm("undetermined", {
        ...compares,
        binds: { answer: "benchmark", restsOn: [outside, { benchmark: "NBF-1" }], removed: [] },
      }),
    ],
  });
  assert.ok(apart.says("screen.matter.outside") && !apart.says("screen.matter.compared-only"));
  assert.ok(!apart.says("screen.matter.published-form"));
  for (const by of [{ partOf: { body: "ENT-9", lines: ["L1"], by: { issued: true } } }, { reliance: "NBF-3" }]) {
    const bound = matterOn({
      norms: [norm("not_followed", { binds: { answer: "binds", restsOn: [outside, by], removed: [] } })],
    });
    assert.ok(bound.says("screen.matter.binds") && !bound.says("screen.matter.outside"));
    assert.ok(bound.says("screen.matter.criteria"));
  }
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

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:d5kpaf — An expunging leaves a tombstone, never the content
test("a comparison set aside stands apart, still to be begun from, and those that name something gone can be removed", () => {
  const proposal = {
    ...{ project: "PROJ-1", event: "EVT-1", office: "ENT-1", norms: [], unanswered: [], removed: [], withheld: false },
  };
  const one = { id: "WORK-1", request: null, machine: true, by: "agent", at: AT, proposal };
  const aside = { by: "dev", at: AT, reason: "Another meeting." };
  const apart = making({}, { comparisonsAside: whole([{ ...one, aside }], namedByComparisons) });
  assert.ok(apart.says("screen.shell.aside-count") && apart.says("screen.matter.begin-from"));
  assert.ok(!apart.acts.includes("set_comparison_aside") && apart.says("screen.matter.compared-already"));
  assert.ok(!making({}, {}).says("screen.matter.compared-already"));
  // What couldn't be read, of the open ones or of those set aside, is told under the heading.
  for (const list of ["comparisons", "comparisonsAside"])
    assert.ok(making({}, { [list]: NO("arguments_malformed") }).says("screen.matter.compared-already"), list);
  assert.ok(apart.says("screen.matter.remove-gone-says") && apart.acts.includes("expunge_from_determinations"));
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

// ---- what came of it, and the escalation ----

const harmed = (parts: readonly object[], change: object = {}) => whole(harm(parts, change), namedByHarm);
/** What is read of an escalation, or of there being none. */
const pursuit = (
  of: object | null,
  {
    refusedFor = [],
    stands = of === null ? "neither" : "escalated",
    declines = [],
    history = [],
    back = NO,
    beside = [],
    actions = [],
  }: {
    readonly refusedFor?: readonly string[];
    readonly stands?: string;
    readonly declines?: readonly object[];
    readonly history?: readonly object[];
    readonly back?: object;
    /** What the stage it stands at asks for besides. */
    readonly beside?: readonly object[];
    /** The actions attached to it, as each is read. */
    readonly actions?: readonly object[];
  } = {},
) => ({
  whether: yes({ stands, declines }),
  before: yes({ refusedFor, facts: refusedFor.length === 0 ? facts : null }),
  escalations: yes({
    given: { items: of === null ? [] : [of], next: null },
    each:
      of === null
        ? []
        : [
            yes({ of: "it", is: readingOf(whole({ escalation: of }, namedByEscalation)) }),
            yes({ of: "history", is: { items: history, next: null } }),
            yes({ of: "left", is: { given: null, each: [] } }),
            yes({ of: "back", is: { given: null, each: [back] } }),
            yes({ of: "beside", is: { given: null, each: beside } }),
            yes({ of: "actions", is: { given: null, each: actions } }),
          ],
  }),
});
const readingOf = (reading: unknown): unknown => (reading as { readonly value: unknown }).value;
const FOLLOWED = codeWord("rule-questions", "followed");

test("an action attached to an escalation goes by its name and its kind", () => {
  const attached = {
    ...{ action: "ACTN-9", stage: "notification", by: "dev", at: AT, purpose: null, norms: [], office: null },
    ...{ why: { act: "ACT-1", words: "It asks for the vote.", gone: null }, states: [], dates: [] },
  };
  const on = (...actions: readonly object[]) =>
    matterOn({}, OWN, {}, HARM, pursuit(escalation({ attached: [attached] }), { actions }));
  const read = { action: "ACTN-9", name: { words: "Letter to the clerk" }, kind: "cure", label: "Cure demand" };
  const { text, says } = on(yes({ action: read }));
  assert.ok(text.includes("Letter to the clerk") && text.includes("Cure demand") && !says("screen.matter.an-action"));
  assert.ok(on(NO("failed")).says("screen.matter.an-action"));
});

// canon:jytemd — A member attaches a breach action to its escalation with a reason, only at stage 2, 5 or 7, and once
// canon:8fq4m4 — At stage 7 each attachment states one of five purposes and a pursued norm, and requests to the wrong office are refused
// canon:tnxf4b — The removal of cited material is never silent
test("an action is attached where the stage takes one, once nothing refuses it, beside who oversees the office", () => {
  const acting = (stage: string, attaching: object | null = null, judged: object = {}) =>
    matterOn(
      {},
      OWN,
      attaching === null ? {} : { attaching: { escalation: "ESCL-1", purpose: "", ...attaching } },
      HARM,
      {
        ...pursuit(escalation({ stage })),
        attach: yes({
          given: null,
          each: [
            yes({ items: [{ action: "ACTN-1", name: { words: "Notice on the rent" } }], next: null }),
            yes({
              given: { refusedFor: [], office: null, overseers: [], withheld: false, removed: [], ...judged },
              each: [],
            }),
          ],
        }),
      },
    );
  assert.ok(acting("notification").says("screen.matter.attach"));
  assert.ok(!acting("clock").says("screen.matter.attach") && acting("clock").says("screen.matter.start-letter"));
  const open = acting("notification", { action: "ACTN-1" });
  assert.ok(open.acts.includes("attach_action") && open.says("screen.matter.overseen-by-none"));
  const refused = acting("notification", { action: "ACTN-1" }, { refusedFor: ["not_the_office"] });
  assert.ok(refused.says("refusal.not_the_office.says") && !refused.acts.includes("attach_action"));
  const removed = [{ went: "passage", document: "INFO-9", on: "2026-10-01" }];
  assert.ok(acting("notification", { action: "ACTN-1" }, { removed }).says("screen.subject.removed-from-letter"));
  const last = (purpose: string) => acting("political_accountability", { action: "ACTN-1", purpose });
  assert.ok(last("").says("escalation.audit_request") && !last("").acts.includes("attach_action"));
  assert.ok(last("audit_request").acts.includes("attach_action"));
});

// canon:jd70fs — At stage 4 a member evaluates each response, with a reason, and evaluations are never edited
test("only the office's own replies are judged, each named, and none where nothing came back", () => {
  const at = { value: "2026-10-04", precision: "day", zone: "America/Los_Angeles" };
  const reply = { entry: "CORR-2", is: "received", saidBy: "addressee", stands: true, at, decided: null };
  const letters = yes({ items: [reply, { ...reply, entry: "CORR-3", saidBy: { other: "ENT-9" } }], next: null });
  const judging = (stage: string) =>
    matterOn(
      {},
      OWN,
      {},
      HARM,
      pursuit(escalation({ stage, unjudged: ["CORR-2"] }), { beside: stage === "clock" ? [] : [letters] }),
    );
  assert.ok(!judging("clock").acts.includes("evaluate_response"));
  const { fields, view } = judging("response_evaluation");
  const { any } = fields.find(({ name }) => name === "replies-e-seen")?.takes as {
    readonly any: readonly { readonly value: string }[];
  };
  assert.deepEqual(
    any.map(({ value }) => value),
    ["CORR-2"],
  );
  const { args } = givenTo<{ readonly args: (given: object) => unknown }>(view, "evaluate_response");
  const finds = (found: string) => args({ chosen: () => found, ticked: () => ["CORR-2"], reason: "It refused." });
  assert.deepEqual(finds("none"), { missing: "screen.matter.judge-none-named" });
  assert.deepEqual(finds("denied"), {
    ...{ escalation: "ESCL-1", seen: "e-seen", found: "denied", responses: ["CORR-2"] },
    reason: { words: "It refused.", drafted: null },
  });
});

// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
// canon:v2vz12 — Ending is a member's act, refused unless every breach pursued is shown put right and the consequences read addressed, or there was no breach
test("a cure says which of the two it is, and an act that the office undid is nowhere told as the rule followed", () => {
  const undone = matterOn({ curedBy: [cure(UNDONE)] });
  assert.ok(undone.says("screen.matter.cure-undone"));
  assert.ok(!undone.says("screen.matter.cure-followed"));
  assert.ok(!undone.text.includes(`"${FOLLOWED}"`));
  assert.ok(!undone.acts.includes("link_cure"));
  const later = matterOn({ curedBy: [cure({ followed: "DETR-2" })] });
  assert.ok(later.says("screen.matter.cure-followed"));
  assert.ok(!later.says("screen.matter.cure-undone"));
  // The same where an escalation tells what settled a rule.
  const settled = { cured: { cure: "cure-1", part: PART, by: UNDONE } };
  const exit = { norms: [pursuedNorm("not_followed", settled)], consequences: "addressed", mayEnd: "restored" };
  const ending = matterOn({}, OWN, {}, HARM, pursuit(escalation({ exit })));
  assert.ok(ending.says("screen.matter.cure-undone"));
  assert.ok(!ending.text.includes(`"${FOLLOWED}"`));
  // One that shows it no more says why, and another may be linked then.
  const gone = matterOn({ curedBy: [cure(UNDONE, { stands: false, because: "document_gone" })] });
  assert.ok(gone.says("screen.matter.cure-stands-no-more"));
  assert.ok(gone.says("screen.matter.link-cure"));
});

// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
test("an act is told by what it concerned, with its number, and not by its office again; and two of one day are told apart before one is chosen", () => {
  const { text } = matterOn({});
  assert.ok(text.includes("screen.matter.concerning") && text.includes("Coliseum lease (2024-17)"));
  assert.ok(!text.includes("screen.matter.concerned-untold"));
  const award = (id: string, concerns: readonly string[]) => ({
    ...{ id, kind: "award", concerns: ["ENT-1", ...concerns], participants: [], within: null, putOff: false },
    when: { value: "2024-03-12", precision: "day", zone: "America/Los_Angeles" },
  });
  const items = [award("EVT-7", ["ENT-3"]), award("EVT-8", ["ENT-2"]), award("EVT-9", []), award("EVT-10", ["ENT-4"])];
  const office = { id: "ENT-1", shown: { is: "text", text: "Oakland" } };
  const making = { ...NOTHING_YET, project: "PROJ-1", office, inPlaceOf: "DETR-1" };
  const events = whole({ items, next: null }, namedByEvents);
  const offered = matterOn({}, OWN, { making }, HARM, { events });
  for (const name of [
    "Coliseum lease (2024-17)",
    "Coliseum lease (2024-18)",
    "Edward Reiskin",
    "screen.matter.concerned-untold",
  ])
    assert.ok(offered.text.includes(name), name);
});

// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
test("the acts offered as a cure stand in the order of their days, and none that came before this one is among them", () => {
  const acted = (event: string) => ({
    determination: `DETR-${event}`,
    act: { event, office: "ENT-1" },
    norms: [{ norm: "STD-1", portion: "7.2", reads: "followed", part: null }],
  });
  const open = { ...opened({}), does: "cure", place: "cure harm STD-1 7.2", determination: "DETR-1", by: "followed" };
  const offered = (...events: readonly string[]) =>
    matterOn({}, OWN, { open: { ...open, later: null, passage: null } }, HARM, {
      later: whole({ items: events.map(acted), next: null }, namedByLater),
    });
  const { text } = offered("EVT-2", "EVT-5", "EVT-9", "EVT-3");
  const at = ["EVT-3", "EVT-5", "EVT-2"].map((event) => text.indexOf(`"later-DETR-${event}"`));
  assert.ok(
    at.every((one, nth) => one > (at[nth - 1] ?? 0)),
    String(at),
  );
  assert.ok(!text.includes("DETR-EVT-9"));
  assert.ok(offered("EVT-9").says("screen.matter.cure-no-act"));
});

// canon:v2vz12 — Ending is a member's act, refused unless every breach pursued is shown put right and the consequences read addressed, or there was no breach
// canon:kx7enk — An escalation can end with "no breach", which says what the evidence now shows, by what, and since when
test("only the ending that the evidence allows is offered, and what is wanted stands where it allows none", () => {
  const ends = (mayEnd: string | null, change: object = {}) =>
    matterOn(
      {},
      OWN,
      {},
      HARM,
      pursuit(
        escalation({
          exit: { norms: [pursuedNorm("not_followed")], consequences: "not_addressed", mayEnd },
          ...change,
        }),
      ),
    );
  const none = ends(null);
  assert.ok(!none.acts.includes("end_escalation"));
  assert.ok(none.says("screen.matter.wants-settled") && none.says("screen.matter.wants-righted"));
  for (const [one, other] of [
    ["restored", "no_breach"],
    ["no_breach", "restored"],
  ] as const) {
    const { view, says } = ends(one);
    assert.ok(says(`screen.matter.end-${one}`) && !says(`screen.matter.end-${other}`));
    const { args } = givenTo<{ readonly args: (given: object) => object }>(view, "end_escalation");
    assert.deepEqual(args({ reason: "So it is" }), {
      escalation: "ESCL-1",
      seen: "e-seen",
      ending: one,
      reason: { words: "So it is", drafted: null },
    });
  }
  // Nobody ends one that is over, and which ending it was is told to whoever may know alone.
  const over = ends(null, { state: "ended", ended: null, breach: null, endedBy: null });
  assert.ok(!over.acts.includes("end_escalation") && !over.acts.includes("change_pursuit"));
  assert.ok(over.says("screen.matter.ended-somehow"));
  assert.ok(over.says("screen.matter.settled-untold") && !over.says("screen.matter.not-settled"));
  assert.ok(!over.says("screen.matter.ended-restored") && !over.says("screen.matter.ended-no_breach"));
});

// canon:m3nb22 — A count is a disclosure
// canon:7bv7sp — An escalation is opened by a member, never the machine, and is refused without a live noncompliant determination
test("whoever isn't told how a rule reads is offered no opening, declining or ending, in the same words whatever it reads", () => {
  const seen = ["not_followed", "followed", "undetermined"].map((reads) => {
    const kept = none("withheld", { reads, withheld: true });
    const { text, acts, says } = matterOn(
      { norms: [kept], withheld: true },
      OWN,
      {},
      HARM,
      pursuit(null, { refusedFor: ["breach_withheld"] }),
    );
    assert.ok(says("screen.matter.escalation-withheld"));
    for (const op of ["open_escalation", "decline_to_escalate", "end_escalation"]) assert.ok(!acts.includes(op), op);
    assert.ok(!says("screen.matter.effect") && !says("screen.matter.tell-harm"));
    return text;
  });
  assert.equal(new Set(seen).size, 1);
  const open = matterOn({}, OWN, {}, HARM, pursuit(escalation({ breach: null, withheld: true })));
  assert.ok(open.says("screen.matter.escalation-withheld"));
  assert.ok(!open.acts.includes("end_escalation") && !open.acts.includes("answer_stage"));
  assert.ok(open.acts.includes("change_pursuit"));
  const stopped = matterOn(
    {},
    OWN,
    {},
    HARM,
    pursuit(escalation({ breach: null, state: "stopped" }), { refusedFor: ["breach_withheld"] }),
  );
  assert.ok(!stopped.acts.includes("change_pursuit"));
  // One that was stopped is reopened, but not beside another that goes on.
  const beside = (others: readonly object[]) => {
    const one = escalation({ state: "stopped" });
    const given = readingOf(pursuit(one).escalations) as { readonly given: object };
    const escalations = yes({ ...given, given: { items: [one, ...others], next: null } });
    return matterOn({}, OWN, {}, HARM, { ...pursuit(one), escalations }).acts.includes("change_pursuit");
  };
  assert.ok(beside([]) && !beside([escalation({ escalation: "ESCL-2" })]));
});

// canon:nrznn4 — A met trigger proposes the next stage, and a member advances or declines it with a reason; the protocol never advances itself
// canon:wd1f1s — Opening an escalation takes the member's reason in their own words; the system may show what the record holds, and never offers the reason
// canon:s0wwq3 — An escalation pursues one noncompliant determination, and each determined breach keeps its own
test("an escalation is opened or declined where nothing refuses it, and moves by a member's press on a stage proposed", () => {
  const before = matterOn({}, OWN, {}, HARM, pursuit(null));
  assert.ok(before.acts.includes("open_escalation") && before.acts.includes("decline_to_escalate"));
  assert.ok(!matterOn({}, [], {}, HARM, pursuit(null)).acts.includes("open_escalation"));
  assert.ok(
    !matterOn({ norms: [norm("followed")] }, OWN, {}, HARM, pursuit(null, { refusedFor: ["not_a_breach"] })).says(
      "screen.matter.team-does",
    ),
  );
  // Whoever only reads is told that a rule which wasn't followed was neither escalated nor declined.
  assert.ok(
    matterOn({}, [], {}, HARM, pursuit(null)).says(
      codeWord("escalation.whether-escalated.stands", "neither") as string,
    ),
  );
  const open = matterOn({}, OWN, {}, HARM, pursuit(escalation(), { refusedFor: ["already_escalated"] }));
  assert.ok(open.acts.includes("answer_stage") && open.says("screen.matter.stage-hold"));
  assert.ok(!open.acts.includes("open_escalation"));
  // Paused, nothing is proposed; and while the evidence shows none of the rules broken there is nothing to press.
  assert.ok(!matterOn({}, OWN, {}, HARM, pursuit(escalation({ state: "suspended" }))).acts.includes("answer_stage"));
  const cleared = matterOn({}, OWN, {}, HARM, pursuit(escalation({ breach: "none_shown" })));
  assert.ok(cleared.says("screen.matter.no-stage-proposed") && !cleared.acts.includes("answer_stage"));
});

// canon:v2vz12 — Ending is a member's act, refused unless every breach pursued is shown put right and the consequences read addressed, or there was no breach
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
test("harm is added only while the rule wasn't followed, stays after, and can then only be said to have come to nothing", () => {
  const now = matterOn({}, OWN, {}, harmed([part()]));
  assert.ok(now.says("screen.matter.tell-harm") && now.says("screen.matter.revise-part"));
  assert.ok(!now.says("screen.matter.came-to-nothing"));
  const cleared = matterOn({ norms: [norm("followed")] }, OWN, {}, harmed([part({ breachReads: "followed" })]));
  assert.ok(cleared.says("screen.matter.harm-no-more") && cleared.says("screen.matter.came-to-nothing"));
  for (const key of ["tell-harm", "revise-part", "link-cure"]) assert.ok(!cleared.says(`screen.matter.${key}`), key);
  assert.ok(cleared.says("screen.matter.say-righted"));
  // Followed on another part alone, nothing settles what was recorded of this one.
  const { shows: whole, ...rest } = norm("followed", { had: [HAD_ONCE] });
  const other = { ...rest, shows: { ...whole, part: { ...PART, key: "notice" } } };
  const elsewhere = matterOn({ norms: [other] }, OWN, {}, harmed([part({ breachReads: "followed" })]));
  assert.ok(!elsewhere.says("screen.matter.came-to-nothing"));
  // Of a determination that was replaced, harm is recorded here only where no later one names the rule.
  const replaced = (norms: readonly object[]) =>
    matterOn({ standing: { is: "superseded", by: "DETR-2" } }, OWN, {}, HARM, {
      line: yes({ given: null, each: [yes({ given: { determination: determination({ norms }) }, each: [] })] }),
    });
  assert.ok(replaced([norm("not_followed")]).says("screen.matter.harm-elsewhere"));
  assert.ok(replaced([norm("followed", { norm: "STD-2" })]).says("screen.matter.tell-harm"));
  // What an escalation pursues and its determination, replaced twice, leaves out leads to the one that names it.
  const others = [norm("not_followed", { norm: "STD-2" })];
  const before = (id: string, supersedes: string | null, norms: readonly object[], each: readonly object[]) =>
    yes({
      given: {
        determination: determination({
          determination: id,
          norms,
          supersedes: supersedes === null ? null : { determination: supersedes, why: null },
        }),
      },
      each,
    });
  const first = before("DETR-A", null, [norm("not_followed")], []);
  const back = before("DETR-1", "DETR-B", others, [before("DETR-B", "DETR-A", others, [first])]);
  const led = matterOn({ norms: others }, OWN, {}, HARM, pursuit(escalation(), { back }));
  assert.ok(led.says("screen.matter.recorded-earlier") && led.text.includes("/DETR-A"));
  const unsettled = matterOn(
    { norms: [norm("undetermined")] },
    OWN,
    {},
    harmed([part({ breachReads: "undetermined" })]),
  );
  assert.ok(!unsettled.says("screen.matter.came-to-nothing") && !unsettled.says("screen.matter.revise-part"));
  const unknown = matterOn(
    {},
    OWN,
    {},
    harmed(
      [part({ extent: { state: "undetermined", why: { act: "w", words: "No ledger", gone: null, drafted: null } } })],
      { undetermined: 1 },
    ),
  );
  assert.ok(unknown.says("screen.matter.parts-undetermined"));
  assert.ok(!unknown.text.includes('"0 USD"'));
});

// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
test("one said to have come to nothing keeps its facts, is sent as zero, and begins with none of the reasons", () => {
  const kept: Partial<Memory>[] = [];
  const parts = harmed([part({ breachReads: "followed" })]);
  const cleared = { norms: [norm("followed")] };
  const { view } = matterOn(cleared, OWN, {}, parts, {}, (some) => kept.push(some));
  givenTo<{ readonly does: () => void }>(view, "nothing HARM-1").does();
  const open = kept[0]?.open as Open;
  const form = matterOn(cleared, OWN, { open }, parts);
  assert.ok(
    !JSON.stringify(form.fields.filter(({ name }) => name.startsWith("harm-"))).includes("Rent above the schedule"),
  );
  const { args } = givenTo<{ readonly args: (given: object) => unknown }>(form.view, "revise_consequence");
  const starts = new Map(form.fields.map((one) => [one.name, (one as { readonly starts?: string }).starts ?? ""]));
  const given = (written: string) => ({
    typed: (name: string) => (name.startsWith("harm-how") ? written : (starts.get(name) ?? "")),
    chosen: () => null,
    ticked: () => [],
    reason: "The rule was followed",
  });
  assert.deepEqual(args(given("")), { missing: "screen.matter.assessed-how-needed" });
  assert.deepEqual(args(given("Nobody paid more")), {
    consequence: "HARM-1",
    states: {
      norm: "STD-1",
      portion: "7.2",
      affected: { is: "class", says: { words: "Tenants of the ten buildings", drafted: null }, entity: null },
      measure: { in: "money", currency: "USD" },
      extent: {
        state: "assessed",
        least: "0",
        most: "0",
        how: { words: "Nobody paid more", drafted: null },
        restsOn: [],
      },
      period: { from: "2026-04-06", to: null },
      followsBy: null,
    },
    reason: { words: "The rule was followed", drafted: null },
  });
});

// ---- what changed for the better, and what goes into a case ----

/** One record as it is read, with those it took the place of, the latest first. */
const recordRead = ([one, ...earlier]: readonly object[]): object =>
  yes({
    given: { success: one },
    each: [
      yes({ of: "it", is: readingOf(whole({ success: one }, namedBySuccess)) }),
      ...(earlier.length === 0 ? [] : [yes({ of: "earlier", is: readingOf(recordRead(earlier)) })]),
    ],
  });
/** What is read of what members recorded as changed for the better, each alone or with those it took the place of, and of
 *  what waits for the project's cases. */
const better = (records: readonly (object | readonly object[])[], waits: readonly object[] = []) => ({
  better: yes({
    given: { determination: determination() },
    each: [
      yes({
        of: "records",
        is: {
          given: { items: records, next: null },
          each: records.map((one) => recordRead([one].flat())),
        },
      }),
    ],
  }),
  waiting: yes({
    given: { determination: determination() },
    each: [
      yes({
        given: { cases: CASES, next: null },
        each: CASES.map(({ case: id }) => yes({ carried: id === "CASE-1" ? waits : [], past: [] })),
      }),
    ],
  }),
});
const PUT_RIGHT = { addressed: true, how: null, why: { act: "r", words: "Paid back", gone: null }, by: "dev", at: AT };
const righted = (change: object = {}) => part({ addressed: [{ ...PUT_RIGHT, shownBy: [] }], ...change });

// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
test("harm put right and a later act that followed the rule can be carried only while the rule wasn't followed, and an act undone too", () => {
  const carries = (change: object, parts: readonly object[], own: object = OWN) =>
    matterOn(change, own, {}, harmed(parts), better([])).text.split('"screen.matter.carry"').length - 1;
  assert.equal(carries({}, [righted()]), 1);
  assert.equal(carries({}, [righted()], []), 0);
  assert.equal(carries({}, [part()]), 0);
  assert.equal(carries({ norms: [norm("followed")] }, [righted({ breachReads: "followed" })]), 0);
  assert.equal(carries({ standing: { is: "undetermined", because: ["finding_reopened"] } }, [righted()]), 0);
  assert.equal(carries({ curedBy: [cure({ followed: "DETR-2" })] }, []), 1);
  const undone = matterOn({ curedBy: [cure(UNDONE)] }, OWN, {}, HARM, better([]));
  assert.ok(undone.says("screen.matter.carry"));
  // The form says of each what a case will tell of it, and never of an act undone that the rule was followed.
  const formed = (by: object) => {
    const made: Partial<Memory>[] = [];
    const on = (memory: object) =>
      matterOn({ curedBy: [cure(by)] }, OWN, memory, HARM, better([]), (some) => made.push(some));
    givenTo<{ readonly does: () => void }>(on({}).view, "carry cure cure-1").does();
    const { says } = on({ open: made[0]?.open });
    return [says("screen.matter.carry-undone-says"), says("screen.matter.carry-rule-says")];
  };
  assert.deepEqual(formed(UNDONE), [true, false]);
  assert.deepEqual(formed({ followed: "DETR-2" }), [false, true]);
  // One that waits is told with the way to take it back, also once no case can state it.
  const waits = matterOn(
    { norms: [norm("followed")] },
    OWN,
    {},
    harmed([righted({ breachReads: "followed" })]),
    better([], [carried({ addressed: "HARM-1" }, { holds: false })]),
  );
  assert.ok(waits.says("screen.matter.waits-no-more") && waits.acts.includes("withdraw_carried"));
  // It goes with the statement that was read as the form was opened, whatever was said since.
  const kept: Partial<Memory>[] = [];
  const read = harmed([righted()]);
  givenTo<{ readonly does: () => void }>(
    matterOn({}, OWN, {}, read, better([]), (some) => kept.push(some)).view,
    "carry addressed HARM-1",
  ).does();
  const open = { ...kept[0]?.open, into: "CASE-2" } as Open;
  const later = harmed([righted({ addressed: [{ ...PUT_RIGHT, why: { ...PUT_RIGHT.why, act: "r2" }, shownBy: [] }] })]);
  const { args } = givenTo<{ readonly args: (given: object) => unknown }>(
    matterOn({}, OWN, { open }, later, better([])).view,
    "carry_outcome",
  );
  assert.deepEqual(args({ typed: () => "They paid it back" }), {
    what: { addressed: "HARM-1", statement: "r" },
    case: "CASE-2",
    says: { words: "They paid it back", drafted: null },
  });
});

// canon:m3nb22 — A count is a disclosure
test("that harm or a cure waits for a case is told nowhere on the page of a rule whose answers are withheld", () => {
  const change = { norms: [none("withheld")], withheld: true };
  const page = (waits: readonly object[]) =>
    matterOn(change, OWN, {}, harmed([righted()]), better([success()], waits)).text;
  assert.equal(page([carried({ addressed: "HARM-1" }), carried({ cure: "cure-1" })]), page([]));
});

// canon:6zes3v — A success record says the team's action caused the change only on evidence other than the team's own act
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
test("a record of what changed set out anew keeps its facts and the mark of its draft, and not what it said brought it about", () => {
  const kept: Partial<Memory>[] = [];
  const read = better([success()]);
  const { view } = matterOn({}, OWN, {}, HARM, read, (some) => kept.push(some));
  givenTo<{ readonly does: () => void }>(view, "revise success GAIN-1").does();
  const form = matterOn({}, OWN, { open: kept[0]?.open as Open }, HARM, read);
  const own = form.fields.filter(({ name }) => name.startsWith("success-") && !name.startsWith("success-texts"));
  assert.ok(!JSON.stringify(own).includes("The council told the office to"));
  const { args } = givenTo<{ readonly args: (given: object) => unknown }>(form.view, "record_success");
  const starts = new Map(form.fields.map((one) => [one.name, (one as { readonly starts?: string }).starts ?? ""]));
  const given = (typed: Readonly<Record<string, string>>) => ({
    typed: (name: string) => typed[name.replace(/-\d+$/, "")] ?? starts.get(name) ?? "",
    ticked: () => [],
  });
  assert.deepEqual(args(given({ "success-why": "A slip", "success-cause": "The council" })), {
    missing: "screen.matter.success-cause-shown-needed",
  });
  assert.deepEqual(args(given({ "success-why": "A slip", "success-says": "The rent went down" })), {
    project: "PROJ-1",
    matter: { determination: "DETR-1" },
    says: { words: "The rent went down", drafted: { draft: "DR-1", edited: true } },
    on: "2026-05-01",
    shownBy: [{ piece: { document: "INFO-2", address: "c2" } }],
    figures: [{ label: { words: "What a tenant pays less each month", drafted: null }, from: { fact: "MNY-1" } }],
    sequence: null,
    cause: null,
    replaces: { success: "GAIN-1", why: "A slip" },
  });
});

// canon:2fvj3r — Expunging
test("a form on a record that somebody replaced meanwhile stays with what was typed, and with none of the words that were removed for good since", () => {
  const kept: Partial<Memory>[] = [];
  const remember = (some: Partial<Memory>) => kept.push(some);
  const { view } = matterOn({}, OWN, {}, harmed([part()]), better([success()]), remember);
  for (const key of ["revise success GAIN-1", "revise HARM-1"])
    givenTo<{ readonly does: () => void }>(view, key).does();
  const [onSuccess, onHarm] = kept.map(({ open }) => ({ open }));
  const later = success({
    success: "GAIN-2",
    replaces: { success: "GAIN-1", why: { act: "s-why", words: "A slip", gone: null } },
  });
  const removed = { words: null, gone: "expunged" };
  const shown = [
    ...[success(), success({ says: { ...success().says, ...removed }, figures: [], cause: null })].map((one) =>
      matterOn({}, OWN, onSuccess, HARM, better([[later, one]])),
    ),
    ...[part(), part({ affected: { ...part().affected, says: { ...part().affected.says, ...removed } } })].map(
      (one) => {
        const parts = [{ ...one, replacedBy: "HARM-2" }, part({ consequence: "HARM-2" })];
        return matterOn({}, OWN, onHarm, harmed(parts));
      },
    ),
  ];
  assert.deepEqual(
    shown.map((page) => [
      page.says("screen.matter.revised-meanwhile"),
      page.fields.some(({ name }) => /^(success-says|harm-says)/.test(name)),
      page.says("screen.matter.words-gone-meanwhile"),
    ]),
    [
      [true, true, false],
      [false, false, true],
      [true, true, false],
      [true, false, true],
    ],
  );
});

// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
test("what waits for a case beyond the first page of them is told, with the way to take it back", () => {
  const waits = [carried({ success: "GAIN-1" })];
  const page = (cases: readonly object[], next: string | null, each: readonly object[]) =>
    yes({ given: { cases, next }, each });
  const nothing = CASES.map(() => yes({ carried: [], past: [] }));
  const later = page([{ case: "CASE-3", title: "The library" }], null, [yes({ carried: waits, past: [] })]);
  const waiting = yes({
    given: { determination: determination() },
    each: [page(CASES, "more", [...nothing, later])],
  });
  const { acts, text } = matterOn({}, OWN, {}, HARM, { ...better([success()]), waiting });
  assert.ok(acts.includes("withdraw_carried") && text.includes("The library"));
});

// canon:5f7ksw — A consequence is computed from the record where it holds the figures, and otherwise assessed by a member
test("an amount is taken from a fact about money that the member chose among those of whom they named", () => {
  const kept: Partial<Memory>[] = [];
  const begun: Partial<Memory>[] = [];
  givenTo<{ readonly does: () => void }>(
    matterOn({}, OWN, {}, HARM, {}, (some) => begun.push(some)).view,
    "harm STD-1 7.2",
  ).does();
  const open = {
    ...begun[0]?.open,
    affected: "body",
    entity: { id: "ENT-1", shown: null },
    measure: "money",
    how: "computed",
    figureBy: "fact",
    moneyOf: { id: "ENT-1", shown: null },
  } as unknown as Open;
  const facts = whole({ items: [moneyFact()], next: null, removed: [] }, namedByFacts);
  const listed = matterOn({}, OWN, { open }, HARM, { facts }, (some) => kept.push(some));
  givenTo<{ readonly does: () => void }>(listed.view, "fact-MNY-7").does();
  givenTo<{ readonly does: (given: object) => void }>(listed.view, "facts-from").does({ typed: () => "2026" });
  assert.deepEqual((kept[1]?.open as { readonly factsFrom?: object }).factsFrom, {
    words: "2026",
    period: { period: { value: "2026/..", precision: "edtf", zone: "UTC" } },
  });
  const { view } = matterOn({}, OWN, { open: kept[0]?.open as Open }, HARM);
  const { args } = givenTo<{ readonly args: (given: object) => { readonly states?: { readonly extent: object } } }>(
    view,
    "record_consequence",
  );
  const given = { typed: (name: string) => (name.startsWith("harm-currency") ? "usd" : ""), ticked: () => [] };
  assert.deepEqual(args(given).states?.extent, { state: "computed", from: { fact: "MNY-7" } });
});
