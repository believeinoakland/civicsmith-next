// What these screens say and offer, drawn from given readings. They need no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import { captureAccountStatement } from "@civicsmith/found-signatures";
import * as acquisition from "@civicsmith/intake-acquisition";
import * as attestations from "@civicsmith/intake-attestations";
import * as capture from "@civicsmith/intake-capture";
import * as gathering from "@civicsmith/intake-gathering";
import * as interpretation from "@civicsmith/intake-interpretation";
import * as review from "@civicsmith/intake-review";
import * as sourceParts from "@civicsmith/intake-source-parts";
import * as sources from "@civicsmith/intake-sources";
import * as text from "@civicsmith/intake-text";
import * as withholding from "@civicsmith/intake-withholding";
import * as authority from "@civicsmith/kernel-authority";
import * as members from "@civicsmith/kernel-members";
import * as provenance from "@civicsmith/kernel-provenance";
import * as actions from "@civicsmith/slice-action-dates";
import * as aiCatalog from "@civicsmith/slice-ai-catalog";
import * as aiUse from "@civicsmith/slice-ai-use";
import * as citing from "@civicsmith/slice-citing";
import * as content from "@civicsmith/slice-content";
import * as contradiction from "@civicsmith/slice-contradiction";
import * as contradictionActs from "@civicsmith/slice-contradiction-acts";
import * as filings from "@civicsmith/slice-filings";
import * as find from "@civicsmith/slice-find";
import * as inquiry from "@civicsmith/slice-inquiry";
import * as litigationHolds from "@civicsmith/slice-litigation-holds";
import * as operations from "@civicsmith/slice-operations";
import * as questionReading from "@civicsmith/slice-question-reading";
import * as renditions from "@civicsmith/slice-renditions";
import * as watches from "@civicsmith/slice-watches";
import * as datasets from "@civicsmith/substrate-datasets";
import * as entities from "@civicsmith/substrate-entities";
import * as money from "@civicsmith/substrate-money";
import * as ties from "@civicsmith/substrate-ties";
import * as time from "@civicsmith/substrate-time";
import { actsIn, keysIn, misnamed, type Reading, type Screen, type ScreenView } from "@civicsmith/ui-shell";
import { contradiction as tension } from "../src/contradiction.ts";
import { document } from "../src/document.ts";
import { areaTyped } from "../src/keeping.ts";
import { OPS } from "../src/ops.ts";
import { RESPECTS_OFFERED } from "../src/settling.ts";
import { accountText } from "../src/signing.ts";
import { figuresGiven } from "../src/stating.ts";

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
const refused = (code: string): Reading<never> => ({ is: "refused", refusal: { code }, op: null });
const WAITING: Reading<never> = { is: "waiting" };

type Given = {
  readonly within?: string;
  readonly memory?: object;
  readonly readings?: Readonly<Record<string, Reading<never>>>;
  readonly remember?: (what: object) => void;
};
/** A screen as it stands with what is given, by the words it says and the acts it offers; and all it is made of, as text. */
function drawn<R, M>(
  screen: Screen<R, M>,
  { within = undefined, memory, readings = {}, remember = () => {} }: Given = {},
) {
  const view = screen.draw({
    address: { subject: "INFO-1", within: within ?? null, secret: null },
    beside: null,
    me: MEMBER,
    // What a test doesn't give is still being asked for.
    readings: new Proxy(readings, { get: (given, name: string) => given[name] ?? WAITING }),
    memory: { ...screen.memory, ...memory },
    remember,
    offers: () => true,
    go: () => {},
    print: () => {},
    liking: { theme: "device", pace: "promptly", sounds: false, language: "en" },
    choose: () => {},
    device: { own: false, left: null },
    team: null,
  } as unknown as ScreenView<R, M>);
  return { keys: keysIn(view) as readonly string[], acts: actsIn(view), text: JSON.stringify(view), view };
}

const AT = "2026-10-04T16:12:00.000Z";
const HELD = {
  document: "INFO-1",
  capture: "3b9f4c1e7b02c210",
  bytes: 1,
  uncaptured: null,
  name: "policy.pdf",
  mediaType: null,
  note: null,
  address: "https://city.example/policy.pdf",
  addressCut: false,
  entered: AT,
  state: "verified",
  setAside: null,
  weighing: { classification: "fact", criticality: "crucial", by: "ana" },
  grade: {
    letter: "B",
    rests: "fetched",
    by: null,
    coAttested: false,
    owed: ["timestamp"],
    lowered: false,
    unprotected: false,
    gap: "no_replayable_archive",
  },
  page: null,
  source: null,
  heldFrom: null,
  limitedTo: null,
  cutFrom: null,
  servedWith: null,
  redactedFrom: null,
  redacted: null,
  repeats: null,
  repeatedBy: 0,
};
const holding = (over: object = {}, ...each: readonly Reading<never>[]) => yes({ given: { ...HELD, ...over }, each });
const TEXT = {
  document: "INFO-1",
  state: { text: "read", complete: "partial", picturesUnread: false, onlyPictures: false, overLimit: false },
  releases: [],
  better: [],
  again: null,
  reading: null,
};
const unit = (page: number, text: string, over: object = {}) => ({
  unit: page + 1,
  kind: "body",
  says: "document",
  place: { kind: "pdf-page", ref: `page ${page + 1}`, page },
  text,
  lead: "",
  hidden: false,
  producers: [],
  machineRead: false,
  ...over,
});
const words = (...items: readonly object[]) => yes({ items, next: null, stillReading: false, releases: [] });
const page = (...items: readonly unknown[]) => ({ items, next: null, standings: [] });

// canon:rzqj80 — Every use of another package names an item of its contract
test("each op is asked for by its own name", () => {
  const ops = {
    // It has a function by the name of an op of capture's, which has to stand over it.
    ...provenance,
    ...members,
    ...authority,
    ...acquisition,
    ...capture,
    ...sources,
    ...sourceParts,
    ...litigationHolds,
    ...content,
    ...contradiction,
    ...inquiry,
    ...actions,
    ...filings,
    ...find,
    ...operations,
    ...watches,
    ...datasets,
    ...money,
    ...time,
    ...entities,
    ...ties,
    ...interpretation,
    ...text,
    ...review,
    ...withholding,
    ...gathering,
    ...attestations,
    ...aiCatalog,
    ...aiUse,
    ...renditions,
    ...contradictionActs,
    ...citing,
    ...questionReading,
  };
  assert.deepEqual(misnamed(OPS, ops as unknown as Parameters<typeof misnamed>[1]), []);
});

// canon:a91wgz — Document
test("words a machine read are labeled so, and the document's own are not", () => {
  const reading = (...units: readonly object[]) =>
    drawn(document, { readings: { document: holding(), text: yes(TEXT), words: words(...units) } }).keys;
  const [own, machine] = [unit(0, "Its own."), unit(0, "Read off a picture.", { unit: 9, machineRead: true })];
  assert.ok(!reading(own).some((key) => key.startsWith("screen.document.machine-read")));
  assert.ok(reading(machine).includes("screen.document.machine-read-says"));
  assert.equal(reading(own, machine).filter((key) => key === "screen.document.machine-read").length, 1);
});

