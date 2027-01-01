// A money fact as held and as read: its row, whether the call may see it (its source's sight), its grade in two parts
// earned at each read, and the fact as answered.
import type { Figure } from "@civicsmith/found-calc";
import { type EndGrades, type Grade, weakerGrade } from "@civicsmith/kernel-dimension";
import { canonicalJson, type Id, type Instant } from "@civicsmith/kernel-grammar";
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
import { type Event, type EventId, eventOf, eventWithdrawn } from "@civicsmith/substrate-time";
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

/** How deep a chain of facts resting on facts is followed to the fact a reading rests on. */
const SOURCE_DEPTH_MAX = 32;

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
 *  Where the binding isn't answered, it is the one that the binding named as the fact was written. */
export type SourceSight = { readonly isSeen: boolean; readonly document: string | null };

/** The sight of a fact's source: the document it rests on, or the binding of the table its source is a row of, and the
 *  document it names the table read from. With no resolver registered, a fact from a table is seen by no one, nor is one
 *  whose binding isn't answered. */
export function sourceSight(state: MoneyState, ctx: CallContext, row: Row): SourceSight {
  const bound = row.sight_document === null ? boundOf(state, ctx, row) : null;
  const document = textOrNull(row.sight_document) ?? bound?.passage?.document ?? null;
  if (document === null && bound === null) return { isSeen: false, document: textOrNull(row.table_document) };
  return { isSeen: document === null || state.sees(ctx, document), document };
}

/** How a call stands to a fact: it sees it, or may not; or the fact is gone for everybody with what it was read from,
 *  whether or not its words have been taken out yet, and whether or not the binding of its table is answered still. Facts
 *  of one source have one `sight`. */
// canon:m6svhy — A money fact follows its source's visibility
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export function factSight(
  state: MoneyState,
  ctx: CallContext,
  row: Row,
  stands: Standing = state.standing(),
  { isSeen, document }: SourceSight = sourceSight(state, ctx, row),
): "seen" | "unseen" | "gone" {
  if (document !== null && !stands(document, text(row.made_at) as Instant)) return "gone";
  return isSeen ? "seen" : "unseen";
}

/** Whether the call may see a fact. A read of many facts gives the one `stands` that it asks of all. */
export const factSeen = (state: MoneyState, ctx: CallContext, row: Row, stands?: Standing): boolean =>
  factSight(state, ctx, row, stands) === "seen";

/** The passage of the captured document the table a fact rests on was read from, as `substrate/datasets` names it to the
 *  call, or `null` where the fact rests on no table or none is named. */
export const tablePassage = (state: MoneyState, ctx: CallContext, row: Row): CitedPassage | null =>
  boundOf(state, ctx, row)?.passage ?? null;

/** What a fact rests on in the end, its own source or the one at the root of the facts it cites: a passage, or the row of
 *  the fact read from a table; `null` where it isn't reached. */
function rootOf(state: MoneyState, row: Row): { readonly passage: CitedPassage } | { readonly ofTable: Row } | null {
  let at: Row | null = row;
  for (let depth = 0; at !== null && depth < SOURCE_DEPTH_MAX; depth++) {
    const source = json<FactSource>(at.source);
    if ("passage" in source) return { passage: { document: source.passage.document, extent: source.passage.extent } };
    if (!("fact" in source)) return { ofTable: at };
    at = factRow(state, source.fact);
  }
  return null;
}

/** The passage a fact rests on in the end: its own, or the one at the root of the facts it cites, or its table's;
 *  `null` where none is named. */
