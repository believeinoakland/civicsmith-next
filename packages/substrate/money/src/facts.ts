// A money fact as held and as read: its row, whether the call may see it (its source's sight), its grade in two parts
// earned at each read, and the fact as answered.
import type { Figure } from "@civicsmith/found-calc";
import { type EndGrades, type Grade, weakerGrade } from "@civicsmith/kernel-dimension";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import {
  type AsJson,
  type CitedPassage,
  type EntityId,
  entityOf,
  strongestByDocument,
} from "@civicsmith/substrate-entities";
import { eventOf } from "@civicsmith/substrate-time";
import type {
  AccountingPeriod,
  AdoptedBinding,
  FactSource,
  FigureAttestation,
  MoneyFact,
  MoneyFactId,
  MoneyGrade,
  Party,
  Withdrawal,
} from "../contract.ts";
import { areWordsKept, factUnquoted } from "./kept.ts";
import { rowNow } from "./period.ts";
import { idText, json, text, textOrNull } from "./shapes.ts";
import { standingOf } from "./standing.ts";
import { type MoneyState, runIn } from "./state.ts";
import { ATTESTATION, CONCERN, FACT, WITHDRAWAL } from "./tables.ts";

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

/** The binding a member adopted for the table a fact rests on, as `substrate/datasets` answers it to the call; `null` where
 *  the fact rests on no table, the call may not see it, or no resolver is registered. */
export function boundOf(state: MoneyState, ctx: CallContext, row: Row): AdoptedBinding | null {
  if (row.sight_table === null || row.sight_binding === null) return null;
  const bound = state.slots.bindings?.(ctx, text(row.sight_table) as never, text(row.sight_binding) as never);
  return bound?.ok === true ? bound.value : null;
}

/** Whether the call may see a fact: the document its source rests on, or the binding of the table its source is a row
 *  of, and the document it names the table read from. With no resolver registered, a fact from a table is seen by no
 *  one. */
// canon:m6svhy — A money fact follows its source's visibility
export function factSeen(state: MoneyState, ctx: CallContext, row: Row): boolean {
  if (row.sight_document !== null) return state.sees(ctx, text(row.sight_document));
  const bound = boundOf(state, ctx, row);
  return bound !== null && (bound.passage === undefined || state.sees(ctx, bound.passage.document));
}

/** The passage of the captured document the table a fact rests on was read from, as `substrate/datasets` names it to the
 *  call, or `null` where the fact rests on no table or none is named. */
export const tablePassage = (state: MoneyState, ctx: CallContext, row: Row): CitedPassage | null =>
  boundOf(state, ctx, row)?.passage ?? null;

/** The passage a fact rests on in the end: its own, or the one at the root of the facts it cites, or its table's;
 *  `null` where none is named. */
export function passageUnder(state: MoneyState, ctx: CallContext, row: Row): CitedPassage | null {
  let at: Row | null = row;
  for (let depth = 0; at !== null && depth < SOURCE_DEPTH_MAX; depth++) {
    const source = json<FactSource>(at.source);
    if ("passage" in source) return { document: source.passage.document, extent: source.passage.extent };
    if (!("fact" in source)) return tablePassage(state, ctx, at);
    at = factRow(state, source.fact);
  }
  return null;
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
 *  the lowest grade. `null` where the side names no entity. */
// canon:gt5tke — A vendor is matched by an identifier at both ends, or by a member's attribution at the lowest grade, never by name alone
function sideGrade(
  state: MoneyState,
  ctx: CallContext,
  party: Party,
  matched: boolean,
  document: string | null,
  by: string,
): Grade | null {
  if (!party.stated) return null;
  const id = party.entity ?? party.fund ?? party.account;
  if (id === null) return null;
  const entity = entityOf(state.entities, ctx, id);
  if (matched && party.identifier !== null && entity.ok) return { scale: "connection", letter: "A" };
  if (document !== null && entity.ok) {
    const strongest = strongestByDocument(state.entities, ctx, id, 500);
    const resolution = strongest.ok ? strongest.value.documents.find((one) => one.document === document) : undefined;
    if (resolution !== undefined) return onConnection(resolution.strongest.grade);
  }
  return { scale: "testimony", letter: "D", author: by as never };
}

/** The parties' grade: each side's, with the weaker beside them; `null` where neither side names an entity. */
// canon:qqjv86 — A money fact's grade has two parts: the reading and the parties
export function partiesGrade(state: MoneyState, ctx: CallContext, row: Row): EndGrades | null {
  const document = textOrNull(row.sight_document);
  const by = text(row.author);
  const from = sideGrade(state, ctx, json<Party>(row.payer), Number(row.payer_matched) === 1, document, by);
  const to = sideGrade(state, ctx, json<Party>(row.payee), Number(row.payee_matched) === 1, document, by);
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

/** What a fact concerns, in the order held. */
export function concernsOf(state: MoneyState, fact: string): readonly Id<string>[] {
  return state
    .rows(sql`SELECT target FROM ${CONCERN} WHERE fact = ${fact} ORDER BY write_order`)
    .map((row) => text(row.target) as Id<string>);
}

/** What a fact concerns that the call may see, in the order held: an event time shows it, a line the line reader finds
 *  for it (none while the reader is not registered), an entity the registry holds. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function concernsSeen(state: MoneyState, ctx: CallContext, fact: string): readonly Id<string>[] {
  return concernsOf(state, fact).filter((id) => {
    if (id.startsWith("EVT-")) return eventOf(state.time, ctx, id).ok;
    if (id.startsWith("LIN-")) return state.slots.lines !== null && state.slots.lines(ctx, id);
    return entityOf(state.entities, ctx, id).ok;
  });
}

/** Whether the words a fact was read from are kept from the call, by the passage it rests on in the end. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export const isUnquoted = (state: MoneyState, ctx: CallContext, row: Row): boolean =>
  areWordsKept(state, ctx, () => passageUnder(state, ctx, row));

/** The fact as answered to the call: what it concerns and the inquiry, each shown only to who may see it; and the words
 *  it was read from only where they are not kept from the call, unless `all` are asked for. */
// canon:ztmym0 — A fact recorded while asking an inquiry keeps that inquiry beside it, shown only to who may see the inquiry
export function factView(state: MoneyState, ctx: CallContext, row: Row, words?: "all"): MoneyFact {
  const id = text(row.id);
  const inquiry = textOrNull(row.inquiry);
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
    debtPart: textOrNull(row.debt_part) as MoneyFact["debtPart"],
    payer: json<Party>(row.payer),
    payee: json<Party>(row.payee),
    balanceClass: textOrNull(row.balance_class) as MoneyFact["balanceClass"],
    buys: row.buys === null ? null : json<MoneyFact["buys"]>(row.buys),
    concerns: concernsSeen(state, ctx, id),
    source: json<FactSource>(row.source),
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