const PIECE = {
  address: "A1",
  document: "INFO-1",
  place: { kind: "pdf-page", ref: "page 1", page: 0 },
  part: null,
  hidden: false,
  wordsWider: false,
  machineRead: true,
  typed: false,
  madeBy: "member",
  stale: false,
  current: true,
  standing: { axis: "capture", mayClaim: "B" },
  useLimit: null,
  heldFrom: null,
};

// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
test("what a machine read, and what the file carries beside its text, is labeled in a marked passage and beside another copy", () => {
  const stretch = { from: 0, to: 4, part: "body", says: "document", hidden: false, machineRead: false };
  const text = {
    words: "Own.Read.Said.",
    digest: "d",
    whole: true,
    stretches: [
      stretch,
      { ...stretch, from: 4, to: 9, machineRead: true },
      { ...stretch, from: 9, to: 14, part: "cell-note", says: "envelope" },
    ],
  };
  const { keys } = drawn(document, {
    memory: { open: { is: "piece", address: "A1" } },
    readings: {
      document: holding(),
      pieces: yes({ given: page({ ...PIECE, machineRead: false }), each: [yes([{ marks: [], more: false }])] }),
      piece: yes({ ...PIECE, text, attestations: [], releases: [] }),
      typings: yes(page()),
    },
  });
  assert.equal(keys.filter((key) => key === "screen.document.machine-read").length, 1);
  assert.equal(keys.filter((key) => key === "screen.document.beside-the-text").length, 1);

  const copies = drawn(document, {
    memory: { view: "copies", against: { document: "INFO-2", earlier: true } },
    readings: {
      document: holding({}, yes(page())),
      text: yes(TEXT),
      words: words(unit(0, "Read off a picture.", { machineRead: true })),
      otherWords: words(unit(0, "Its own.")),
    },
  }).keys;
  assert.equal(copies.filter((key) => key === "screen.document.machine-read").length, 1);
});

// canon:4s7mpn — Attestation is verification: outside the cap arithmetic, scoped to its extent, and a member's act
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
test("a passage says that it was read in part, or by nobody, and what limits its use, beside its translation too", () => {
  const [inPart, limit] = ["screen.document.more-stands-here", "screen.document.use-limit"];
  const nobody = "screen.document.passage-unread";
  const useLimit = { limit: "fec", law: "11 CFR 104.15", words: "Not for soliciting." };
  const stretch = { from: 0, to: 4, part: "body", says: "document", hidden: false, machineRead: true };
  const given = { words: "Read", digest: "d", whole: true, stretches: [stretch] };
  const shown = (text: object, over: object = {}, memory: object = {}) => {
    const piece = { ...PIECE, readInPart: true, useLimit, ...over };
    const { acts, keys } = drawn(document, {
      memory: { open: { is: "piece", address: "A1" }, ...memory },
      readings: {
        document: holding(),
        pieces: yes({ given: page(piece), each: [yes([{ marks: [], more: false }])] }),
        inPart: yes({ given: page(piece), each: [yes({ ...piece, text })] }),
        piece: yes({ ...piece, text, attestations: [], releases: [] }),
        typings: yes(page()),
      },
    });
    const times = (key: string) => keys.filter((one) => one === key).length;
    return { inPart: times(inPart), nobody: times(nobody), limit: times(limit), attests: acts.includes("attest_text") };
  };
  assert.deepEqual(shown(given), { inPart: 1, nobody: 0, limit: 1, attests: true });
  // Beside a translation stands the limit of the passage as it is read now, whatever it was when the words were asked.
  const translated = { text: "Leído", of: "d", useLimit: null };
  assert.equal(shown(given, {}, { translated }).limit, 2);
  const unread = { words: null, why: "not_read" };
  assert.deepEqual(shown(unread), { inPart: 0, nobody: 1, limit: 1, attests: false });
  // One passage is told of alike, closed in the list and opened.
  assert.deepEqual(shown(unread, {}, { open: null }), { inPart: 0, nobody: 1, limit: 1, attests: false });
  assert.deepEqual(shown(given, { readInPart: false, useLimit: null }), {
    inPart: 0,
    nobody: 0,
    limit: 0,
    attests: true,
  });
});

// canon:9ckwj8 — Read a document's extracted text and ask for a re-read
// canon:315838 — Type a transcription of a part, and have a second member attest it
test("a document whose reading was refused whole can be read again and typed", () => {
  const { acts, keys } = drawn(document, {
    memory: { reread: "whole" },
    readings: {
      document: holding(),
      text: yes({ ...TEXT, bytes: 1, state: { text: "not_read", why: { why: "encrypted" } } }),
      rereading: yes({
        each: [{ item: "INFO-1", outcome: { ok: true, value: {} } }],
        all: { pages: null, ocrPages: null, pictures: 0, about: null, stales: false },
        seen: "s",
      }),
    },
  });
  assert.ok(acts.includes("read_again") && acts.includes("type_part"));
  assert.ok(keys.includes("screen.document.reread-pages-untold"));
});

// canon:4vtfh4 — A capability not held is absent from the interface and refused by the operation
test("the fields for signing how it was captured stand only for the member who captured it", () => {
  const fields = (...refusals: readonly object[]) =>
    drawn(document, {
      readings: { document: holding(), needs: yes([{ op: { name: "add_capture_account" }, refusals }]) },
    }).keys.includes("screen.document.account-words");
  assert.ok(fields() && !fields({ code: "not_the_capturer" }));
});

// canon:vdg0d2 — Nothing is chosen for a member unseen: any default is visible and changeable at the moment it applies
test("a name chosen stays that name once another has left the list", () => {
  const name = (text: string) => ({
    reference: { passage: { document: "INFO-1", extent: PIECE.place }, text, key: null, name: text },
    unresolved: true,
  });
  /** The value of the last name offered to be said who it is. */
  const valueIn = (...names: readonly object[]): string | undefined => {
    let last: string | undefined;
    const { text } = drawn(document, { readings: { document: holding(), names: yes({ given: names, each: [] }) } });
    JSON.parse(text, (_, one) => {
      if (String(one?.name).startsWith("unmatched-which")) last = one.takes.one.at(-1).value;
      return one;
    });
    return last;
  };
  assert.ok(valueIn(name("Second")) !== undefined);
  assert.equal(valueIn(name("First"), name("Second")), valueIn(name("Second")));
});