export function passageUnder(state: MoneyState, ctx: CallContext, row: Row): CitedPassage | null {
  const root = rootOf(state, row);
  if (root === null) return null;
  return "passage" in root ? root.passage : tablePassage(state, ctx, root.ofTable);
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
  let at: Row | null = row;
  for (let depth = 0; at !== null && depth < SOURCE_DEPTH_MAX; depth++) {
    if (at.source_fact === null) {
      const attested = at.method === "typed" && attestationsOf(state, text(at.id)).length > 0;
      return { scale: "capture", letter: attested ? "B" : "C" };
    }
    at = factRow(state, at.source_fact);
  }
  return { scale: "capture", letter: null };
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

/** What members said last of a fact and each event, the latest first, by the event's id as it is held. */
function tiesHeld(state: MoneyState, fact: string): readonly Row[] {
  const last = new Map<string, Row>();
  for (const row of state.rows(
    sql`SELECT event, tied, author, made_at FROM ${EVENT_TIE} WHERE fact = ${fact} ORDER BY position DESC`,
  ))
    if (!last.has(text(row.event))) last.set(text(row.event), row);
  return [...last.values()];
}

const isTied = (row: Row): boolean => Number(row.tied) === 1;

/** What a fact concerns, the one holder of it: the events that members tied to it, the latest first; then what it was
 *  recorded with, in the order given, but for an event that a member spoke of since. */
// canon:w1n2k5 — The period is the accounting period only; the date a payment happened is the event's
export function concernsOf(state: MoneyState, fact: string): readonly Id<string>[] {
  const ties = tiesHeld(state, fact);
  const spoken = new Set(ties.map((row) => text(row.event)));
  const recorded = state
    .rows(sql`SELECT target FROM ${CONCERN} WHERE fact = ${fact} ORDER BY write_order`)
    .map((row) => text(row.target))
    .filter((target) => !spoken.has(target));
  return [
    ...ties.filter(isTied).map((row) => text(row.event)),
    ...recorded,
  ] as readonly string[] as readonly Id<string>[];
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

/** Whether an id is an event's. */
export const isEvent = (id: string): boolean => id.startsWith("EVT-");

/** What a fact concerns as the call is told it, and whether the event that would date it was withdrawn for the call: of
 *  its events in order, the first with a day that the call sees dates it, unless one before it was withdrawn. */
// canon:8ghvb1 — Undetermined is a first-class answer
export function concernsTold(
  state: MoneyState,
  ctx: CallContext,
  fact: string,
): { readonly seen: readonly Id<string>[]; readonly events: readonly Event[]; readonly isDayWithdrawn: boolean } {
  const [seen, events]: [Id<string>[], Event[]] = [[], []];
  // Whether the event that dates the fact is the call's, once one is found that does or would.
  let dated: "told" | "withdrawn" | null = null;
  for (const id of concernsOf(state, fact)) {
    if (!isEvent(id)) {
      const isLine = id.startsWith("LIN-");
      if (isLine ? state.slots.lines?.(ctx, id) === true : entityOf(state.entities, ctx, id).ok) seen.push(id);
      continue;
    }
    const event = eventOf(state.time, ctx, id);
    if (event.ok) {
      seen.push(id);
      events.push(event.value);
      if (event.value.when !== null) dated ??= "told";
    } else if (dated === null && eventWithdrawn(state.time, ctx, id).length > 0) dated = "withdrawn";
  }
  return { seen, events, isDayWithdrawn: dated === "withdrawn" };
}

/** What members said last of a fact and each event that the call sees, the latest first. Of one that two ids name, since
 *  another was joined into it, what made the fact stand to it as it does. */
export function tiesOf(state: MoneyState, ctx: CallContext, fact: string): readonly EventTie[] {
  const concerned = new Set<string>(concernsOf(state, fact));
  const held = [...new Set([...concerned, ...tiesHeld(state, fact).map((row) => text(row.event))])].filter(isEvent);
  const stands = new Map<string, EventId>();
  for (const id of held) {
    const event = eventOf(state.time, ctx, id);
    if (event.ok) stands.set(id, event.value.id);
  }
  const standing = new Set(held.filter((id) => concerned.has(id)).map((id) => stands.get(id)));
  const told = new Set<EventId>();
  return tiesHeld(state, fact).flatMap((row) => {
    const event = stands.get(text(row.event));
    if (event === undefined || told.has(event) || isTied(row) !== standing.has(event)) return [];
    told.add(event);
    const [by, at] = [text(row.author) as Actor, text(row.made_at) as Instant];
    return [{ event: text(row.event) as string as EventId, tied: isTied(row), by, at }];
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
 *  it was read from only where they are not kept from the call, unless `all` are asked for. */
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
    ...inTextOf(row),
    method: text(row.method) as MoneyFact["method"],
    grade: gradeOf(state, ctx, row),
    attestations: attestationsOf(state, id),
    inquiry: inquiry !== null && state.sees(ctx, inquiry) ? (inquiry as Id<string>) : null,
    by: text(row.author) as MoneyFact["by"],
    at: text(row.made_at) as Instant,
    withdrawn: withdrawnOf(state, id),
  };
  if (!isUnquoted(state, ctx, row)) return fact;
  return words === "all" ? { ...fact, membersOnly: true } : factUnquoted(fact);
}

/** The fact's figure as `found/calc` reads it. */
export const figureOf = (row: Row): Figure => json<Figure>(row.figure);

/** The entity a side names as a party of a flow: its entity, else its fund. */
export const flowEnd = (party: Party): EntityId | null => (party.stated ? (party.entity ?? party.fund) : null);
