// What of the locked copies a member may have in a file of their own: of what stayed out of the team's, what it can be
// shown that they could see. The table of the contract's rule "a member's own file", row by row.
//
// A row that went is in no package's `seen` any more (`OwnerLocked` of `kernel/store`). But the rows that say who sees it
// stay as it goes, and by them it is told: a source's history and the readers of each entry, each consent, an item of the
// inbox, who gave a document, that a link to a person went. Who could see a document last is the record's to say. What no
// such row tells of is nobody's. That something was nobody's, or another's, isn't told.
//
// A discarded knock was every member's to see, and so is its copy, though to have one tells that a hold stood: a member may
// know that there is a legal dispute, and nothing else of it. So whoever can't see the hold isn't told the day it went.
//
// Nothing of a removal is anybody's who wasn't a member just before it: they could never see what went, and that it was
// there is told to them by nothing.
import { INFORMATION_ID } from "@civicsmith/intake-capture";
import { type Id, type Instant, parseId, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { bundleHistory } from "@civicsmith/kernel-record";
import type { LockedCopy, LockedRemoval, Row } from "@civicsmith/kernel-store";
import { gate } from "@civicsmith/slice-project-stances";
import { nameOf } from "./declare.ts";
import {
  areAllSeen,
  CAPTURE,
  type Copied,
  FILES,
  namedIn,
  nameOfTable,
  PROVENANCE,
  removalsIn,
  rowsOf,
  textOfRow,
} from "./goes-in.ts";
import { holdSeen } from "./sight.ts";
import type { State } from "./state.ts";
import type { Held } from "./states.ts";

/** The stretch of time that a file is of, and when its hold was placed. */
export type Stretch = { readonly from: Instant; readonly until: Instant; readonly placedAt: Instant };

const INBOX = nameOf("intake-inbox");
const SOURCES = nameOf("intake-sources");
const PEOPLE = nameOf("substrate-people");

/** What one member may see now of sources, by the rows that stay, and whether they may see the hold whose copies are taken
 *  out. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export class Sight {
  readonly #state: State;
  readonly #ctx: CallContext;
  readonly #answered = new Map<string, boolean>();
  /** The sources, and the items of the inbox. */
  readonly #known = new Set<string>();
  /** The documents of which the member is told that a person gave them, and which one. */
  readonly #given = new Set<string>();
  /** The entries whose detail they are named to read, and each consent that they see, by what decides who reads it. */
  readonly #reads = new Set<string>();
  readonly #consents = new Map<string, { readonly entry: string | null; readonly isOwn: boolean }>();
  /** The links from a source to a person that went, and that named them as a reader. */
  readonly #links = new Set<string>();
  readonly seesHold: boolean;

  constructor(state: State, ctx: CallContext, { hold }: Held) {
    this.#state = state;
    this.#ctx = ctx;
    this.seesHold = holdSeen(state, ctx, hold) !== null;
    for (const { owner, seen } of [...state.given.givers, ...state.given.linked])
      for (const { table, row } of seen(ctx)) this.#take(owner, table, row);
  }

  #take(owner: string, table: string, row: Row): void {
    const { source, item, document, entry, consent, version } = row;
    if (owner === INBOX) {
      if (table === "source") this.#known.add(String(source));
      if (table !== "item") return;
      this.#known.add(String(item));
      if (typeof source === "string" && typeof document === "string") this.#given.add(document);
    } else if (owner === SOURCES) {
      if (table === "entry" || table === "consent") this.#known.add(String(source));
      if (table === "giver" && typeof source === "string") {
        this.#known.add(source);
        this.#given.add(String(document));
      }
      if (table === "reader" && row.member === this.#ctx.caller) this.#reads.add(String(entry));
      if (table === "consent")
        this.#consents.set(String(consent), {
          entry: typeof entry === "string" ? entry : null,
          isOwn: row.by_member === this.#ctx.caller,
        });
    } else if (owner === PEOPLE && table === "source_link_removed") this.#links.add(String(version));
  }

  #once(key: string, judge: () => boolean): boolean {
    const known = this.#answered.get(key) ?? judge();
    this.#answered.set(key, known);
    return known;
  }
  /** Whether they may see a document, or could see it last where it went. */
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  document(document: string): boolean {
    return this.#once(document, () => {
      const read = parseId(INFORMATION_ID, document);
      return read.ok && bundleHistory(this.#state.given.record, this.#ctx, read.value, 0, 1).ok;
    });
  }
  /** Whether they may read a project's work, and aren't let in only by a case that was published. */
  project(project: string): boolean {
    return this.#once(project, () => {
      const into = gate(this.#state.given.stances, this.#ctx, project);
      return into.ok && into.value.reads !== "opened";
    });
  }
  /** Whether they were a member just before something went, and so could see it at all. */
  wasThere(at: Instant): boolean {
    return this.#once(`there ${at}`, () => this.#state.given.memberThen(this.#ctx.caller, at));
  }
  /** Whether a source, an item or a document is one that they may see. */
  sees(id: string): boolean {
    return this.#known.has(id) || (id.startsWith("INFO-") && this.document(id));
  }
  /** Whether they see a document, and that a person gave it or what it was made from. */
  // canon:yt47r5 — A detail about a source is shown only by consent or if already public
  isToldGiven(document: string, madeFrom: ReadonlySet<string>): boolean {
    return [document, ...madeFrom].some((one) => this.document(one) && this.#given.has(one)) && this.document(document);
  }
  reads(entry: string): boolean {
    return this.#reads.has(entry);
  }
  // canon:f5684r — A consent covers one entry for one audience
  readsConsent(consent: string): boolean {
    const held = this.#consents.get(consent);
    return held !== undefined && (held.entry === null ? held.isOwn : this.reads(held.entry));
  }
  link(version: string): boolean {
    return this.#links.has(version);
  }
}

