// What an opened part of a team's copy puts back of sources, beside what is held here. One of its rows that can't be read
// is left out and counted. What is held afterwards is the same however often, and in whatever order, parts are opened.
import { arrivalNamed, arrivalsOf } from "@civicsmith/intake-capture";
import { itemLetGo } from "@civicsmith/intake-inbox";
import { type Id, type Instant, sha256 } from "@civicsmith/kernel-grammar";
import { isCutBack } from "@civicsmith/kernel-provenance";
import type { LockedRow, Row, SqlValue, Statement, TableDeclaration, Transaction } from "@civicsmith/kernel-store";
import { sql } from "@civicsmith/kernel-store";
import type { PublicAt } from "../contract.ts";
import { judgeDoubts } from "./doubts.ts";
import { cutInEither, type EvidenceKept, isAddressAlone, withAddresses } from "./evidence.ts";
import { isKnown, rungOnAll } from "./history.ts";
import * as R from "./part-rows.ts";
import { add, runIn, type SourcesState } from "./state.ts";
import {
  ASKED,
  BEGUN,
  CONSENT,
  CONSENT_EVIDENCE,
  CUT,
  DETAIL,
  DOUBT,
  ENTRY,
  GENUINE,
  GENUINE_WORDS,
  GIVER,
  GONE,
  KNOWING,
  LEARNED_FROM,
  READER,
  READING,
  REMOVED,
} from "./tables.ts";
import { documentsOf, tell } from "./telling.ts";
import { json, jsonOrNull, msOf, textOrNull, written } from "./values.ts";
import { governing, itemOf, senderHeld } from "./view.ts";

/** Why what an entry was learned from isn't put back: an item of it is known only to have been expunged; or it couldn't
 *  be read, and an update may bring it. */
type Unheld = "expunged" | "unread";

/** One putting back: the instant the part was opened, the sources of whom it brought anything new, and the documents of
 *  which it brought what shows them genuine. */
type Putting = {
  readonly state: SourcesState;
  readonly tx: Transaction;
  readonly opened: Instant;
  readonly touched: Set<string>;
  readonly shown: Set<string>;
  readonly unheld: ReadonlyMap<string, Unheld>;
};
type Put = (putting: Putting, row: Row) => boolean;

const one = (tx: Transaction, statement: Statement): Row | undefined => runIn(tx, statement)[0];

/** Whether two rows say the same in the columns given. */
const isSame = (here: Row, row: Row, columns: readonly string[]): boolean =>
  columns.every((column) => here[column] === row[column]);

const entryHere = (tx: Transaction, entry: SqlValue | undefined): Row | undefined =>
  one(tx, sql`SELECT * FROM ${ENTRY} WHERE entry = ${entry ?? null}`);
const consentHere = (tx: Transaction, consent: SqlValue | undefined): Row | undefined =>
  one(tx, sql`SELECT * FROM ${CONSENT} WHERE consent = ${consent ?? null}`);

/** Whether a source is held: a part of the inbox's rows, put back before, says who is. */
const isHeldSource = ({ state }: Putting, source: SqlValue | undefined): boolean =>
  typeof source === "string" && senderHeld(state, source) !== null;

/** A text that is an address and nothing more, and begins with one that an address was cut back to here, as that one,
 *  the shortest where several are: the longer was kept nowhere to be compared with. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
function cutAsHere(tx: Transaction, text: string): string {
  const address = text.trim();
  if (!isAddressAlone(address)) return text;
  const cut = runIn(tx, sql`SELECT kept FROM ${CUT} ORDER BY length(kept)`).find(({ kept }) =>
    isCutBack(address, String(kept)),
  );
  return cut === undefined || cut.kept === address ? text : String(cut.kept);
}
const wordsCut = (tx: Transaction, words: SqlValue | undefined): string | null =>
  typeof words === "string" ? cutAsHere(tx, words) : null;
const jsonCut = (tx: Transaction, kept: SqlValue | undefined): string | null =>
  typeof kept === "string" ? withAddresses(kept, (text) => cutAsHere(tx, text)) : null;

/** A text, such as a reason, as two parts say it together. */
const reasonOf = (here: SqlValue | undefined, row: string | null): string | null =>
  typeof here !== "string" || row === null ? (typeof here === "string" ? here : row) : cutInEither(here, row);

