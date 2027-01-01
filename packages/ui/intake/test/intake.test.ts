// What these screens say and offer, drawn from given readings. They need no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import * as attestations from "@civicsmith/intake-attestations";
import * as capture from "@civicsmith/intake-capture";
import * as fileSafety from "@civicsmith/intake-file-safety";
import * as gathering from "@civicsmith/intake-gathering";
import * as inboxOps from "@civicsmith/intake-inbox";
import * as memberSignIns from "@civicsmith/intake-member-sign-ins";
import * as review from "@civicsmith/intake-review";
import * as safeViews from "@civicsmith/intake-safe-views";
import * as sourceParts from "@civicsmith/intake-source-parts";
import * as sources from "@civicsmith/intake-sources";
import * as withholding from "@civicsmith/intake-withholding";
import * as authority from "@civicsmith/kernel-authority";
import * as content from "@civicsmith/slice-content";
import * as followReadings from "@civicsmith/slice-follow-readings";
import * as following from "@civicsmith/slice-following";
import * as looks from "@civicsmith/slice-looks";
import * as operations from "@civicsmith/slice-operations";
import * as questionReading from "@civicsmith/slice-question-reading";
import * as standingActs from "@civicsmith/slice-standing-acts";
import * as sweeps from "@civicsmith/slice-sweeps";
import * as entities from "@civicsmith/substrate-entities";
import * as people from "@civicsmith/substrate-people";
import { actsIn, keysIn, misnamed, type Reading, type Screen, type ScreenView } from "@civicsmith/ui-shell";
import { add } from "../src/add.ts";
import { archive } from "../src/archive.ts";
import { LIMITS } from "../src/bring.ts";
import { file } from "../src/file.ts";
import { held } from "../src/held.ts";
import { inbox } from "../src/inbox.ts";
import { besideLater } from "../src/later.ts";
import { leads } from "../src/leads.ts";
import { OPS } from "../src/ops.ts";
import { source } from "../src/source.ts";
import { watched } from "../src/watched.ts";
import { clockTyped, instantOf, lastInstantOf } from "../src/when.ts";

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
  note: null,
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
/** How the source part stands in a Civicsmith no copy was put back into, and in one with a reduced copy, which holds none. */
const NEVER_MOVED = yes({ copies: [] });
const MOVED = yes({ copies: [{ copy: "c", kind: "reduced", taken: AT, putBack: AT, kept: false, opened: null }] });
const page = (...items: readonly unknown[]) => yes({ items, next: null, standings: [] });

