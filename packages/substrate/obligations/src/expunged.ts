// What obligations does once a document is expunged, or stays while its file gives way, by the consumer that
// `kernel/passages` makes (`whenExpunged`). An obligation adopted from the text of a norm or from a contract's clause
// stays when the document is that text: only where its passages stood goes, from what cites them. Any other is seen only
// with everything each of its versions names, so one that rests on the document has been seen by nobody since the
// document was deleted, or since the file it was read in gave way (`stands` in `src/state.ts`): whoever rested on it is
// told once, as of a withdrawal. It stays under its id with who did what to it and when, and what was read from the
// document goes. A recorded change whose days came from it goes whole, since nothing names one and the next pass derives
// the occurrence again from what is left; but where only what its source was read to say came from it, that alone goes, and
// the change stays where it was, since its state doesn't rest on it. What was read in the copy that took a file's place stays; and an obligation
// that names the document as its matter alone, no place in it, stays with it too.
import { canonicalJson, type Id, type JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type DocumentWent,
  despiteHold,
  type ExpungedDocument,
  type FileWent,
  forgetsWords,
  whenExpunged,
} from "@civicsmith/kernel-passages";
import { originalsGone } from "@civicsmith/kernel-record";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import {
  append,
  expunge,
  type Row,
  type Statement,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import { type WordsForgetter, withoutFreeWords } from "@civicsmith/kernel-work";
import { limitedTo } from "@civicsmith/substrate-time";
import type {
  ObligationId,
  Obligations,
  ObligationsProposal,
  ObligationsUnderHold,
  OccurrenceKey,
  PassageUndetermined,
} from "../contract.ts";
import { markDue } from "./acts.ts";
import type { Behind } from "./behind.ts";
import { OBLIGATIONS_FREE_WORDS, PACKAGE_NAME, PRODUCED_BY } from "./declare.ts";
import { tell, tellUnanswered, toldSince } from "./feed.ts";
import { whyOfMachine } from "./held.ts";
import { must } from "./outcome.ts";
import { changeUnder, keepChangeNote, keepListNotes, keepWhyNotes } from "./removed.ts";
import { canonical, json, placeless, text, textOrNull, whole } from "./shapes.ts";
import { ObligationsState, runIn } from "./state.ts";
import { CHANGED, EXPUNGED, MATCH, OBLIGATION, PROPOSAL, RUN, SOURCE_SAID, TRANSITION, VERSION } from "./tables.ts";
import type { Taken } from "./uptake.ts";

/** Before calendar's own (30), and that of every other package beneath, and after that of every package that rests on
 *  obligations. */
const PHASE = 29;

type Went = DocumentWent | FileWent;
type Rows = (statement: Statement) => readonly Row[];

const inOpen =
  (tx: Transaction): Rows =>
  (statement) =>
    runIn(tx, statement);

// ---- what rests on what went ----

/** Whether what was read of the document at that instant goes with what went: all of it with the document; with a file,
 *  what was read up to when it gave way. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
const goesWith = (went: Went, at: unknown): boolean =>
  went.went === "document" || Date.parse(text(at)) <= Date.parse(went.until);

/** Whether a row that names the document goes with what went: with a file, one made up to when it gave way that names a
 *  place in it (`placed`). One that names the letter alone, as its matter, was not read out of its file. */
const readIn = (went: Went, { at, placed }: Row): boolean =>
  goesWith(went, at) && (went.went === "document" || Number(placed) === 1);

/** The versions that cite what went. One whose fields went already is among them (`gone`), its row holding the document's
 *  id; none is of an obligation adopted from the document's text, a clause's or that of a norm it names. `trigger` is the
 *  kind of what sets it running. */
// canon:te0cnm — An obligation adopted from the text of a norm or a contract stays once the team's copy of that text is expunged
const citing = (rows: Rows, went: Went): readonly Row[] =>
  rows(
    sql`SELECT v.obligation, v.version, v.made_at AS at, json_type(v.fields, '$.modality') IS NULL AS gone, json_extract(v.fields, '$.trigger.kind') AS trigger, max(json_type(v.fields, t.path || '.extent') IS NOT NULL) AS placed FROM ${VERSION} v JOIN json_tree(v.fields) t WHERE t.key = 'document' AND t.atom = ${went.document} AND NOT EXISTS (SELECT 1 FROM ${OBLIGATION} o JOIN json_each(o.behind) b WHERE o.id = v.obligation AND json_extract(b.value, '$.by') = 'text' AND json_extract(b.value, '$.document') = t.atom) GROUP BY v.obligation, v.version`,
  ).filter((row) => (Number(row.gone) === 1 ? goesWith(went, row.at) : readIn(went, row)));

const stillCiting = (rows: Rows, went: Went): readonly Row[] =>
  citing(rows, went).filter(({ gone }) => Number(gone) === 0);

/** The versions that rest on a money fact read in what went, but for those of an obligation adopted from the document's
 *  text. */
const byFact = (rows: Rows, { document, ...rest }: Went): readonly Row[] =>
  rows(
    sql`SELECT DISTINCT v.obligation, v.version, v.made_at AS at FROM ${OBLIGATION} o JOIN json_each(o.behind) b JOIN ${VERSION} v ON v.obligation = o.id AND v.version = json_extract(b.value, '$.version') WHERE json_extract(b.value, '$.by') = 'fact' AND json_extract(b.value, '$.document') = ${document} AND NOT EXISTS (SELECT 1 FROM json_each(o.behind) c WHERE json_extract(c.value, '$.by') = 'text' AND json_extract(c.value, '$.document') = ${document})`,
  ).filter(({ at }) => goesWith({ document, ...rest } as Went, at));

/** The versions with a passage of the document whose place in it was untold. */
const untoldIn = (rows: Rows, went: Went): readonly Row[] =>
  rows(
    sql`SELECT v.obligation, v.version, v.made_at AS at FROM ${VERSION} v WHERE EXISTS (SELECT 1 FROM json_each(v.undetermined) p WHERE json_extract(p.value, '$.passage.document') = ${went.document})`,
  ).filter(({ at }) => goesWith(went, at));

/** The recorded changes with a day that was read from what went, but for those of an obligation adopted from its
 *  text. */
const datedBy = (rows: Rows, went: Went): readonly Row[] =>
  rows(
    sql`SELECT DISTINCT t.obligation, t.occurrence, t.state, t.as_of, t.recorded_at AS at, t.documents FROM ${TRANSITION} t JOIN json_each(t.documents) d WHERE d.value = ${went.document} AND NOT EXISTS (SELECT 1 FROM ${OBLIGATION} o JOIN json_each(o.behind) b WHERE o.id = t.obligation AND json_extract(b.value, '$.by') = 'text' AND json_extract(b.value, '$.document') = d.value) ORDER BY t.write_order`,
  ).filter(({ at }) => goesWith(went, at));

/** What the sources of recorded changes were read to say in what went, but for those of an obligation adopted from its
 *  text, by the keys of the changes. */
const saidIn = (rows: Rows, went: Went): readonly Row[] =>
  rows(
    sql`SELECT DISTINCT t.obligation, t.occurrence, t.state, t.as_of, t.recorded_at AS at FROM ${SOURCE_SAID} t JOIN json_each(t.documents) d WHERE d.value = ${went.document} AND NOT EXISTS (SELECT 1 FROM ${OBLIGATION} o JOIN json_each(o.behind) b WHERE o.id = t.obligation AND json_extract(b.value, '$.by') = 'text' AND json_extract(b.value, '$.document') = d.value) ORDER BY t.write_order`,
  ).filter(({ at }) => goesWith(went, at));

/** Where in what went a passage stood, told still by a version (its number), or by a recorded change or what its source was
 *  read to say (`null`, `apart` for the second), of an obligation adopted from its text. */
const placedIn = (rows: Rows, went: Went): readonly Row[] => {
  const { document } = went;
  return rows(
    sql`WITH stays AS (SELECT o.id FROM ${OBLIGATION} o JOIN json_each(o.behind) b WHERE json_extract(b.value, '$.by') = 'text' AND json_extract(b.value, '$.document') = ${document}), told AS (SELECT obligation, version, 0 AS apart, made_at AS at, fields AS said FROM ${VERSION} UNION ALL SELECT obligation, NULL, 0, recorded_at, derivation FROM ${TRANSITION} UNION ALL SELECT obligation, NULL, 1, recorded_at, said FROM ${SOURCE_SAID}) SELECT DISTINCT t.obligation, t.version, t.apart, t.at FROM told t JOIN json_tree(t.said) p WHERE t.obligation IN (SELECT id FROM stays) AND p.key = 'document' AND p.atom = ${document} AND json_extract(t.said, p.path || '.extent') <> ${JSON.stringify(whole(document).extent)}`,
  ).filter(({ at }) => goesWith(went, at));
};

/** The proposals of which something was read in what went: what was proposed, the passage it was read from or the text of
 *  its source; and what a member took up in its place. */
const proposedIn = (rows: Rows, went: Went): readonly Row[] =>
  rows(
    sql`SELECT p.id, p.made_at AS at, max(json_type(p.proposal, t.path || '.extent') IS NOT NULL) AS placed FROM ${PROPOSAL} p JOIN json_tree(p.proposal) t WHERE json_type(p.proposal, '$.fields') IS NOT NULL AND t.key = 'document' AND t.atom = ${went.document} GROUP BY p.id UNION ALL SELECT p.id, p.made_at, 1 FROM ${PROPOSAL} p JOIN json_each(p.behind) b WHERE json_type(p.proposal, '$.fields') IS NOT NULL AND json_extract(b.value, '$.document') = ${went.document}`,
  ).filter((row) => readIn(went, row));
const takenIn = (rows: Rows, went: Went): readonly Row[] =>
  rows(
    sql`SELECT p.id, p.taken_at AS at, max(json_type(p.uptake, t.path || '.extent') IS NOT NULL) AS placed FROM ${PROPOSAL} p JOIN json_tree(p.uptake) t WHERE t.key = 'document' AND t.atom = ${went.document} GROUP BY p.id`,
  ).filter((row) => readIn(went, row));

/** What goes only by the hold's answer for the whole store: a version, a match, a recorded change and what its source said
 *  rest on more than one document, and belong to none. */
const OVER_THE_WHOLE = [stillCiting, untoldIn, datedBy, saidIn, placedIn] as const;

const isAny = (rows: Rows, went: Went, reads: readonly ((rows: Rows, went: Went) => readonly Row[])[]): boolean =>
  reads.some((read) => read(rows, went).length > 0);

/** Of what went, what obligations holds anything of; of a document, as well where it is the text one was adopted from,
 *  since whom it was limited to is kept then. */
function heldOf(tx: Transaction, asked: readonly Went[]): readonly Went[] {
  const documents = canonicalJson(asked.map(({ document }) => document));
  // Storage joins no more than five selects by one union.
  const named = new Set(
    runIn(
      tx,
      sql`SELECT d.value AS document FROM json_each(${documents}) d WHERE d.value IN (SELECT t.atom FROM ${VERSION} v JOIN json_tree(v.fields) t WHERE t.key = 'document' AND json_type(v.fields, '$.modality') IS NOT NULL UNION SELECT json_extract(p.value, '$.passage.document') FROM ${VERSION} v JOIN json_each(v.undetermined) p UNION SELECT json_extract(b.value, '$.document') FROM ${OBLIGATION} o JOIN json_each(o.behind) b UNION SELECT c.value FROM (SELECT documents FROM ${TRANSITION} UNION ALL SELECT documents FROM ${SOURCE_SAID}) t JOIN json_each(t.documents) c UNION SELECT t.atom FROM ${PROPOSAL} p JOIN json_tree(json_array(iif(json_type(p.proposal, '$.fields') IS NULL, NULL, json(p.proposal)), json(p.behind), json(p.uptake))) t WHERE t.key = 'document')`,
    ).map((row) => text(row.document)),
  );
  const reads = [...OVER_THE_WHOLE, byFact, proposedIn, takenIn];
  return asked.filter(
    (went) => named.has(went.document) && (went.went === "document" || isAny(inOpen(tx), went, reads)),
  );
}

// ---- telling ----

/** Tells the feed of each obligation that rests on what went, by a money fact too, as of one withdrawn, unless another
 *  that it rests on had gone before; and of each other occurrence of which a recorded change goes, unless it was told
 *  since the file that the change's day was read in gave way: one that a hold kept is told of with the first of what
 *  goes. Of what a source was read to say nothing is told, since no state moves by its going. Of an obligation that stays
 *  though the document was the text it was adopted from, nothing is told either: it is kept
 *  with it whom a document deleted was limited to. */
// canon:tnxf4b — The removal of cited material is never silent
function tellGone(state: ObligationsState, tx: Transaction, went: Went): void {
  const rows = inOpen(tx);
  const { document } = went;
  const at = state.now();
  const resting = new Set(
    [...stillCiting(rows, went), ...byFact(rows, went)].map(({ obligation }) => text(obligation) as ObligationId),
  );
  for (const obligation of [...resting].sort()) tellUnanswered(state, tx, obligation);
  const told = new Set<string>();
  for (const row of datedBy(rows, went)) {
    const [obligation, occurrence] = [text(row.obligation) as ObligationId, text(row.occurrence) as OccurrenceKey];
    if (resting.has(obligation) || told.has(occurrence)) continue;
    told.add(occurrence);
    const gaveWay = json<readonly Id<string>[]>(row.documents).flatMap(
      (one) =>
        originalsGone(state.record, one).find((file) => Date.parse(text(row.at)) <= Date.parse(file.at))?.at ?? [],
    );
    if (gaveWay.some((first) => toldSince(tx, occurrence, first))) continue;
    tell(state, tx, { obligation, occurrence, did: "state_recorded", at });
  }
  // The next pass derives them again from what is left, though a hold keeps what was recorded.
  if (told.size > 0) markDue(tx);
  if (went.went === "document")
    runIn(
      tx,
      sql`UPDATE ${OBLIGATION} SET behind = (SELECT json_group_array(json(iif(json_extract(b.value, '$.by') = 'text' AND json_extract(b.value, '$.document') = ${document}, json_set(b.value, '$.limitedTo', json(${canonicalJson(limitedTo(state.time, document))})), b.value))) FROM json_each(behind) b) WHERE EXISTS (SELECT 1 FROM json_each(behind) b WHERE json_extract(b.value, '$.by') = 'text' AND json_extract(b.value, '$.document') = ${document})`,
    );
}

// ---- what goes by the hold's answer for the whole store ----

/** The kinds of trigger by which an occurrence's key is a digest of a day the fields state. */
const KEYED_BY_DAY: ReadonlySet<string> = new Set(["date", "recurrence"]);

/** Expunges the rows a key names on what went's ground, by its member; a key that names none any more is passed over. */
type Take = (table: TableDeclaration, key: Row) => void;
const taking =
  (tx: Transaction, { ground, by, hold }: ExpungedDocument): Take =>
  (table, key) => {
    const went = expunge(tx, table, key, ground, by, hold);
    if (!went.ok && went.code !== "nothing_to_expunge") must(went, `an expunging of a row of ${table.name}`);
  };

/** Takes recorded changes, by a key that names one or several, each with what its source was read to say. */
function takeChanges(took: Take, key: Row): void {
  took(TRANSITION, key);
  took(SOURCE_SAID, key);
}

/** Takes what was recorded of the occurrences of an obligation whose versions given cite what went. With a document, all
 *  of its recorded changes go. With a file, those recorded while one of these versions stood, since each tells a due date
 *  worked out by what that version said. A match keeps who made it, when, why and what it names by an
 *  id, and loses its occurrence's key where that is a digest of such a day. */
// canon:ar2gpe — A recorded change is never rewritten by a later capture, correction or rule change
// canon:nee22w — Matching an event to an occurrence is a member's act, recorded with who, when and why, and correctable by a later act that keeps the earlier one
function takeRecorded(tx: Transaction, took: Take, went: Went, obligation: string, versions: readonly Row[]): void {
  const keyed = versions.filter(({ trigger }) => KEYED_BY_DAY.has(text(trigger)));
  if (went.went === "document") takeChanges(took, { obligation });
  else
    for (const { version, at } of versions)
      for (const { occurrence, state, as_of } of runIn(
        tx,
        sql`SELECT * FROM ${TRANSITION} WHERE obligation = ${obligation} AND recorded_at >= ${text(at)} AND recorded_at <= coalesce((SELECT made_at FROM ${VERSION} WHERE obligation = ${obligation} AND version = ${Number(version) + 1}), recorded_at)`,
      ))
        takeChanges(took, { obligation, occurrence, state, as_of } as Row);
  if (keyed.length === 0) return;
  const matches = runIn(tx, sql`SELECT * FROM ${MATCH} WHERE obligation = ${obligation} ORDER BY seq`);
  took(MATCH, { obligation });
  for (const { write_order: _, ...row } of matches) {
    const isKeyed = went.went === "document" || keyed.some(({ version }) => Number(version) === Number(row.version));
    must(append(tx, MATCH, (isKeyed ? { ...row, occurrence: "" } : row) as Row), "a match without its occurrence");
  }
}

/** Writes each version that cites what went anew under its own key, its fields the document's id alone, or as they were
 *  with no place in it where the document is the text it was adopted from; what the sources of that one's recorded changes
 *  said is so written anew beside them, and those that hold it themselves, as from before it was kept apart, in their
 *  order; and each version with an untold place in it without that. Takes what was recorded of the obligation's
 *  occurrences by it (`takeRecorded`), every other recorded change with a day read there, and of any other what its source
 *  was read there to say. What the lists of an entity
 *  and the occurrences of a duty that stays lose is marked first, for whoever is told of it. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
function takeVersions(state: ObligationsState, tx: Transaction, ctx: CallContext, went: ExpungedDocument): void {
  const { document } = went;
  const rows = inOpen(tx);
  const took = taking(tx, went);
  const versions = stillCiting(rows, went);
  const placed = placedIn(rows, went);
  const dated = datedBy(rows, went);
  const said = saidIn(rows, went);
  keepListNotes(state, tx, ctx, new Set(versions.map(({ obligation }) => text(obligation))));
  const cites = new Set(versions.map(({ obligation, version }) => `${obligation} ${version}`));
  const documents = new Set<string>([document]);
  for (const { obligation, version } of [
    ...versions,
    ...untoldIn(rows, went),
    ...placed.filter(({ version }) => version !== null),
  ]) {
    const [held] = rows(
      sql`SELECT * FROM ${VERSION} WHERE obligation = ${text(obligation)} AND version = ${Number(version)}`,
    );
    if (held === undefined) throw new TypeError("obligations: a version read a moment ago is not held");
    const { write_order: _, ...row } = held;
    const left = json<readonly PassageUndetermined[]>(row.undetermined).filter(
      ({ passage }) => passage.document !== document,
    );
    const fields = cites.has(`${obligation} ${version}`)
      ? canonical({ document })
      : canonical(placeless(json(row.fields), documents));
    if (fields === row.fields && canonical(left) === row.undetermined) continue;
    took(VERSION, { obligation, version } as Row);
    const due_in_text = cites.has(`${obligation} ${version}`) ? null : row.due_in_text;
    const stays = { ...row, fields, undetermined: canonical(left), due_in_text } as Row;
    must(append(tx, VERSION, stays), "a version without its words");
  }
  for (const obligation of new Set(versions.map((row) => text(row.obligation))))
    takeRecorded(
      tx,
      took,
      went,
      obligation,
      versions.filter((row) => row.obligation === obligation),
    );
  for (const obligation of new Set(
    placed.filter(({ version, apart }) => version === null && Number(apart) === 0).map((row) => text(row.obligation)),
  )) {
    const recorded = rows(sql`SELECT * FROM ${TRANSITION} WHERE obligation = ${obligation} ORDER BY write_order`);
    took(TRANSITION, { obligation });
    for (const { write_order: _, ...row } of recorded) {
      const derivation = goesWith(went, row.recorded_at)
        ? JSON.stringify(placeless(json(row.derivation), documents))
        : row.derivation;
      must(append(tx, TRANSITION, { ...row, derivation } as Row), "a recorded change without a place");
    }
  }
  for (const obligation of new Set(placed.flatMap((row) => (Number(row.apart) === 1 ? [text(row.obligation)] : [])))) {
    const held = rows(sql`SELECT * FROM ${SOURCE_SAID} WHERE obligation = ${obligation} ORDER BY write_order`);
    took(SOURCE_SAID, { obligation });
    for (const { write_order: _, ...row } of held) {
      const its = goesWith(went, row.recorded_at) ? JSON.stringify(placeless(json(row.said), documents)) : row.said;
      must(append(tx, SOURCE_SAID, { ...row, said: its } as Row), "what a source said without a place");
    }
  }
  const dutyOf = (obligation: unknown) => rows(sql`SELECT * FROM ${OBLIGATION} WHERE id = ${text(obligation)}`);
  for (const { obligation, occurrence, state: became, as_of } of dated) {
    const key = { obligation, occurrence, state: became, as_of } as Row;
    for (const change of changeUnder(rows, key))
      for (const row of dutyOf(obligation)) keepChangeNote(state, tx, row, change);
    takeChanges(took, key);
  }
  // Of a change that went above, what its source said went with it.
  for (const { at: _, ...key } of said) {
    for (const change of changeUnder(rows, key))
      for (const row of dutyOf(key.obligation))
        for (const one of rows(
          sql`SELECT * FROM ${SOURCE_SAID} WHERE obligation = ${text(key.obligation)} AND occurrence = ${text(key.occurrence)} AND state = ${text(key.state)} AND as_of = ${text(key.as_of)}`,
        ))
          keepChangeNote(state, tx, row, change, one);
    took(SOURCE_SAID, key);
  }
  // An occurrence of which a recorded change went is derived again; where only what its source said did, no state moved.
  if (versions.length + dated.length > 0) markDue(tx);
}

// ---- what goes by the hold's answer for the document ----

/** Takes the words of what went out of the rows that acts change: of an obligation, the clause named where its adoption
 *  cites it, who owes, is owed and enforces it, its matter and the norm it commits to where its current version does, and
 *  why it was proposed where what was proposed cites it; and what the feed tells of its occurrences by keys that a day
 *  read there may be told from. Of a proposal, what was proposed and what a member took up in its place each go where that
 *  cites it: one not decided goes whole, and one decided keeps who decided it, when, and as what, and whether the member
 *  kept why it was proposed, by which it is told to all or as an AI's still is (`whyOfMachine`). */
// canon:2fvj3r — Expunging
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
function takeWords(state: ObligationsState, tx: Transaction, ctx: CallContext, went: Went): void {
  const { document } = went;
  const rows = inOpen(tx);
  const versions = citing(rows, went);
  const facts = byFact(rows, went);
  keepListNotes(state, tx, ctx, new Set([...versions, ...facts].map(({ obligation }) => text(obligation))));
  const listed = (named: readonly unknown[]) => canonicalJson([...new Set(named.map(text))]);
  const adopted = listed(versions.flatMap(({ version, obligation }) => (Number(version) === 1 ? [obligation] : [])));
  runIn(
    tx,
    sql`UPDATE ${OBLIGATION} SET clause = '', in_text = NULL WHERE id IN (SELECT value FROM json_each(${adopted}))`,
  );
  for (const { obligation, version } of versions)
    runIn(
      tx,
      sql`UPDATE ${OBLIGATION} SET obligor = '', obligee = NULL, enforcer = NULL, matter = NULL, commits_to = NULL WHERE id = ${text(obligation)} AND version = ${Number(version)}`,
    );
  const every = listed(versions.map(({ obligation }) => obligation));
  runIn(
    tx,
    sql`DELETE FROM ${CHANGED} WHERE occurrence IS NOT NULL AND obligation IN (SELECT value FROM json_each(${every}))`,
  );
  runIn(
    tx,
    sql`UPDATE ${RUN} SET under = NULL, instance = NULL WHERE under IN (SELECT value FROM json_each(${every}))`,
  );
  for (const id of new Set(facts.map(({ obligation }) => text(obligation)))) {
    const from = new Set(facts.flatMap((row) => (row.obligation === id ? [Number(row.version)] : [])));
    const [row] = rows(sql`SELECT behind FROM ${OBLIGATION} WHERE id = ${id}`);
    const left = json<readonly Behind[]>(row?.behind ?? "[]").filter(
      (one) => one.by !== "fact" || one.document !== document || !from.has(one.version),
    );
    runIn(tx, sql`UPDATE ${OBLIGATION} SET behind = ${canonical(left)} WHERE id = ${id}`);
  }

  const taken = listed(takenIn(rows, went).map(({ id }) => id));
  runIn(
    tx,
    sql`UPDATE ${PROPOSAL} SET uptake = json_remove(iif(json_extract(uptake, '$.content.why') = json_extract(proposal, '$.why'), json_set(uptake, '$.whyKept', json('true')), uptake), '$.content') WHERE uptake IS NOT NULL AND (made IN (SELECT value FROM json_each(${adopted})) OR id IN (SELECT value FROM json_each(${taken})))`,
  );
  const proposed = listed(proposedIn(rows, went).map(({ id }) => id));
  keepWhyNotes(state, tx, proposed);
  runIn(
    tx,
    sql`DELETE FROM ${PROPOSAL} WHERE uptake IS NULL AND aside_by IS NULL AND id IN (SELECT value FROM json_each(${proposed}))`,
  );
  runIn(
    tx,
    sql`UPDATE ${PROPOSAL} SET proposal = json_object('from', json_object('document', json_extract(proposal, '$.from.document'))), undetermined = '[]', behind = NULL, aside_reason = NULL WHERE id IN (SELECT value FROM json_each(${proposed}))`,
  );
  runIn(
    tx,
    sql`UPDATE ${OBLIGATION} SET proposed_why = NULL WHERE proposal IN (SELECT value FROM json_each(${proposed}))`,
  );
}

/** The consumer `obligations-expunged`. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const obligationsExpunged = (state: ObligationsState): ConsumerSpec =>
  whenExpunged({
    store: state.store,
    record: state.record,
    clock: { now: () => state.nowMs() },
    producedBy: PRODUCED_BY,
    name: "obligations-expunged",
    phase: must(parsePhase(PHASE), "the phase of what follows an expunging"),
    files: true,
    tables: EXPUNGED,
    held: (tx, _ctx, went) => heldOf(tx, went),
    marks: (tx, _ctx, went) => {
      for (const one of went) tellGone(state, tx, one);
    },
    remove: (tx, ctx, went) => takeWords(state, tx, ctx, went),
    under: [],
    stays: () => [],
    elsewhere: (went) =>
      isAny((statement) => state.rows(statement), went, OVER_THE_WHOLE)
        ? [{ over: { form: "whole" }, remove: (tx, ctx, gone) => takeVersions(state, tx, ctx, gone) }]
        : [],
  });

/** Every place of an AI's own words, each to be left out by itself. */
const EVERY_WORD = {
  whole: [],
  beside: [...OBLIGATIONS_FREE_WORDS.whole, ...OBLIGATIONS_FREE_WORDS.beside],
} as const;

/** Removes the words of what a run proposed, once something it had read is expunged: one still open whole; of one set aside
 *  all but the document that it was read from, and why it was; of one taken up what the member changed, and why it was
 *  proposed where that is the AI's still. What the member made of it stays. */
// canon:2fvj3r — Expunging
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const forgetObligationsWords = (state: ObligationsState): WordsForgetter =>
  forgetsWords({
    store: state.store,
    producedBy: PRODUCED_BY,
    forget: (tx, { by, from }, rows) => {
      for (const row of runIn(
        tx,
        sql`SELECT * FROM ${PROPOSAL} WHERE machine = 1 AND proposer = ${by} AND made_at >= ${from}`,
      )) {
        const [key, held] = [{ id: text(row.id) }, json<ObligationsProposal>(row.proposal)];
        const taken = row.uptake === null ? null : json<Taken>(row.uptake);
        const isWhole = withoutFreeWords<JsonValue>(OBLIGATIONS_FREE_WORDS, json(row.proposal), taken) === null;
        if (taken === null) {
          if (isWhole && row.aside_by === null) rows.take(PROPOSAL, key);
          else if (isWhole) {
            const proposal = canonical({ from: { document: held.from.document } });
            rows.put(PROPOSAL, key, row, { proposal, undetermined: "[]", behind: null, aside_reason: null });
          }
          continue;
        }
        const [made] = runIn(tx, sql`SELECT * FROM ${OBLIGATION} WHERE id = ${textOrNull(row.made)}`);
        if (made !== undefined && made.proposed_why !== null && whyOfMachine(state, made) !== null)
          rows.put(OBLIGATION, { id: text(made.id) }, made, { proposed_why: null });
        const left = canonicalJson(withoutFreeWords<JsonValue>(EVERY_WORD, json(row.proposal), taken));
        if (left === row.proposal && row.aside_reason === null) continue;
        const uptake = isWhole ? canonicalJson({ ...taken, wordsGone: true }) : text(row.uptake);
        rows.put(PROPOSAL, key, row, { proposal: left, uptake, aside_reason: null });
      }
    },
  });

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const obligationsExpungedUnderHold = (
  obligations: Obligations,
  after: ObligationsUnderHold | null,
  limit: number,
): ReturnType<typeof despiteHold<ObligationsUnderHold>> =>
  despiteHold(
    ObligationsState.of(obligations).serve().store,
    PACKAGE_NAME,
    [VERSION, MATCH, TRANSITION, SOURCE_SAID, EXPUNGED.gaveWay, PROPOSAL, OBLIGATION],
    after,
    limit,
  );
