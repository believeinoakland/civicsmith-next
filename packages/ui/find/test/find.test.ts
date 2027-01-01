// What these screens say and offer, drawn from given readings. They need no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import * as interpretation from "@civicsmith/intake-interpretation";
import * as review from "@civicsmith/intake-review";
import * as authority from "@civicsmith/kernel-authority";
import * as instance from "@civicsmith/kernel-instance";
import * as citing from "@civicsmith/slice-citing";
import * as content from "@civicsmith/slice-content";
import * as determining from "@civicsmith/slice-determinations";
import * as finding from "@civicsmith/slice-find";
import * as following from "@civicsmith/slice-following";
import * as inquiry from "@civicsmith/slice-inquiry";
import * as looks from "@civicsmith/slice-looks";
import * as questionReading from "@civicsmith/slice-question-reading";
import * as registerImports from "@civicsmith/slice-register-imports";
import * as registerList from "@civicsmith/slice-register-list";
import * as registering from "@civicsmith/slice-registers";
import * as standing from "@civicsmith/slice-standing";
import * as watches from "@civicsmith/slice-watches";
import * as datasets from "@civicsmith/substrate-datasets";
import * as entities from "@civicsmith/substrate-entities";
import * as money from "@civicsmith/substrate-money";
import * as normBinding from "@civicsmith/substrate-norm-binding";
import * as norms from "@civicsmith/substrate-norms";
import * as obligations from "@civicsmith/substrate-obligations";
import * as people from "@civicsmith/substrate-people";
import * as ties from "@civicsmith/substrate-ties";
import * as time from "@civicsmith/substrate-time";
import * as traverse from "@civicsmith/substrate-traverse";
import { actsIn, keysIn, misnamed, type Reading, type Screen, type ScreenView } from "@civicsmith/ui-shell";
import { ask } from "../src/ask.ts";
import { explore } from "../src/explore.ts";
import { find } from "../src/find.ts";
import { onPicked } from "../src/find-browse.ts";
import { findIn } from "../src/find-in.ts";
import { OPS } from "../src/ops.ts";
import { withWords } from "../src/parts.ts";
import { registers } from "../src/registers.ts";

const MEMBER = {
  member: "ana",
  active: true,
  administrator: false,
  founder: false,
  capabilities: ["contribute"],
  expertise: [],
  cover: null,
};
const AT = "2026-10-04T16:12:00.000Z";
const yes = (value: unknown): Reading<never> => ({ is: "read", value: value as never });
const UNREAD: Reading<never> = { is: "refused", refusal: { code: "failed" }, op: null };
const WAITING: Reading<never> = { is: "waiting" };

type Given = {
  readonly memory?: object;
  readonly readings?: Readonly<Record<string, Reading<never>>>;
  readonly subject?: string | null;
};
/** A screen as it stands with what is given, by the words it says and the acts it offers. */
function drawn<R, M>(screen: Screen<R, M>, { memory, readings = {}, subject = null }: Given = {}) {
  const view = screen.draw({
    address: { subject, within: null, secret: null },
    beside: null,
    me: MEMBER,
    // What a test doesn't give is still being asked for.
    readings: new Proxy(readings, { get: (given, name: string) => given[name] ?? WAITING }),
    memory: { ...screen.memory, ...memory },
    remember: () => {},
    offers: () => true,
    go: () => {},
    liking: { language: "en" },
    now: () => Date.parse(AT),
  } as unknown as ScreenView<R, M>);
  const [keys, acts] = [keysIn(view) as readonly string[], actsIn(view)];
  return { view, keys, acts, says: (key: string) => keys.includes(key) };
}

// canon:rzqj80 — Every use of another package names an item of its contract
test("each op is asked for by its own name", () => {
  const ops = {
    ...authority,
    ...instance,
    ...finding,
    ...following,
    ...inquiry,
    ...looks,
    ...registering,
    ...standing,
    ...entities,
    ...money,
    ...normBinding,
    ...norms,
    ...obligations,
    ...people,
    ...ties,
    ...time,
    ...traverse,
    ...interpretation,
    ...review,
    ...watches,
    ...citing,
    ...content,
    ...determining,
    ...questionReading,
    ...registerImports,
    ...registerList,
    ...datasets,
  };
  assert.deepEqual(misnamed(OPS, ops as unknown as Parameters<typeof misnamed>[1]), []);
});

const LEVELS = [
  { level: "documents", found: "none", whole: true },
  { level: "internet", found: "not_looked", whole: false },
];
const lane = (over: object = {}) => ({
  lane: "documents",
  searched: true,
  of: "documents",
  hits: [],
  looked: "whole",
  order: { by: "relevance" },
  next: null,
  ...over,
});
const answer = (over: object = {}) => ({
  read: { warnings: [], sort: null },
  joined: "all",
  allFoundNone: null,
  within: { in: "whole", widenedFrom: null },
  notSearched: [],
  unread: false,
  at: AT,
  zone: null,
  lanes: [lane()],
  levels: LEVELS,
  tally: null,
  documents: [],
  observations: [],
  limit: 10,
  ...over,
});
const searched = (over: object = {}, memory: object = {}) =>
  drawn(find, {
    memory: { words: "sewer fund", ...memory },
    readings: { found: yes({ given: answer(over), each: [] }) },
  });

// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("what could not be read is never said to be none", () => {
  for (const [{ says }, none] of [
    [drawn(find, { memory: { words: "sewer" }, readings: { found: UNREAD } }), "screen.find.nothing"],
    [drawn(find, { readings: { listed: UNREAD } }), "screen.find.nothing-listed"],
    [
      drawn(find, {
        memory: { frontier: { level: "documents", part: "not_looked", turned: [] } },
        readings: { frontier: UNREAD },
      }),
      "screen.find.frontier-none",
    ],
    [
      drawn(findIn, {
        subject: "INFO-1",
        memory: { asked: { kinds: ["money"], term: null } },
        readings: { found: UNREAD },
      }),
      "screen.find-in.none-recognized",
    ],
  ] as const) {
    assert.ok(says("screen.shell.could-not-read"), none);
    assert.ok(!says(none), none);
  }
});

