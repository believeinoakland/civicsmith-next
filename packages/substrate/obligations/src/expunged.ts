// What obligations does once a document is expunged, by the consumer that `kernel/passages` makes (`whenExpunged`). An
// obligation adopted from a law or a policy stays when the document is that one's text: only where its passages stood
// goes, from what cites them. One adopted from a contract's clause is left as it is, and seen by nobody, when the
// document is the contract's. Any other is seen only with everything each of its versions names, so one that rests on the
// document has been seen by nobody since the document was deleted: whoever rested on it is told once, as of a withdrawal.
// It stays under its id with who did what to it and when, and what was read from the document goes. A recorded change
// whose days came from it goes whole, since nothing names one and the next pass derives the occurrence again from what
// is left.
import { canonicalJson, type Id } from "@civicsmith/kernel-grammar";
import { despiteHold, type ExpungedDocument, whenExpunged } from "@civicsmith/kernel-passages";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { append, expunge, type Row, type Statement, sql, type Transaction } from "@civicsmith/kernel-store";
import { limitedTo } from "@civicsmith/substrate-time";
import type {
  ObligationId,
  Obligations,
  ObligationsUnderHold,
  OccurrenceKey,
  PassageUndetermined,
} from "../contract.ts";
import { markDue } from "./acts.ts";
import { PACKAGE_NAME, PRODUCED_BY } from "./declare.ts";
import { tell, tellUnanswered } from "./feed.ts";
import { must } from "./outcome.ts";
import { canonical, json, placeless, text, whole } from "./shapes.ts";
import { ObligationsState, runIn } from "./state.ts";
import { CHANGED, EXPUNGED, MATCH, OBLIGATION, PROPOSAL, RUN, TRANSITION, VERSION } from "./tables.ts";

/** Before calendar's own (30), and that of every other package beneath, and after that of every package that rests on
 *  obligations. */
const PHASE = 29;

// ---- what rests on a document ----

/** The versions that cite one of the documents, each with which: a passage or a matter in it. One whose
 *  fields went already is among them, its row holding the document's id; none is of an obligation that names a norm whose
 *  text the document is, or of one adopted from a clause that stood there, which is left as it is and seen by nobody. */
// canon:te0cnm — An obligation adopted from a norm's text stays once the team's copy of that text is expunged
const citing = (documents: readonly string[]): Statement =>
  sql`SELECT v.obligation, v.version, t.atom AS document, json_type(v.fields, '$.modality') IS NULL AS gone, json_extract(v.fields, '$.trigger.kind') AS trigger FROM ${VERSION} v JOIN json_tree(v.fields) t WHERE t.key = 'document' AND t.atom IN (SELECT value FROM json_each(${canonicalJson(documents)})) AND NOT EXISTS (SELECT 1 FROM ${OBLIGATION} o JOIN json_each(o.behind) b WHERE o.id = v.obligation AND json_extract(b.value, '$.by') IN ('norm', 'source') AND json_extract(b.value, '$.document') = t.atom)`;

/** The versions with a passage of the document whose place in it was untold, but for those of an obligation adopted from a
 *  clause that stood there. */
const untoldIn = (document: string): Statement =>
  sql`SELECT v.obligation, v.version FROM ${VERSION} v WHERE EXISTS (SELECT 1 FROM json_each(v.undetermined) p WHERE json_extract(p.value, '$.passage.document') = ${document}) AND NOT EXISTS (SELECT 1 FROM ${OBLIGATION} o JOIN json_each(o.behind) b WHERE o.id = v.obligation AND json_extract(b.value, '$.by') = 'source' AND json_extract(b.value, '$.document') = ${document})`;

/** The recorded changes with a day that was read from one of the documents, but for those of an obligation that names a
 *  norm whose text it is, or was adopted from a clause there. */
const datedBy = (documents: readonly string[]): Statement =>
  sql`SELECT DISTINCT t.obligation, t.occurrence, t.state, t.as_of FROM ${TRANSITION} t JOIN json_each(t.documents) d WHERE d.value IN (SELECT value FROM json_each(${canonicalJson(documents)})) AND NOT EXISTS (SELECT 1 FROM ${OBLIGATION} o JOIN json_each(o.behind) b WHERE o.id = t.obligation AND json_extract(b.value, '$.by') IN ('norm', 'source') AND json_extract(b.value, '$.document') = d.value) ORDER BY t.write_order`;

