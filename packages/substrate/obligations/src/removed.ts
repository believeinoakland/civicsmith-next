// What obligations tells of what it read in a letter whose file gave way since, or in a document that is expunged whole:
// that something went from the places of a duty that stays, from why it was proposed, from its recorded changes, or from
// the duties of an entity, and the day.
// `kernel/passages` judges who is told and says it; here is what each rests on and where it is noted. A version keeps its
// documents and its instant once the places are taken out; of what loses them, or goes whole, a mark is kept as it does.
import type { RelationshipKindName, RelationshipsRemovedAsk } from "@civicsmith/kernel-dimension";
import { canonicalJson, type Id, type Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type KeepsNotes,
  keepRemovedNote,
  type NotePlace,
  type ReadThen,
  type RemovedNote,
  readBefore,
  removedNotes,
} from "@civicsmith/kernel-passages";
import { bundlesGaveWay, expungedAt, expungedSeen } from "@civicsmith/kernel-record";
import { type Row, type Statement, sql, type Transaction } from "@civicsmith/kernel-store";
import { factOf, factsWent } from "@civicsmith/substrate-money";
import { type NormId, normOf } from "@civicsmith/substrate-norms";
import { namedIn } from "@civicsmith/substrate-obligation-forms";
import { eventOf, eventsRemoved, knownBy } from "@civicsmith/substrate-time";
import type { ObligationFields, ObligationId, ObligationsProposal, OccurrenceTrigger, Place } from "../contract.ts";
import type { Behind } from "./behind.ts";
import { judgeMatter } from "./fields.ts";
import { areGone, fieldsOf, type Held, passagesOf, seenBy, seenHeld, textsGone, whyOfMachine } from "./held.ts";
import { matchedRemoved, oneEach, usesRemoved } from "./matched.ts";
import { governingOf } from "./matches.ts";
import { itemOf, matchedTo } from "./named.ts";
import { isProhibition, matchSeen } from "./occurrences.ts";
import { datedBeside, type EventBeside, entityIds, eventSeen, forceOf, idsIn, type Rests } from "./rests.ts";
import { canonical, json, text, textOrNull } from "./shapes.ts";
import { type ObligationsState, seesProject } from "./state.ts";
import { EXPUNGED, OBLIGATION, PROPOSAL, SOURCE_SAID, TRANSITION, VERSION } from "./tables.ts";
import { toldIn } from "./whom.ts";

/** The letters of which a file ever gave way and the documents expunged whole, as JSON, by which only what rests on them
 *  is read; `null` for none. */
function gaveWayIn({ record }: ObligationsState, ctx: CallContext): string | null {
  const gaveWay = bundlesGaveWay(record, ctx);
  return gaveWay.size === 0 ? null : canonicalJson([...gaveWay]);
}

const asIds = (ids: readonly string[]): readonly Id<string>[] => [...new Set(ids)].map((id) => id as Id<string>);

/** Whether the call sees a document, or could as it went. */
const sawDocument = (state: ObligationsState, ctx: CallContext, id: Id<string>): boolean =>
  state.sees(ctx, id) || expungedSeen(state.record, ctx, id) !== null;
/** Whether the call sees an event, or saw it till what attested it went, where it sees the documents of any one
 *  attestation of it still, or could as they went: it may have gone with the very file or document that is told of. One
 *  that was joined into another counts for whoever knew it by that id before: what was read of it is no part of the other.
 *  A word that rests on no document counts while the event stands by it. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
const sawEvent = (state: ObligationsState, ctx: CallContext, id: Id<string>): boolean =>
  knownBy(state.time, ctx, id, null).some((on) =>
    on.length === 0 ? eventOf(state.time, ctx, id).ok : on.every((one) => sawDocument(state, ctx, one)),
  );

/** Whether the call sees what an id names: an event, a norm, a money fact or a matter's proceeding as its own package
 *  answers it, and all else by the record. */
function seesNamed(state: ObligationsState, ctx: CallContext, id: Id<string>): boolean {
  if (id.startsWith("EVT-")) return sawEvent(state, ctx, id);
  if (id.startsWith("STD-")) return normOf(state.norms, ctx, id as string as NormId).ok;
  // A fact gone since was seen where it is told that it went, so that it silences nothing else that did.
  if (id.startsWith("MNY-"))
    return factOf(state.money, ctx, id).ok || factsWent(state.money, ctx, { together: [id] }).length > 0;
  if (id.startsWith("ENT-")) return judgeMatter(state, ctx, { proceeding: id as never }) === null;
  return seesProject(ctx, id) || state.sees(ctx, id);
}