// canon:crnvxr — Find
test("nothing found is said of the whole only where all of it was looked through", () => {
  assert.ok(searched().says("screen.find.nothing"));
  const cut = searched({ lanes: [lane({ looked: "bounded", cuts: [{ by: "own_bound" }] })] });
  assert.ok(cut.says("screen.find.nothing-so-far") && !cut.says("screen.find.nothing"));
  const unread = searched({
    lanes: [lane(), { lane: "money", searched: false, not: { why: "unreadable", code: "failed" } }],
  });
  assert.ok(unread.says("screen.find.nothing-so-far"));
  // A part whose look was cut stands with the way on, also where another part found something.
  const some = searched({
    lanes: [
      lane({ hits: [{ key: "d", undetermined: [], document: "INFO-1" }] }),
      lane({ lane: "money", of: "records", looked: "bounded", cuts: [{ by: "own_bound" }], next: "n" }),
    ],
  });
  assert.ok(some.says("screen.find.part-none-so-far") && some.says("screen.intake.page-next"));
});

// canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
test("what is found says how settled its figures are, which later state is held of them, and its reason or its lack", () => {
  const settled = { is: "preliminary", reading: "r", place: {}, quote: "Unofficial results" };
  const document = (id: string, standing: unknown, brought: object) => ({
    document: id,
    name: id,
    address: null,
    grade: { letter: "B", rests: "fetched", gap: "no_replayable_archive" },
    entered: AT,
    heldFrom: null,
    text: { text: "read", complete: "whole" },
    releases: [],
    data: { standing, brought: { document: id, why: "none_needed", reasons: [], later: [], ...brought } },
  });
  const certified = { document: "INFO-2", standing: "final", words: "Certified results" };
  const shown = (why: object, ...others: readonly ReturnType<typeof document>[]) => {
    const documents = [document("INFO-1", settled, { later: [certified], ...why }), ...others];
    const hits = documents.map((one) => ({ key: one.document, undetermined: [], document: one.document }));
    return searched({ lanes: [lane({ hits })], documents });
  };
  const alone = shown({ why: "none_yet" });
  for (const key of ["calc.standing.preliminary", "screen.document.brought-later", "calc.standing.final"])
    assert.ok(alone.says(key), key);
  assert.ok(alone.says("review.why-brought-in.none_yet") && alone.says("screen.find.later-open"));
  const both = shown({ why: "none_yet" }, document("INFO-2", "not_read", {}));
  assert.ok(both.says("screen.find.earlier-of") && !both.says("screen.document.brought-later"));
  const reasons = [{ reason: "to show how the count changed", by: "bo", at: AT }];
  const given = shown({ why: "given", reasons });
  assert.ok(given.says("screen.find.brought-by") && !given.says("review.why-brought-in.none_yet"));
  // Whoever may not see the later state reads the reason, and nothing of that state.
  const unseen = shown({ why: "given", reasons, later: [] });
  assert.ok(unseen.says("screen.find.brought-by") && !unseen.says("screen.document.brought-later"));
  // canon:8ghvb1 — Undetermined is a first-class answer
  // That nobody has read the figures and that a later state can't be told are each said.
  const brought = { why: "cannot_be_told", reasons: [], later: null };
  const told = (data: object) => {
    const documents = [{ ...document("INFO-1", settled, {}), data }];
    return searched({ lanes: [lane({ hits: [{ key: "h", undetermined: [], document: "INFO-1" }] })], documents });
  };
  assert.ok(told({ standing: "not_read", brought }).says("interpretation.not_read"));
  assert.ok(told({ standing: "several", brought }).says("screen.find.later-untold"));
});

// canon:dk2vmd — Where sources differ and the member hasn't chosen, a list leads with the latest, and a calculation shows them all and waits
// canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
test("the list of everything held marks a lesser state of the same figures, by the name of the later one", () => {
  const item = (id: string, data: object) => ({
    ...{ kind: "document", id, name: id, state: null, changed: AT, awaitsReview: false, marks: null },
    data,
  });
  const later = [{ document: "INFO-2", standing: "final", words: "Certified results" }];
  const night = { standing: "not_stated", brought: { why: "none_yet", reasons: [], later } };
  const certified = { standing: "not_stated", brought: { why: "none_needed", reasons: [], later: [] } };
  const items = [item("INFO-2", certified), item("INFO-1", night)];
  const within = { in: "whole", widenedFrom: null };
  const rest = { next: null, limit: 25, total: 2, awaitingReview: 0, leftOut: [], within, unread: false, at: AT };
  for (const as of ["list", "table"]) {
    const { says } = drawn(find, { memory: { as }, readings: { listed: yes({ items, ...rest }) } });
    assert.ok(says("screen.find.earlier-of") && says("review.why-brought-in.none_yet"), as);
  }
});

// canon:4s7mpn — Attestation is verification: outside the cap arithmetic, scoped to its extent, and a member's act
test("a cited passage that was found says where more may stand at its place than was read", () => {
  const cited = (readInPart: boolean) => {
    const place = { kind: "pdf-page", ref: "page 1", page: 0 };
    const said = { hidden: false, machineRead: true, wordsWider: false, useLimit: null };
    const piece = { address: "A1", document: "INFO-1", place, ...said, readInPart };
    const hits = [{ key: "c", undetermined: [], piece, excerpt: null }];
    return searched({ lanes: [lane({ lane: "content", of: "content", hits })] });
  };
  assert.ok(cited(true).says("screen.document.more-stands-here"));
  assert.ok(!cited(false).says("screen.document.more-stands-here"));
});

// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("where something is looked for to choose, that nothing matches is said only once all was looked through", () => {
  const looked = (over: object) =>
    drawn(explore, {
      memory: { looking: { for: "from", words: "ortega" } },
      readings: { looked: yes(answer({ lanes: [lane(over)] })) },
    });
  assert.ok(looked({}).says("screen.find.look-none"));
  const cut = looked({ looked: "bounded", cuts: [{ by: "own_bound" }] });
  assert.ok(cut.says("screen.find.look-none-so-far") && !cut.says("screen.find.look-none"));
  // Things that can't be chosen may stand before a question that can.
  const plans = [{ key: "t", item: "PLAN-1", type: "plan", title: "A plan", undetermined: [] }];
  assert.ok(looked({ lane: "team", of: "team", hits: plans, next: "n" }).says("screen.find.look-none-so-far"));
});

