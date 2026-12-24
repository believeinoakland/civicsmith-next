// What these screens say and offer, drawn from given readings. They need no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import * as capture from "@civicsmith/intake-capture";
import * as fetching from "@civicsmith/intake-fetch";
import * as fileSafety from "@civicsmith/intake-file-safety";
import * as sources from "@civicsmith/intake-sources";
import * as content from "@civicsmith/slice-content";
import * as following from "@civicsmith/slice-following";
import * as inquiry from "@civicsmith/slice-inquiry";
import * as looks from "@civicsmith/slice-looks";
import * as operations from "@civicsmith/slice-operations";
import * as entities from "@civicsmith/substrate-entities";
import * as organisations from "@civicsmith/substrate-organisations";
import { actsIn, keysIn, misnamed, type Reading, type Screen, type ScreenView } from "@civicsmith/ui-shell";
import { add } from "../src/add.ts";
import { archive } from "../src/archive.ts";
import { LIMITS } from "../src/bring.ts";
import { file } from "../src/file.ts";
import { held } from "../src/held.ts";
import { inbox } from "../src/inbox.ts";
import { leads } from "../src/leads.ts";
import { OPS } from "../src/ops.ts";
import { source } from "../src/source.ts";
import { watched } from "../src/watched.ts";
import { clockTyped } from "../src/when.ts";

const MEMBER = {
  member: "ana",
  active: true,
  administrator: false,
  founder: false,
  capabilities: ["contribute"],
  expertise: [],
  cover: null,
};
const yes = (value: unknown): Reading<never> => ({ is: "read", value: value as never });
const UNREAD: Reading<never> = { is: "refused", refusal: { code: "failed" }, op: null };
const AT = "2026-10-04T16:12:00.000Z";

const WAITING: Reading<never> = { is: "waiting" };

type Given = {
  readonly me?: object;
  readonly subject?: string;
  readonly within?: string | null;
  readonly memory?: object;
  readonly readings?: Readonly<Record<string, Reading<never>>>;
};
/** A screen as it stands with what is given, by the words it says and the acts it offers; and all it is made of, as text. */
function drawn<R, M>(screen: Screen<R, M>, { me = MEMBER, subject, within = null, memory, readings = {} }: Given = {}) {
  const view = screen.draw({
    address: { subject: subject ?? null, within, secret: null },
    beside: null,
    me,
    // What a test doesn't give is still being asked for.
    readings: new Proxy(readings, { get: (given, name: string) => given[name] ?? WAITING }),
    memory: { ...screen.memory, ...memory },
    remember: () => {},
    offers: () => true,
    go: () => {},
    print: () => {},
    liking: { theme: "device", pace: "promptly", sounds: false, language: "en" },
    choose: () => {},
    device: { own: false, left: null },
    team: null,
  } as unknown as ScreenView<R, M>);
  return { keys: keysIn(view) as readonly string[], acts: actsIn(view), text: JSON.stringify(view) };
}

const GRADE = {
  letter: "B",
  rests: "fetched",
  by: null,
  coAttested: true,
  owed: [],
  lowered: false,
  unprotected: false,
  gap: "no_replayable_archive",
};
const DOCUMENT = {
  document: "INFO-1",
  capture: "d",
  bytes: 1,
  uncaptured: null,
  name: "a.pdf",
  mediaType: null,
  address: null,
  entered: AT,
  setAside: null,
  weighing: { classification: "fact", criticality: "crucial", by: "ana" },
  grade: GRADE,
  heldFrom: null,
  limitedTo: null,
  repeatedBy: 0,
};
const HELD = { held: DOCUMENT, by: "ana", onBehalfOf: null, askedFor: [], notInABatch: [], filesHeld: 0 };
const page = (...items: readonly unknown[]) => yes({ items, next: null });

// canon:rzqj80 — Every use of another package names an item of its contract
test("each op is asked for by its own name", () => {
  const ops = {
    ...capture,
    ...fetching,
    ...fileSafety,
    ...content,
    ...inquiry,
    ...operations,
    ...sources,
    ...following,
    ...looks,
    ...entities,
    ...organisations,
  };
  assert.deepEqual(misnamed(OPS, ops as unknown as Parameters<typeof misnamed>[1]), []);
});

// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
test("the largest files stated before one is added are those that are taken in", () => {
  const taken = capture.CAPTURE_LIMITS;
  for (const [kind, most] of Object.entries(LIMITS)) assert.equal(most, taken[kind as keyof typeof LIMITS], kind);
  assert.ok(drawn(add, { memory: { way: "file" } }).keys.includes("screen.add.limits"));
});

// canon:y550ez — Add
test("wherever a photo is added, the member is reminded once what to leave out of it", () => {
  for (const way of ["file", "saw"]) {
    const { keys } = drawn(add, { memory: { way } });
    assert.equal(keys.filter((key) => key === "screen.add.photo-reminder").length, 1, way);
  }
});

// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("a list that could not be read is never said to be empty", () => {
  const drawings = [
    drawn(add, { readings: { requests: UNREAD, logins: UNREAD } }),
    drawn(held, { readings: { held: UNREAD, aside: UNREAD } }),
    drawn(archive, { subject: "INFO-1", readings: { document: yes(DOCUMENT), entries: UNREAD } }),
    drawn(file, { readings: { holds: UNREAD } }),
    drawn(inbox, { readings: { inbox: UNREAD, gatekeeper: UNREAD, turnedAway: UNREAD } }),
    drawn(source, { subject: "SRC-1", readings: { source: UNREAD, given: UNREAD, looks: UNREAD } }),
    drawn(leads, { readings: { leads: UNREAD } }),
    drawn(watched, {
      readings: { watches: UNREAD, due: UNREAD, sweeps: UNREAD, requests: UNREAD, follows: UNREAD },
    }),
  ];
  for (const { keys } of drawings) {
    assert.ok(keys.includes("screen.shell.could-not-read"));
    assert.ok(!keys.some((key) => key.endsWith("-none") || key.endsWith(".none")));
  }
});

// canon:ey2qg5 — An act the member may not perform is absent, never grayed, and no act is drawn before the member is known
test("somebody who may only read is told so, and given nothing to fill in", () => {
  const { acts, keys } = drawn(add, { me: { ...MEMBER, capabilities: [] } });
  assert.deepEqual(acts, []);
  assert.ok(keys.includes("screen.add.cannot"));
  assert.ok(!keys.includes("screen.add.address"));
});

// canon:g4rm4t — Crucial or contested material is never released in a batch, and is shown as not eligible with the reason
test("a crucial capture can't be picked with others, and is vouched for by itself once looked over", () => {
  const crucial = { ...HELD, notInABatch: ["crucial"] };
  const review = {
    held: DOCUMENT,
    refusals: [],
    cautions: [],
    notInABatch: ["crucial"],
    attestations: [],
    matched: [],
    seen: "s",
  };
  const readings = { held: page(crucial), aside: page(), review: yes(review) };
  const listed = drawn(held, { readings });
  assert.ok(listed.keys.includes("screen.held.alone"));
  assert.ok(!listed.text.includes('"pick"'));
  assert.ok(drawn(held, { readings: { held: page(HELD), aside: page() } }).text.includes('"pick"'));
  const reviewed = drawn(held, { readings, memory: { review: "INFO-1" } });
  assert.ok(reviewed.keys.includes("screen.intake.vouch-one"));
});

// canon:2r9zeb — Archive
// canon:njnvtz — A file that cannot be cut out unambiguously is not filed at all, and the reason is named
// canon:k2b07q — An archive that needs more memory than the main program has is read in a container, and until then waits and says so
test("an archive refused whole or waiting never reads as empty, and a file not filed says why", () => {
  const counts = { filed: 0, already_held: 0, not_filed: 0, no_file: 0, waiting: 0 };
  const shown = (entries: object) =>
    drawn(archive, {
      subject: "INFO-1",
      readings: {
        document: yes(DOCUMENT),
        entries: yes({ counts, refused: null, waits: null, entries: { items: [], next: null }, ...entries }),
      },
    }).keys;
  const refused = shown({ refused: { why: "archive-ambiguous", limit: null } });
  assert.ok(refused.includes("screen.archive.refused") && !refused.includes("screen.archive.none"));
  const waiting = shown({ waits: { why: "needs_memory", since: AT } });
  assert.ok(waiting.includes("screen.shell.waiting-for") && !waiting.includes("screen.archive.none"));
  const locked = { index: 0, name: "a", bytes: 1, state: { entry: "not_filed", why: "member-encrypted", limit: null } };
  const listed = shown({ counts: { ...counts, not_filed: 1 }, entries: { items: [locked], next: null } });
  assert.ok(listed.includes("screen.archive.entry-not-filed"));
  assert.ok(!listed.includes("screen.archive.not-opened"), "the reason has words of its own");
});