/** What was cited, as two parts say it together: an address as short as either has it. */
const citedOf = <T>(here: T, row: T): T => {
  const [one, other] = [here, row] as readonly { readonly address?: string }[];
  if (typeof one?.address !== "string" || typeof other?.address !== "string") return here;
  return { ...here, address: cutInEither(one.address, other.address) };
};

/** What a consent or a citation opens here of what the part says it opened: nothing where the part came along, closed,
 *  with a later copy than its own, since what was said against it there is known to nobody here. */
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
function opens(tx: Transaction, { stood, judged }: Row): string {
  const since = runIn(tx, sql`SELECT at FROM ${BEGUN}`).filter(({ at }) => msOf(String(at)) > msOf(String(judged)));
  return since.length > 1 ? "[]" : String(stood);
}

/** Whether a part was made after the one that brought what is held of a row: it then says what that opens, and whether
 *  an entry counts. */
const isLater = (row: Row, here: Row): boolean =>
  here.judged !== null && msOf(String(row.judged)) > msOf(String(here.judged));

const FIXED_IN_ENTRY = ["source", "at", "by_member", "kind", "attribute", "how", "known_to", "stored"] as const;

// canon:gd690k — A source is held as a dated, attributed history of disclosures
const putEntry: Put = (putting, row) => {
  const { tx, touched } = putting;
  const source = String(row.source);
  if (!isHeldSource(putting, source)) return false;
  const here = entryHere(tx, row.entry);
  if (here === undefined) {
    touched.add(source);
    runIn(
      tx,
      sql`INSERT INTO ${ENTRY} (entry, source, at, by_member, kind, attribute, how, known_to, stored, supersedes, confirms, confirmed, judged) VALUES (${row.entry ?? null}, ${source}, ${row.at ?? null}, ${row.by_member ?? null}, ${row.kind ?? null}, ${row.attribute ?? null}, ${row.how ?? null}, ${row.known_to ?? null}, ${row.stored ?? null}, ${row.supersedes ?? null}, ${row.confirms ?? null}, ${row.confirmed ?? null}, ${row.judged ?? null})`,
    );
    return true;
  }
  if (!isSame(here, row, FIXED_IN_ENTRY)) return false;
  const [supersedes, confirms] = [here.supersedes ?? row.supersedes ?? null, here.confirms ?? row.confirms ?? null];
  const { confirmed, judged } = isLater(row, here) ? row : here;
  if (supersedes !== here.supersedes || confirms !== here.confirms || judged !== here.judged) {
    touched.add(source);
    runIn(
      tx,
      sql`UPDATE ${ENTRY} SET supersedes = ${supersedes}, confirms = ${confirms}, confirmed = ${confirmed ?? null}, judged = ${judged ?? null} WHERE entry = ${row.entry ?? null}`,
    );
  }
  return true;
};