// canon:crnvxr — Find
test("a field nobody knows is said to have been looked for as plain words", () => {
  const warnings = [{ typed: "colour:red", dropped: false, code: "field_unknown", field: "colour" }];
  const { says } = searched({ read: { warnings, sort: null } });
  assert.ok(says("query.field_unknown") && says("screen.find.read-as-words"));
});

// canon:k8nvg1 — When all the words find nothing, the any-of-them reading is run and the answer says so
test("a search that was widened says that nothing held all of the words, or that this isn't known yet", () => {
  const hits = [{ key: "d", undetermined: [], document: "INFO-1" }];
  const wider = (cut: readonly string[]) => searched({ joined: "any", allFoundNone: { cut }, lanes: [lane({ hits })] });
  assert.ok(wider([]).says("screen.find.none-of-all"));
  assert.ok(wider([]).says("screen.find.any-of-them"));
  assert.ok(wider(["passages"]).says("screen.find.none-of-all-so-far"));
  assert.ok(wider(["passages"]).says("screen.find.look-on-for-all"));
});

// canon:crnvxr — Find
test("where nobody looked is told from where somebody looked and found nothing", () => {
  const frontier = (part: string, entry: object) =>
    drawn(find, {
      memory: { frontier: { level: "documents", part, turned: [] } },
      readings: {
        frontier: yes({
          level: "documents",
          opened: { first: AT, since: AT },
          entries: { items: [entry], next: null },
          tally: null,
          notRead: [],
        }),
      },
    });
  const address = { kind: "address", address: "https://example.org/minutes" };
  const missing = { missing: "nobody_looked", notRuledOut: [], atOpening: false };
  const none = frontier("not_looked", {
    looked: false,
    missing,
    subject: address,
    channel: "link",
    foundIn: null,
    throughHunch: false,
  });
  const absent = frontier("looked", {
    looked: true,
    latest: { subject: address, state: "looked_absent", at: AT, lastSeen: null },
    lastVerified: null,
    unreachableSince: null,
    candidate: true,
    repair: null,
    known: [],
  });
  assert.ok(!none.says("looks.looked_absent") && absent.says("looks.looked_absent"));
  // The term stands at the head of the section too, which both have.
  const nobody = ({ keys }: { readonly keys: readonly string[] }) =>
    keys.filter((key) => key === "mark.gap.nobody.name").length;
  assert.equal(nobody(none), nobody(absent) + 1);
  // An address that is not told is said to be gone for good only where it is.
  const untold = (withheld: object) =>
    frontier("looked", {
      looked: true,
      latest: { subject: { kind: "address", address: null, ...withheld }, state: "present", at: AT, lastSeen: null },
      lastVerified: AT,
      unreachableSince: null,
      candidate: false,
      repair: null,
      known: [],
    });
  assert.ok(untold({}).says("screen.shell.expunged"));
  const held = untold({ withheld: true });
  assert.ok(held.says("screen.find.words-held") && !held.says("screen.shell.expunged"));
});

// canon:crnvxr — Find
test("watching and flagging are offered only for a kind that a mark can be set on", () => {
  // What is picked in the list of what is held, or, of an inquiry, in the list of the team's questions.
  const listed = (kind: string) =>
    ({ kind, id: kind, name: null, state: null, changed: null, awaitsReview: false, marks: null }) as never;
  const picked = (...kinds: readonly string[]) => {
    const view = onPicked({ remember: () => {} }, kinds.map(listed), kinds);
    return { acts: actsIn(view), keys: keysIn(view) as readonly string[] };
  };
  for (const { acts } of [picked("document"), picked("inquiry"), picked("action"), picked("plan")])
    assert.ok(acts.includes("mark_watched") && acts.includes("flag_second_look"));
  assert.deepEqual(picked("watch").acts, ["hold_selection"]);
  // Nor is a member sent to pick one of several, where none can be marked.
  assert.ok(!picked("watch", "watch").keys.includes("screen.find.mark-one"));
});

// canon:2fvj3r — Expunging
test("of a note removed for good it is said by whom and on what ground, and of one held it isn't", () => {
  const flagged = (told: object) =>
    drawn(find, {
      readings: {
        listed: yes({
          items: [
            {
              kind: "document",
              id: "INFO-1",
              name: "Budget",
              state: null,
              changed: AT,
              awaitsReview: false,
              marks: { watched: false, flagged: { by: "bo", at: AT, ...told } },
              data: null,
            },
          ],
          next: null,
          limit: 25,
          total: 1,
          awaitingReview: 0,
          leftOut: [],
          within: { in: "whole", widenedFrom: null },
          unread: false,
          at: AT,
        }),
      },
    });
  const removed = flagged({ note: null, expunged: { by: "ana", at: AT, ground: "confidential" } });
  assert.ok(removed.says("screen.find.flagged-by"));
  assert.ok(removed.says("screen.find.flag-note-removed") && removed.says("store.confidential"));
  const held = flagged({ note: "The total looks wrong.", expunged: null });
  assert.ok(held.says("screen.find.flagged-by") && !held.says("screen.find.flag-note-removed"));
});

const match = (key: string, kind: string, read: object) => ({
  key,
  kind,
  document: "INFO-1",
  place: { kind: "pdf-page", ref: "page 3", page: 2 },
  words: "as written",
  part: "body",
  says: "document",
  hidden: false,
  machineRead: false,
  read,
  row: null,
  recorded: [],
  recordedMore: false,
});
const foundIn = (matches: readonly object[], memory: object = {}, cameOut = "found") =>
  drawn(findIn, {
    subject: "INFO-1",
    memory: { asked: { kinds: ["people", "dates"], term: null }, ...memory },
    readings: {
      zone: yes({ zone: "America/Los_Angeles" }),
      questions: yes({ items: [{ question: "INQ-1", words: "Why?" }], next: null }),
      found: yes({
        given: {
          matches,
          next: null,
          limit: 25,
          kinds: [
            { kind: "people", cameOut },
            { kind: "dates", cameOut },
          ],
          readIn: "en",
          notRead: [],
          inScope: 1,
          lookedIn: 1,
          recordedUnread: [],
          recordedUntold: [],
          documents: [],
          within: { in: "documents", documents: 1, others: 0 },
          at: AT,
        },
        each: [
          yes([
            { id: "ENT-1", label: "L. Chen", kind: "person" },
            { id: "ENT-2", label: "Public Works", kind: "body" },
          ]),
        ],
      }),
    },
  });