const SAFETY = {
  document: "INFO-1",
  file: "d",
  use: { use: "released", since: AT, by: "clear_verdict", releases: [] },
  threat: { threat: "high", reasons: ["not_fetched"], active: [] },
  holds: [],
  latestScan: null,
  deeperCheck: null,
  deeperTools: { tools: null, why: "no_tool_on", askInstead: null },
  copyTools: { tools: null, why: "no_tool_on", askInstead: null },
  original: { opens: "after_warnings", confirm: ["own_device", "macros_off"], scanFirst: false },
};
const opening = (safety: object, memory: object = {}) =>
  drawn(file, {
    subject: "INFO-1",
    memory,
    readings: {
      document: yes(DOCUMENT),
      safety: yes({ ...SAFETY, ...safety }),
      view: yes({ of: "d", use: SAFETY.use, view: "not_begun" }),
      copy: yes(null),
      notes: page(),
    },
  });

// canon:a6888d — When the original of a file opens
test("a risky file's original is led to only once each warning is confirmed, and one held back not at all", () => {
  const leads = "/api/files/original";
  assert.ok(!opening({}).text.includes(leads));
  assert.ok(opening({}).keys.includes("screen.file.risk"));
  assert.ok(opening({}, { confirmed: ["own_device", "macros_off"] }).text.includes(leads));
  assert.ok(!opening({ original: { opens: "not_now", why: "file_not_in_use" } }).text.includes(leads));
});

// canon:a7gg5j — A hold is released by two different members, each with a reason
test("whoever gave the first word for a release may take it back, and another member may give the second", () => {
  const hold = (by: string) => ({
    hold: "h",
    document: "INFO-1",
    file: "d",
    findings: [],
    warning: false,
    placed: AT,
    stands: true,
    word: { by, at: AT, reason: "Ours" },
    released: null,
    ended: null,
    takenBack: [],
    secondEngineMay: false,
  });
  const mine = opening({ holds: [hold("ana")] }).acts;
  assert.ok(mine.includes(OPS.takeBackRelease.name) && !mine.includes(OPS.releaseHold.name));
  const theirs = opening({ holds: [hold("bo")] }).acts;
  assert.ok(theirs.includes(OPS.releaseHold.name) && !theirs.includes(OPS.takeBackRelease.name));
});

const ITEM = {
  item: "INBX-1",
  kind: "knock",
  received: AT,
  status: "new",
  file: null,
  words: "Look at this",
  contact: "ring at the back",
  source: "SRC-1",
  pseudonym: null,
  answer: null,
  about: null,
  handled: null,
  expunged: null,
  document: null,
  project: null,
  holdsPublication: false,
};

// canon:zs2kg2 — Inbox
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
test("what a source took back can only be recorded, and says that it holds publication", () => {
  const withdrawal = {
    ...ITEM,
    kind: "answer",
    answer: { to: "everything", answer: "withdraw", at: AT },
    holdsPublication: true,
  };
  const listed = drawn(inbox, { readings: { inbox: page(withdrawal) } });
  assert.ok(listed.keys.includes("screen.inbox.holds-publication") && !listed.text.includes('"pick"'));
  const { acts } = drawn(inbox, { subject: "INBX-1", readings: { item: yes(withdrawal) } });
  assert.deepEqual(acts, [OPS.recordAnswer.name]);
  const knock = drawn(inbox, { subject: "INBX-1", readings: { item: yes(ITEM) } });
  assert.ok(knock.acts.includes(OPS.pullItem.name) && knock.acts.includes(OPS.discardItems.name));
  assert.ok(knock.keys.includes("screen.inbox.contact-stays"));
});