// canon:rzqj80 — Every use of another package names an item of its contract
test("each op is asked for by its own name", () => {
  const ops = {
    ...capture,
    ...fileSafety,
    ...safeViews,
    ...authority,
    ...content,
    ...operations,
    ...sources,
    ...sourceParts,
    ...following,
    ...looks,
    ...entities,
    ...people,
    ...gathering,
    ...review,
    ...attestations,
    ...memberSignIns,
    ...questionReading,
    ...sweeps,
    ...standingActs,
    ...inboxOps,
    ...withholding,
    ...followReadings,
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

// canon:y550ez — Add
test("what is added is said to be filed for the project and the question it was opened from, and an account for neither", () => {
  const opened = { subject: "PROJ-1", within: "INQ-1" };
  const file = drawn(add, { ...opened, memory: { way: "file" } }).keys;
  assert.ok(file.includes("screen.add.for-project") && file.includes("screen.add.for-question"));
  const account = drawn(add, { ...opened, memory: { way: "saw" } }).keys;
  assert.ok(account.includes("screen.add.account-apart-project"));
  assert.ok(!account.includes("screen.add.for-project") && !account.includes("screen.add.for-question"));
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
  // canon:jgsbj4 — The knocker's note travels with the capture as their words; their contact detail never leaves the inbox
  const noted = { ...review, held: { ...DOCUMENT, note: "From the clerk" } };
  const told = drawn(held, { readings: { ...readings, review: yes(noted) }, memory: { review: "INFO-1" } });
  assert.ok(told.text.includes("From the clerk") && told.keys.includes("screen.inbox.note-says"));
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
  standings: [],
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
  fileStayed: false,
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

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
test("whoever removes an item for good is told that the document it became stays, and what still holds its file", () => {
  const file = { capture: "d", bytes: 1, name: null, mediaType: "text/plain" };
  const pulled = { ...ITEM, file, words: null, status: "handled", document: "INFO-1" };
  const before = drawn(inbox, { subject: "INBX-1", readings: { item: yes(pulled) } }).keys;
  assert.ok(before.includes("screen.inbox.remove-document") && before.includes("screen.intake.reason-stays"));
  assert.ok(before.includes("screen.inbox.words-alone") && !before.includes("screen.inbox.still-held"));
  const expunged = { by: "ana", at: AT, ground: { ground: "confidential" } };
  const gone = { ...pulled, file: null, contact: null, status: "expunged", expunged };
  const after = drawn(inbox, {
    subject: "INBX-1",
    memory: { stillHeld: { items: ["INBX-2"], documents: ["INFO-1"] } },
    readings: { item: yes(gone) },
  }).keys;
  assert.ok(after.includes("screen.inbox.still-held") && after.includes("screen.inbox.still-held-item"));
  assert.ok(after.includes("screen.inbox.was-removed") && !after.includes("screen.inbox.words-alone"));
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
  const shown = (over: object, { memory = {}, open = [] as object[], about = {} } = {}) =>
    drawn(source, {
      subject: "SRC-1",
      memory,
      readings: {
        open: yes(open),
        source: yes({
          source: "SRC-1",
          pseudonym: null,
          rung: "unknown",
          rests: [],
          pseudonymConsented: [],
          history: [{ ...entry, ...over }],
          withdrawalWaiting: false,
          known: null,
          ...about,
        }),
      },
    });
  const others = shown({});
  assert.ok(others.keys.includes("mark.gap.withheld.name") && others.keys.includes("screen.source.not-confirmed"));
  assert.ok(!others.acts.includes(OPS.readDetail.name));
  assert.ok(shown({ readers: ["ana"], mayRead: true }).acts.includes(OPS.readDetail.name));

  const told = { e1: { entry: "e1", value: "Ruth Ames", link: null, evidence: null, claim: null } };
  const read = { memory: { told } };
  assert.ok(shown({ mayRead: true }, read).text.includes("Ruth Ames"));
  assert.ok(!shown({ mayRead: true, detail: "expunged" }, read).text.includes("Ruth Ames"), "removed for every reader");

  const where = { address: "https://a.example" };
  const open = [{ detail: { entry: "e1" }, is: "name", value: "Ruth Ames", basis: "already_public", where }];
  const public_ = shown({ how: "filing" }, { open, about: { rung: "publicly_known", rests: ["e1"] } });
  assert.ok(public_.text.includes("Ruth Ames") && !public_.keys.includes("mark.gap.withheld.name"));
  // canon:a3z71f — Clicking a reached ladder step shows how it was reached; clicking a grade opens its scale's full ladder
  assert.ok(public_.keys.includes("screen.source.rung-unknown-was"));
});

const SOURCE = {
  source: "SRC-1",
  pseudonym: null,
  rung: "unknown",
  rests: [],
  pseudonymConsented: [],
  history: [],
  withdrawalWaiting: false,
  known: null,
};
const EARLIER = "screen.intake.earlier-missing";

// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
test("whoever says on Add who gave them a file is warned that earlier withdrawals may be missing, once a copy was put back", () => {
  const added = (cameBy: string, parts: Reading<never>) =>
    drawn(add, { memory: { way: "file", cameBy }, readings: { parts } }).keys.includes(EARLIER);
  for (const cameBy of ["handed", "sent"]) assert.ok(added(cameBy, MOVED) && !added(cameBy, NEVER_MOVED), cameBy);
});

// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
test("whoever records an agreement from the inbox, or moves what somebody handed in into the record, is warned of the same", () => {
  const answer = { ...ITEM, kind: "answer", answer: { to: "everything", answer: "consent", at: AT } };
  const opened = (item: object, parts: Reading<never>) =>
    drawn(inbox, { subject: "INBX-1", readings: { item: yes(item), parts } }).keys.includes(EARLIER);
  for (const item of [answer, ITEM]) assert.ok(opened(item, MOVED) && !opened(item, NEVER_MOVED), item.kind);
});

// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
test("whoever records an agreement on a source's page is warned of the same", () => {
  const opened = (parts: Reading<never>) =>
    drawn(source, { subject: "SRC-1", readings: { source: yes(SOURCE), parts } }).keys.includes(EARLIER);
  assert.ok(opened(MOVED) && !opened(NEVER_MOVED));
});

// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
test("whoever removes something of a source is told that a part nobody opened may hold it, once a complete copy was put back", () => {
  const HOLDS = "screen.intake.part-may-hold";
  const back = (kind: string) => yes({ copies: [{ copy: "EXPT-1", kind, kept: false, opened: null }] });
  const entry = { entry: "e1", revealed: { kind: "name" }, how: "source", knownTo: "member", detail: "held" };
  const history = [{ ...entry, supersededBy: null, consented: [], readers: [], mayRead: false, by: "bo", at: AT }];
  const told = (parts: Reading<never>) => [
    drawn(source, {
      subject: "SRC-1",
      memory: { removing: "e1" },
      readings: { source: yes({ ...SOURCE, history }), parts },
    }).keys.includes(HOLDS),
    drawn(inbox, { subject: "INBX-1", readings: { item: yes(ITEM), parts } }).keys.includes(HOLDS),
  ];
  assert.deepEqual(told(back("complete")), [true, true]);
  for (const parts of [back("reduced"), NEVER_MOVED]) assert.deepEqual(told(parts), [false, false]);
});

// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
test("an agreement in doubt says so, and lets a member say which holds; a source is named only where they see it", () => {
  const doubt = { withdrawal: "w1", given: "2026-10-03", source: null, since: AT, settled: null };
  const shown = (...overs: object[]) => {
    const consent = {
      consent: "c1",
      source: "SRC-1",
      of: { detail: "pseudonym", audience: "public" },
      gives: "consent",
      given: AT,
      recorded: AT,
      recordedBy: "ana",
      bySecret: false,
      mayRead: false,
      doubts: overs.map((over) => ({ ...doubt, ...over })),
    };
    return drawn(source, { subject: "SRC-1", readings: { source: yes(SOURCE), consents: page(consent) } });
  };
  const open = shown({});
  assert.ok(open.keys.includes("screen.source.in-doubt-until") && open.text.includes("2026-10-03"));
  assert.equal(open.acts.filter((name) => name === OPS.settleConsent.name).length, 2);
  assert.ok(shown({ source: "SRC-2" }).text.includes("SRC-2"));
  assert.equal(shown({ source: "SRC-1" }).text, open.text, "that the member may not see whose it is isn't told");
  const said = (holds: string) => ({ settled: { holds, by: "bo", at: AT, reason: "She told me so" } });
  const settled = shown(said("consent"));
  assert.ok(settled.text.includes("She told me so") && !settled.acts.includes(OPS.settleConsent.name));
  const reached = (holds: string) => shown(said(holds), { withdrawal: "w2" }).acts.includes(OPS.settleConsent.name);
  assert.ok(reached("consent") && !reached("withdrawal"), "one that a withdrawal ended is in no doubt any more");
});

// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
test("an item whose file stayed behind says so, and offers neither to look at it nor to move it in", () => {
  const file = { capture: "d", bytes: 1, name: "a.pdf", mediaType: null };
  const { keys, acts } = drawn(inbox, {
    subject: "INBX-1",
    readings: { item: yes({ ...ITEM, file, fileStayed: true }) },
  });
  assert.ok(keys.includes("screen.inbox.file-stayed") && !keys.includes("screen.file.safe-view"));
  assert.ok(!acts.includes(OPS.pullItem.name) && acts.includes(OPS.discardItems.name));
});

// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
test("a document shown genuine says by whom, and that the words that said how stayed behind", () => {
  const given = { items: [{ item: null, document: "INFO-1", at: AT }], next: null };
  const shown = { by: "issuer", who: null, how: null };
  const genuine = yes({ given, each: [page({ shown, by: "bo", at: AT, reason: null })] });
  const { keys } = drawn(source, { subject: "SRC-1", readings: { given: yes(given), genuine } });
  for (const key of ["screen.source.shown-genuine", "screen.source.recorded-by", "screen.source.genuine-words-stayed"])
    assert.ok(keys.includes(key), key);
});

// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
test("a detail that a part still closed holds is said to be there, and never that it was not stored", () => {
  const entry = {
    entry: "e1",
    at: AT,
    by: "bo",
    revealed: { kind: "name" },
    how: "source",
    knownTo: "team",
    detail: "held",
    expunged: null,
    confirmed: true,
    readers: ["ana"],
    mayRead: true,
    supersedes: null,
    confirms: null,
    supersededBy: null,
    consented: [],
  };
  const shown = (opened: string | null) =>
    drawn(source, {
      subject: "SRC-1",
      memory: { told: { e1: { entry: "e1", value: null, link: null, evidence: null, claim: null } } },
      readings: {
        source: yes({ ...SOURCE, history: [entry] }),
        parts: yes({ copies: [{ copy: "EXPT-1", kind: "complete", taken: AT, putBack: AT, kept: true, opened }] }),
      },
    });
  for (const opened of [null, AT]) {
    const { keys, text } = shown(opened);
    assert.ok(keys.includes("screen.source.still-closed") && !keys.includes("screen.source.not-stored"));
    // The way to open a part goes by the member's own.
    assert.equal(text.includes("/app/team/EXPT-1"), opened === null);
  }
});

// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
test("what an agreement rests on, once a copy was put back, is said to be perhaps in a part still closed", () => {
  const consent = { consent: "c1", source: "SRC-1", of: "everything", gives: "withdrawal", given: AT, recorded: AT };
  const consents = page({ ...consent, recordedBy: "ana", bySecret: false, mayRead: true, doubts: [] });
  const closed = (parts: Reading<never>) =>
    drawn(source, {
      subject: "SRC-1",
      memory: { rests: { c1: null } },
      readings: { source: yes(SOURCE), consents, parts },
    }).keys.includes("screen.source.evidence-closed");
  assert.ok(closed(MOVED) && !closed(NEVER_MOVED));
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
      readings: { lead: yes({ lead: { ...lead, by }, looks: { items: [], next: null }, standings: [] }) },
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
    page: "as_served",
    archiveSave: "declined",
    schedule: { governs: "nothing", watching: "unmonitorable" },
    running: { next: null, due: false, overdue: false, runs: false, why: ["unwatchable"] },
    until: null,
    last: null,
    lastReached: null,
    failing: null,
    reliedOn: false,
  };
  const paused = { by: "bo", at: AT, reason: null };
  const watches = yes({ items: [watch], next: null, paused, standings: [] });
  const { keys, acts } = drawn(watched, { readings: { watches } });
  assert.ok(keys.includes(codeWord("operations", "unwatchable")) && keys.includes("screen.watched.is-paused"));
  assert.ok(!acts.includes(OPS.pauseFetching.name) && !acts.includes(OPS.resumeFetching.name));
  const one = drawn(watched, {
    subject: "WATCH-1",
    readings: { watch: yes({ ...watch, standings: [] }), looks: yes({ items: [look], next: null, paused }) },
  }).keys;
  for (const key of ["screen.watched.is-paused", "screen.watched.rendered", "screen.watched.held-back"])
    assert.ok(one.includes(key), key);
  // canon:mwn6jz — A watch another open plan or project relies on is shown but not offered for stopping
  const told = (over: object) => {
    const each = { ...watch, ...over };
    const [listed, alone] = [
      drawn(watched, { readings: { watches: yes({ items: [each], next: null, paused, standings: [] }) } }),
      drawn(watched, { subject: "WATCH-1", readings: { watch: yes({ ...each, standings: [] }) } }),
    ];
    const relied = "screen.watched.relied-on";
    return [listed.keys.includes(relied), alone.keys.includes(relied), alone.acts.includes(OPS.stopAct.name)];
  };
  assert.deepEqual(told({}), [false, false, true]);
  assert.deepEqual(told({ reliedOn: true }), [true, true, false]);
  const stopped = { ...watch.running, why: ["stopped"] };
  assert.deepEqual(told({ reliedOn: true, running: stopped }), [false, false, false]);
  const came = { outcome: "already_held", document: "INFO-1", capture: "d", confirmed: "same_bytes", grade: GRADE };
  const added = drawn(add, {
    memory: {
      came,
      watch: { id: "WATCH-1" },
      looked: { looks: [{ ...look, route: "archive" }], paused: "pause_unread" },
    },
  }).keys;
  for (const key of ["screen.watched.by-archive", "screen.watched.rendered", codeWord("operations", "pause_unread")])
    assert.ok(added.includes(key), key);
  assert.ok(!added.includes("screen.watched.is-paused"), "a pause that can't be read is not said to stand");
  // canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
  const unseen = drawn(add, { memory: { came, watch: { id: null } } });
  assert.ok(unseen.keys.includes("screen.add.watched") && !unseen.keys.includes("screen.add.set-how-often"));
  assert.ok(!unseen.acts.includes(OPS.watchDocument.name) && !unseen.acts.includes(OPS.checkNow.name));
});

// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
test("a follow that brings nothing says so in the list, and one held back by the team's own doing says nothing of the source", () => {
  const told = (failing: object | null) => {
    const follow = {
      follow: "FOLLOW-1",
      subject: { of: "register", address: "https://a.example", about: null },
      settings: { every: "weekly" },
      project: null,
      running: { next: AT, due: false, overdue: false, runs: true },
      last: { began: AT },
      lastReached: AT,
      failing,
      reliedOn: false,
    };
    return drawn(watched, { readings: { follows: page(follow) } }).keys.filter((key) =>
      /\.failing|why-nothing-read|moved-to/.test(key),
    );
  };
  // Why a reading brought nothing stands beside the count that it is among.
  const led = { why: "leads_elsewhere", leadsTo: "https://b.example", other: null };
  assert.deepEqual(told({ times: 2, since: AT, heldBack: 0, ...led }), [
    "screen.watched.failing",
    codeWord("following", "leads_elsewhere"),
    "screen.watched.moved-to",
  ]);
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

// canon:t39epn — Due slate
test("what is due is asked for the team or the project the screen was opened from, and one act by the id in its address", () => {
  const asked = (subject: string | null) =>
    JSON.stringify(watched.asks({ subject, within: null, secret: null }, watched.memory, null, null, () => 0));
  assert.ok(asked(null).includes('"op":"due_slate","args":{"project":null'));
  assert.ok(asked("PROJ-1").includes('"op":"due_slate","args":{"project":"PROJ-1"'));
  assert.ok(asked("WATCH-1").includes('"op":"read_watch","args":{"watch":"WATCH-1"}'));
  assert.ok(asked("NREQ-1").includes('"op":"read_named_request","args":{"request":"NREQ-1"}'));
  assert.ok(asked("SWEEP-1").includes('"op":"read_sweep","args":{"sweep":"SWEEP-1"}'));
});

// canon:yw3b6b — A hidden project answers as an id that names nothing
test("a project is called by its name where the member sees it, and nothing leads to one they don't", () => {
  const due = { due: AT, project: "PROJ-1", of: "watch", act: "WATCH-1", address: "https://ours.example" };
  const shown = (standing: Reading<never>) => [
    drawn(add, { subject: "PROJ-1", readings: { project: standing } }).text,
    drawn(watched, { readings: { due: yes({ items: [due], next: null, paused: null, standings: [standing] }) } }).text,
  ];
  for (const text of shown(yes({ project: "PROJ-1", name: "Harbor lease" })))
    assert.ok(text.includes('"Harbor lease"') && text.includes('"PROJ-1"'));
  for (const text of shown({ is: "refused", refusal: { code: "project_absent" }, op: null }))
    assert.ok(!text.includes('"PROJ-1"'));
});

// canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
// canon:phyj1j — What a sweep keeps of its runs, and five conditions that may need a member's look
test("a sweep to be ratified says that a web archive is asked, and each run what it passed over and why", () => {
  const sweep = {
    sweep: "SWEEP-1",
    version: "v",
    fields: {
      title: "Staff reports",
      scope: ["https://a.example"],
      pages: ["https://a.example/p"],
      terms: [],
      paths: [],
      formats: [],
      cadence: "weekly",
      budget: { perRun: 9, backlog: 9 },
      archiveSave: "ask",
    },
    project: "PROJ-1",
    state: "unratified",
    ratified: null,
    takenOut: null,
    behind: { member: "ana", since: AT, active: true },
    running: { next: null, due: false, overdue: false, runs: false, why: ["not_in_force"] },
    waiting: 0,
    conditions: [],
  };
  const run = {
    run: 1,
    began: AT,
    ended: null,
    links: 9,
    cut: 0,
    matched: 9,
    fetched: [],
    skipped: { budget_spent: 9 },
    filed: 0,
    anomaly: null,
  };
  const readings = { sweep: yes({ ...sweep, standings: [] }), runs: yes({ items: [run], next: null, paused: null }) };
  const { keys } = drawn(watched, { subject: "SWEEP-1", readings });
  for (const key of ["screen.add.save-tells", "screen.watched.run-passed", codeWord("operations", "budget_spent")])
    assert.ok(keys.includes(key), key);

  // canon:b7098j — What a search or a standing request finds is listed, not brought in, where the team holds the same data in a later or more final state
  // canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
  const later = { document: "INFO-1", standing: "final", words: "Certified results" };
  const link = { address: "https://a.example/night.pdf", from: "https://a.example/p", why: "later_held", held: later };
  const into = (over: object, memory: object = {}) =>
    drawn(watched, {
      subject: "SWEEP-1",
      memory: { passed: 1, ...memory },
      readings: { ...readings, passed: page({ ...link, ...over }) },
    });
  const listed = into({});
  assert.ok(listed.keys.includes(codeWord("gathering.held-later", "final")) && listed.text.includes('"INFO-1"'));
  assert.ok(listed.keys.includes("screen.watched.bring") && !listed.acts.includes(OPS.captureAddress.name));
  const hidden = into({ held: null });
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  assert.ok(!hidden.keys.includes(codeWord("sweeps", "later_held")));
  assert.ok(hidden.keys.includes("screen.watched.passed-untold") && hidden.keys.includes("screen.watched.bring"));
  assert.ok(!into({ why: "budget_spent", held: null }).keys.includes("screen.watched.bring"));
  const key = `${link.from} ${link.address}`;
  const asked = into({}, { bringing: key });
  assert.ok(asked.acts.includes(OPS.captureAddress.name));
  // Who will read the reason, and that it may be left out, is said before it is written.
  for (const said of ["screen.document.brought-read", "screen.watched.bring-none"])
    assert.ok(asked.keys.includes(said));
  const came = { outcome: "already_held", document: "INFO-2", capture: "d", confirmed: "same_bytes", grade: GRADE };
  assert.ok(into({}, { brought: { link: key, came } }).keys.includes("screen.intake.already-held"));

  // Beside a document that is in already, the other is the one said to be the later.
  const told = besideLater({ document: "INFO-3", why: "none_yet", reasons: [], later: [later] } as never);
  const beside = told === null ? [] : keysIn(told);
  assert.ok(beside.includes("screen.document.brought-later"));
  assert.ok(!beside.includes(codeWord("gathering.held-later", "final")));
});

// canon:f5684r — A consent covers one entry for one audience
test("what was taken back on a day with no time is given its last instant, or now where the day is today", () => {
  const now = new Date(instantOf("2026-10-04", "14:30"));
  assert.equal(lastInstantOf("2026-10-04", now), now.toISOString());
  assert.equal(lastInstantOf("2026-10-03", now), new Date("2026-10-03T23:59:59.999").toISOString());
});

test("a time of day is read as people write one, and never guessed at", () => {
  const read = ["9:10 AM", "12:05 am", "12:05 p.m.", "14:30", "14:30 pm", "25:00", "9", "9:75"].map(clockTyped);
  assert.deepEqual(read, ["09:10", "00:05", "12:05", "14:30", null, null, null, null]);
});