// canon:r36beb — "Find in this", and browse
test("that there is nothing of a kind is said only once every document was read whole for it", () => {
  const none = foundIn([], {}, "nothing");
  assert.ok(none.says("screen.find-in.none-recognized") && none.says("screen.find-in.nobody"));
  const some = foundIn([], {}, "none_so_far");
  assert.ok(some.says("screen.find-in.none-so-far") && !some.says("screen.find-in.none-recognized"));
});

// canon:zdr2jj — Find in this
test("what is found is recorded by the act of its own kind, and nothing is until a member opens one", () => {
  const person = match("a", "people", { as: "people", entity: "ENT-1", name: "L. Chen", by: "words" });
  const body = match("b", "people", { as: "people", entity: "ENT-2", name: "Public Works", by: "words" });
  const date = match("c", "dates", { as: "date", date: "2025-03-03" });
  const period = match("d", "dates", { as: "period", amount: 7, unit: "days" });
  // Having it looked for again records nothing of what it found.
  assert.deepEqual(foundIn([person, body, date, period]).acts, ["ask_standing"]);
  for (const [one, doing, op] of [
    [person, "person", "record_person_fact"],
    [date, "dated", "ask_for_date"],
    [period, "norm", "declare_norm"],
    [body, "cite", "cite_leg"],
  ] as const)
    assert.deepEqual(foundIn([one], { open: { key: one.key, doing } }).acts, ["ask_standing", op]);
  assert.ok(foundIn([person]).says("screen.find-in.add-fact"));
  assert.ok(!foundIn([body]).says("screen.find-in.add-fact"));
});

/** What a view's act of this name sends, by what is typed and chosen. */
type Offered = {
  args: (given: object) => unknown;
  every?: (args: unknown) => readonly { readonly args: { readonly rests: { readonly document: string } } }[];
};
function offeredBy(view: unknown, op: string): Offered | undefined {
  if (typeof view !== "object" || view === null) return undefined;
  const at = view as { readonly is?: string; readonly op?: string; readonly options?: Offered };
  if (at.is === "act" && at.op === op) return at.options;
  return Object.values(view)
    .map((one) => offeredBy(one, op))
    .find((one) => one !== undefined);
}
const sentBy = (view: unknown, op: string, given: object): unknown => offeredBy(view, op)?.args(given);
/** What an act that is sent once for each of several things sends. */
const everyBy = (view: unknown, op: string, given: object) => {
  const offered = offeredBy(view, op);
  return offered?.every?.(offered.args(given)) ?? [];
};
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
test("a figure found is recorded as settled as its document calls it, in its words and with their passage, and never as final unasked", () => {
  const paid = match("e", "money", { as: "money", figure: null, fault: "not_a_figure" });
  const own = { document: paid.document, extent: paid.place };
  const cover = { kind: "pdf-page", ref: "page 1", page: 0 };
  const sent = (more: Readonly<Record<string, string>>, elsewhere: object | null = null) => {
    const given: Readonly<Record<string, string>> = {
      figure: "$310,000",
      kind: "payment",
      phase: "adopted",
      basis: "undetermined",
      fiscal: "FY2022",
      ...more,
    };
    const of = (name: string) => given[name.replace("money-", "").replace(`-${paid.key}`, "")];
    const { view } = foundIn([paid], {
      asked: { kinds: ["money"], term: null },
      open: { key: paid.key, doing: "money" },
      settledBy: { key: paid.key, looking: null, chosen: elsewhere },
    });
    return sentBy(view, "record_money_fact", {
      typed: (name: string) => of(name) ?? "",
      chosen: (name: string) => of(name) ?? null,
    }) as { readonly standing?: unknown; readonly missing?: unknown };
  };
  assert.equal(sent({}).standing, null);
  assert.equal(sent({ standing: "not_looked" }).standing, null);
  assert.deepEqual(sent({ standing: "undetermined" }).standing, { standing: "undetermined" });
  assert.deepEqual(sent({ standing: "final" }), { missing: "screen.find-in.money-standing-words-needed" });
  const said = { standing: "preliminary", "standing-words": "unaudited" };
  const standing = { standing: "preliminary", words: "unaudited" };
  assert.deepEqual(sent(said).standing, { ...standing, passage: own });
  assert.deepEqual(sent(said, { id: "INFO-9", name: "Cover", place: cover }).standing, {
    ...standing,
    passage: { document: "INFO-9", extent: cover },
  });
});

// canon:crnvxr — Find
test("words looked for stand only after the # of an address, which no server is sent", () => {
  const address = withWords("/app/find", 'sewer "fund"');
  assert.deepEqual(new URL(address, "https://team.example").pathname, "/app/find");
  assert.equal(decodeURIComponent(new URL(address, "https://team.example").hash), '#sewer "fund"');
});

const hop = (id: string, leaves: string, reaches: string, presented: object) => ({
  id,
  owner: "@civicsmith/substrate-entities",
  kind: "proxy_for",
  leaves,
  reaches,
  forward: true,
  cites: [],
  presented,
  undetermined: false,
  derivation: null,
});
const GRADED = { presented: "graded", grade: { scale: "connection", letter: "B" }, ends: null };
const walked = (over: object = {}) =>
  yes({
    given: {
      paths: [],
      reached: false,
      level: null,
      hubs: [],
      truncated: null,
      atDepth: [],
      visited: 1,
      depth: 8,
      removed: [],
      ...over,
    },
    each: [],
  });
const END = { id: "ENT-2", name: "The lease", place: null };
const chainsTo = (over: object, memory: object = {}) =>
  drawn(explore, { subject: "ENT-1", memory: { to: END, ...memory }, readings: { between: walked(over) } });

