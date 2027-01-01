// What the queue and the home say of what was noticed, put off for the team, compared and answered, and to whom a project
// is offered to be started. Each answer given here is of the type that its op answers.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import { adoptNewerCopy, keepCited } from "@civicsmith/slice-citing";
import { decideNoticed } from "@civicsmith/slice-understanding";
import { takeCheck } from "@civicsmith/ui-feed";
import { actsIn, keysIn, type Reading, type Screen, type ScreenView } from "@civicsmith/ui-shell";
import type { Copies, Words } from "../src/acting.ts";
import { home } from "../src/home.ts";
import type { Item } from "../src/item.ts";
import type { Answer } from "../src/ops.ts";
import { queue } from "../src/queue.ts";
import type { Memory, Reads } from "../src/queue-seen.ts";

/** What an op answers as plain data, without the marks that tell one text from another. */
type Plain<T> = T extends number
  ? number
  : T extends { readonly charAt: unknown }
    ? string
    : T extends boolean | null | undefined
      ? T
      : { readonly [Key in keyof T]: Plain<T[Key]> };
const read = <T>(value: Plain<T>): Reading<never> => ({ is: "read", value: value as never });
const WAITING: Reading<never> = { is: "waiting" };
const REFUSED: Reading<never> = { is: "refused", refusal: { code: "failed" }, op: null };

const AT = "2026-10-04T16:12:00.000Z";
type Given = {
  readonly capabilities?: readonly string[];
  readonly administrator?: boolean;
  readonly memory?: object;
  readonly readings: Readonly<Record<string, Reading<never>>>;
};
function drawn<R, M>(screen: Screen<R, M>, { capabilities = [], administrator = false, memory, readings }: Given) {
  const view = screen.draw({
    address: { subject: null, within: null, secret: null },
    beside: null,
    me: { member: "ana", active: true, administrator, founder: false, capabilities, expertise: [], cover: null },
    // What a test doesn't give is still being asked for.
    readings: new Proxy(readings, { get: (given, name: string) => given[name] ?? WAITING }),
    memory: { ...screen.memory, ...memory },
    remember: () => {},
    offers: () => true,
    go: () => {},
    liking: { theme: "device", pace: "promptly", sounds: false, language: "en" },
    now: () => Date.parse(AT),
  } as unknown as ScreenView<R, M>);
  const [keys, acts] = [keysIn(view) as readonly string[], actsIn(view) as readonly string[]];
  const text = JSON.stringify(view);
  return { acts, says: (key: string) => keys.includes(key), holds: (words: string) => text.includes(words) };
}

/** An item as plain data, its acts as their owners describe them. */
type Told = Plain<Omit<Item, "door" | "options">> & Pick<Item, "door" | "options">;
const ITEM: Told = {
  id: "x-1:a",
  kind: "check_asked",
  class: "to_do",
  machineWork: false,
  subject: { kind: "document", id: "INFO-1", title: "Minutes" },
  instances: [],
  case: null,
  homes: { cases: [], installation: false, unknown: [] },
  summary: { code: "asked", values: { by: "bo", expertise: "law", note: "Clause 4" } },
  detail: { code: "asked_by", values: { by: "bo" } },
  basis: { rests: [{ kind: "document", id: "INFO-1" }], derivation: null },
  door: [{ op: takeCheck.description, on: { kind: "task", id: "t-1" } }],
  options: [],
  raised: AT,
  raisedUnknown: null,
  deadline: null,
  addressed: [{ to: "member", member: "ana" }],
  whose: "mine",
  setAside: { may: false, why: "class_not_set_aside" },
  new: false,
  snoozed: null,
};
const item = (over: Partial<Told>): Told => ({ ...ITEM, ...over });
type Feed = Answer<"readFeed">;
const feed = (...items: readonly Told[]) =>
  read<Omit<Feed, "items"> & { readonly items: readonly Item[] }>({
    items: items as never,
    next: null,
    sources: [],
    classes: { to_do: "read", noticed: "read", status: "read" },
    quieted: 0,
  });

// ---- the home ----