// canon:zy2aav — A stored detail names who may read it, and every read is logged
// canon:gdav1q — A hostile disclosure is the exposer's claim, not confirmed by the team
test("a detail of a source is withheld from whoever may not read it, and a hostile claim is never shown as confirmed", () => {
  const entry = {
    entry: "e1",
    at: AT,
    by: "bo",
    revealed: { kind: "name" },
    how: "hostile",
    knownTo: "public",
    detail: "held",
    expunged: null,
    confirmed: false,
    readers: ["bo"],
    mayRead: false,
    supersedes: null,
    confirms: null,
    supersededBy: null,
    consented: [],
  };
  const shown = (over: object) =>
    drawn(source, {
      subject: "SRC-1",
      readings: {
        source: yes({
          source: "SRC-1",
          pseudonym: null,
          rung: "unknown",
          rests: [],
          pseudonymConsented: [],
          history: [{ ...entry, ...over }],
          withdrawalWaiting: false,
          known: null,
        }),
      },
    });
  const others = shown({});
  assert.ok(others.keys.includes("mark.gap.withheld.name") && others.keys.includes("screen.source.not-confirmed"));
  assert.ok(!others.acts.includes(OPS.readDetail.name));
  assert.ok(shown({ readers: ["ana"], mayRead: true }).acts.includes(OPS.readDetail.name));
});

// canon:q8r5es — Leads
test("a lead nobody looked into says so, and only its writer can share it, with the project the screen was opened from", () => {
  const lead = {
    lead: "LEAD-1",
    words: "A report exists",
    locator: null,
    expunged: false,
    by: "ana",
    at: AT,
    sharedWith: [],
    state: null,
  };
  const shown = (by: string, within: string | null) =>
    drawn(leads, {
      subject: "LEAD-1",
      within,
      readings: { lead: yes({ lead: { ...lead, by }, looks: { items: [], next: null } }) },
    });
  assert.ok(shown("ana", null).keys.includes("mark.gap.nobody.name"));
  assert.ok(shown("ana", "PROJ-1").acts.includes(OPS.shareLead.name));
  assert.ok(!shown("ana", null).acts.includes(OPS.shareLead.name));
  assert.ok(!shown("bo", "PROJ-1").acts.includes(OPS.shareLead.name));
});

// canon:tk9pk1 — Watched addresses
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
test("an unscheduled address is listed with why, and each look says what it can't tell and that fetching is paused", () => {
  const look = {
    at: AT,
    as: "ana",
    because: "due",
    address: "https://a.example",
    movedTo: null,
    route: null,
    found: { found: "held_back", why: "cooling_off", until: AT },
    against: null,
    document: null,
    isNew: false,
    rendered: true,
    flagged: false,
  };
  const watch = {
    watch: "WATCH-1",
    version: "v",
    address: "https://a.example",
    against: null,
    project: null,
    basis: "asked",
    from: null,
    behind: { member: "ana", since: AT, active: true },
    schedule: { governs: "nothing", watching: "unmonitorable" },
    running: { next: null, due: false, overdue: false, runs: false, why: ["unwatchable"] },
    until: null,
    last: null,
    lastReached: null,
    failing: null,
  };
  const paused = { by: "bo", at: AT, reason: null };
  const watches = yes({ items: [watch], next: null, paused });
  const { keys, acts } = drawn(watched, { readings: { watches } });
  assert.ok(keys.includes(codeWord("operations", "unwatchable")) && keys.includes("screen.watched.is-paused"));
  assert.ok(!acts.includes(OPS.pauseFetching.name) && !acts.includes(OPS.resumeFetching.name));
  const one = drawn(watched, {
    subject: "WATCH-1",
    readings: { watches, looks: yes({ items: [look], next: null, paused }) },
  }).keys;
  for (const key of ["screen.watched.is-paused", "screen.watched.rendered", "screen.watched.held-back"])
    assert.ok(one.includes(key), key);
});

test("a time of day is read as people write one, and never guessed at", () => {
  const read = ["9:10 AM", "12:05 am", "12:05 p.m.", "14:30", "14:30 pm", "25:00", "9", "9:75"].map(clockTyped);
  assert.deepEqual(read, ["09:10", "00:05", "12:05", "14:30", null, null, null, null]);
});