/** Puts back that an entry's detail was removed, as far as the part's member could be told it, and takes out what
 *  another part brought of it. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
const putRemoval: Put = ({ tx, touched }, row) => {
  const entry = entryHere(tx, row.entry);
  if (entry === undefined) return false;
  const here = one(tx, sql`SELECT * FROM ${REMOVED} WHERE removal = ${row.removal ?? null}`);
  if (here !== undefined && !isSame(here, row, ["entry", "ground", "by_member", "at"])) return false;
  if (here === undefined) touched.add(String(entry.source));
  const hold = here?.hold ?? row.hold ?? null;
  // One whose hold is learned only now takes a new place, so that whoever has read on is told of it
  // (`detailsExpungedUnderHold`).
  if (here !== undefined && here.hold !== hold)
    runIn(tx, sql`DELETE FROM ${REMOVED} WHERE removal = ${row.removal ?? null}`);
  runIn(
    tx,
    sql`INSERT INTO ${REMOVED} (removal, entry, ground, by_member, at, hold, reason) VALUES (${row.removal ?? null}, ${row.entry ?? null}, ${row.ground ?? null}, ${row.by_member ?? null}, ${row.at ?? null}, ${hold}, ${reasonOf(here?.reason, wordsCut(tx, row.reason))}) ON CONFLICT (removal) DO UPDATE SET reason = excluded.reason`,
  );
  runIn(tx, sql`DELETE FROM ${DETAIL} WHERE entry = ${row.entry ?? null}`);
  for (const consent of runIn(tx, sql`SELECT * FROM ${CONSENT} WHERE entry = ${row.entry ?? null}`))
    if (isEvidenceGone(tx, consent))
      runIn(tx, sql`DELETE FROM ${CONSENT_EVIDENCE} WHERE consent = ${consent.consent ?? null}`);
  return true;
};

/** Keeps that a detail was expunged of which its member is told no more, and takes out what another part brought of
 *  it. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
const putGone: Put = ({ tx, touched }, { mark }) => {
  if (one(tx, sql`SELECT 1 FROM ${GONE} WHERE mark = ${mark ?? null}`) !== undefined) return true;
  runIn(tx, sql`INSERT INTO ${GONE} (mark, own) VALUES (${mark ?? null}, 0)`);
  const held = runIn(tx, sql`SELECT d.entry, e.source FROM ${DETAIL} d JOIN ${ENTRY} e ON e.entry = d.entry`);
  for (const { entry, source } of held.filter((each) => sha256(String(each.entry)) === mark)) {
    touched.add(String(source));
    runIn(tx, sql`DELETE FROM ${DETAIL} WHERE entry = ${entry ?? null}`);
  }
  return true;
};

/** Whether the evidence of a consent went with the detail it is about, that being removed since it was recorded. */
const isEvidenceGone = (tx: Transaction, { entry, recorded }: Row): boolean =>
  entry !== null &&
  runIn(tx, sql`SELECT at FROM ${REMOVED} WHERE entry = ${entry ?? null}`).some(
    ({ at }) => msOf(String(at)) >= msOf(String(recorded)),
  );

/** Evidence as two parts say it together: the words are the same, and what they cite is told by whichever knew it. */
function evidenceOf(here: SqlValue | undefined, row: string | null): string | null {
  if (typeof here !== "string" || row === null) return typeof here === "string" ? here : row;
  const [one, other] = [json<EvidenceKept>(here), json<EvidenceKept>(row)];
  const cites = one.cites === "not_seen" ? other.cites : citedOf(one.cites, other.cites);
  return written({ words: cutInEither(one.words, other.words), cites });
}