/** What says of a date that passed how it stands. */
const passed = (code: string, values: Told["summary"]["values"]) => {
  const said = { code, values: { action: "Ask", day: "2026-10-01", ...values } };
  const of = { id: `x-${code}:a`, kind: "action_date_passed", class: "noticed", whose: null } as const;
  return item({
    ...of,
    subject: { kind: "action", id: "ACT-1", title: "Ask" },
    summary: said,
    detail: said,
    door: null,
  });
};
const SILENT = passed("no_reply_by", {});
const REPLIED = passed("reply_recorded", { came: "2026-10-02" });

// canon:zmnsc2 — Every dashboard has three tiers, keeps the rail, and passes two tests
test("dates of theirs with a reply and without are told apart, and as one where both stand, with all else that can't wait", () => {
  const says = (...items: readonly Told[]) => drawn(home, { readings: { feed: feed(...items) } }).says;
  const [silent, replied, both] = ["no-reply", "reply-recorded", "theirs-passed"].map((one) => `screen.home.${one}`);
  const stands = (told: (key: string) => boolean) => [silent, replied, both].map((one) => told(one ?? ""));
  assert.deepEqual(stands(says(SILENT)), [true, false, false]);
  assert.deepEqual(stands(says(REPLIED)), [false, true, false]);
  const all = says(
    SILENT,
    REPLIED,
    passed("ours_not_done", {}),
    ITEM,
    item({ id: "x-9:a", deadline: { day: "2026-10-05" } }),
  );
  assert.deepEqual(stands(all), [false, false, true]);
  for (const key of ["screen.project-dashboard.days-passed", "screen.home.due-soon", "screen.home.waits-for-answer"])
    assert.ok(all(key), key);
});

// canon:4vtfh4 — A capability not held is absent from the interface, not shown and refused
test("starting a project is offered to whoever holds the ability or administers the team, and to nobody else", () => {
  const readings = {
    own: read<{ given: Answer<"ownProjects">; each: readonly never[] }>({ given: [], each: [] }),
    listed: read<Answer<"directory">>({ entries: [], limit: 5, more: false, after: null }),
    // Of the list of documents the home reads its counts alone.
    documents: read<Pick<Answer<"browse">, "total" | "awaitingReview">>({ total: 3, awaitingReview: 0 }),
  };
  const may = (given: Omit<Given, "readings">) => {
    const { acts, says } = drawn(home, { ...given, readings });
    return [acts.includes("create_project"), says("screen.projects.may-not-start")];
  };
  assert.deepEqual(may({ capabilities: ["contribute"] }), [false, true]);
  assert.deepEqual(may({ capabilities: ["contribute", "create_projects"] }), [true, false]);
  assert.deepEqual(may({ administrator: true }), [true, false]);
});

// ---- the queue ----

const TIPS: Told["homes"]["cases"][number] = {
  ...{ kind: "project", id: "PROJ-1", title: "Lease", state: "active", final: false, depth: 0 },
};
const said = { code: "overdue_named", values: { act: "Hand over the ledger.", who: "The clerk", day: "2026-01-05" } };
const OVERDUE = item({
  id: "x-2:a",
  kind: "noticed_finding",
  class: "noticed",
  machineWork: true,
  subject: { kind: "noticed", id: "f1", title: null },
  instances: [{ kind: "record", id: "o1", title: "Hand over the ledger." }],
  ...{ summary: said, detail: said },
  basis: {
    rests: [{ kind: "record", id: "o1" }],
    derivation: { shown: true, how: { code: "overdue_obligation", values: { check: "DUT-1", count: 1 } } },
  },
  door: [{ op: decideNoticed.description, on: { kind: "noticed", id: "f1" } }],
  addressed: "all_who_see",
  whose: null,
  new: true,
});