/** Where in the document a passage stood, told still by a version (its number) or a recorded change (`null`) of an
 *  obligation that names a norm whose text it is. */
const placedIn = (document: string): Statement =>
  sql`WITH stays AS (SELECT o.id FROM ${OBLIGATION} o JOIN json_each(o.behind) b WHERE json_extract(b.value, '$.by') = 'norm' AND json_extract(b.value, '$.document') = ${document}), told AS (SELECT obligation, version, fields AS said FROM ${VERSION} UNION ALL SELECT obligation, NULL, derivation FROM ${TRANSITION}) SELECT DISTINCT t.obligation, t.version FROM told t JOIN json_tree(t.said) p WHERE t.obligation IN (SELECT id FROM stays) AND p.key = 'document' AND p.atom = ${document} AND json_extract(t.said, p.path || '.extent') <> ${JSON.stringify(whole(document).extent)}`;

/** Of the documents named, those that obligations holds anything of. */
function heldOf(tx: Transaction, documents: readonly Id<string>[]): readonly Id<string>[] {
  const cited = runIn(tx, citing(documents)).filter(({ gone }) => Number(gone) === 0);
  const beside = runIn(
    tx,
    sql`SELECT d.value AS document FROM json_each(${canonicalJson(documents)}) d WHERE d.value IN (SELECT json_extract(p.value, '$.passage.document') FROM ${VERSION} v JOIN json_each(v.undetermined) p UNION SELECT json_extract(b.value, '$.document') FROM ${OBLIGATION} o JOIN json_each(o.behind) b UNION SELECT c.value FROM ${TRANSITION} t JOIN json_each(t.documents) c UNION SELECT t.atom FROM ${PROPOSAL} p JOIN json_tree(json_array(iif(json_type(p.proposal, '$.fields') IS NULL, NULL, json(p.proposal)), json(p.behind), json(p.uptake))) t WHERE t.key = 'document')`,
  );
  return [...new Set([...cited, ...beside].map((row) => text(row.document) as Id<string>))];
}

// ---- telling ----

/** Tells the feed of each obligation that rests on the documents, by a money fact too, as of one withdrawn, unless
 *  another that it rests on had gone before; and of each
 *  other occurrence of which a recorded change goes. Of an obligation that stays though the document was the text it was
 *  adopted from, nothing is told: it is kept with it whom the document was limited to. Nor of one adopted from a clause
 *  that stood there. */
// canon:tnxf4b — The removal of cited material is never silent
function tellGone(state: ObligationsState, tx: Transaction, documents: readonly string[]): void {
  const at = state.now();
  const resting = new Set(
    [
      ...runIn(tx, citing(documents)).filter(({ gone }) => Number(gone) === 0),
      ...runIn(
        tx,
        sql`SELECT o.id AS obligation FROM ${OBLIGATION} o JOIN json_each(o.behind) b WHERE json_extract(b.value, '$.by') = 'fact' AND json_extract(b.value, '$.document') IN (SELECT value FROM json_each(${canonicalJson(documents)})) AND NOT EXISTS (SELECT 1 FROM json_each(o.behind) c WHERE json_extract(c.value, '$.by') = 'source' AND json_extract(c.value, '$.document') = json_extract(b.value, '$.document'))`,
      ),
    ].map(({ obligation }) => text(obligation) as ObligationId),
  );
  for (const obligation of [...resting].sort()) tellUnanswered(state, tx, obligation);
  const told = new Set<string>();
  for (const row of runIn(tx, datedBy(documents))) {
    const [obligation, occurrence] = [text(row.obligation) as ObligationId, text(row.occurrence) as OccurrenceKey];
    if (resting.has(obligation) || told.has(occurrence)) continue;
    told.add(occurrence);
    tell(state, tx, { obligation, occurrence, did: "state_recorded", at });
  }
  for (const document of documents)
    runIn(
      tx,
      sql`UPDATE ${OBLIGATION} SET behind = (SELECT json_group_array(json(iif(json_extract(b.value, '$.by') = 'norm' AND json_extract(b.value, '$.document') = ${document}, json_set(b.value, '$.limitedTo', json(${canonicalJson(limitedTo(state.time, document as Id<string>))})), b.value))) FROM json_each(behind) b) WHERE EXISTS (SELECT 1 FROM json_each(behind) b WHERE json_extract(b.value, '$.by') = 'norm' AND json_extract(b.value, '$.document') = ${document})`,
    );
}