/** Puts back a detail, unless it was removed: what only a reader's part has is put to what another's brought. */
// canon:zy2aav — A stored detail names who may read it, and every read is logged
const putDetail: Put = ({ tx, touched }, row) => {
  const entry = entryHere(tx, row.entry);
  if (entry === undefined) return false;
  const gone = sql`SELECT 1 FROM ${REMOVED} WHERE entry = ${row.entry ?? null} UNION ALL SELECT 1 FROM ${GONE} WHERE mark = ${sha256(String(row.entry))}`;
  if (one(tx, gone) !== undefined) return true;
  const here = one(tx, sql`SELECT * FROM ${DETAIL} WHERE entry = ${row.entry ?? null}`);
  const [evidence, publicAt] = [jsonCut(tx, row.evidence), jsonCut(tx, row.public_at)];
  const governs = here === undefined || isLater(row, here);
  const isKept = (column: string) => here?.[column] ?? row[column] ?? null;
  const [mine, theirs] = [jsonOrNull<PublicAt>(here?.public_at), jsonOrNull<PublicAt>(publicAt)];
  const at = governs ? citedOf(theirs, mine) : citedOf(mine, theirs);
  const where = at === null ? null : written(at);
  const now = {
    value: isKept("value"),
    link_to: isKept("link_to"),
    evidence: evidenceOf(here?.evidence, evidence),
    claimed_by: isKept("claimed_by"),
    claimed_on: isKept("claimed_on"),
    public_at: where,
    public_document: at !== null && "document" in at ? at.document : null,
    stood: governs ? opens(tx, row) : (here.stood ?? null),
    judged: (governs ? row.judged : here.judged) ?? null,
  };
  if (here !== undefined && isSame(here, now, Object.keys(now))) return true;
  touched.add(String(entry.source));
  if (typeof now.link_to === "string") touched.add(now.link_to);
  runIn(
    tx,
    sql`INSERT INTO ${DETAIL} (entry, value, link_to, evidence, claimed_by, claimed_on, public_at, public_document, stood, judged) VALUES (${row.entry ?? null}, ${now.value}, ${now.link_to}, ${now.evidence}, ${now.claimed_by}, ${now.claimed_on}, ${now.public_at}, ${now.public_document}, ${now.stood}, ${now.judged}) ON CONFLICT (entry) DO UPDATE SET value = excluded.value, link_to = excluded.link_to, evidence = excluded.evidence, claimed_by = excluded.claimed_by, claimed_on = excluded.claimed_on, public_at = excluded.public_at, public_document = excluded.public_document, stood = excluded.stood, judged = excluded.judged`,
  );
  return true;
};

/** Adds a row to a table that is only added to, unless the row is there. */
function addNew(tx: Transaction, table: TableDeclaration, known: Statement, row: Row): boolean {
  if (one(tx, known) !== undefined) return false;
  add(tx, table, row);
  return true;
}

const putReader: Put = ({ tx, touched }, row) => {
  const entry = entryHere(tx, row.entry);
  if (entry === undefined) return false;
  const known = sql`SELECT 1 FROM ${READER} WHERE entry = ${row.entry ?? null} AND member = ${row.member ?? null}`;
  if (addNew(tx, READER, known, row)) touched.add(String(entry.source));
  return true;
};

/** Puts back what an entry was learned from. An item the inbox doesn't hold would read as one that every member could
 *  see, as one that was cleared here was. So where one is neither held nor cleared, none of what the entry was learned
 *  from is put back, and its recorder and readers alone see it; it counts as unread with the item, and is read once that
 *  is. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
const putLearnedFrom: Put = ({ tx, unheld, touched }, row) => {
  const entry = entryHere(tx, row.entry);
  if (entry === undefined) return false;
  const why = unheld.get(String(row.entry));
  if (why !== undefined) return why === "expunged";
  const known = sql`SELECT 1 FROM ${LEARNED_FROM} WHERE entry = ${row.entry ?? null} AND given = ${row.given ?? null}`;
  if (addNew(tx, LEARNED_FROM, known, row)) touched.add(String(entry.source));
  return true;
};

/** Puts back who gave an arrival: what governs goes by when each statement was made. An arrival that names nothing here
 *  went with a purge since, so a statement about it is read and left out, as a detail that was expunged is: no update
 *  would bring it back, and counted as unread it would keep the part closed for good. */
// canon:d5fzkw — Source and disclosure
const putGiver: Put = (putting, row) => {
  const { state, tx, opened, touched } = putting;
  if (row.source !== null && !isHeldSource(putting, row.source)) return false;
  const arrival = arrivalNamed(state.given.capturing, String(row.arrival) as Id<string>);
  if (arrival === null) return true;
  if (arrival.document !== row.document) return false;
  const here = one(tx, sql`SELECT * FROM ${GIVER} WHERE statement = ${row.statement ?? null}`);
  if (here !== undefined) {
    const said = { ...row, office: row.office ?? null };
    if (!isSame(here, said, ["document", "arrival", "arrived", "pulled", "source", "office", "at"])) return false;
    runIn(
      tx,
      sql`UPDATE ${GIVER} SET brought_by = ${here.brought_by ?? row.brought_by ?? null}, by_member = ${here.by_member ?? row.by_member ?? null}, reason = ${reasonOf(here.reason, wordsCut(tx, row.reason))} WHERE statement = ${row.statement ?? null}`,
    );
    return true;
  }
  if (typeof row.source === "string") touched.add(row.source);
  runIn(
    tx,
    sql`INSERT INTO ${GIVER} (statement, document, arrival, arrived, brought_by, pulled, source, office, by_member, at, reason, opened) VALUES (${row.statement ?? null}, ${row.document ?? null}, ${row.arrival ?? null}, ${row.arrived ?? null}, ${row.brought_by ?? null}, ${row.pulled ?? null}, ${row.source ?? null}, ${row.office ?? null}, ${row.by_member ?? null}, ${row.at ?? null}, ${wordsCut(tx, row.reason)}, ${opened})`,
  );
  return true;
};