/** What else than a thing with an id of its own it takes to see a recorded change: an item, as its trigger source answers
 *  it to the call; or an event with what was read from it. It names both by their ids. */
type Needed =
  | { readonly obligation: string; readonly source: string; readonly item: string }
  | ({ readonly event: string } & EventBeside);
const needed = (one: Needed): string => canonical(one);
/** Whether the call sees what `seenBy` names here: by an id, or as `needed` writes it. */
function seesNeeded(state: ObligationsState, ctx: CallContext, id: Id<string>): boolean {
  if (!id.startsWith("{")) return seesNamed(state, ctx, id);
  const one = json<Needed>(id);
  return "event" in one
    ? eventSeen(state, ctx, one.event, one) && knownBy(state.time, ctx, one.event as Id<string>, null).length > 0
    : itemOf(state, ctx, one.obligation, one.source, one.item).item !== null;
}

const keeps = (state: ObligationsState): KeepsNotes => ({
  store: state.store,
  record: state.record,
  tables: EXPUNGED,
  sees: (ctx, id) => seesNeeded(state, ctx, id),
});

const behindOf = ({ behind }: Pick<Row, string>): readonly Behind[] => json(behind ?? "[]");
/** The documents of the texts an obligation was adopted from, by whose going it stays. */
const textsOf = (row: Pick<Row, string>): ReadonlySet<string> =>
  new Set(behindOf(row).flatMap(({ by, document }) => (by === "text" ? [document] : [])));

// ---- on a duty that stays ----

/** What the call is told went from the places that the versions of an obligation it sees cite, or from the clause that one
 *  is adopted from. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:te0cnm — An obligation adopted from the text of a norm or a contract stays once the team's copy of that text is expunged
export function passagesRemoved(state: ObligationsState, ctx: CallContext, held: Held): readonly RemovedNote[] {
  if (gaveWayIn(state, ctx) === null) return [];
  const clauses = behindOf(held.row).filter(({ by, named }) => by === "text" && named !== undefined);
  const rests = held.versions.flatMap(({ version, fields, at }) =>
    [...namedIn(fields).passages, ...clauses.filter((one) => one.version === version)].map(({ document }) => ({
      ...{ readIn: asIds([document]), seenBy: [] },
      at,
    })),
  );
  const place = { of: text(held.row.id) as Id<string>, field: "passages" };
  return removedNotes(keeps(state), ctx, place, { holds: "several", rests, about: "other" });
}

const whyNoted = (obligation: unknown): NotePlace => ({ of: text(obligation) as Id<string>, field: "why" });
/** What why an obligation was proposed was read in: the document that the proposal was read from, by which alone it is
 *  seen, and each other of which something that the proposal rests on stands no more. Nothing where no such reason is
 *  held, or the proposal's words were taken out; nor where they are an AI's still, since who wasn't told them would learn
 *  that there were some, and nothing kept says who was. */
function whyRead(state: ObligationsState, row: Row): readonly ReadThen[] {
  if (row.proposed_why === null || whyOfMachine(state, row) !== null) return [];
  const [held] = state.rows(
    sql`SELECT proposal, behind, made_at FROM ${PROPOSAL} WHERE id = ${textOrNull(row.proposal)}`,
  );
  if (held === undefined) return [];
  const proposed = json<ObligationsProposal>(held.proposal);
  if (!("fields" in proposed)) return [];
  const at = text(held.made_at) as Instant;
  const documents = [...passagesOf(proposed), ...behindOf(held)].map(({ document }) => document);
  const gone = documents.filter((one) => !state.standsIn(one, at));
  return [{ readIn: asIds([proposed.from.document, ...gone]), seenBy: [], at }];
}

/** What the call is told went from why an obligation was proposed. */
// canon:tnxf4b — The removal of cited material is never silent
export const whyRemoved = (state: ObligationsState, ctx: CallContext, row: Row): readonly RemovedNote[] =>
  gaveWayIn(state, ctx) === null
    ? []
    : removedNotes(keeps(state), ctx, whyNoted(row.id), { holds: "one", rests: whyRead(state, row), about: "other" });
/** Marks that why the obligations made from the proposals given were proposed goes. */
export function keepWhyNotes(state: ObligationsState, tx: Transaction, proposals: string): void {
  for (const row of state.rows(
    sql`SELECT * FROM ${OBLIGATION} WHERE proposal IN (SELECT value FROM json_each(${proposals}))`,
  ))
    keepRemovedNote(tx, keeps(state), whyNoted(row.id), whyRead(state, row));
}

// ---- on what was recorded of its occurrences ----