// canon:2t9rhc — The exploration's bounds: depth 8 by default and 10 at most, 1,000 per hop, 5,000 nodes; past them the answer is "truncated"
test("that nothing joins two ends is said only where the whole of the look was made", () => {
  assert.ok(chainsTo({ reached: false }).says("screen.explore.none"));
  const cut = chainsTo({ reached: null, truncated: { bound: "nodes", cut: [] } });
  assert.ok(cut.says("screen.explore.none-untold") && !cut.says("screen.explore.none"));
  assert.ok(cut.says("screen.explore.stopped"));
  const from = (over: object) => drawn(explore, { subject: "ENT-1", readings: { around: walked(over) } });
  assert.ok(from({}).says("screen.explore.nothing-joined"));
  const hub = from({
    hubs: [{ node: "ENT-1", owner: "@civicsmith/substrate-entities", kind: "proxy_for", setSize: 9 }],
  });
  assert.ok(hub.says("screen.explore.joined-untold") && !hub.says("screen.explore.nothing-joined"));
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a chain whose dates don't settle the day is never said to hold", () => {
  const checked = (undetermined: boolean) => {
    // Only a step that was worked out is worked out again.
    const derived = { ...hop("REL-1", "ENT-1", "ENT-2", GRADED), derivation: { method: "m" } };
    const path = { hops: [derived], grade: null, lead: false, undetermined };
    return drawn(explore, {
      subject: "ENT-1",
      memory: { to: END, checking: { at: "found REL-1", path } },
      readings: {
        between: walked({ reached: true, paths: [path] }),
        checked: yes({ hops: [{ rederived: true, matches: true, undetermined: false }], matches: true, lead: false }),
      },
    });
  };
  assert.ok(checked(false).says("screen.explore.checked-holds"));
  assert.ok(!checked(true).says("screen.explore.checked-holds"));
});

// canon:87nzj6 — The member opens a question from a chain; no finding rests on a declared or hunch step
test("a chain that stands twice on the screen is acted on where the member opened it alone", () => {
  const step = hop("REL-1", "ENT-1", "ENT-2", GRADED);
  const path = { hops: [step], grade: null, lead: false, undetermined: false };
  const { acts } = drawn(explore, {
    subject: "ENT-1",
    memory: { trail: ["ENT-1", "ENT-2"], steps: { "ENT-2": [step] }, asking: { at: "built REL-1", path } },
    readings: { around: walked({ paths: [path] }) },
  });
  assert.deepEqual(acts, ["open_question"]);
});

// canon:em9qzk — A declared hop is presented at D, a hunch hop is ungraded and walked only in its inquiry, and a path through either is a lead
test("a chain through a declared step is a lead, and only there can a source be attached", () => {
  const path = (presented: object, lead: boolean) => ({
    hops: [hop("REL-1", "ENT-1", "ENT-2", presented)],
    grade: { scale: "connection", letter: lead ? "D" : "B" },
    lead,
    undetermined: false,
  });
  const lead = chainsTo({ reached: true, paths: [path({ presented: "declared", letter: "D" }, true)] });
  assert.ok(lead.says("screen.explore.lead") && lead.says("screen.explore.attach"));
  const evidenced = chainsTo({ reached: true, paths: [path(GRADED, false)] });
  assert.ok(!evidenced.says("screen.explore.lead") && !evidenced.says("screen.explore.attach"));
});

// canon:y0f0b8 — Follow from here: every connection within bounds, and the most direct path by a fact-based order
test("shorter paths stand beside a chain the member built, and go when they keep theirs", () => {
  const short = { hops: [hop("REL-9", "ENT-1", "ENT-3", GRADED)], grade: null, lead: false, undetermined: false };
  const built = (keepMine: boolean) =>
    drawn(explore, {
      subject: "ENT-1",
      memory: {
        trail: ["ENT-1", "ENT-2", "ENT-3"],
        steps: { "ENT-2": [hop("REL-1", "ENT-1", "ENT-2", GRADED)], "ENT-3": [hop("REL-2", "ENT-2", "ENT-3", GRADED)] },
        keepMine,
      },
      readings: { shorter: walked({ reached: true, paths: [short] }) },
    });
  assert.ok(built(false).says("screen.explore.built") && built(false).says("screen.explore.evidenced"));
  assert.ok(built(true).says("screen.explore.built") && !built(true).says("screen.explore.evidenced"));
});

// canon:84jpq6 — Asking a standing question
test("what was found can be kept asked, and one that ended can be cleared but not stopped", () => {
  const kept = (state: object) => ({
    question: "STQ-1",
    words: "Why?",
    ask: { search: { query: "sewer" } },
    every: "weekly",
    until: "2026-12-31",
    state,
    look: null,
    full: false,
  });
  const asking = (state: object) =>
    drawn(ask, {
      memory: { words: "sewer" },
      readings: { found: yes({ given: answer(), each: [] }), kept: yes({ items: [kept(state)], next: null }) },
    }).acts;
  assert.deepEqual(asking({ state: "running", next: null }), ["ask_standing", "stop_standing"]);
  assert.deepEqual(asking({ state: "ended", at: AT, by: "last_day" }), ["ask_standing", "clear_standing"]);
});

const OVER = "take_over_register_standing";
const FIGURE = { figure: 3, how: "stated", at: AT };
const register = (over: object = {}) => ({
  register: "fec",
  kind: "campaign_finance",
  name: "Donations",
  source: "A commission",
  address: "https://example.org/",
  listed: { from: "profiles", basis: "" },
  access: "open",
  bytes: FIGURE,
  rows: FIGURE,
  parts: [],
  columns: [{ heading: "Name", keeps: true, role: { holds: "name", part: null } }],
  useLimit: null,
  asksOne: [],
  waits: null,
  held: { rows: 3, lastRead: AT },
  ...over,
});
const held = (over: object, memory: object = {}, readings: Readonly<Record<string, Reading<never>>> = {}) =>
  drawn(registers, {
    memory: { register: "fec", ...memory },
    readings: { all: yes({ items: [register(over)], next: null }), ...readings },
  });