/** Puts back the words of a statement of what shows a document genuine. Those of a statement that isn't here, or whose
 *  document is gone, though it is removed only at the consumer's next run, are read and left out, as a giver's are. */
// canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
const putGenuineWords: Put = ({ state, tx, shown }, row) => {
  const document = String(row.document);
  const stated = sql`SELECT 1 FROM ${GENUINE} WHERE statement = ${row.statement ?? null} AND document = ${document}`;
  if (one(tx, stated) === undefined || arrivalsOf(state.given.capturing, document as Id<string>).length === 0)
    return true;
  const here = one(tx, sql`SELECT * FROM ${GENUINE_WORDS} WHERE statement = ${row.statement ?? null}`);
  const [who, how, reason] = [row.who, row.how, row.reason].map((words) => wordsCut(tx, words));
  const now = {
    who: reasonOf(here?.who, who ?? null),
    how: reasonOf(here?.how, how ?? null),
    reason: reasonOf(here?.reason, reason ?? null),
  };
  if (here !== undefined && isSame(here, now, Object.keys(now))) return true;
  // A reason is told to no package, so one alone changes nothing that a case may say.
  if (now.who !== (here?.who ?? null) || now.how !== (here?.how ?? null)) shown.add(document);
  runIn(
    tx,
    sql`INSERT INTO ${GENUINE_WORDS} (statement, who, how, reason) VALUES (${row.statement ?? null}, ${now.who}, ${now.how}, ${now.reason}) ON CONFLICT (statement) DO UPDATE SET who = excluded.who, how = excluded.how, reason = excluded.reason`,
  );
  return true;
};

const putKnowing: Put = (putting, row) => {
  const { tx, touched } = putting;
  if (!isHeldSource(putting, row.source)) return false;
  const known = sql`SELECT 1 FROM ${KNOWING} WHERE statement = ${row.statement ?? null}`;
  if (addNew(tx, KNOWING, known, row)) touched.add(String(row.source));
  return true;
};

const putAsked: Put = (putting, row) => {
  if (!isHeldSource(putting, row.source)) return false;
  runIn(
    putting.tx,
    sql`INSERT INTO ${ASKED} (ask, source, asked_to, entry, by_member, at) VALUES (${row.ask ?? null}, ${row.source ?? null}, ${row.asked_to ?? null}, ${row.entry ?? null}, ${row.by_member ?? null}, ${row.at ?? null}) ON CONFLICT (ask) DO UPDATE SET by_member = coalesce(by_member, excluded.by_member)`,
  );
  return true;
};

const FIXED_IN_CONSENT = [
  "source",
  "given_of",
  "gives",
  "given",
  "first",
  "recorded",
  "by_member",
  "by_secret",
] as const;