const occurrencesNoted = (obligation: unknown): NotePlace => ({
  of: text(obligation) as Id<string>,
  field: "occurrences",
});
/** What a recorded change was read in, and what else it takes to see it, as `restsSeen` judges: what a match names and is
 *  dated by, the lines by which its day was counted, the calculation that counted, what the in-force answer names and turned on, and the amounts, where only whoever sees these is told, and what set the occurrence running: an item
 *  of a trigger source, or an event, but where whoever sees the documents sees it by them, since it may have gone with
 *  the one that went (`eventBeside`). A document that is a text the obligation was adopted from takes nothing with it. Of
 *  what its source was read to say (`said`, its own row) the same, and all that this turned on, since whoever doesn't see
 *  that was told their own in its place: nothing where each was. An event that it turned on may have gone with the document
 *  that dated it, and whoever sees the documents that attest it, which are among these, sees it by them. */
function changeRead(row: Row, texts: ReadonlySet<string>, said?: Row): readonly ReadThen[] {
  const listed = (documents: unknown) => (documents === null ? [] : json<readonly string[]>(documents));
  const documents = listed((said ?? row).documents);
  const {
    triggerSource,
    concerning = null,
    match,
    evidence,
    dated,
    amounts,
    lines = [],
    ...rests
  } = json<Rests>(row.rests);
  const trigger = json<OccurrenceTrigger>(row.trigger);
  const { sourceInForce } = json<{ readonly sourceInForce?: unknown }>(said?.said ?? row.derivation);
  const force = forceOf(row);
  if (said !== undefined && rests.own === true) return [];
  const isToSome = toldIn(rests)?.sets.every((set) => set.length > 0) === true;
  const turnedOn = force?.to === "seers" || isToSome || said !== undefined ? force : null;
  const isApart = (id: string) => said !== undefined && force !== null && id.startsWith("EVT-");
  const { eventBeside: beside = { entity: concerning, governing: null, status: null } } = rests;
  const seenBy = asIds([
    ...documents.filter((one) => texts.has(one)),
    ...(said === undefined ? [] : listed(row.documents).filter((one) => !documents.includes(one))),
    ...(match?.event == null ? [] : [match.event]),
    ...(match?.payment ?? []),
    ...(dated ?? []).map((one) => needed({ event: one.event, ...datedBeside(one) })),
    // Whoever sees the documents, which are among these, sees by them any other event that bounds a line.
    ...lines
      .flatMap((one) => one.dated)
      .filter(({ governing, putOffBy }) => governing === null || putOffBy !== null)
      .map((one) => needed({ event: one.event, ...datedBeside(one) })),
    ...(evidence === null ? [] : [evidence.calculation]),
    ...(force === null || turnedOn !== null ? idsIn(sourceInForce) : []).filter((one) => !isApart(one)),
    ...(turnedOn?.by ?? []).filter((one) => !documents.includes(one) && !isApart(one)),
    ...(said === undefined ? (turnedOn?.events ?? []) : []).map((one) =>
      needed({ event: one.event, ...datedBeside(one) }),
    ),
    ...((isToSome ? amounts?.by : undefined) ?? []),
    ...(trigger.kind === "event" && beside !== null ? [needed({ event: trigger.ref, ...beside })] : []),
    ...(trigger.kind === "source"
      ? [needed({ obligation: text(row.obligation), source: triggerSource ?? "", item: trigger.ref })]
      : []),
  ]);
  const readIn = asIds(documents.filter((one) => !texts.has(one)));
  return [{ readIn, seenBy, at: text(row.recorded_at) as Instant }];
}

/** What the call is told went from what was recorded of the occurrences of an obligation it sees, whose days may have
 *  moved by it; from the events that set them running, one of which may start none any more; and from those that members
 *  matched to them, or paid them with, and the calculations that measured them, without which one is met no more. */