// canon:6mjkke — Your queue
test("before something noticed is put off, it is said whom that is for", () => {
  const team = drawn(queue, { readings: { feed: feed(OVERDUE) } });
  assert.ok(team.says("item.noticed_finding.says.overdue_named") && team.holds("January 5, 2026"));
  assert.ok(team.says("screen.queue.decided-for-team") && !team.says("screen.queue.decided-for-project"));
  assert.equal(team.acts.filter((one) => one === "decide_noticed").length, 2);
  const homes = { cases: [TIPS], installation: false, unknown: [] };
  const project = drawn(queue, { readings: { feed: feed({ ...OVERDUE, homes }) } });
  assert.ok(project.says("screen.queue.decided-for-project") && !project.says("screen.queue.decided-for-team"));
  assert.equal(project.acts.filter((one) => one === "decide_noticed").length, 3);
});

// canon:6mjkke — Your queue
test("what it rests on that has no name is counted as that, and never as more than nothing", () => {
  const says = (...rests: Told["basis"]["rests"]) =>
    drawn(queue, { readings: { feed: feed(item({ basis: { rests, derivation: null } })) } }).says;
  const nameless = { kind: "record", id: "o1" };
  const alone = says(nameless);
  assert.ok(alone("screen.queue.with-no-name") && !alone("screen.queue.and-more"));
  const beside = says({ kind: "question", id: "INQ-1" }, nameless);
  assert.ok(beside("screen.queue.and-more") && !beside("screen.queue.with-no-name"));
});

// canon:cdawe7 — The queue's default order, re-sorting and folding
test("a heading folded away keeps its count and that something new is there, and shows none of its items", () => {
  const readings = { feed: feed({ ...ITEM, new: true }, OVERDUE) };
  const open = drawn(queue, { readings });
  assert.ok(open.says("screen.queue.fold") && open.acts.includes("take_check"));
  // What is under no question or project stands under a heading of its own.
  const folded = drawn(queue, { readings, memory: { folded: ["null"] } });
  assert.ok(folded.says("screen.queue.unfold") && folded.says("screen.queue.new"));
  assert.ok(!folded.says("screen.queue.fold") && !folded.acts.includes("take_check"));
  assert.ok(!folded.says("item.noticed_finding.says.overdue_named"));
});

type PutOff = Reads["putOff"];
const NOTICED: Plain<Answer<"noticedFindings">["items"][number]> = {
  finding: "f1",
  source: "overdue_obligation",
  check: "DUT-1",
  version: null,
  project: null,
  instances: [],
  more: false,
  derivation: "window",
  denominator: null,
  falseAlarms: null,
  grade: null,
  level: null,
  decision: {
    did: "set_aside",
    by: "gil",
    at: AT,
    why: { act: "a1", words: "It was handed over by hand.", drafted: null },
    question: null,
    foundSince: false,
  },
};
// canon:bwp4zd — Setting a finding aside is recorded with its reason
// canon:rmtb4v — Silence is earned, and only a member re-points a reference
test("what was put off for the whole team is listed to everybody with who, why and the way back", () => {
  const names: Plain<Answer<"namesOfObligations">> = [
    {
      id: "DUT-1",
      name: {
        modality: "duty",
        obligor: "ENT-1",
        act: "Hand over the ledger.",
        source: "dependency",
        withdrawn: false,
      },
    },
  ];
  const listed = (items: Plain<PutOff>["given"]["items"], unread: Plain<PutOff>["given"]["unread"] = []) => {
    const each = [read<Answer<"namesOfObligations">>(names)] as unknown as Plain<PutOff>["each"];
    const putOff = read<PutOff>({ given: { items, next: null, unread }, each });
    return drawn(queue, { readings: { putOff }, memory: { shows: "answered" } satisfies Partial<Memory> });
  };
  const one = listed([NOTICED]);
  assert.ok(one.says("screen.queue.put-off") && one.says("screen.queue.put-off-by"));
  assert.ok(one.says(codeWord("understanding", "set_aside")) && one.holds("It was handed over by hand."));
  assert.ok(one.holds("Hand over the ledger."));
  assert.deepEqual(one.acts, ["decide_noticed"]);

  const { decision } = NOTICED;
  assert.ok(decision !== null);
  // What more was found of is on the list again.
  assert.ok(!listed([{ ...NOTICED, decision: { ...decision, foundSince: true } }]).says("screen.queue.put-off"));
  assert.ok(!listed([]).says("screen.queue.put-off"));
  const unread = listed([], ["overdue_obligation"]);
  assert.ok(unread.says("screen.queue.put-off") && unread.says("screen.queue.put-off-unread"));
  const withheld = listed([{ ...NOTICED, decision: { ...decision, why: null } }]);
  assert.ok(withheld.says("mark.gap.withheld.name") && withheld.acts.includes("decide_noticed"));
});