const YEAR = { covers: "period", period: { unit: "year", start: "2024-01-01", end: "2024-12-31" } };
const NONE = { standing: "undetermined", words: null, passage: null, by: null };
const DATED = { dated: "served", on: AT };
const ORIGIN = { came: "served", address: null, at: AT, changed: null };
/** A file of a register, as the record holds it, and a version of a row that it has. */
const heldFile = (id: string, over: object = {}) => ({
  file: id,
  data: { part: "a", covers: YEAR },
  confirmed: { by: "ana", at: AT },
  dated: DATED,
  standing: NONE,
  order: "last",
  why: "none_needed",
  origin: ORIGIN,
  document: null,
  inside: null,
  ...over,
});
const version = (id: string, over: object = {}) => ({
  then: { name: "Donations", source: "", address: "" },
  document: `INFO-${id}`,
  place: { kind: "sheet-range", ref: "A2" },
  source: { file: id, confirmed: null, origin: { came: "given", at: AT, published: null }, sha256: "a" },
  line: 2,
  from: { file: id, dated: DATED, origin: ORIGIN },
  order: "last",
  at: AT,
  cells: [],
  heldFrom: null,
  ...over,
});
const heldRow = (over: object = {}) => ({
  row: "ROW-1",
  register: "fec",
  of: { part: "a", covers: YEAR },
  latest: version("FILE-1"),
  versions: 1,
  beside: 0,
  standing: { standing: "stands" },
  asOf: { file: "FILE-1", dated: DATED, origin: ORIGIN },
  amendment: { of: null, by: [] },
  matches: [],
  useLimit: null,
  ...over,
});

// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
test("a register of company officers is listed, and can't be brought in", () => {
  assert.ok(held({}).acts.includes("plan_register_import"));
  const officers = held({ waits: "officers_wait" });
  assert.ok(officers.says("screen.registers.officers-wait"));
  assert.ok(!officers.acts.includes("plan_register_import"));
});

// canon:kq53rp — Files of different periods of a register stand side by side, and neither replaces the other
// canon:jfhj0y — A register file whose own date isn't known is dated by a member with a reason, or stands out of order
// canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
test("a register comes in once a member confirmed what its files cover, and a reason beside a better file is asked and never needed", () => {
  const says = {
    covers: { covers: YEAR, from: "name", words: "2024" },
    dated: { dated: "undetermined" },
    standing: NONE,
  };
  const better = heldFile("FILE-1");
  const plan = {
    plan: "PLAN-1",
    register: "fec",
    parts: null,
    filter: {},
    from: { at: "source" },
    for: "team",
    files: [{ part: "a", said: says, covers: YEAR, opened: true, better }],
    ...{ asks: FIGURE, keeps: FIGURE, adds: FIGURE, changes: FIGURE, behind: FIGURE, holds: FIGURE },
    minutes: 1,
    inStretches: true,
    leftOut: [],
    watched: { watched: false, why: "no_project" },
    counted: { count: "not_asked" },
  };
  const zone = yes({ zone: "America/Los_Angeles" });
  const args = (covering: object, typed: Readonly<Record<string, string>>, op = "import_register") =>
    sentBy(held({}, { plan, covering }, { zone }).view, op, {
      typed: (name: string) => typed[name] ?? "",
      chosen: () => null,
    });
  const file = "file-PLAN-1-a";
  assert.deepEqual(args({}, {}), { missing: "screen.registers.what-covers-needed" });
  assert.deepEqual(args({ [file]: "so" }, {}), {
    plan: "PLAN-1",
    confirmed: [{ part: "a", covers: YEAR }],
    reason: null,
  });
  // What a plan was worked out by is what is begun: another period, or a date, is worked out first.
  const days = { [`${file}-first`]: "2023-01-01", [`${file}-last`]: "2023-12-31" };
  assert.deepEqual(args({ [file]: "period" }, days), { missing: "screen.registers.plan-again-needed" });
  assert.deepEqual(
    args(
      { [file]: "period" },
      { ...days, [`${file}-date`]: "2024-02", [`${file}-date-why`]: "Its cover" },
      "plan_register_import",
    ),
    {
      register: "fec",
      parts: null,
      filter: {},
      from: { at: "source" },
      for: "team",
      stated: [
        {
          part: "a",
          covers: { covers: "period", period: { unit: "named", start: "2023-01-01", end: "2023-12-31" } },
          date: { on: { value: "2024-02", precision: "edtf", zone: "America/Los_Angeles" }, reason: "Its cover" },
          standing: null,
        },
      ],
      by: "estimate",
    },
  );
  const shown = held({}, { plan }, { zone });
  for (const key of ["better-held", "better-why-help", "address-untold", "date-it"])
    assert.ok(shown.says(`screen.registers.${key}`), key);
  // Of a file that the plan didn't open, nothing is said of its headings.
  const unopened = {
    ...plan,
    files: [{ part: "a", said: { ...says, covers: null }, covers: null, opened: false, better: null }],
  };
  const closed = held({}, { plan: unopened }, { zone });
  assert.ok(closed.says("screen.registers.said-elsewhere-unopened"));
  for (const key of ["file-untold", "said-elsewhere"]) assert.ok(!closed.says(`screen.registers.${key}`), key);
  // A reading that ended since its file says another period is begun again once that period is confirmed.
  const ended = {
    import: "RIMP-1",
    register: "fec",
    parts: null,
    filter: {},
    covers: [],
    for: "team",
    behind: { member: "ana" },
    watched: { watched: false, why: "no_project" },
    until: null,
    last: {
      reading: "READ-1",
      files: [heldFile("FILE-9", { why: "none_given" })],
      began: AT,
      ended: AT,
      doing: "cut",
      cut: { why: "period_unconfirmed", part: "a", said: says },
      rows: { added: 0, changed: 0, behind: 0, gone: 0, notFound: 0, held: 0, undetermined: 0, passedOver: 0 },
      unsaid: [],
    },
  };
  const brought = (one: object, memory: object = {}) =>
    held({}, memory, { zone, imports: yes({ given: { items: [one], next: null }, each: [] }) });
  const again = (covering: object, why = "") =>
    sentBy(brought(ended, { covering }).view, "read_register_import_again", {
      typed: (name: string) => (name === "why-RIMP-1-READ-1" ? why : ""),
      chosen: () => null,
    });
  assert.deepEqual(again({}), { missing: "screen.registers.what-covers-needed" });
  assert.deepEqual(again({ "file-RIMP-1-a": "so" }, "To compare"), {
    import: "RIMP-1",
    from: { at: "source" },
    stated: [{ part: "a", covers: YEAR, date: null, standing: null }],
    reason: "To compare",
  });
  // A file that came in beside a better one with no reason is asked about under the import that brought it.
  assert.ok(brought(ended).says(codeWord("registers", "none_given")));
  assert.ok(brought(ended, { settling: "RIMP-1/FILE-9" }).acts.includes("settle_file"));
});

// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
test("a row shows the limit on its use, and that nothing was found is said of the rows held alone", () => {
  const row = heldRow({ useLimit: { limit: "fec", law: "11 CFR 104.15", words: "Not for soliciting." } });
  const found = (items: readonly object[], searched: readonly object[] = []) =>
    held(
      {},
      { sought: { registers: null, filter: {}, order: "latest" } },
      { found: yes({ given: { items, next: null, searched, cannot: [], undetermined: false }, each: [] }) },
    );
  assert.ok(found([row]).says("screen.registers.use-limit"));
  assert.ok(found([row]).acts.includes("cite_row"));
  assert.ok(found([]).says("screen.registers.none") && found([]).says("screen.registers.none-says"));
  // Where some rows were not searched, that none matches isn't known.
  const part = found([], [{ register: "fec", lastRead: AT, by: [], others: "not_told", unsearched: true }]);
  assert.ok(!part.says("screen.registers.none"));
  assert.ok(part.says("screen.registers.none-known") && part.says("screen.registers.unsearched-of"));
});

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
test("a row is removed for good on a ground the member chose, and a demand is named", () => {
  const { view } = held(
    {},
    { sought: { registers: null, filter: {}, order: "latest" } },
    {
      found: yes({
        given: { items: [heldRow()], next: null, searched: [], cannot: [], undetermined: false },
        each: [],
      }),
    },
  );
  const sent = (ground: string | null, typed: Readonly<Record<string, string>> = {}) =>
    sentBy(view, "remove_row", {
      chosen: (name: string) => (name === "ROW-1-ground" ? ground : null),
      typed: (name: string) => typed[name] ?? "",
      reason: "Not ours to hold",
    });
  assert.deepEqual(sent(null), { missing: "screen.intake.ground-needed" });
  assert.deepEqual(sent("lawful_demand", { "ROW-1-kind": "deletion" }), { missing: "screen.intake.ground-more" });
  assert.deepEqual(sent("lawful_demand", { "ROW-1-kind": "deletion", "ROW-1-demand": "Letter of May 2" }), {
    row: "ROW-1",
    ground: { ground: "lawful_demand", demandKind: "deletion", demand: "Letter of May 2" },
    reason: "Not ours to hold",
  });
});

// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
test("what paused since its member left can be taken over", () => {
  const paused = { runs: false, next: null, why: ["member_gone"] };
  const alert = {
    alert: "RALERT-1",
    service: "courtlistener",
    identifier: "1",
    project: null,
    behind: { member: "bo", since: AT, active: false },
    running: { runs: true },
    until: null,
    asked: AT,
    told: null,
  };
  const standing = (running: object) =>
    sentBy(held({}, {}, { alerts: yes({ items: [{ ...alert, running }], next: null }) }).view, OVER, {});
  assert.deepEqual(standing(paused), { standing: "RALERT-1" });
  assert.equal(standing({ runs: true }), undefined);
  const watched = (turn: object) =>
    sentBy(
      held(
        {},
        {},
        {
          imports: yes({
            given: {
              items: [
                {
                  import: "RIMP-1",
                  register: "fec",
                  parts: null,
                  filter: {},
                  covers: [],
                  for: "team",
                  behind: { member: "bo", since: AT, active: false },
                  watched: { watched: true, turn },
                  until: null,
                  last: {
                    ...{ reading: "READ-1", files: [], began: AT, ended: AT, doing: "done", cut: null, unsaid: [] },
                    rows: {
                      added: 0,
                      changed: 0,
                      behind: 0,
                      gone: 0,
                      notFound: 0,
                      held: 0,
                      undetermined: 0,
                      passedOver: 0,
                    },
                  },
                },
              ],
              next: null,
            },
            each: [],
          }),
        },
      ).view,
      OVER,
      {},
    );
  assert.deepEqual(watched(paused), { standing: "RIMP-1" });
  assert.equal(watched({ runs: true, next: null }), undefined);
});

// canon:fnvpg0 — Two states of the same register data are both kept, in the order of their own dates
// canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
test("the files of a register stand by period and in order, what nobody said of one is asked there, and a row shows every version of it", () => {
  const files = [
    heldFile("FILE-2"),
    heldFile("FILE-1", { order: "earlier", confirmed: null, why: "none_given" }),
    heldFile("FILE-3", { order: "out_of_order", dated: { dated: "undetermined" } }),
  ];
  const shown = (memory: object = {}) =>
    held({}, { filesOf: "fec", ...memory }, { files: yes({ items: files, next: null }) });
  const all = shown();
  for (const key of [
    codeWord("registers", "last"),
    codeWord("registers", "earlier"),
    codeWord("registers", "none_given"),
    "screen.registers.unconfirmed",
    "screen.registers.files-apart",
  ])
    assert.ok(all.says(key), key);
  // A reason alone doesn't confirm a period that nobody had confirmed: that is chosen too.
  const settled = (
    covering: object,
    typed: Readonly<Record<string, string>>,
    id = "FILE-1",
    chosen: Readonly<Record<string, string>> = {},
  ) =>
    sentBy(shown({ settling: id, covering }).view, "settle_file", {
      typed: (name: string) => typed[name] ?? "",
      chosen: (name: string) => chosen[name] ?? null,
      ticked: () => [],
    });
  const why = { "held-FILE-1-why": "To show how it changed" };
  assert.deepEqual(settled({}, why), { missing: "screen.registers.what-covers-needed" });
  assert.deepEqual(settled({ "held-FILE-1": "so" }, why), {
    file: "FILE-1",
    said: { covers: YEAR, date: null, standing: null },
    reason: "To show how it changed",
  });
  assert.deepEqual(settled({}, {}, "FILE-2"), { missing: "screen.registers.settle-needed" });
  // How final its source calls a file is said with the source's words and where they stand.
  const calls = { "held-FILE-2-standing": "preliminary", "held-FILE-2-standing-in": "line" };
  const note = { "held-FILE-2-standing-words": "Subject to change", "held-FILE-2-standing-line": "3" };
  assert.deepEqual(settled({}, {}, "FILE-2", calls), { missing: "screen.registers.standing-words-needed" });
  assert.deepEqual(settled({}, note, "FILE-2", calls), {
    file: "FILE-2",
    said: {
      covers: YEAR,
      date: null,
      standing: { standing: "preliminary", words: "Subject to change", passage: { in: "line", line: 3 } },
    },
    reason: null,
  });
  // A file chosen to be set beside another is paired by what it covers now, and not by what it did when it was chosen.
  const other = { covers: "period", period: { unit: "year", start: "2025-01-01", end: "2025-12-31" } };
  const chosen = heldFile("FILE-1", { data: { part: "a", covers: other } });
  assert.ok(shown({ first: chosen }).says("screen.registers.set-beside-it"));

  const row = heldRow({ versions: 3, beside: 1, amendment: { of: "ROW-0", by: [] } });
  const versions = [
    version("FILE-2"),
    version("FILE-1", { order: "earlier" }),
    version("FILE-3", { order: "out_of_order" }),
  ];
  const found = held(
    {},
    { sought: { registers: null, filter: {}, order: "latest" }, opened: "ROW-1" },
    {
      found: yes({ given: { items: [row], next: null, searched: [], cannot: [], undetermined: false }, each: [] }),
      opened: yes({
        given: { row, items: versions, next: null },
        each: [yes({ row: heldRow({ row: "ROW-0" }), items: [], next: null })],
      }),
    },
  );
  for (const key of ["versions-apart", "one-entry", "is-amended"])
    assert.ok(found.says(`screen.registers.${key}`), key);
});