/** What the rows of one removal say of one another: the documents it was of, and, of those, which a person gave; what each
 *  was made from; each receipt's project, by its number and by its document and instant; each arrival's receipt; what a
 *  file is called; the files that it let go; the discarded knocks that were cleared or that a member removed, with who sent
 *  them; when it was; and whether the hold stood by then. */
type About = {
  readonly at: Instant;
  readonly documents: readonly string[];
  readonly isGiven: (document: string) => boolean;
  readonly madeFrom: ReadonlyMap<string, ReadonlySet<string>>;
  readonly receipts: ReadonlyMap<string, string | null>;
  readonly arrivals: ReadonlyMap<string, string>;
  readonly called: ReadonlyMap<string, string>;
  readonly letGo: ReadonlySet<string>;
  readonly discarded: ReadonlySet<string>;
  readonly isUnderHold: boolean;
};
const NONE: ReadonlySet<string> = new Set();
const receiptAt = (document: unknown, at: unknown): string => `${document} ${at}`;
function aboutOf(state: State, { removal, ids, files, at }: LockedRemoval, { placedAt }: Stretch): About {
  const madeFrom = new Map<string, Set<string>>();
  const receipts = new Map<string, string | null>();
  const arrivals = new Map<string, string>();
  const called = new Map<string, string>();
  const discarded = new Set<string>();
  for (const { from, values } of rowsOf(state, removal)) {
    if (from === null || values === null) continue;
    const { owner, table } = from;
    const { document, project } = values;
    if (owner === CAPTURE && table === "arrival") {
      arrivals.set(String(values.arrival), receiptAt(document, values.receipt_at));
      if (typeof values.from_document === "string")
        madeFrom.set(String(document), (madeFrom.get(String(document)) ?? new Set()).add(values.from_document));
    } else if (owner === PROVENANCE && table === "receipts") {
      const of = typeof project === "string" ? project : null;
      receipts.set(String(values.seq), of);
      receipts.set(receiptAt(document, values.at), of);
    } else if (owner === FILES && table === "named" && typeof values.name === "string")
      called.set(String(values.capture), values.name);
    else if (owner === INBOX && table === "item")
      if (values.kind === "knock" && values.state === "discarded" && typeof document !== "string")
        // One that became a document is seen with that, and never cleared.
        // canon:84qp3v — Discarded knocks go to an archive cleared on a short schedule, and while a litigation hold stands a locked copy of them stays
        for (const id of [values.item, values.source]) if (typeof id === "string") discarded.add(id);
  }
  const { givers } = state.given;
  const given = new Map<string, boolean>();
  return {
    documents: namedIn(ids.join("\n")).documents,
    isGiven: (document) => {
      const known = given.get(document) ?? givers.some(({ givenBy }) => givenBy(document as Id<string>));
      given.set(document, known);
      return known;
    },
    ...{ at, madeFrom, receipts, arrivals, called, discarded },
    isUnderHold: Date.parse(at) >= Date.parse(placedAt),
    letGo: new Set(files.map(({ digest }) => digest)),
  };
}