// canon:grd3vj — The member is told what a redacted copy leaves out unmarked, and where it may show words nobody could read
test("a redacted copy can be looked at before it is approved, and one out of use can't be approved", () => {
  const made = (heldFrom: string | null, limitedTo: readonly string[] | null = null) =>
    drawn(document, {
      readings: {
        document: holding({ limitedTo }),
        redactions: yes({
          candidates: [],
          redactions: [
            {
              redaction: "R1",
              document: "INFO-1",
              removals: [],
              made: "here",
              told: null,
              copy: "c0b7",
              bytes: 1,
              heldFrom,
              by: "ana",
              at: AT,
              approved: null,
            },
          ],
          refused: null,
        }),
      },
    });
  const [usable, held] = [made(null), made("scan_hold")];
  assert.ok(usable.text.includes("/app/file/INFO-1/c0b7") && usable.acts.includes("approve_redaction"));
  assert.ok(held.text.includes("/app/file/INFO-1/c0b7") && !held.acts.includes("approve_redaction"));
  assert.ok(held.keys.includes(codeWord("file-safety", "scan_hold")));
  for (const copy of [usable, held]) assert.ok(copy.keys.includes("screen.document.copy-line-ends"));
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  const limited = made(null, []);
  const [byTeam, asLimited] = ["screen.document.copy-seen-by-team", "screen.document.copy-seen-limited"];
  assert.ok(usable.keys.includes(byTeam) && !usable.keys.includes(asLimited));
  assert.ok(limited.keys.includes(asLimited) && !limited.keys.includes(byTeam));
});

// canon:sp88mx — A document obtained in hand carries the issuing body's authority, and a member's cross-check against a posted copy corroborates it
test("a match is listed on either side of it, with who said what of it, and only one that stands can be taken back", () => {
  const match = { held: "INFO-2", posted: "INFO-1", by: "bo", at: AT, reason: "Page by page.", withdrawn: null };
  const back = { ...match, reason: "The seals.", withdrawn: { by: "cy", at: AT, reason: "An earlier draft." } };
  const listing = (over: object, ...items: readonly object[]) =>
    drawn(document, {
      readings: { document: holding(over), matched: yes({ given: page(...items), each: [] }) },
    });
  const [stands, taken, none] = [listing({}, match, back), listing({}, back), listing({})];
  assert.equal(stands.acts.filter((op) => op === "withdraw_match").length, 1);
  assert.ok(!taken.acts.includes("withdraw_match"));
  for (const words of ["bo", "Page by page.", "The seals.", "cy", "An earlier draft."])
    assert.ok(stands.text.includes(JSON.stringify(words)), words);
  assert.deepEqual(
    [stands, taken, none].map(({ keys }) => keys.includes("screen.document.matched")),
    [true, true, false],
  );
  const inHand = listing({ grade: { ...HELD.grade, rests: "member" } }, { ...match, held: "INFO-1", posted: "INFO-2" });
  assert.ok(inHand.acts.includes("withdraw_match") && inHand.acts.includes("corroborate_copy"));
});

// canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
test("a later state is told with the way to it and a line for the reason, and nothing shows where none is needed", () => {
  const later = [{ document: "INFO-9", standing: "final", words: "Certified results" }];
  const given = (reason: string) => ({ reason, by: "bo", at: AT });
  const told = (over: object) =>
    drawn(document, {
      readings: {
        document: holding(),
        brought: yes({
          given: [{ document: "INFO-1", why: "none_needed", reasons: [], later: [], ...over }],
          each: [],
        }),
      },
    });
  const [asked, said] = [
    told({ why: "none_yet", later }),
    told({ why: "given", later, reasons: [given("The page may vanish."), given("It was on the list.")] }),
  ];
  for (const words of ["Certified results", "INFO-9"]) assert.ok(asked.text.includes(JSON.stringify(words)), words);
  assert.ok(asked.keys.includes(codeWord("calc.standing", "final")));
  // Who will read the reason is said before it is written.
  assert.ok(asked.keys.includes("screen.document.brought-read") && asked.acts.includes("give_reason_brought_in"));
  assert.ok(asked.keys.includes(codeWord("review.why-brought-in", "none_yet")));
  for (const words of ["The page may vanish.", "It was on the list."])
    assert.ok(said.text.includes(JSON.stringify(words)), words);
  assert.ok(!said.keys.includes(codeWord("review.why-brought-in", "none_yet")));
  // A reason that a colleague gives meanwhile leaves the line as it was, with what stands in it.
  const line = (memory: object, reasons: readonly object[]) =>
    drawn(document, {
      memory,
      readings: {
        document: holding(),
        brought: yes({ given: [{ document: "INFO-1", why: "given", later, reasons }], each: [] }),
      },
    });
  assert.ok(
    asked.text.includes('"brought-0"') && line({ reasoning: true }, [given("It was.")]).text.includes('"brought-0"'),
  );
  assert.ok(!line({ reasoning: true }, [given("It was.")]).keys.includes("screen.document.brought-again"));
  for (const quiet of [told({}), told({ why: "cannot_be_told", later: null }), told({ why: "asked_for" })])
    assert.ok(!quiet.acts.includes("give_reason_brought_in"));
});

// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
test("what a member states of the figures rests on the document's own words, and what they leave out is undetermined", () => {
  const place = { kind: "pdf-page", ref: "page 1", page: 0 };
  const chose = (own: string) => ({ key: "unit-1", place, text: `1 ${own}`, own });
  const nothing = { measures: null, period: null, standing: null, part: null, of: [], stated: 0 };
  const states = (over: object, fields: Readonly<Record<string, string>> = {}) =>
    figuresGiven(
      { ...nothing, ...over },
      { typed: (name) => fields[name] ?? "", chosen: (name) => fields[name] ?? null },
    );
  const counts = { measures: chose("Votes cast, city of Oakland"), of: [{ id: "ENT-1", name: "Oakland" }] };
  assert.deepEqual(
    states(
      { ...counts, standing: chose("Certified results, June") },
      {
        "figures-what-0": "votes cast",
        "figures-standing-0": "final",
        "figures-words-standing-unit-1-0": "Certified results",
      },
    ),
    {
      data: {
        part: null,
        measures: { what: "votes cast", of: [{ entity: "ENT-1" }], place, quote: "Votes cast, city of Oakland" },
        period: null,
        standing: { is: "final", place, quote: "Certified results" },
      },
    },
  );
  assert.deepEqual(
    [states({}), states(counts), states({}, { "figures-start-0": "2026-06-02" }), states({ standing: chose("Final") })],
    ["needed", "what-needed", "period-needed", "standing-needed"].map((one) => ({
      missing: `screen.document.figures-${one}`,
    })),
  );
  // Whom or where they are of is found among what the team follows.
  const finds = { for: "figures", words: "oak", chosen: null };
  const asks = document.asks(
    { subject: "INFO-1", within: null, secret: null },
    { ...document.memory, finds },
    null,
    null,
    () => 0,
  );
  assert.ok(asks.subjects !== undefined && asks.found === undefined);
  const mine = { stated: "STAT-1", document: "INFO-1", by: "ana", at: AT, from: null, justification: null };
  const holds = { of: "data", data: [{ part: null, measures: null, period: null, standing: null, still: false }] };
  const from = { proposal: "PROP-1", uptake: "as_proposed", machine: { function: "f", version: "1" } };
  const stated = page(
    { ...mine, holds, withdrawn: null },
    { ...mine, stated: "STAT-2", by: "bo", from, holds, withdrawn: null },
  );
  const shown = drawn(document, { readings: { document: holding(), text: yes(TEXT), stated: yes(stated) } });
  assert.ok(shown.acts.includes("state_reading"));
  assert.ok(shown.keys.includes("screen.document.stated-gone") && shown.keys.includes(codeWord("work", "as_proposed")));
  const unread = yes({ ...TEXT, state: { ...TEXT.state, text: "waiting", since: AT, stalled: null } });
  assert.ok(!drawn(document, { readings: { document: holding(), text: unread } }).acts.includes("state_reading"));
  assert.equal(shown.acts.filter((op) => op === "withdraw_stated_reading").length, 1, "each takes back their own");
});

// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
test("the page of a redacted copy says what else it leaves out", () => {
  const redacted = { withheld: [{ class: "health", reason: "r" }], made: "here", leftOut: ["attached_files"] };
  const { keys } = drawn(document, { readings: { document: holding({ redacted }) } });
  assert.ok(keys.includes(codeWord("redaction", "attached_files")));
});

// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
test("an area marked on a photo is never dropped for a tick that there is nothing to cover", () => {
  const given = (edge: string) => ({
    typed: (name: string) => (name.startsWith("area-") && name !== "area-why" ? edge : ""),
    chosen: () => "person",
    ticked: () => ["nothing"],
    file: () => null,
    picked: () => [],
    reason: "",
    password: "",
  });
  assert.ok("missing" in areaTyped(given("10")));
  assert.deepEqual(areaTyped(given("")), []);
});

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("a page with no words says why, and shows none of the next page's", () => {
  const { keys, text } = drawn(document, {
    memory: { page: 6 },
    readings: {
      document: holding(),
      text: yes(TEXT),
      words: words(unit(7, "Words of page eight.")),
      unread: yes(page({ of: "page", page: 6, why: "no-ocr-worker", refusal: null, owed: true })),
    },
  });
  assert.equal(keys.filter((key) => key === codeWord("text", "no-ocr-worker")).length, 2);
  assert.ok(!text.includes("Words of page eight."));
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("what a reader could not tell of a text it read whole is shown, and never among the words not read", () => {
  const part = { of: "part", part: null, at: null, detail: null, count: null } as const;
  const showing = (...items: readonly object[]) =>
    drawn(document, {
      readings: { document: holding(), text: yes(TEXT), words: words(unit(0, "Words.")), unread: yes(page(...items)) },
    }).keys;
  const untold = { ...part, code: "hidden-words-untold", textLost: false };
  const whole = showing(untold);
  assert.ok(whole.includes("screen.document.text-noted") && !whole.includes("screen.document.not-read"));
  assert.ok(whole.includes(codeWord("text", "hidden-words-untold")));
  const both = showing(untold, { ...part, code: "part-unreadable", textLost: true });
  assert.ok(both.includes("screen.document.text-noted") && both.includes("screen.document.not-read"));
});

// canon:gh4hs4 — A captured page's outbound links are evidence, never blanked and never left live
test("a link out of the record opens only from the warning that the member is about to leave it", () => {
  const link = {
    index: 3,
    written: "https://elsewhere.example/a",
    address: "https://elsewhere.example/a",
    partition: "deferred",
    refused: null,
    furniture: { furniture: false, basis: null, by: null, at: AT },
    target: null,
    verdict: null,
  };
  const at = (leaving: number | null, over: object = {}) =>
    drawn(document, {
      memory: { leaving },
      readings: { document: holding(), links: yes({ given: page({ ...link, ...over }), each: [] }) },
    });
  const live = '"href":"https://elsewhere.example/a"';
  assert.ok(at(null).keys.includes("screen.document.none-held") && !at(null).text.includes(live));
  assert.ok(at(3).keys.includes("screen.document.leaving-says") && at(3).text.includes(live));
  assert.ok(!at(3, { address: "data:text/html,hello" }).text.includes('"href":"data:'));
});

// canon:02fp31 — See the versions the record holds of one address
test("two copies stand beside each other, the earlier first, with the words that only one has marked", () => {
  const version = (id: string, at: string) => ({
    document: id,
    capture: "c",
    at,
    last: at,
    by: "publisher",
    cut: false,
    repeats: null,
  });
  const versions = yes(page(version("INFO-1", AT), version("INFO-2", "2026-09-14T16:00:00.000Z")));
  const { text } = drawn(document, {
    memory: { view: "copies", against: { document: "INFO-2", earlier: true } },
    readings: {
      document: holding({}, versions),
      text: yes(TEXT),
      words: words(unit(0, "Closed when the crew is done and a supervisor confirms it.")),
      otherWords: words(unit(0, "Closed when the crew is done.")),
    },
  });
  assert.match(text, /"tag":"ins".{0,120}" and a supervisor confirms it"/);
  assert.ok(!text.includes('"tag":"del"'));
  assert.ok(text.indexOf("screen.document.the-other-copy") < text.lastIndexOf('screen.document.this-copy"'));
});

// canon:2vvmf0 — Wherever the source permits, the system requests two co-attestations at capture
test("an address is watched by the team's setting on public archives, said in words, unless the member chooses either way", () => {
  const watching = (saving: Reading<never>, memory: object = {}) =>
    drawn(document, {
      memory,
      readings: { document: holding({}, yes(page())), text: yes(TEXT), watches: yes(page()), saving },
    });
  const { keys, text } = watching(yes({ on: true, setBy: null, at: null }));
  for (const choice of ["team_setting", "ask", "declined"] as const)
    assert.ok(keys.includes(codeWord("fetch", choice)), choice);
  assert.ok(keys.includes("screen.add.save-on") && text.includes('"stands":"team_setting"'));
  assert.ok(watching(yes({ on: false, setBy: null, at: null })).keys.includes("screen.add.save-off"));
  assert.ok(watching(refused("failed")).keys.includes("screen.add.save-unread"));
  // canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
  // Watched by what the member may not see, it says so once they asked, and asks no more.
  const unseen = watching(refused("failed"), { watchUnseen: true }).keys;
  assert.ok(unseen.includes("screen.add.watched") && !unseen.includes("screen.document.watched-by-none"));
  assert.ok(!unseen.includes("screen.document.watch"));
});

// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
test("whoever says who gave a document is warned that earlier withdrawals may be missing, once a copy was put back", () => {
  const arrival = {
    ...{ document: "INFO-1", arrived: AT, own: true },
    ...{ gave: "unstated", source: null, office: null, wrote: null },
  };
  const copy = { copy: "c", kind: "reduced", taken: AT, putBack: AT, kept: false, opened: null };
  const warned = (...copies: readonly object[]) =>
    drawn(document, {
      memory: { open: { is: "arrival", at: AT } },
      readings: {
        document: holding(),
        arrivals: yes({ arrivals: [arrival], originUnseen: false }),
        sourceParts: yes({ copies }),
      },
    }).keys.includes("screen.intake.earlier-missing");
  assert.ok(warned(copy) && !warned());
});

// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
test("a document shown genuine says that the words stayed behind, though nobody has said yet who gave it", () => {
  const missing = (words: object) => {
    const stated = { shown: { by: "issuer", ...words }, by: "bo", at: AT, reason: null };
    return drawn(document, { readings: { document: holding(), genuine: yes(page(stated)) } }).keys.includes(
      "screen.source.genuine-words-stayed",
    );
  };
  assert.ok(missing({ who: null, how: null }) && !missing({ who: "The county clerk", how: "It is on file there" }));
});

// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("what could not be read of a document is never said to be none", () => {
  const failed = refused("failed");
  const piece = {
    address: "A1",
    place: { kind: "pdf-page", ref: "page 1", page: 0 },
    madeBy: "member",
    stale: false,
    current: true,
    part: "body",
    standing: { axis: "capture", mayClaim: "B" },
    useLimit: null,
    heldFrom: null,
  };
  const { keys } = drawn(document, {
    readings: {
      document: holding({}, failed),
      text: failed,
      resting: failed,
      links: failed,
      arrivals: failed,
      pieces: yes({ given: page(piece), each: [failed] }),
    },
  });
  for (const none of ["cited-by-none", "no-links", "no-arrivals", "only-version", "passages-none"])
    assert.ok(!keys.includes(`screen.document.${none}`), none);
  assert.ok(keys.includes("screen.document.marks-unread"));
});

// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("a page of a list that holds none is not said to be the whole of it", () => {
  const more = { items: [], next: "n" };
  const { keys } = drawn(document, {
    readings: {
      document: holding(),
      noticed: yes({ given: more, each: [] }),
      drawn: yes({ given: { ...more, truncated: false, removed: [] }, each: [] }),
    },
  });
  for (const none of ["citations-none", "connections-none"]) assert.ok(!keys.includes(`screen.document.${none}`), none);

  const taken = { ...CANDIDATE, state: "taken_up", takenUp: { question: "INQ-1", by: "ana", at: AT } };
  const versions = (next: string | null) =>
    drawn(tension, {
      readings: {
        candidate: yes(taken),
        question: yes({ given: taken, each: [yes({ question: "INQ-1", seen: "s", words: "Which?" })] }),
        versions: yes({ given: taken, each: [yes({ items: [], next })] }),
      },
    }).keys.includes("screen.contradiction.no-version");
  assert.ok(versions(null) && !versions("n"));
});

// canon:6nq9zr — A stale mark, a qualifier and a tension are read wherever the side is shown, and never written onto it
test("a passage shows each mark that stands on it, and of a side the member can't see no way to it", () => {
  const marked = (mark: object) =>
    drawn(document, {
      readings: {
        document: holding(),
        pieces: yes({
          given: page({
            address: "A1",
            place: { kind: "document", ref: "the document" },
            madeBy: "member",
            part: "body",
            standing: { axis: "capture", mayClaim: null },
            useLimit: null,
            heldFrom: null,
          }),
          each: [yes([{ marks: [{ candidate: "CTD-1", ...mark }], more: false }])],
        }),
      },
    }).keys;
  assert.ok(marked({ mark: "in_tension" }).includes("screen.document.see-both"));
  const unseen = marked({ mark: "unseen", project: "PROJ-1" });
  assert.ok(unseen.includes(codeWord("contradiction.side-mark.mark", "unseen")));
  assert.ok(!unseen.includes("screen.document.see-both"));
});

// canon:a91wgz — Document
test("a document held out of use says why and shows no words, and one kept to projects says who sees it", () => {
  const { keys } = drawn(document, {
    readings: {
      document: holding({ heldFrom: "awaiting_scan", limitedTo: ["PROJ-1"], state: "collected" }),
      text: yes({
        ...TEXT,
        state: { text: "held", why: "awaiting_scan", since: AT, limit: null, next: [] },
      }),
      words: refused("document_not_in_use"),
    },
  });
  for (const key of ["not-in-use", "collected", "limited", "nothing-to-read"])
    assert.ok(keys.includes(`screen.document.${key}`), key);
});

// canon:yw3b6b — A hidden project answers as an id that names nothing
test("a project is called by its name where the member sees it, and nothing leads to one they don't", () => {
  const watch = { watch: "WATCH-1", project: "PROJ-1", running: { runs: true }, last: null };
  const seen = yes({ project: "PROJ-1", name: "Harbor lease" });
  const shown = (standing: Reading<never>) =>
    drawn(document, {
      readings: {
        document: holding({ limitedTo: ["PROJ-1"] }, yes(page())),
        limits: yes({ given: HELD, each: [standing] }),
        watches: yes({ ...page(watch), standings: [standing] }),
      },
    }).text;
  // Once in what it is limited to, and once in who watches it.
  assert.equal(shown(seen).split('"PROJ-1"').length, 3);
  assert.ok(shown(seen).includes('"Harbor lease"'));
  assert.ok(!shown(refused("project_absent")).includes('"PROJ-1"'));
});