// canon:tnxf4b — The removal of cited material is never silent
export function occurrencesRemoved(state: ObligationsState, ctx: CallContext, held: Held): readonly RemovedNote[] {
  const letters = gaveWayIn(state, ctx);
  if (letters === null) return [];
  const { row } = held;
  const { trigger } = fieldsOf(held);
  const starting =
    trigger.kind !== "event"
      ? []
      : [...entityIds(state, ctx, trigger.entity)].flatMap((id) =>
          eventsRemoved(state.time, ctx, { concerning: id as Id<string>, kind: trigger.eventKind }, "other"),
        );
  const meeting = matchedTo(state, ctx, held)
    .flatMap(({ rows }) => rows)
    .flatMap((match) => matchedRemoved(state, ctx, match));
  const measuring = [...state.slots.evidence.values()].flatMap((source) => {
    const read = source(ctx, { obligation: text(row.id) as ObligationId, occurrence: null });
    return read.ok ? read.value.removed : [];
  });
  const texts = textsOf(row);
  const rests = state
    .rows(
      sql`SELECT * FROM ${TRANSITION} WHERE obligation = ${text(row.id)} AND EXISTS (SELECT 1 FROM json_each(documents) d WHERE d.value IN (SELECT value FROM json_each(${letters})))`,
    )
    .flatMap((one) => changeRead(one, texts));
  const said = state
    .rows(
      sql`SELECT * FROM ${SOURCE_SAID} WHERE obligation = ${text(row.id)} AND EXISTS (SELECT 1 FROM json_each(documents) d WHERE d.value IN (SELECT value FROM json_each(${letters})))`,
    )
    .flatMap((one) =>
      changeUnder((statement) => state.rows(statement), one).flatMap((change) => changeRead(change, texts, one)),
    );
  return oneEach([
    ...removedNotes(keeps(state), ctx, occurrencesNoted(row.id), {
      holds: "several",
      rests: [...rests, ...said],
      about: "other",
    }),
    ...starting,
    ...meeting,
    ...measuring,
  ]);
}
/** The recorded change of a key, which its own row and that of what its source said both have; none once it went. */
export const changeUnder = (
  rows: (statement: Statement) => readonly Row[],
  { obligation, occurrence, state, as_of }: Row,
): readonly Row[] =>
  rows(
    sql`SELECT * FROM ${TRANSITION} WHERE obligation = ${text(obligation)} AND occurrence = ${text(occurrence)} AND state = ${text(state)} AND as_of = ${text(as_of)}`,
  );
/** Marks that a recorded change of an obligation goes, given the obligation's row and the change's; or that what its source
 *  was read to say goes, and the change stays (`said`). */
export const keepChangeNote = (state: ObligationsState, tx: Transaction, row: Row, change: Row, said?: Row): void =>
  keepRemovedNote(tx, keeps(state), occurrencesNoted(row.id), changeRead(change, textsOf(row), said));

// ---- on the lists of an entity ----

/** Each place an entity has in the obligations listed, or a norm that they commit to, which is also the column it stands
 *  in. */
const LISTED_BY = ["obligor", "obligee", "enforcer", "commits_to"] as const satisfies readonly (Place | "commits_to")[];

/** What an obligation was read in, version by version, and what else it takes to see it, as `seenHeld` judges: every
 *  norm, document, clause, money fact and proceeding of each of its versions. Only a version read in a file that gave
 *  way, or in a document that is gone, is given, since the others tell nothing in a list; and none where a version's words were taken out, or where nobody
 *  finds its clause any more. A fact counts by the documents it was read from. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
function dutyRead(state: ObligationsState, ctx: CallContext, row: Row): readonly ReadThen[] {
  const versions = state
    .rows(sql`SELECT version, fields, made_at FROM ${VERSION} WHERE obligation = ${text(row.id)} ORDER BY version`)
    .map((one) => ({
      version: Number(one.version),
      fields: json<ObligationFields>(one.fields),
      at: text(one.made_at) as Instant,
    }));
  if (versions.some(({ fields }) => areGone(fields))) return [];
  const texts = textsOf(row);
  const facts = behindOf(row).filter(({ by }) => by === "fact");
  const read = versions.map(({ version, fields, at }) => {
    const cited = namedIn(fields).passages.map(({ document }) => document as string);
    const stated = facts.flatMap((one) => (one.version === version ? [one.document] : []));
    return { readIn: asIds([...cited, ...stated].filter((one) => !texts.has(one))), at };
  });
  // What was read in a document that is gone went with it, whatever its time, which may be a moment ahead of the clock.
  const went = (one: Id<string>, at: Instant) =>
    readBefore(state.record, one, at) || expungedAt(state.record, one) !== null;
  const gone = read.filter(({ readIn, at }) => readIn.some((one) => went(one, at)));
  if (gone.length === 0) return [];
  const texted = textsGone(state, row);
  const needs = versions.flatMap(({ fields, at }): readonly (string | null)[] => {
    const seen = seenBy(state, () => ctx, fields, texted(at));
    const { matter } = fields;
    return [
      ...seen.held,
      ...seen.facts.filter((fact) => !facts.some(({ named }) => named === fact)),
      ...(matter !== null && "proceeding" in matter ? [matter.proceeding] : []),
    ];
  });
  if (needs.includes(null)) return [];
  const all = asIds([...(needs as readonly string[]), ...facts.map(({ document }) => document)]);
  return gone.map((one) => ({ ...one, seenBy: all }));
}

/** What the call is told went from the obligations that an entity owes, is owed or enforces, or that commit somebody to a
 *  norm: one that stood, whatever its modality. The note stands on an office, an organisation or a person, so of what went as confidential only whoever
 *  could see the document removed is told. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export function listRemoved(
  state: ObligationsState,
  ctx: CallContext,
  as: (typeof LISTED_BY)[number],
  entity: string,
  rows: readonly Row[],
): readonly RemovedNote[] {
  const letters = gaveWayIn(state, ctx);
  if (letters === null) return [];
  const listed = rows.filter(({ withdrawn_at }) => withdrawn_at === null);
  const asked = canonicalJson(listed.map(({ id }) => text(id)));
  const resting = new Set(
    state
      .rows(
        sql`SELECT v.obligation FROM ${VERSION} v JOIN json_tree(v.fields) t WHERE v.obligation IN (SELECT value FROM json_each(${asked})) AND t.key = 'document' AND t.atom IN (SELECT value FROM json_each(${letters})) UNION SELECT o.id FROM ${OBLIGATION} o JOIN json_each(o.behind) b WHERE o.id IN (SELECT value FROM json_each(${asked})) AND json_extract(b.value, '$.document') IN (SELECT value FROM json_each(${letters}))`,
      )
      .map(({ obligation }) => text(obligation)),
  );
  const rests = listed.filter(({ id }) => resting.has(text(id))).flatMap((row) => dutyRead(state, ctx, row));
  const place = { of: entity as Id<string>, field: as };
  return removedNotes(keeps(state), ctx, place, { holds: "several", rests, about: "party" });
}
/** What the call is told went of the relationships at a node: of a duty it sees, the events that met it and those by
 *  which a power was used; of whoever owes duties or is owed them, those duties; each where its kind is asked. Whether one that
 *  somebody bore was a duty or a power is known to nobody any more, so it is told of either. */