// ---- what goes by the hold's answer for the whole store ----

/** The kinds of trigger by which an occurrence's key is a digest of a day the fields state. */
const KEYED_BY_DAY: ReadonlySet<string> = new Set(["date", "recurrence"]);

/** Writes each version that cites the document anew under its own key, its fields the document's id alone, or as they were
 *  with no place in it where the document is the text it was adopted from, whose recorded changes are so written anew in
 *  their order; and each with an untold place in it without that. Takes what was recorded of the obligation's occurrences, a match keeping who
 *  made it, when, why and what it names by an id. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:ar2gpe — A recorded change is never rewritten by a later capture, correction or rule change
// canon:nee22w — Matching an event to an occurrence is a member's act, recorded with who, when and why, and correctable by a later act that keeps the earlier one
function takeVersions(tx: Transaction, { document, ground, by, hold }: ExpungedDocument): void {
  const took = (table: typeof VERSION, key: Row): void => {
    const went = expunge(tx, table, key, ground, by, hold);
    if (!went.ok && went.code !== "nothing_to_expunge") must(went, `an expunging of a row of ${table.name}`);
  };
  const versions = runIn(tx, citing([document])).filter(({ gone }) => Number(gone) === 0);
  const placed = runIn(tx, placedIn(document));
  const cites = new Set(versions.map(({ obligation, version }) => `${obligation} ${version}`));
  for (const { obligation, version } of [
    ...versions,
    ...runIn(tx, untoldIn(document)),
    ...placed.filter(({ version }) => version !== null),
  ]) {
    const [held] = runIn(
      tx,
      sql`SELECT * FROM ${VERSION} WHERE obligation = ${text(obligation)} AND version = ${Number(version)}`,
    );
    if (held === undefined) throw new TypeError("obligations: a version read a moment ago is not held");
    const { write_order: _, ...row } = held;
    const left = json<readonly PassageUndetermined[]>(row.undetermined).filter(
      ({ passage }) => passage.document !== document,
    );
    const fields = cites.has(`${obligation} ${version}`)
      ? canonical({ document })
      : canonical(placeless(json(row.fields), new Set<string>([document])));
    if (fields === row.fields && canonical(left) === row.undetermined) continue;
    took(VERSION, { obligation, version } as Row);
    must(append(tx, VERSION, { ...row, fields, undetermined: canonical(left) } as Row), "a version without its words");
  }
  for (const obligation of new Set(versions.map((row) => text(row.obligation)))) {
    took(TRANSITION, { obligation });
    if (!versions.some((row) => row.obligation === obligation && KEYED_BY_DAY.has(text(row.trigger)))) continue;
    const matches = runIn(tx, sql`SELECT * FROM ${MATCH} WHERE obligation = ${obligation} ORDER BY seq`);
    took(MATCH, { obligation });
    for (const { write_order: _, ...row } of matches)
      must(append(tx, MATCH, { ...row, occurrence: "" } as Row), "a match without its occurrence");
  }
  for (const { obligation } of placed.filter(({ version }) => version === null)) {
    const recorded = runIn(
      tx,
      sql`SELECT * FROM ${TRANSITION} WHERE obligation = ${text(obligation)} ORDER BY write_order`,
    );
    took(TRANSITION, { obligation } as Row);
    for (const { write_order: _, ...row } of recorded) {
      const derivation = JSON.stringify(placeless(json(row.derivation), new Set<string>([document])));
      must(append(tx, TRANSITION, { ...row, derivation } as Row), "a recorded change without a place");
    }
  }
  for (const { obligation, occurrence, state, as_of } of runIn(tx, datedBy([document])))
    took(TRANSITION, { obligation, occurrence, state, as_of } as Row);
  // An occurrence of which a recorded change went is derived again.
  markDue(tx);
}

// ---- what goes by the hold's answer for the document ----

/** Takes the document's words out of the rows that acts change: of an obligation, the clause named where its adoption
 *  cites the document, who owes, is owed and enforces it, its matter and the norm it commits to where its current version
 *  does, and why it was proposed where what was proposed cites it; and what the feed tells of its occurrences by keys that
 *  a day read there may be told from. Of a proposal, what was proposed and what a member took up in its place each go
 *  where that cites the document: one not decided goes whole, and one decided keeps who decided it, when, and as what. */