/** Puts back a consent or a withdrawal: a withdrawal counts at once, and a consent as far as it did where it was. */
// canon:f5684r — A consent covers one entry for one audience
const putConsent: Put = (putting, row) => {
  const { tx, opened, touched } = putting;
  if (!isHeldSource(putting, row.source)) return false;
  const here = consentHere(tx, row.consent);
  const isConsent = row.gives === "consent";
  if (here === undefined) {
    touched.add(String(row.source));
    runIn(
      tx,
      sql`INSERT INTO ${CONSENT} (consent, source, given_of, entry, gives, given, given_ms, first, recorded, by_member, by_secret, opened, stood, judged) VALUES (${row.consent ?? null}, ${row.source ?? null}, ${row.given_of ?? null}, ${row.entry ?? null}, ${row.gives ?? null}, ${row.given ?? null}, ${msOf(String(row.given))}, ${row.first ?? null}, ${row.recorded ?? null}, ${row.by_member ?? null}, ${row.by_secret ?? null}, ${opened}, ${isConsent ? opens(tx, row) : null}, ${row.judged ?? null})`,
    );
    return true;
  }
  if (!isSame(here, row, FIXED_IN_CONSENT)) return false;
  if (isLater(row, here)) {
    if (isConsent) touched.add(String(row.source));
    runIn(
      tx,
      sql`UPDATE ${CONSENT} SET stood = ${isConsent ? opens(tx, row) : null}, judged = ${row.judged ?? null} WHERE consent = ${row.consent ?? null}`,
    );
  }
  return true;
};

const putConsentEvidence: Put = ({ tx }, row) => {
  const consent = consentHere(tx, row.consent);
  if (consent === undefined) return false;
  if (isEvidenceGone(tx, consent)) return true;
  const here = one(tx, sql`SELECT evidence FROM ${CONSENT_EVIDENCE} WHERE consent = ${row.consent ?? null}`);
  runIn(
    tx,
    sql`INSERT INTO ${CONSENT_EVIDENCE} (consent, evidence) VALUES (${row.consent ?? null}, ${evidenceOf(here?.evidence, jsonCut(tx, row.evidence))}) ON CONFLICT (consent) DO UPDATE SET evidence = excluded.evidence`,
  );
  return true;
};

/** Puts back a doubt, and what a member said of it: what was said first stands, since it is said once. */
const putDoubt: Put = ({ tx, touched }, row) => {
  const consent = consentHere(tx, row.consent);
  if (consent === undefined) return false;
  const here = one(
    tx,
    sql`SELECT * FROM ${DOUBT} WHERE consent = ${row.consent ?? null} AND withdrawal = ${row.withdrawal ?? null}`,
  );
  const isSaid =
    here === undefined || here.holds === null || (row.holds !== null && msOf(String(row.at)) < msOf(String(here.at)));
  const said = isSaid ? row : here;
  const since = here !== undefined && msOf(String(here.since)) <= msOf(String(row.since)) ? here.since : row.since;
  const both = here !== undefined && here.at === row.at;
  const reason = both ? reasonOf(here.reason, wordsCut(tx, row.reason)) : wordsCut(tx, said.reason);
  if (here !== undefined && isSame(here, { since, at: said.at ?? null, reason } as Row, ["since", "at", "reason"]))
    return true;
  touched.add(String(consent.source));
  runIn(
    tx,
    sql`INSERT INTO ${DOUBT} (consent, withdrawal, given, since, holds, by_member, at, reason) VALUES (${row.consent ?? null}, ${row.withdrawal ?? null}, ${row.given ?? null}, ${since ?? null}, ${said.holds ?? null}, ${said.by_member ?? null}, ${said.at ?? null}, ${reason}) ON CONFLICT (consent, withdrawal) DO UPDATE SET since = excluded.since, holds = excluded.holds, by_member = excluded.by_member, at = excluded.at, reason = excluded.reason`,
  );
  return true;
};

const putReading: Put = ({ tx }, row) => {
  const of = row.entry === null ? consentHere(tx, row.consent) : entryHere(tx, row.entry);
  if (of === undefined || of.source !== row.source) return false;
  addNew(tx, READING, sql`SELECT 1 FROM ${READING} WHERE reading = ${row.reading ?? null}`, row);
  return true;
};