// canon:xrz93h — The difference between two states of a register can be seen and cited as evidence
test("a row that differs between two files is cited with both, and one that can't be cited yet says so in place of the act", () => {
  const cell = (written: string) => [{ heading: "Name", role: { holds: "name", part: null }, written, read: null }];
  const [before, after] = [version("FILE-1", { cells: cell("Ana") }), version("FILE-2", { cells: cell("Anna") })];
  const pair = { first: "FILE-1", second: "FILE-2" };
  const shown = (citable: boolean, memory: object = {}) =>
    held(
      {},
      { pair, did: "changed", ...memory },
      {
        between: yes({
          first: heldFile("FILE-1", { order: "earlier" }),
          second: heldFile("FILE-2"),
          stands: "earlier",
          items: [{ row: heldRow(), did: "changed", before, after, citable }],
          next: null,
          others: "not_told",
        }),
        questions: yes({ items: [{ question: "QUES-1", words: "Who gave?" }], next: null }),
      },
    );
  assert.deepEqual(sentBy(shown(true).view, "cite_difference", {}), { ...pair, row: "ROW-1" });
  const untold = shown(false);
  assert.ok(!untold.acts.includes("cite_difference"));
  assert.ok(untold.says("screen.registers.difference-untold") && untold.says("screen.registers.read-for-all"));
  // Until then the row can be cited as either file has it.
  assert.deepEqual(sentBy(untold.view, "cite_row", {}), { row: "ROW-1", document: "INFO-FILE-1" });
  const legs = everyBy(shown(true, { differs: ["FILE-1-FILE-2-ROW-1"] }).view, "cite_leg", {
    chosen: (name: string) => (name.endsWith("-role") ? "supports" : "QUES-1"),
  });
  assert.deepEqual(
    legs.map(({ args }) => args.rests.document),
    ["INFO-FILE-1", "INFO-FILE-2"],
  );
});

// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("that nothing changed is said of a watched number only once it was read, and all of it compared", () => {
  const alert = (asked: string | null) =>
    drawn(registers, {
      readings: {
        alerts: yes({
          items: [
            {
              alert: "RALERT-1",
              service: "courtlistener",
              identifier: "1",
              running: { runs: true },
              until: null,
              asked,
              told: null,
            },
          ],
          next: null,
        }),
      },
    });
  assert.ok(alert(AT).says("screen.registers.no-change"));
  assert.ok(!alert(null).says("screen.registers.no-change"));
  const followed = (rows: object, failing: object | null = null) =>
    drawn(registers, {
      readings: {
        followed: yes({
          items: [
            {
              follow: "FOLLOW-1",
              subject: { of: "register_query", address: "https://example.org/", identifier: "1", is: "filer" },
              settings: { every: "weekly" },
              running: { runs: true },
              until: null,
              last: { began: AT, settled: AT, whole: failing === null, rows },
              lastReached: AT,
              failing,
              reliedOn: false,
            },
          ],
          next: null,
        }),
      },
    });
  const same = { added: 0, changed: 0, removed: 0, undetermined: 0 };
  assert.ok(followed(same).says("screen.registers.no-change-last"));
  assert.ok(!followed({ ...same, undetermined: 2 }).says("screen.registers.no-change-last"));
  assert.ok(followed({ why: "no_rows" }).says("screen.registers.unread-no-rows"));
  // canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
  // canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
  const told = (failing: object | null) =>
    followed(same, failing).keys.filter((key) => /\.failing|why-nothing-read|moved-to/.test(key));
  // Why a reading brought nothing stands beside the count that it is among.
  assert.deepEqual(
    told({ times: 2, since: AT, heldBack: 0, why: "leads_elsewhere", leadsTo: "https://b.example", other: null }),
    ["screen.watched.failing", codeWord("following", "leads_elsewhere"), "screen.watched.moved-to"],
  );
  const paced = { why: "held_by_our_pacing", leadsTo: null, other: null };
  const held = codeWord("following", "held_by_our_pacing");
  assert.deepEqual(told({ times: 0, since: AT, heldBack: 3, ...paced }), [
    "screen.watched.failing-held-alone",
    "screen.watched.failing-held-means",
    held,
  ]);
  assert.deepEqual(told({ times: 1, since: AT, heldBack: 1, ...paced, other: { why: "refused", leadsTo: null } }), [
    "screen.watched.failing",
    codeWord("following", "refused"),
    "screen.watched.failing-held",
    "screen.watched.failing-held-means",
    held,
  ]);
  assert.deepEqual(told(null), []);
});

// canon:tnxf4b — The removal of cited material is never silent
test("what went where connections were walked is said once for every walk, where none is left too", () => {
  const over = { removed: [{ went: "passage", document: "INFO-9", on: "2026-12-20" }] };
  const { keys } = drawn(explore, {
    subject: "ENT-1",
    memory: { to: END },
    readings: { around: walked(over), between: walked(over) },
  });
  assert.ok(keys.includes("screen.explore.none"));
  assert.equal(keys.filter((key) => key === "screen.subject.removed-from-letter").length, 1);
});