// canon:tnxf4b — The removal of cited material is never silent
export function relationshipsRemoved(
  state: ObligationsState,
  ctx: CallContext,
  { node, kinds }: RelationshipsRemovedAsk,
): readonly RemovedNote[] {
  if (gaveWayIn(state, ctx) === null) return [];
  const { owes, holdsPower, owedTo, metBy, usedIn } = state.names();
  const isAsked = (...names: readonly RelationshipKindName[]) =>
    kinds === null || names.some((one) => kinds.includes(one));
  if (node.startsWith("DUT-")) {
    const held = seenHeld(state, ctx, node);
    if (held === null) return [];
    const met =
      isAsked(metBy) && !isProhibition(fieldsOf(held))
        ? matchedTo(state, ctx, held).flatMap(({ rows, corrects }) => {
            const governs = governingOf(rows, (one) => matchSeen(state, ctx, one), corrects);
            // One taken back met it no more, so nothing of it is missed.
            const back = new Set(rows.flatMap((row) => (row.taken_back === null ? [] : [Number(row.taken_back)])));
            return governs.takenBack === null ? governs.read.filter(({ seq }) => !back.has(Number(seq))) : [];
          })
        : [];
    return [
      ...met.flatMap((row) => (row.event === null ? [] : matchedRemoved(state, ctx, row))),
      ...(isAsked(usedIn) ? usesRemoved(state, ctx, node) : []),
    ];
  }
  const rows = state.rows(sql`SELECT * FROM ${OBLIGATION} WHERE obligor = ${node} OR obligee = ${node}`);
  const places = [
    ...(isAsked(owes, holdsPower) ? (["obligor"] as const) : []),
    ...(isAsked(owedTo) ? (["obligee"] as const) : []),
  ];
  return places.flatMap((as) =>
    listRemoved(
      state,
      ctx,
      as,
      node,
      rows.filter((row) => row[as] === node),
    ),
  );
}
/** Marks that the obligations named go from the lists of whoever their current version names, before anything of them is
 *  taken out; one withdrawn was missed by nobody. */
export function keepListNotes(
  state: ObligationsState,
  tx: Transaction,
  ctx: CallContext,
  obligations: Iterable<string>,
): void {
  for (const id of obligations) {
    const [row] = state.rows(sql`SELECT * FROM ${OBLIGATION} WHERE id = ${id} AND withdrawn_at IS NULL`);
    if (row === undefined) continue;
    const rests = dutyRead(state, ctx, row);
    for (const field of LISTED_BY) {
      const of = textOrNull(row[field]);
      if (of !== null && of !== "") keepRemovedNote(tx, keeps(state), { of: of as Id<string>, field }, rests);
    }
  }
}