/** Each kind of row, which rests on those before it. */
const EACH: readonly (readonly [TableDeclaration, (row: Row) => boolean, Put])[] = [
  [ENTRY, R.isEntry, putEntry],
  [REMOVED, R.isRemoval, putRemoval],
  [GONE, R.isGone, putGone],
  [DETAIL, R.isDetail, putDetail],
  [READER, R.isReader, putReader],
  [LEARNED_FROM, R.isLearnedFrom, putLearnedFrom],
  [GIVER, R.isGiver, putGiver],
  [GENUINE_WORDS, R.isGenuineWords, putGenuineWords],
  [KNOWING, R.isKnowing, putKnowing],
  [ASKED, R.isAsked, putAsked],
  [CONSENT, R.isConsent, putConsent],
  [CONSENT_EVIDENCE, R.isConsentEvidence, putConsentEvidence],
  [DOUBT, R.isDoubt, putDoubt],
  [READING, R.isReading, putReading],
];

/** The entries of which a part names an item they were learned from that is neither held nor was cleared here, and why:
 *  the inbox has put back what it can of the same part by now, which holds each item that its rows of sources name. */
// canon:84qp3v — Discarded knocks go to an archive cleared on a short schedule, and while a litigation hold stands a locked copy of them stays
function unheldIn(state: SourcesState, rows: readonly Row[]): ReadonlyMap<string, Unheld> {
  const unheld = new Map<string, Unheld>();
  for (const { entry, given } of rows) {
    const item = String(given);
    if (!item.startsWith("INBX-") || itemOf(state, item) !== null) continue;
    const why = itemLetGo(state.given.inbox, item as Id<string>);
    if (why === "cleared") continue;
    if (why === null) unheld.set(String(entry), "unread");
    else if (!unheld.has(String(entry))) unheld.set(String(entry), why);
  }
  return unheld;
}

/** Who gives each arrival of some documents now, by whichever statement governs: a source, or none with the name of an
 *  office or without. */
type Giving = { readonly source: string | null; readonly office: string | null };
const giversNow = (state: SourcesState, documents: ReadonlySet<string>): ReadonlyMap<string, readonly Giving[]> =>
  new Map(
    [...documents].map((document) => [
      document,
      governing(state, { document }).map(({ source, office }) => ({
        source: textOrNull(source),
        office: textOrNull(office),
      })),
    ]),
  );

/** Writes what a part holds beside what is held here, judges which consents what came to light puts in doubt, and says
 *  of the documents of every source it brought anything of, and of each it brought the words that show genuine, that what
 *  stands behind them changed. It answers how many of the rows couldn't be read. */
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
// canon:vgf406 — A source's firmer identity reaches the findings on their material as a notice to re-evaluate
export function putBack(state: SourcesState, rows: readonly LockedRow[], opened: Instant): number {
  const ofTable = ({ name }: TableDeclaration): readonly Row[] =>
    rows.filter(({ table }) => table === name).map(({ row }) => row);
  const sources = new Set(rows.flatMap(({ row }) => [row.source, row.link_to].filter((each) => each != null)));
  const documents = new Set(ofTable(GIVER).map(({ document }) => String(document)));
  return state.write(null, (tx) => {
    const rungs = new Map([...sources].map((source) => [String(source), rungOnAll(state, String(source))]));
    const gave = giversNow(state, documents);
    const unheld = unheldIn(state, ofTable(LEARNED_FROM));
    const putting: Putting = { state, tx, opened, touched: new Set(), shown: new Set(), unheld };
    const read = EACH.flatMap(([table, isOne, put]) =>
      ofTable(table)
        .filter(isOne)
        .filter((row) => put(putting, row)),
    );
    for (const source of putting.touched)
      tell(tx, documentsOf(state, source), rungOnAll(state, source) !== (rungs.get(source) ?? "unknown"));
    tell(tx, [...putting.shown], false);
    for (const [document, now] of giversNow(state, documents)) {
      const before = gave.get(document) ?? [];
      if (written(now) === written(before)) continue;
      const known = [...now, ...before].some(({ source }) => source !== null && isKnown(rungOnAll(state, source)));
      tell(tx, [document], known);
    }
    judgeDoubts(state, tx);
    return rows.length - read.length;
  });
}