type Judge = (sight: Sight, row: Row, about: About) => boolean;
const text = (value: unknown): string => String(value);
/** A document that went in this removal, was kept out of the team's file since a person gave it, and of which the member
 *  knows that one did. */
const ofGiven: Judge = (sight, { document }, about) => {
  const of = text(document);
  return about.documents.includes(of) && about.isGiven(of) && sight.isToldGiven(of, about.madeFrom.get(of) ?? NONE);
};
/** Words that whoever sees the document reads beside it; of one made from another, who sees that too. */
const ofDocument: Judge = (sight, { document }, about) =>
  about.documents.includes(text(document)) &&
  [document, ...(about.madeFrom.get(text(document)) ?? NONE)].every((one) => sight.document(text(one)));
/** A receipt that the member may see: one that came by a hidden project's work is told to who sees that alone, and one
 *  that isn't here to nobody. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
const isReceiptSeen = (sight: Sight, { receipts }: About, receipt: string | undefined): boolean => {
  const project = receipt === undefined ? undefined : receipts.get(receipt);
  return project !== undefined && (project === null || sight.project(project));
};
/** A discarded knock is every member's who was one then, its empty item standing or not. One that went on the day that the
 *  hold was placed, before it, stayed under another hold: it is nobody's, since whoever sees this one could tell by it that
 *  there was one. */
// canon:84qp3v — Discarded knocks go to an archive cleared on a short schedule, and while a litigation hold stands a locked copy of them stays
const ofItem: Judge = (sight, { item }, about) =>
  about.discarded.has(text(item)) ? about.isUnderHold : sight.sees(text(item));

/** The rows that a member's own file may have: by the table, the columns that whoever sees the row is shown, and who that
 *  is. No column names another member, a secret, or anything that the table's own package leaves out as it shows a row. Any
 *  other table's row is nobody's. */
const TELLS: Readonly<Record<string, { readonly columns: readonly string[]; readonly isSeen: Judge }>> = {
  "intake-capture/document": {
    columns: ["document", "capture", "bytes", "uncaptured", "source_status", "source_at", "content_digest"],
    isSeen: ofGiven,
  },
  "intake-capture/arrival": {
    columns: ["document", "at", "came", "name", "media_type", "address", "served_by", "served_at", "given", "public"],
    isSeen: (sight, row, about) =>
      ofGiven(sight, row, about) && isReceiptSeen(sight, about, receiptAt(row.document, row.receipt_at)),
  },
  "intake-text/unit": { columns: ["document", "n", "page", "kind", "text"], isSeen: ofGiven },
  "intake-capture/note": {
    columns: ["document", "words"],
    isSeen: (sight, row, about) =>
      ofDocument(sight, row, about) && isReceiptSeen(sight, about, about.arrivals.get(text(row.arrival))),
  },
  "kernel-provenance/givers": {
    columns: ["document", "name", "custody", "attested"],
    isSeen: (sight, row, about) => ofDocument(sight, row, about) && isReceiptSeen(sight, about, text(row.seq)),
  },
  "intake-review/account_words": { columns: ["document", "words", "signature"], isSeen: ofDocument },
  // It names no document: what went with one is of that one.
  "intake-sources/genuine_words": {
    columns: ["who", "how", "reason"],
    isSeen: (sight, _, { documents }) => documents.length > 0 && documents.every((one) => sight.document(one)),
  },
  // canon:zy2aav — A stored detail names who may read it, and every read is logged
  "intake-sources/detail": {
    columns: ["entry", "value", "link_to", "evidence", "claimed_by", "claimed_on", "public_at"],
    isSeen: (sight, { entry }) => sight.reads(text(entry)),
  },
  "intake-sources/consent_evidence": {
    columns: ["consent", "evidence"],
    isSeen: (sight, { consent }) => sight.readsConsent(text(consent)),
  },
  "intake-inbox/item": { columns: ["item", "kind", "received", "source", "answer", "answered_at"], isSeen: ofItem },
  // canon:jgsbj4 — The knocker's note travels with the capture as their words; their contact detail never leaves the inbox
  "intake-inbox/content": {
    columns: ["item", "capture", "name", "media_type", "bytes", "words", "contact"],
    isSeen: ofItem,
  },
  // canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
  "substrate-people/source_link": {
    columns: ["source", "person", "evidence", "made_at"],
    isSeen: (sight, { version }) => sight.link(text(version)),
  },
};