// canon:2fvj3r — Expunging
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
function takeWords(tx: Transaction, document: string): void {
  const versions = runIn(tx, citing([document]));
  const listed = (rows: readonly Row[]) => canonicalJson([...new Set(rows.map((row) => text(row.obligation)))]);
  const adopted = listed(versions.filter(({ version }) => Number(version) === 1));
  runIn(tx, sql`UPDATE ${OBLIGATION} SET clause = '' WHERE id IN (SELECT value FROM json_each(${adopted}))`);
  for (const { obligation, version } of versions)
    runIn(
      tx,
      sql`UPDATE ${OBLIGATION} SET obligor = '', obligee = NULL, enforcer = NULL, matter = NULL, commits_to = NULL WHERE id = ${text(obligation)} AND version = ${Number(version)}`,
    );
  const every = listed(versions);
  runIn(
    tx,
    sql`DELETE FROM ${CHANGED} WHERE occurrence IS NOT NULL AND obligation IN (SELECT value FROM json_each(${every}))`,
  );
  runIn(
    tx,
    sql`UPDATE ${RUN} SET under = NULL, instance = NULL WHERE under IN (SELECT value FROM json_each(${every}))`,
  );
  runIn(
    tx,
    sql`UPDATE ${OBLIGATION} SET behind = (SELECT json_group_array(json(b.value)) FROM json_each(behind) b WHERE json_extract(b.value, '$.document') <> ${document} OR json_extract(b.value, '$.by') <> 'fact') WHERE EXISTS (SELECT 1 FROM json_each(behind) b WHERE json_extract(b.value, '$.document') = ${document})`,
  );

  runIn(
    tx,
    sql`UPDATE ${PROPOSAL} SET uptake = json_remove(uptake, '$.content') WHERE uptake IS NOT NULL AND (made IN (SELECT value FROM json_each(${adopted})) OR EXISTS (SELECT 1 FROM json_tree(uptake) t WHERE t.key = 'document' AND t.atom = ${document}))`,
  );
  const proposed = canonicalJson(
    runIn(
      tx,
      sql`SELECT DISTINCT p.id FROM ${PROPOSAL} p JOIN json_tree(json_array(json(p.proposal), json(p.behind))) t WHERE t.key = 'document' AND t.atom = ${document} AND json_type(p.proposal, '$.fields') IS NOT NULL`,
    ).map((row) => text(row.id)),
  );
  runIn(
    tx,
    sql`DELETE FROM ${PROPOSAL} WHERE uptake IS NULL AND aside_by IS NULL AND id IN (SELECT value FROM json_each(${proposed}))`,
  );
  runIn(
    tx,
    sql`UPDATE ${PROPOSAL} SET proposal = json_object('from', json_object('document', json_extract(proposal, '$.from.document'))), undetermined = '[]', behind = NULL WHERE id IN (SELECT value FROM json_each(${proposed}))`,
  );
  runIn(
    tx,
    sql`UPDATE ${OBLIGATION} SET proposed_why = NULL WHERE proposal IN (SELECT value FROM json_each(${proposed})) AND NOT EXISTS (SELECT 1 FROM json_each(behind) b WHERE json_extract(b.value, '$.by') = 'source' AND json_extract(b.value, '$.document') = ${document})`,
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
    tables: EXPUNGED,
    held: (tx, _ctx, documents) => heldOf(tx, documents),
    marks: (tx, _ctx, documents) => tellGone(state, tx, documents),
    remove: (tx, _ctx, { document }) => takeWords(tx, document),
    under: [],
    // A version, a match and a recorded change rest on more than one document, and belong to none.
    elsewhere: (document) => {
      const stands =
        state.rows(citing([document])).some(({ gone }) => Number(gone) === 0) ||
        [untoldIn(document), datedBy([document]), placedIn(document)].some((rows) => state.rows(rows).length > 0);
      return stands ? [{ over: { form: "whole" }, remove: (tx, _ctx, gone) => takeVersions(tx, gone) }] : [];
    },
  });

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const obligationsExpungedUnderHold = (
  obligations: Obligations,
  after: ObligationsUnderHold | null,
  limit: number,
): ReturnType<typeof despiteHold<ObligationsUnderHold>> =>
  despiteHold(ObligationsState.of(obligations).serve().store, PACKAGE_NAME, [VERSION, MATCH, TRANSITION], after, limit);