const CONFIDED = {
  document: "INFO-1",
  limitedTo: ["PROJ-1", "PROJ-2"],
  receivedBy: "ana",
  at: AT,
  holder: "ana",
  mayOpen: true,
  tells: [],
};
const confided = (over: object, memory: object = {}, readings: Readonly<Record<string, Reading<never>>> = {}) => {
  const said: object[] = [];
  const shown = drawn(document, {
    readings: {
      document: holding({ limitedTo: ["PROJ-1"] }, yes(page())),
      confided: yes({ given: HELD, each: [yes(page({ ...CONFIDED, ...over }))] }),
      ...readings,
    },
    memory,
    remember: (what) => void said.push(what),
  });
  return { ...shown, said, about: shown.keys.filter((key) => key.startsWith("screen.document.share-")) };
};

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
test("whoever holds limited material may share it, hand it on or open it, and what it has already isn't offered again", () => {
  const holds = confided({});
  assert.ok(holds.acts.includes("open_to_team"));
  for (const key of ["with-more", "hand", "yours"])
    assert.ok(holds.about.includes(`screen.document.share-${key}`), key);
  assert.ok(confided({}, { confiding: "hand" }).acts.includes("hand_over_material"));

  const own = [
    { project: "PROJ-1", name: "The lease", position: "owner" },
    { project: "PROJ-3", name: "Dredging", position: "joined" },
    { project: "PROJ-4", name: "Only invited", position: "invited", sight: "hidden" },
    { project: "PROJ-6", name: "Invited, listed", position: "invited", sight: "discoverable" },
  ];
  const listed = (after: string, more: boolean) => ({
    entries: [{ project: after, name: `Listed ${after}`, request: null }],
    ...{ limit: 50, more, after },
  });
  const readings = {
    ownProjects: yes(own),
    listed: yes({ given: listed("PROJ-2", true), each: [yes(listed("PROJ-5", false))] }),
  };
  const shares = confided(
    {},
    { confiding: "share", listedOn: ["PROJ-2"] },
    {
      ...readings,
      bearings: yes([
        { question: "INQ-1", words: "Who paid?", projects: [{ project: "PROJ-5", name: "Listed PROJ-5" }] },
        { question: "INQ-2", words: "Since when?", projects: [{ project: "PROJ-7", name: "On no page yet" }] },
      ]),
    },
  );
  assert.ok(shares.acts.includes("share_with_projects") && !shares.acts.includes("open_to_team"));
  const offers = (name: string) => shares.text.includes(`"${name}"`);
  const names = ["Dredging", "Invited, listed", "Listed PROJ-5", "The lease", "Listed PROJ-2", "Only invited"];
  assert.deepEqual(names.map(offers), [true, true, true, false, false, false]);
  // What it may bear on is told, and a project named there can be picked, once, though its page isn't read yet.
  // canon:173kb6 — Whoever holds material limited to some projects is told of each discoverable project whose question it bears on, and can share it with those they pick
  assert.ok(offers("On no page yet") && offers("Since when?") && shares.text.includes('"PROJ-7"'));
  assert.equal(shares.text.split('"PROJ-5"').length, 2);
  for (const key of ["ai", "along", "bears"]) assert.ok(shares.about.includes(`screen.document.share-${key}`), key);
  assert.ok(!shares.about.includes("screen.document.share-more"), "there is no page after the last");

  // An archive a file of which another member holds is theirs to hand on alone.
  const stuck = confided({ mayOpen: false });
  assert.ok(stuck.about.includes("screen.document.share-file") && !stuck.acts.includes("open_to_team"));
});

// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
test("to anybody else who reads limited material it is said whose it is to share, or that it is nobody's", () => {
  const others = confided({ holder: "ben", mayOpen: false });
  assert.deepEqual([others.about, others.acts.includes("open_to_team")], [["screen.document.share-holder"], false]);
  assert.deepEqual(confided({ holder: null, mayOpen: false }).about, ["screen.document.share-nobody"]);
});

// canon:htd9m6 — An AI looks by itself through material limited to some projects for what bears on another project's question, and tells only its holder
// canon:sywts2 — The machine may suggest that a held capture bears on a member's work, only under six guards
test("an AI's look through limited material is told to its holder alone, with both lists, and is never said to be on where none looks", () => {
  const nothing = { looks: "on", read: null, bears: [], not: [] };
  const looked = (look: object) => ({
    looked: yes({ given: HELD, each: [yes({ given: page(), each: [yes(look)] })] }),
  });
  const told = ({ keys }: { readonly keys: readonly string[] }) =>
    keys.filter((key) => key.startsWith("screen.document.looks"));

  const unread = confided({}, {}, looked(nothing));
  assert.ok(unread.acts.includes("set_limited_looks"));
  for (const key of ["unread", "untested", "stop"])
    assert.ok(told(unread).includes(`screen.document.looks-${key}`), key);
  const off = confided({}, {}, looked({ ...nothing, looks: "off" }));
  assert.ok(told(off).includes("screen.document.looks-allow") && off.keys.includes(codeWord("watches", "off")));

  const place = { kind: "pdf-page", ref: "page 3", page: 2 };
  const look = {
    looks: "on",
    read: { at: AT, by: [{ model: "Reader", version: "reader-1" }], whole: true },
    bears: [
      {
        question: "INQ-1",
        words: "Who paid?",
        passages: [{ place, words: "The port paid.", machineRead: true, hidden: true, why: "It says who." }],
      },
    ],
    not: [{ question: "INQ-2", words: "Since when?", named: "Harbor Co" }],
  };
  const read = confided({}, {}, looked(look));
  for (const words of ["Who paid?", "The port paid.", "It says who.", "Since when?", "Harbor Co"])
    assert.ok(read.text.includes(JSON.stringify(words)), words);
  assert.ok(read.keys.includes("mark.hint.name") && !told(read).includes("screen.document.looks-untested"));

  // Words that a machine read, or that the file hides, are marked so, and none else are.
  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  const plain = look.bears.map((one) => ({
    ...one,
    passages: one.passages.map((each) => ({ ...each, machineRead: false, hidden: false })),
  }));
  const unmarked = confided({}, {}, looked({ ...look, bears: plain }));
  for (const key of ["machine-read", "hidden", "looks-check"].map((one) => `screen.document.${one}`))
    assert.deepEqual([read.keys.includes(key), unmarked.keys.includes(key)], [true, false], key);

  // Whoever reads it and doesn't hold it is shown none of it, though an answer from before it was handed on still stood.
  assert.deepEqual(told(confided({ holder: "ben", mayOpen: false }, {}, looked(look))), []);
  assert.deepEqual(told(confided({ mayOpen: false }, {}, looked(look))), []);
});

// canon:gkan9r — A resolution records its kind, in three families: dissolved, corrected, genuine
test("the respects offered, and the text of a signed account, are their owners'", () => {
  assert.deepEqual(RESPECTS_OFFERED, contradictionActs.RESPECTS);
  const words = "I saved it\nas it stood.";
  assert.deepEqual(
    new TextEncoder().encode(accountText(HELD.capture, words)),
    captureAccountStatement(HELD.capture as never, words),
  );
});

const sideOf = (id: string, words: string) => ({
  side: { passage: { document: id, address: "A1" } },
  words,
  wordsAbsent: null,
  readInPart: false,
  document: { id, title: id },
  date: null,
  kind: null,
  standing: null,
  by: null,
});
const CANDIDATE = {
  candidate: "CTD-1",
  joined: null,
  raised: { by: "machine", label: "world", at: AT, reason: "The dates differ.", quoted: null },
  saidToConflict: null,
  a: sideOf("INFO-1", "From November."),
  b: sideOf("INFO-2", "From December."),
  held: { a: true, b: true },
  weight: "duty",
  state: "open",
  difference: null,
  resolved: null,
  takenUp: null,
  dismissed: null,
  recommended: [],
  setAside: [],
  facts: [],
  waitsFor: [],
  removed: [],
  asking: [],
  firstActOpens: false,
  standings: [],
};
/** The names of the ops a contradiction offers as it stands. */
const offered = (over: object) => drawn(tension, { readings: { candidate: yes({ ...CANDIDATE, ...over }) } }).acts;