/** Evidence as the reader of a detail is told it: where they may not see what it cites, its words, and that alone. */
function evidenceFor(evidence: string, isSeen: (id: string) => boolean): string | null {
  if (areAllSeen(evidence, isSeen)) return evidence;
  try {
    const { words } = JSON.parse(evidence) as { readonly words: string };
    return JSON.stringify({ words, cites: "not_seen" });
  } catch {
    return null;
  }
}
/** A row as a member may have it, or `null`, as for one who wasn't a member yet, or was away, as it went. Where it names a
 *  source, an item or a document that they may not see, it is nobody's for them; but of evidence only what it cites is then
 *  left out. */
function rowFor(sight: Sight, { from, values }: LockedCopy, about: About): Row | null {
  const tells = from === null ? undefined : TELLS[nameOfTable(from)];
  if (tells === undefined || values === null || !sight.wasThere(about.at)) return null;
  if (!tells.isSeen(sight, values, about)) return null;
  const isSeen = (id: string) => sight.sees(id) || (about.isUnderHold && about.discarded.has(id));
  const row: Record<string, Row[string]> = {};
  for (const column of tells.columns) {
    const value = values[column];
    if (value !== undefined) row[column] = value;
  }
  const { evidence } = row;
  if (typeof evidence === "string") row.evidence = evidenceFor(evidence, isSeen);
  const all = textOfRow(row);
  return all !== null && areAllSeen(all, isSeen) ? row : null;
}

/** The files that go with a row. A document's own row names its file, which the record lets go of only once no other
 *  document has it; what came with an item goes in where this removal let it go. */
function filesOf({ document, item, name, capture }: Row, { called, letGo }: About): Copied["files"] {
  if (typeof capture !== "string" || (document === undefined && !letGo.has(capture))) return [];
  return [{ digest: capture as Sha256Hex, name: called.get(capture) ?? text(name ?? document ?? item) }];
}

/** Every locked copy of a stretch of time that stayed out of the team's file and that a member may have, in the order they
 *  were made. To who can't see the hold, the day on which a discarded knock went would tell that the hold stood then: theirs
 *  come last and without one, since their place would tell it too. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function* goesToMember(state: State, sight: Sight, stretch: Stretch): Generator<Copied> {
  const undated: Copied[] = [];
  for (const removal of removalsIn(state, stretch.from, stretch.until)) {
    // What a project's own store held is of no source's record, and who read it there isn't told here.
    if (removal.project !== null) continue;
    const about = aboutOf(state, removal, stretch);
    // A row that was changed before it went in the same commit was copied twice.
    const given = new Set<string>();
    for (const copy of rowsOf(state, removal.removal)) {
      const row = rowFor(sight, copy, about);
      if (row === null || copy.from === null) continue;
      const table = nameOfTable(copy.from);
      // By what is shown of it alone: `making`, which its member reads, is made of these, and by the number of a removal or
      // of a row they could try out how many others there are. And one of which they see less by now is another.
      const isUndated = !sight.seesHold && about.discarded.has(text(row.item));
      const key = [table, ...Object.keys(row), textOfRow(row), ...(isUndated ? ["undated"] : [])].join("\n");
      const which = [key, ...copy.key.map((column) => String(copy.values?.[column]))].join("\n");
      if (given.has(which)) continue;
      given.add(which);
      const copied = { is: "copy", key, table, row, files: filesOf(row, about) } as const;
      if (isUndated) undated.push({ ...copied, at: null });
      else yield { ...copied, at: removal.at };
    }
  }
  yield* undated;
}

/** Which of some members may have any of it, each by their place in the list. */
export function whoMayHave(state: State, sights: readonly Sight[], stretch: Stretch): ReadonlySet<number> {
  const found = new Set<number>();
  for (const removal of removalsIn(state, stretch.from, stretch.until)) {
    if (found.size === sights.length) break;
    if (removal.project !== null) continue;
    const about = aboutOf(state, removal, stretch);
    for (const copy of rowsOf(state, removal.removal))
      for (const [at, sight] of sights.entries())
        if (!found.has(at) && rowFor(sight, copy, about) !== null) found.add(at);
  }
  return found;
}
