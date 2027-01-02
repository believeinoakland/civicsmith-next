// A money fact as held and as read: its row, whether the call may see it (its source's sight), its grade in two parts
// earned at each read, and the fact as answered.
import type { Figure } from "@civicsmith/found-calc";
import { type EndGrades, type Grade, weakerGrade } from "@civicsmith/kernel-dimension";
import { canonicalJson, compareInstants, type Id, type Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import {
  type AsJson,
  type CitedPassage,
  type DocumentId,
  type EntityId,
  entityOf,
  mentionsOf,
  strongestByDocument,
} from "@civicsmith/substrate-entities";
import {
  type Event,
  type EventId,
  type EventWithdrawal,
  eventIdsSeen,
  eventLost,
  eventOf,
  eventWithdrawn,
  knownBy,
} from "@civicsmith/substrate-time";
import type {
  AccountingPeriod,
  AdoptedBinding,
  EventTie,
  FactSource,
  FigureAttestation,
  MoneyFact,
  MoneyFactId,
  MoneyGrade,
  Party,
  Withdrawal,
} from "../contract.ts";
import { inTextOf } from "./in-text.ts";
import { areWordsKept, factUnquoted, isGivenAll } from "./kept.ts";
import { rowNow } from "./period.ts";
import { idText, json, text, textOrNull } from "./shapes.ts";
import { standingOf, standingRemoved } from "./standing.ts";
import { type MoneyState, runIn, type Standing } from "./state.ts";
import { ATTESTATION, CONCERN, EVENT_TIE, FACT, WITHDRAWAL } from "./tables.ts";

/** Whether an id is an event's. */
export const isEvent = (id: string): boolean => id.startsWith("EVT-");

/** A fact's row, or `null` where none is held under the id. */
export function factRow(state: MoneyState, id: unknown, tx: Transaction | null = null): Row | null {
  const fact = idText(id);
  if (fact === null) return null;
  const statement = sql`SELECT * FROM ${FACT} WHERE id = ${fact}`;
  const [row] = tx === null ? state.rows(statement) : runIn(tx, statement);
  return row ?? null;
}

/** The rows of the facts naming an entity as a party: its entity, fund or account on either side. */
export const factsNamingParty = (state: MoneyState, entity: string): readonly Row[] =>
  state.rows(
    sql`SELECT * FROM ${FACT} WHERE payer_entity = ${entity} OR payer_fund = ${entity} OR payer_account = ${entity} OR payee_entity = ${entity} OR payee_fund = ${entity} OR payee_account = ${entity}`,
  );

/** The binding a member adopted for the table a fact rests on, as `substrate/datasets` answers it to the call; `null` where
 *  the fact rests on no table, the call may not see it, or no resolver is registered. */
export function boundOf(state: MoneyState, ctx: CallContext, row: Row): AdoptedBinding | null {
  if (row.sight_table === null || row.sight_binding === null) return null;
  const bound = state.slots.bindings?.(ctx, text(row.sight_table) as never, text(row.sight_binding) as never);
  return bound?.ok === true ? bound.value : null;
}

/** Whether the call may see what a fact rests on, and the document that is, `null` where its table's binding names none.
 *  Where the binding isn't answered, it is the one that the binding named as the fact was written. `since` is since when
 *  the call could read the table's rows (`AdoptedBinding.at`), `null` of a fact that rests on none. */
export type SourceSight = {
  readonly isSeen: boolean;
  readonly document: string | null;
  readonly since: Instant | null;
};

/** The sight of a fact's source: the document it rests on, or the binding of the table its source is a row of, and the
 *  document it names the table read from. With no resolver registered, a fact from a table is seen by no one, nor is one
 *  whose binding isn't answered. */
export function sourceSight(state: MoneyState, ctx: CallContext, row: Row): SourceSight {
  const bound = row.sight_document === null ? boundOf(state, ctx, row) : null;
  const document = textOrNull(row.sight_document) ?? bound?.passage?.document ?? null;
  if (document === null && bound === null)
    return { isSeen: false, document: textOrNull(row.table_document), since: null };
  return { isSeen: document === null || state.sees(ctx, document), document, since: bound?.at ?? null };
}

/** Whether something was done before a call could read the table's rows that it was done with (`SourceSight`), as of the
 *  call nothing so done is known: it would tell that somebody had the table from another paper. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const isBeforeSight = (at: unknown, since: Instant | null): boolean =>
  since !== null && compareInstants(text(at) as Instant, since) < 0;

/** Of the acts on a fact, each with when it was made, those that the call is told of. What the fact rests on is asked only
 *  where there is an act, since a table gives thousands of facts. */
export function actsTold(state: MoneyState, ctx: CallContext, row: Row, acts: readonly Row[]): readonly Row[] {
  if (acts.length === 0 || row.sight_table === null) return acts;
  const { since } = sourceSight(state, ctx, row);
  return acts.filter((act) => !isBeforeSight(act.made_at, since));
}

/** Whether a fact is itself what somebody did with a table's row, or a figure of one, before the call could read that: it
 *  was recorded by a member then, or withdrawn; or it was read since from one that was. What the machine wrote of a row is
 *  the row's own. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function isOfBefore(state: MoneyState, row: Row, since: Instant | null): boolean {
  const isOfMachine = ({ source_fact, machine }: Row) => source_fact === null && Number(machine) === 1;
  if (since === null || (row.source_fact === null && !isBeforeSight(row.made_at, since))) return false;
  return state
    .rows(
      sql`WITH RECURSIVE beneath (id) AS (SELECT ${text(row.id)} UNION SELECT f.source_fact FROM ${FACT} f JOIN beneath ON f.id = beneath.id WHERE f.source_fact IS NOT NULL) SELECT f.source_fact, f.machine, f.made_at, (SELECT w.made_at FROM ${WITHDRAWAL} w WHERE w.fact = f.id) AS withdrawn_at FROM ${FACT} f WHERE f.id IN (SELECT id FROM beneath)`,
    )
    .some(
      (one) =>
        (!isOfMachine(one) && isBeforeSight(one.made_at, since)) ||
        (one.withdrawn_at != null && isBeforeSight(one.withdrawn_at, since)),
    );
}

/** How a call stands to a fact: it sees it, or may not, also where the fact was made or withdrawn before the call could
 *  read what it rests on (`isOfBefore`); or the fact is gone for everybody with what it was read from, whether or not its
 *  words have been taken out yet, and whether or not the binding of its table is answered still. Facts of one source have
 *  one `source`. */
// canon:m6svhy — A money fact follows its source's visibility
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export function factSight(
  state: MoneyState,
  ctx: CallContext,
  row: Row,
  stands: Standing = state.standing(),
  { isSeen, document, since }: SourceSight = sourceSight(state, ctx, row),
): "seen" | "unseen" | "gone" {
  if (document !== null && !stands(document, text(row.made_at) as Instant)) return "gone";
  return isSeen && !isOfBefore(state, row, since) ? "seen" : "unseen";
}

/** Whether the call may see a fact. A read of many facts gives the one `stands` that it asks of all. */
export const factSeen = (state: MoneyState, ctx: CallContext, row: Row, stands?: Standing): boolean =>
  factSight(state, ctx, row, stands) === "seen";

/** The passage of the captured document the table a fact rests on was read from, as `substrate/datasets` names it to the
 *  call, or `null` where the fact rests on no table or none is named. */
export const tablePassage = (state: MoneyState, ctx: CallContext, row: Row): CitedPassage | null =>
  boundOf(state, ctx, row)?.passage ?? null;

/** The row of the fact that a reading rests on in the end, however many facts lie between: the one that cites a passage or
 *  a table's row, this fact's own where it does; `null` where the chain ends at none. `UNION` keeps no id twice, so it
 *  ends whatever a store put back holds. */
function rootRow(state: MoneyState, row: Row): Row | null {
  if (row.source_fact === null) return row;
  const [root] = state.rows(
    sql`WITH RECURSIVE beneath (id) AS (SELECT ${text(row.source_fact)} UNION SELECT f.source_fact FROM ${FACT} f JOIN beneath ON f.id = beneath.id WHERE f.source_fact IS NOT NULL) SELECT * FROM ${FACT} WHERE source_fact IS NULL AND id IN (SELECT id FROM beneath)`,
  );
  return root ?? null;
}

/** What a fact rests on in the end, its own source or the one at the root of the facts it cites: a passage, with the row
 *  of the fact that cites it, or the row of the fact read from a table; `null` where there is none. */
function rootOf(
  state: MoneyState,
  row: Row,
): { readonly passage: CitedPassage; readonly row: Row } | { readonly ofTable: Row } | null {
  const root = rootRow(state, row);
  if (root === null) return null;
  const source = json<FactSource>(root.source);
  if (!("passage" in source)) return { ofTable: root };
  return { passage: { document: source.passage.document, extent: source.passage.extent }, row: root };
}

/** The passage a fact rests on in the end: its own, or the one at the root of the facts it cites, or its table's;
 *  `null` where none is named. */
export function passageUnder(state: MoneyState, ctx: CallContext, row: Row): CitedPassage | null {
  const root = rootOf(state, row);
  if (root === null) return null;
  return "passage" in root ? root.passage : tablePassage(state, ctx, root.ofTable);
}

/** What was found of a fact in the words it cites, for what tells the fact; and of one read from another, what was found
 *  of the one that it rests on in the end, by a name of its own, since this one cites no words. A fact follows the sight
 *  of what it was read from, so whoever sees the one may read the other. */
// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
export function foundOf(state: MoneyState, row: Row): Pick<MoneyFact, "inText" | "beneath"> {
  if (!("fact" in json<FactSource>(row.source))) return inTextOf(row);
  const root = rootOf(state, row);
  if (root === null || "ofTable" in root) return {};
  const { inText } = inTextOf(root.row);
  return inText === undefined ? {} : { beneath: inText };
}

/** A fact's row held and seen by the call, with its period read afresh (`rowNow`), or `null`. */
export function seenRow(state: MoneyState, ctx: CallContext, id: unknown, tx: Transaction | null = null): Row | null {
  const row = factRow(state, id, tx);
  return row !== null && factSeen(state, ctx, row) ? rowNow(state, ctx, row) : null;
}

/** Whether a fact's row is withdrawn. */
export function withdrawnOf(state: MoneyState, fact: string): Withdrawal | null {
  const [row] = state.rows(sql`SELECT reason, author, made_at FROM ${WITHDRAWAL} WHERE fact = ${fact}`);
  return row === undefined
    ? null
    : ({ by: text(row.author), at: text(row.made_at), reason: text(row.reason) } as unknown as Withdrawal);
}

/** The attestations of a fact, oldest first. */
function attestationsOf(state: MoneyState, fact: string): readonly FigureAttestation[] {
  return state
    .rows(sql`SELECT author, made_at FROM ${ATTESTATION} WHERE fact = ${fact} ORDER BY write_order`)
    .map((row) => ({ by: text(row.author), at: text(row.made_at) }) as unknown as FigureAttestation);
}

/** The reading's grade, on the capture scale: a single reading, typed or by a machine, earns C; a typed figure a second
 *  member attests earns B; a fact resting on another fact earns its source's, never more. A machine's reading is marked
 *  by its method and never raises the grade. */
// canon:gf8az9 — Until reading figures from PDFs is measured and passed, a PDF figure enters as a member's typed transcription, and a second member's attestation raises its grade
// canon:m37s4m — A figure read from a scan or by a machine is marked so, and that never raises a grade
export function readingGrade(state: MoneyState, row: Row): Grade {
  const root = rootRow(state, row);
  if (root === null) return { scale: "capture", letter: null };
  const isAttested = root.method === "typed" && attestationsOf(state, text(root.id)).length > 0;
  return { scale: "capture", letter: isAttested ? "B" : "C" };
}

/** A grade read on the connection scale: a resolution's capture letter is how the connection was established. */
const onConnection = (grade: Grade): Grade =>
  grade.scale === "capture" ? { scale: "connection", letter: grade.letter } : grade;

/** How one side resolved: A where the side's identifier resolved through entities to the entity it names; else the
 *  strongest resolution of the entity in the document the fact rests on; else the recording member's attribution, at
 *  the lowest grade. `null` where the side names no entity. Where the fact's words (`isKept`), or anything of its
 *  document, are kept from the call, it goes by what is not kept alone (`gradeGiven`). */
// canon:gt5tke — A vendor is matched by an identifier at both ends, or by a member's attribution at the lowest grade, never by name alone
function sideGrade(
  state: MoneyState,
  ctx: CallContext,
  party: Party,
  matched: boolean,
  document: string | null,
  by: string,
  isKept: boolean,
): Grade | null {
  if (!party.stated) return null;
  const id = party.entity ?? party.fund ?? party.account;
  if (id === null) return null;
  const entity = entityOf(state.entities, ctx, id);
  if (matched && party.identifier !== null && entity.ok && !isKept) return { scale: "connection", letter: "A" };
  if (isKept || (document !== null && !isGivenAll(ctx) && state.keptFrom(ctx, document) !== null))
    return gradeGiven(state, ctx, document, entity.ok ? id : null);
  if (document !== null && entity.ok) {
    const strongest = strongestByDocument(state.entities, ctx, id, 500);
    const resolution = strongest.ok ? strongest.value.documents.find((one) => one.document === document) : undefined;
    if (resolution !== undefined) return onConnection(resolution.strongest.grade);
  }
  return { scale: "testimony", letter: "D", author: by as never };
}

/** The most mentions of an entity in one document that are gone through for one that is not kept from a call. */
const MENTIONS_MAX = 500;

/** How a side resolved, as a call is told it from which something of the fact's source is kept: by the strongest mention
 *  that a reading gives now and that is not kept; undetermined where there is none, whether or not a kept one names the
 *  entity, since to tell the two apart would tell whom the kept text names. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function gradeGiven(state: MoneyState, ctx: CallContext, document: string | null, entity: EntityId | null): Grade {
  const held =
    document === null || entity === null
      ? null
      : mentionsOf(state.entities, ctx, document as DocumentId, entity, MENTIONS_MAX, "now");
  const given = held?.ok
    ? held.value.mentions.find(({ reference }) => !areWordsKept(state, ctx, () => reference.passage))
    : undefined;
  return given === undefined ? { scale: "connection", letter: null } : onConnection(given.grade);
}

/** The parties' grade: each side's, with the weaker beside them; `null` where neither side names an entity. */
// canon:qqjv86 — A money fact's grade has two parts: the reading and the parties
export function partiesGrade(state: MoneyState, ctx: CallContext, row: Row): EndGrades | null {
  const document = textOrNull(row.sight_document);
  const by = text(row.author);
  const isKept = isUnquoted(state, ctx, row);
  const from = sideGrade(state, ctx, json<Party>(row.payer), Number(row.payer_matched) === 1, document, by, isKept);
  const to = sideGrade(state, ctx, json<Party>(row.payee), Number(row.payee_matched) === 1, document, by, isKept);
  if (from === null && to === null) return null;
  const undetermined: Grade = { scale: "connection", letter: null };
  const a = from ?? undetermined;
  const b = to ?? undetermined;
  return { from: a, to: b, weaker: weakerGrade(a, b) };
}

/** The fact's grade in two parts, never combined. */
export function gradeOf(state: MoneyState, ctx: CallContext, row: Row): MoneyGrade {
  return { reading: readingGrade(state, row), parties: partiesGrade(state, ctx, row) };
}

/** An id by which something that a fact concerns is kept, and when it was: an event joined into another since is kept by
 *  the id that it had. */
type Kept = { readonly id: string; readonly at: Instant };

/** What members said last of a fact and each event, the latest first, by the event's id as it is held, and for a call of
 *  what it is told of alone (`actsTold`). One taken back was kept (`at`) when what is taken back was, so that its end is
 *  told to those alone who were told of it. */
function tiesHeld(
  state: MoneyState,
  fact: string,
  ctx: CallContext | null,
): readonly (Kept & { readonly tied: boolean; readonly by: Actor; readonly said: Instant })[] {
  const held = state.rows(
    sql`SELECT event, tied, author, made_at, (SELECT made_at FROM ${FACT} WHERE id = ${fact}) AS recorded_at FROM ${EVENT_TIE} WHERE fact = ${fact} ORDER BY position DESC`,
  );
  const row = ctx === null || held.length === 0 ? null : factRow(state, fact);
  const acts = ctx === null || row === null ? held : actsTold(state, ctx, row, held);
  const last = new Map<string, Row>();
  for (const row of acts) if (!last.has(text(row.event))) last.set(text(row.event), row);
  return [...last].flatMap(([id, row]) => {
    const tied = Number(row.tied) === 1;
    const begun = tied ? row : acts.find((one) => one.event === row.event && Number(one.tied) === 1);
    // What the machine writes of a row names nothing that it concerns, so this took back a tie that the call isn't told of.
    if (begun === undefined && acts.length < held.length) return [];
    const at = text(begun?.made_at ?? row.recorded_at) as Instant;
    return [{ id, at, tied, by: text(row.author) as Actor, said: text(row.made_at) as Instant }];
  });
}

/** What a fact concerns, the one holder of it: the events that members tied to it, the latest first; then what it was
 *  recorded with, in the order given, but for an event that a member spoke of since. For a call (`ctx`), by the ties that
 *  it is told of. */
// canon:w1n2k5 — The period is the accounting period only; the date a payment happened is the event's
export function concernsKept(state: MoneyState, fact: string, ctx: CallContext | null): readonly Kept[] {
  const ties = tiesHeld(state, fact, ctx);
  const spoken = new Set(ties.map(({ id }) => id));
  const recorded = state
    .rows(
      sql`SELECT c.target, f.made_at FROM ${CONCERN} c JOIN ${FACT} f ON f.id = c.fact WHERE c.fact = ${fact} ORDER BY c.write_order`,
    )
    .map((row): Kept => ({ id: text(row.target), at: text(row.made_at) as Instant }));
  return [...ties.filter(({ tied }) => tied), ...recorded.filter(({ id }) => !spoken.has(id))];
}

/** The ids that a fact concerns as they are kept, for what goes by no call's sight. */
export const concernsOf = (state: MoneyState, fact: string): readonly Id<string>[] =>
  concernsKept(state, fact, null).map(({ id }) => id as Id<string>);

/** The event kept by an id, as the call is told it: the one that stands now, or what was withdrawn of it for the call;
 *  `null` where it sees neither, or where the event was joined into another and the call didn't know it when it was kept:
 *  that it sees the other tells it nothing of this. The one place that asks. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function eventTold(
  state: MoneyState,
  ctx: CallContext,
  { id, at }: Kept,
): { readonly event: Event } | { readonly event: null; readonly withdrawn: readonly EventWithdrawal[] } | null {
  const event = eventOf(state.time, ctx, id);
  const withdrawn = event.ok ? [] : eventWithdrawn(state.time, ctx, id);
  if (!event.ok && withdrawn.length === 0) return null;
  const isKnown =
    (event.ok && !event.value.aliases.some(isEvent)) || knownBy(state.time, ctx, id as Id<string>, at).length > 0;
  // Of one lost as another was joined into it, which its id names since, what was withdrawn is told as before.
  if (!isKnown && event.ok && eventLost(state.time, ctx, id as Id<string>, at) === "withdrawn")
    return { event: null, withdrawn: eventWithdrawn(state.time, ctx, id, true) };
  if (!isKnown) return null;
  return event.ok ? { event: event.value } : { event: null, withdrawn };
}

/** The facts that concern any of these, withdrawn ones too, the other way round of `concernsOf`. Few at any time, since no
 *  fact written from a table names anything here. */
export function factsNamed(state: MoneyState, targets: readonly string[]): readonly string[] {
  const asked = canonicalJson(targets);
  return state
    .rows(
      sql`SELECT c.fact FROM ${CONCERN} c WHERE c.target IN (SELECT value FROM json_each(${asked})) AND NOT EXISTS (SELECT 1 FROM ${EVENT_TIE} t WHERE t.fact = c.fact AND t.event = c.target) UNION SELECT t.fact FROM ${EVENT_TIE} t WHERE t.event IN (SELECT value FROM json_each(${asked})) AND t.tied = 1 AND t.position = (SELECT max(l.position) FROM ${EVENT_TIE} l WHERE l.fact = t.fact AND l.event = t.event)`,
    )
    .map((row) => text(row.fact));
}

/** The facts that concern any of these, as `factsNamed`, for a call: an event by every id of those joined into it, of which
 *  the call finds no fact by one that it didn't know when the fact was kept by it, nor what was kept of one that was
 *  another event to it as the two were joined. One that was withdrawn since, or
 *  whose paper went, is looked for by all its ids still, as one never joined is by its own: else a payment that counted
 *  would count no more. Nor is a fact of a table's row found by a tie that the call isn't told of. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function factsNamedTo(state: MoneyState, ctx: CallContext, targets: readonly string[]): readonly string[] {
  const joined = targets.filter(isEvent).flatMap((target) => {
    const ids: readonly string[] = eventIdsSeen(state.time, ctx, target as Id<string>).map(({ id }) => id);
    return ids.length > 1 ? [{ target, ids }] : [];
  });
  const isJoined = (target: string) => joined.some((one) => one.target === target);
  const alone = targets.filter((target) => !isJoined(target));
  const named = factsNamed(state, alone);
  const ofTables = new Set(
    state
      .rows(
        sql`SELECT id FROM ${FACT} WHERE sight_table IS NOT NULL AND id IN (SELECT value FROM json_each(${canonicalJson(named)}))`,
      )
      .map(({ id }) => text(id)),
  );
  const found = new Set(
    named.filter((fact) => !ofTables.has(fact) || concernsKept(state, fact, ctx).some(({ id }) => alone.includes(id))),
  );
  for (const { target, ids } of joined)
    for (const fact of factsNamed(state, ids))
      if (
        concernsKept(state, fact, ctx).some(
          ({ id, at }) =>
            ids.includes(id) && knownBy(state.time, ctx, id as Id<string>, at, target as Id<string>).length > 0,
        )
      )
        found.add(fact);
  return [...found];
}

/** What a fact concerns as the call is told it, an event once and by the id that stands, whatever ids it is kept by; and
 *  whether the event that would date it was withdrawn for the call: of its events in order, the first with a day that the
 *  call sees dates it, unless one before it was withdrawn. */
// canon:8ghvb1 — Undetermined is a first-class answer
export function concernsTold(
  state: MoneyState,
  ctx: CallContext,
  fact: string,
): { readonly seen: readonly Id<string>[]; readonly events: readonly Event[]; readonly isDayWithdrawn: boolean } {
  const [seen, events]: [Id<string>[], Event[]] = [[], []];
  // Whether the event that dates the fact is the call's, once one is found that does or would.
  let dated: "told" | "withdrawn" | null = null;
  for (const kept of concernsKept(state, fact, ctx)) {
    const id = kept.id as Id<string>;
    if (!isEvent(id)) {
      const isLine = id.startsWith("LIN-");
      if (isLine ? state.slots.lines?.(ctx, id) === true : entityOf(state.entities, ctx, id).ok) seen.push(id);
      continue;
    }
    const told = eventTold(state, ctx, kept);
    if (told === null) continue;
    if (told.event === null) dated ??= "withdrawn";
    else if (!seen.includes(told.event.id)) {
      seen.push(told.event.id);
      events.push(told.event);
      if (told.event.when !== null) dated ??= "told";
    }
  }
  return { seen, events, isDayWithdrawn: dated === "withdrawn" };
}

/** What members said last of a fact and each event that the call is told of, the latest first. Of one that two ids name,
 *  since another was joined into it, what made the fact stand to it as it does for the call. */
export function tiesOf(state: MoneyState, ctx: CallContext, fact: string): readonly EventTie[] {
  const ties = tiesHeld(state, fact, ctx);
  if (ties.length === 0) return [];
  const standing = new Set<string>(concernsSeen(state, ctx, fact));
  const told = new Set<EventId>();
  return ties.flatMap(({ tied, by, said, ...kept }) => {
    const event = eventTold(state, ctx, kept)?.event?.id;
    if (event === undefined || told.has(event) || tied !== standing.has(event)) return [];
    told.add(event);
    return [{ event, tied, by, at: said }];
  });
}

/** What a fact concerns that the call may see, in the order held: an event time shows it, a line the line reader finds
 *  for it (none while the reader is not registered), an entity the registry holds. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function concernsSeen(state: MoneyState, ctx: CallContext, fact: string): readonly Id<string>[] {
  return concernsTold(state, ctx, fact).seen;
}

/** Whether the words a fact was read from are kept from the call: by the passage it rests on in the end; or, of a row of a
 *  table, by the table's own rule, as `substrate/datasets` says it (`AdoptedBinding`), since a table may be declared from
 *  other places than the one its binding names. A table that names no place, or isn't told, is kept. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function isUnquoted(state: MoneyState, ctx: CallContext, row: Row): boolean {
  if (isGivenAll(ctx)) return false;
  const root = rootOf(state, row);
  if (root === null) return true;
  if ("passage" in root) return areWordsKept(state, ctx, () => root.passage);
  const { ofTable } = root;
  const key = `${ofTable.sight_table}|${ofTable.sight_binding}`;
  const bound = state.tableOnce(ctx, key, () => boundOf(state, ctx, ofTable));
  return bound?.membersOnly === true || areWordsKept(state, ctx, () => bound?.passage ?? null);
}

/** The fact as answered to the call: what it concerns and the inquiry, each shown only to who may see it; and the words
 *  it was read from only where they are not kept from the call, unless `all` are asked for. One written before the call could
 *  read it is told as of when it could. */
// canon:ztmym0 — A fact recorded while asking an inquiry keeps that inquiry beside it, shown only to who may see the inquiry
export function factView(state: MoneyState, ctx: CallContext, row: Row, words?: "all"): MoneyFact {
  const id = text(row.id);
  const inquiry = textOrNull(row.inquiry);
  const { seen, isDayWithdrawn } = concernsTold(state, ctx, id);
  const fact: MoneyFact = {
    id: id as MoneyFactId,
    figure: json<AsJson<Figure>>(row.figure),
    kind: text(row.kind) as MoneyFact["kind"],
    phase: text(row.phase) as MoneyFact["phase"],
    stage: textOrNull(row.stage) as MoneyFact["stage"],
    adjusts: textOrNull(row.adjusts) as MoneyFactId | null,
    basis: text(row.basis) as MoneyFact["basis"],
    period: json<AccountingPeriod>(row.period),
    standing: standingOf(state, ctx, row, words),
    standingRemoved: standingRemoved(state, ctx, row),
    debtPart: textOrNull(row.debt_part) as MoneyFact["debtPart"],
    payer: json<Party>(row.payer),
    payee: json<Party>(row.payee),
    balanceClass: textOrNull(row.balance_class) as MoneyFact["balanceClass"],
    buys: row.buys === null ? null : json<MoneyFact["buys"]>(row.buys),
    concerns: seen,
    ...(isDayWithdrawn && { dayWithdrawn: true }),
    source: json<FactSource>(row.source),
    ...foundOf(state, row),
    method: text(row.method) as MoneyFact["method"],
    grade: gradeOf(state, ctx, row),
    attestations: attestationsOf(state, id),
    inquiry: inquiry !== null && state.sees(ctx, inquiry) ? (inquiry as Id<string>) : null,
    by: text(row.author) as MoneyFact["by"],
    at: recordedAt(state, ctx, row),
    withdrawn: withdrawnOf(state, id),
  };
  if (!isUnquoted(state, ctx, row)) return fact;
  return words === "all" ? { ...fact, membersOnly: true } : factUnquoted(fact);
}

/** When a fact was recorded, as the call is told it: no earlier than it could read what the fact rests on. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function recordedAt(state: MoneyState, ctx: CallContext, row: Row): Instant {
  const at = text(row.made_at) as Instant;
  const since = row.sight_table === null ? null : sourceSight(state, ctx, row).since;
  return since !== null && isBeforeSight(at, since) ? since : at;
}

/** The fact's figure as `found/calc` reads it. */
export const figureOf = (row: Row): Figure => json<Figure>(row.figure);

/** The entity a side names as a party of a flow: its entity, else its fund. */
export const flowEnd = (party: Party): EntityId | null => (party.stated ? (party.entity ?? party.fund) : null);