const PLACE = { kind: "doc-para", ref: "¶2", para: 1 } as const;
const CITED: Plain<Words> = {
  of: "cited",
  cited: {
    ...{ address: "a", document: "INFO-1", capture: "c1", place: PLACE, citedAs: "text", part: null, hidden: false },
    ...{ readInPart: false, wordsWider: false, chain: null, how: null, machineRead: false, typed: false },
    ...{ madeBy: "member", stale: false, current: true, withdrawn: null, unchecked: null },
    ...{
      standing: {
        axis: "capture",
        document: null,
        cap: { cap: "undetermined", why: "no_chain" },
        attested: false,
        mayClaim: null,
      },
      useLimit: null,
      heldFrom: null,
      attestations: [],
      releases: [],
    },
    text: { words: "The pier stayed closed for 21 days.", stretches: [], digest: "d1", whole: true },
  },
};
const NEWER: Plain<Words> = {
  of: "newer",
  newer: {
    items: [
      {
        ...{ unit: 2, kind: "body", says: "document", place: PLACE, text: "The pier stayed closed for 14 days." },
        ...{ lead: "", hidden: false, level: null, cell: null, anchor: null, lineRows: null, producers: [] },
        machineRead: true,
      },
    ],
    ...{ next: null, stillReading: false, releases: [] },
  },
};
// canon:6g50yn — The member decides on newer versions of what they cited: adopt or keep
test("the words cited and the newer copy's stand side by side, and where one can't be read that is said before the acts", () => {
  const on = { kind: "question", id: "INQ-1" };
  const moved = item({
    id: "x-3:a",
    ...{ kind: "cited_passage_moved", subject: { kind: "question", id: "INQ-1", title: "Was it closed?" } },
    door: [
      { op: adoptNewerCopy.description, on },
      { op: keepCited.description, on },
    ],
  });
  /** The only parts of a question that are looked at here. */
  const question = {
    basis: { legs: [{ leg: "l1", target: { kind: "content", document: "INFO-1", address: "a" } }] },
  };
  const compared = (survives: Plain<Answer<"newerCopiesNoticed">[number]["survives"]>, ...words: Reading<never>[]) => {
    const copies = { given: [{ document: "INFO-2", survives }], each: words } as unknown as Plain<Copies>;
    return drawn(queue, {
      readings: {
        feed: feed(moved),
        copies: { is: "read", value: { given: question, each: [read<Copies>(copies)] } as never },
      },
      memory: { opened: { is: "compared", item: "x-3:a", question: "INQ-1", documents: ["INFO-1"] } },
    });
  };
  const like = { grade: "C", at: PLACE, likeness: 0.92 } as const;
  const both = compared(like, read<Words>(CITED), read<Words>(NEWER));
  assert.ok(both.holds("closed for 21 days") && both.holds("closed for 14 days"));
  assert.ok(both.says("screen.document.compared-cited") && both.says("screen.document.compared-newer"));
  assert.ok(both.says("screen.document.compared-alike") && both.says("screen.document.machine-read"));
  assert.ok(!both.says("screen.document.compared-unread"));

  const unread = compared(like, read<Words>(CITED), REFUSED);
  assert.ok(unread.says("screen.document.compared-unread"));
  assert.ok(unread.acts.includes("adopt_newer_copy") && unread.acts.includes("keep_cited"));
  assert.ok(!compared(like, read<Words>(CITED), WAITING).says("screen.document.compared-unread"));

  const gone = compared({ grade: "not_found" }, read<Words>(CITED));
  assert.ok(gone.says(codeWord("content", "not_found")) && !gone.says("screen.document.compared-newer"));
  assert.ok(gone.holds("closed for 21 days") && !gone.acts.includes("adopt_newer_copy"));
});