// canon:4s7mpn — Attestation is verification: outside the cap arithmetic, scoped to its extent, and a member's act
test("a side whose words were too long to keep still says that more may stand there than was read", () => {
  const a = { ...CANDIDATE.a, words: null, wordsAbsent: "not_kept", readInPart: true };
  const { keys } = drawn(tension, { readings: { candidate: yes({ ...CANDIDATE, a }) } });
  assert.ok(keys.includes("screen.document.more-stands-here"));
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a side read in part says that more may stand there, and one not read is undetermined, never empty", () => {
  const says = (over: object) => {
    const { keys } = drawn(tension, {
      readings: { candidate: yes({ ...CANDIDATE, a: { ...CANDIDATE.a, ...over } }) },
    });
    return ["screen.document.more-stands-here", "screen.document.passage-unread"].map((key) => keys.includes(key));
  };
  assert.deepEqual(says({}), [false, false]);
  assert.deepEqual(says({ readInPart: true }), [true, false]);
  assert.deepEqual(says({ words: null, wordsAbsent: "not_read", readInPart: true }), [false, true]);
});

type Offered = {
  readonly op: string;
  readonly options: {
    readonly forGood?: (given: { readonly ticked: (field: string) => readonly string[] }) => readonly string[];
    readonly refused?: (refusal: { readonly code: string }) => void;
  };
};
/** The acts a contradiction offers, each as the shell is given it, by the name of its op. */
function optionsOf(given: Given): ReadonlyMap<string, Offered["options"]> {
  const found = new Map<string, Offered["options"]>();
  JSON.stringify(drawn(tension, given).view, (_, at: { readonly is?: string } | null) => {
    if (at?.is === "act") found.set((at as Offered).op, (at as Offered).options);
    return at;
  });
  return found;
}

// canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
// canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
test("a first act, or taking a recommendation, weighs as for good and says what it opens, and only where it does", () => {
  const says = (firstActOpens: boolean, takingOpens: boolean, ticked: readonly string[] = []) => {
    const recommended = [
      { proposal: "WP-1", respects: [{ respect: "scope", reason: "One is a part." }], takingOpens, at: AT },
    ];
    const asking = [
      { project: "PROJ-1", asked: null, askedByAnother: false, named: [], everyoneAsked: false, standing: "stands" },
    ];
    const acts = optionsOf({
      readings: { candidate: yes({ ...CANDIDATE, firstActOpens, recommended, asking }) },
    });
    return ["say_how_they_differ", "dismiss_lead", "take_up_candidate", "set_aside_recommendation", "ask_to_resolve"]
      .filter((op) => acts.has(op))
      .map((op) => [op, ...(acts.get(op)?.forGood?.({ ticked: () => ticked }) ?? [])]);
  };
  const [first, taking] = ["screen.contradictions.first-act", "screen.contradictions.taking-opens"];
  const names = says(false, true).map(([op]) => op);
  assert.ok(names.length >= 4);
  assert.deepEqual(
    says(false, true),
    names.map((op) => [op]),
  );
  assert.deepEqual(
    says(true, false, ["scope"]),
    names.map((op) => [op, first]),
  );
  assert.deepEqual(
    says(false, true, ["scope"]),
    names.map((op) => (op === "say_how_they_differ" ? [op, taking] : [op])),
  );
});

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
test("a respect ticked on a recommendation set aside is sent with that recommendation, while it is asked how they differ", () => {
  const setAside = [
    {
      ...{ proposal: "WP-2", respects: [{ respect: "scope", reason: "One is a part." }], takingOpens: true, at: AT },
      aside: { by: "ben", at: AT, reason: null },
    },
  ];
  const given = (state: string): Given => ({ readings: { candidate: yes({ ...CANDIDATE, state, setAside }) } });
  const ticked = (name: string) => (name === "accept-WP-2" ? ["scope"] : []);
  const sent = optionsOf(given("open")).get("say_how_they_differ") as unknown as {
    readonly forGood: (given: object) => readonly string[];
    readonly args: (given: object) => { readonly respects: readonly object[] };
  };
  const from = { ticked, typed: () => "", chosen: () => null };
  assert.deepEqual(sent.args(from).respects, [{ respect: "scope", accepted: "WP-2", shownBy: [] }]);
  assert.deepEqual(sent.forGood(from), ["screen.contradictions.taking-opens"]);
  const after = drawn(tension, given("dismissed")).keys;
  assert.ok(after.includes("screen.shell.aside-count") && !after.includes("screen.contradiction.accept"));
});

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
test("a proposed reading set aside stands apart with the act that takes it up, and one taken up since without", () => {
  const acts = (over: object) =>
    drawn(document, {
      readings: {
        document: holding(),
        text: yes(TEXT),
        proposals: yes(page()),
        proposalsAside: yes(
          page({
            ...{ id: "P-1", proposal: { proposes: { of: "names", names: [] } }, machine: true, by: "agent", at: AT },
            aside: { by: "ben", at: AT, reason: "The wrong column." },
            ...over,
          }),
        ),
      },
    });
  const open = acts({});
  assert.ok(open.acts.includes("accept_reading") && open.keys.includes("screen.shell.aside-count"));
  const since = acts({ taken: { by: "ana", at: AT } });
  assert.ok(!since.acts.includes("accept_reading") && since.keys.includes("screen.shell.aside-taken"));
});

// canon:cvxbqn — Informing once, at the act, is respect
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
test("whoever concludes is asked of the persons named, and of what is limited only once the act was refused for it", () => {
  const candidate = { ...CANDIDATE, state: "taken_up", takenUp: { question: "INQ-1", by: "ana", at: AT } };
  const concluding = (state: string, refusedLimited: readonly string[] = [], remember = (_: object): void => {}) => {
    const asked = { question: "INQ-1", seen: "s", words: "Which?", state, about: [] };
    return {
      memory: { version: "One", refusedLimited },
      remember,
      readings: {
        candidate: yes(candidate),
        question: yes({ given: candidate, each: [yes(asked)] }),
        versions: yes({
          given: candidate,
          each: [yes(page({ name: "One", claim: null, state: "accepted", accuses: [] }))],
        }),
        personsInIt: yes({
          given: candidate,
          each: [
            yes({
              given: asked,
              each:
                state === "surfaced"
                  ? [yes({ given: { persons: [{ person: "ENT-1", label: "R. Poe" }] }, each: [] })]
                  : [],
            }),
          ],
        }),
      },
    };
  };
  const asks = (...given: Parameters<typeof concluding>) => {
    const { keys } = drawn(tension, concluding(...given));
    return ["screen.contradiction.version-limited", "screen.contradiction.names-persons"].map((key) =>
      keys.includes(key),
    );
  };
  assert.deepEqual(asks("open"), [false, false]);
  assert.deepEqual(asks("surfaced"), [false, true]);
  assert.deepEqual(asks("open", ["One"]), [true, false]);
  assert.deepEqual(asks("open", ["Two"]), [false, false]);
  // What rests on a limited question is refused whatever the member says, so nothing is asked of that.
  const kept: object[] = [];
  const act = optionsOf(concluding("open", [], (what) => void kept.push(what))).get("conclude_candidate");
  act?.refused?.({ code: "rests_on_limited" });
  assert.deepEqual(kept, []);
  act?.refused?.({ code: "target_limited" });
  assert.deepEqual(kept, [{ refusedLimited: ["One"] }]);
  // An ask that the shell can't make throws as the screen opens.
  const asked = tension.asks as unknown as (address: object, memory: object) => object;
  assert.ok(asked({ subject: "CTD-1", within: null }, { ...tension.memory, version: "One" }));
});

// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
test("a conflict isn't concluded on a version that says whether a rule was followed, and nobody is asked of an office", () => {
  const candidate = { ...CANDIDATE, state: "taken_up", takenUp: { question: "INQ-1", by: "ana", at: AT } };
  const once = (value: unknown) => yes({ given: candidate, each: [yes(value)] });
  const pressed = (accuses: readonly object[]) => {
    const version = { name: "One", claim: "It violated the rule.", state: "accepted", accuses };
    const given = {
      memory: { version: "One", kind: "irreconcilable" },
      readings: {
        candidate: yes(candidate),
        question: once({ question: "INQ-1", seen: "s", words: "Which?", state: "open", about: [] }),
        versions: once(page(version)),
        concludedOn: once({ basis: { legs: [{ leg: "l1", note: null, target: { kind: "standard" } }] } }),
      },
    };
    // An accepted version is there, whether or not it can be concluded on.
    assert.ok(!drawn(tension, given).keys.includes("screen.contradiction.no-version"));
    const { args } = optionsOf(given).get("conclude_candidate") as unknown as {
      readonly args: (given: object) => { readonly missing?: string; readonly version?: string };
    };
    const { missing, version: on } = args({
      typed: () => "",
      chosen: () => null,
      ticked: (name: string) => (name === "no-falsifier" ? ["none"] : []),
    });
    return missing ?? on;
  };
  assert.equal(pressed([]), "One");
  assert.equal(pressed([{ in: "claim", words: "violated the rule" }]), "screen.contradiction.version-needed");
});

// canon:tkdmtt — A record candidate is a duty that cannot be muted and leaves only by resolution
// canon:8x26f7 — Two documents in tension
test("a lead alone can be dismissed, and what the team holds is settled by saying how or which", () => {
  const [lead, duty] = [offered({ weight: "lead" }), offered({})];
  assert.ok(lead.includes("dismiss_lead") && !lead.includes("say_one_is_wrong"));
  assert.ok(
    duty.includes("say_how_they_differ") && duty.includes("say_one_is_wrong") && !duty.includes("dismiss_lead"),
  );
  assert.ok(
    !offered({ state: "taken_up", takenUp: { question: "INQ-1", by: "ana", at: AT } }).includes("say_one_is_wrong"),
  );
});

// canon:m3g05t — A world candidate is a lead; an undetermined candidate is a lead, never a duty
test("a lead between two things the team holds is never left as real, but said to be", () => {
  const claim = (question: string) => ({
    ...sideOf("", "It was."),
    side: { claim: { question, version: "One" } },
    document: null,
  });
  const real = codeWord("contradiction", "real_not_pursued");
  const lead = (over: object) => {
    const { keys, acts } = drawn(tension, { readings: { candidate: yes({ ...CANDIDATE, weight: "lead", ...over }) } });
    return [keys.includes(real), acts.includes("flag_candidate")];
  };
  assert.deepEqual(lead({}), [true, false]);
  assert.deepEqual(lead({ a: claim("INQ-1"), b: claim("INQ-2") }), [false, true]);
});

// canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
test("where the member may not see one side, their own side alone is drawn, and no act on both", () => {
  const { keys, acts, text } = drawn(tension, {
    within: "PROJ-1",
    readings: {
      candidate: refused("candidate_unknown"),
      unseen: yes(
        page({
          candidate: "INFO-1",
          side: CANDIDATE.a,
          liesAt: [],
          liesElsewhere: false,
          standing: "stands",
          asked: null,
          askedByAnother: false,
          named: [],
          everyoneAsked: false,
        }),
      ),
    },
  });
  assert.ok(text.includes("From November.") && keys.includes("screen.contradiction.unseen-says"));
  assert.deepEqual(acts, ["ask_to_resolve"]);
});

// canon:cbck84 — Four neighbors of Undetermined, each visibly different: Withheld, Unrated, Nobody looked, Refused
test("a citation can be moved only to a copy in which its words were found", () => {
  const leg = { question: "INQ-1", version: null, leg: "l1", role: "supports", live: true };
  const asked = (survives: object | null) =>
    drawn(document, {
      readings: {
        document: holding(),
        resting: yes({
          given: page(leg),
          each: [
            yes({
              question: "INQ-1",
              words: "Was it?",
              published: false,
              basis: { legs: [{ leg: "l1", target: { kind: "content", document: "INFO-1", address: "A1" } }] },
            }),
          ],
        }),
        noticed: yes({ given: page(leg), each: [yes([{ document: "INFO-2", survives }])] }),
      },
    }).acts;
  assert.ok(asked({ grade: "A" }).includes("adopt_newer_copy"));
  for (const gone of [null, { grade: "not_found" }, { grade: "undetermined", why: "there_unread" }]) {
    assert.ok(!asked(gone).includes("adopt_newer_copy"));
    assert.ok(asked(gone).includes("keep_cited"));
  }
});

// canon:tnxf4b — The removal of cited material is never silent
test("a letter's own page says that something read from it went, leading nowhere, and says nothing there of another letter's", () => {
  const SAID = "screen.subject.removed-from-letter";
  const told = (readings: Readonly<Record<string, Reading<never>>>) =>
    drawn(document, { readings: { document: holding(), ...readings } });
  const of = (letter: string) => [{ went: "passage", document: letter, on: "2026-12-20" }];
  const own = told({ namesWent: yes({ removed: of("INFO-1") }) });
  assert.ok(own.keys.includes(SAID) && !own.text.includes('"/app/document/INFO-1"'));
  // A figure and a date of one letter are told in one line.
  const read = told({ figuresWent: yes(of("INFO-1")), tablesWent: refused("failed"), datesWent: yes(of("INFO-1")) });
  assert.equal(read.keys.filter((key) => key === SAID).length, 1);
  assert.ok(read.keys.includes("screen.shell.could-not-read"));
  const placed = (letter: string) =>
    told({
      placed: yes({ given: { themes: ["THEME-1"] }, each: [yes({ members: [], hunches: [], removed: of(letter) })] }),
    }).keys;
  assert.ok(placed("INFO-1").includes(SAID) && !placed("INFO-9").includes(SAID));
});

// canon:tnxf4b — The removal of cited material is never silent
test("two in tension say what went of what they were read by, and a side what went of its standing, once each", () => {
  const removed = [{ went: "passage", document: "INFO-9", on: "2026-12-20" }];
  const told = (over: object) =>
    drawn(tension, { readings: { candidate: yes({ ...CANDIDATE, ...over }) } }).keys.filter(
      (key) => key === "screen.subject.removed-from-letter",
    ).length;
  const a = { ...CANDIDATE.a, standingRemoved: removed };
  assert.deepEqual([told({}), told({ removed }), told({ a })], [0, 1, 1]);
});
