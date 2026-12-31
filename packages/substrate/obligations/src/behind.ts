// The documents that an obligation, a proposal of one, or a recorded change rests on through what other packages hold,
// so that nothing in its own row names them: that of a clause, those of a norm's text, those of money facts, and those a day was read from. They
// are kept as the row is written, since once a document is expunged nothing beneath tells any more what was read from it.
import type { DateTime } from "@civicsmith/found-civil-time";
import type { PortionPath } from "@civicsmith/found-passages";
import { canonicalJson, type Id, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { bundleHeld } from "@civicsmith/kernel-record";
import { type ClauseRef, type ContractRead, clauseAt, readContract } from "@civicsmith/substrate-contracts";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import { factOf } from "@civicsmith/substrate-money";
import { type NormId, normHeld, normOf, portionOf, withdrawnPapers } from "@civicsmith/substrate-norms";
import { type DueInText, moneyFactsIn, namedIn } from "@civicsmith/substrate-obligation-forms";
import { type AttestationId, datedFactOf, eventOf, type LimitedTo, limitedTo } from "@civicsmith/substrate-time";
import type { InForceRead, ObligationFields, ObligationVersion, Occurrence, ProposedSource } from "../contract.ts";
import { itemOf } from "./named.ts";
import { type DatedBy, type EventBeside, entityIds, type Rests } from "./rests.ts";
import { isObject } from "./shapes.ts";
import type { ObligationsState } from "./state.ts";

/** A document behind a version: the text it was adopted from (`text`), a clause's or that of a norm it names, which
 *  leaves it as it was adopted, with whom the document was limited to once it is expunged; or that of a money fact
 *  (`fact`). `named` is what names it there: the clause's reference (`clauseKey`) or the fact's id. A proposal's clause, or
 *  the text of the norm still proposed that is its source, is a `source`, without which nobody sees the proposal. */
export type Behind = {
  readonly version: number;
  readonly document: string;
  readonly by: "source" | "text" | "fact";
  readonly named?: string;
  readonly limitedTo?: LimitedTo;
};

/** A clause's reference as one key. */
export const clauseKey = (ref: ClauseRef): string => canonicalJson(ref as unknown as JsonValue);

const clauseIn = (state: ObligationsState, ctx: CallContext, ref: ClauseRef): readonly string[] => {
  const found = clauseAt(state.contracts, ctx, ref);
  return found.ok ? [found.value.clause.passage.document] : [];
};

/** The document of the clause that a source is, none for another source. */
export const clauseBehind = (state: ObligationsState, ctx: CallContext, source: ProposedSource): readonly string[] =>
  source.kind === "clause" ? clauseIn(state, ctx, source.clause) : [];

/** Every document of the text of the contract that a source's clause is of, its amendments with it, none for another
 *  source. */
// canon:76z2ny — An amendment to a contract's text is a new version of its instrument
export async function contractTexts(
  state: ObligationsState,
  ctx: CallContext,
  { source }: ObligationFields,
): Promise<readonly string[]> {
  if (source.kind !== "clause") return [];
  const read: Outcome<ContractRead, string, object> = await call(state.ops, ctx, readContract, {
    contract: source.contract,
  });
  const versions = read.ok ? (read.value.terms?.versions ?? []) : [];
  return versions.flatMap(({ text, amendedBy, clauses }) => [
    ...text.map(({ document }) => document),
    ...clauses.map(({ passage }) => passage.document),
    ...(amendedBy === null || amendedBy === "withheld" ? [] : [amendedBy]),
  ]);
}

/** The documents that stand in the record of the text of each norm the fields name: that of their source and those
 *  beside it, as the law that states the due date. */
function normsIn(state: ObligationsState, ctx: CallContext, fields: ObligationFields): readonly string[] {
  const { source } = fields;
  const own = source.kind === "norm" || source.kind === "court" ? source : null;
  const portion = own === null || own.path === null ? null : portionOf(state.norms, ctx, own.norm, own.path);
  const texts = [...(own === null ? [] : [own.norm]), ...namedIn(fields).normsBeside].flatMap((id) => {
    const norm = normOf(state.norms, ctx, id);
    return norm.ok ? norm.value.passages.map(({ passage }) => passage.document) : [];
  });
  return [...(portion?.ok ? [portion.value.passage.document] : []), ...texts].filter((document) =>
    bundleHeld(state.record, document as Id<string>),
  );
}

/** The passages of the text that a source is adopted from: the portion's, or the norm's; the clause's; or those cited. */
function textOf(state: ObligationsState, ctx: CallContext, { source }: ObligationFields): readonly CitedPassage[] {
  switch (source.kind) {
    case "norm":
    case "court": {
      if (source.path !== null) {
        const portion = portionOf(state.norms, ctx, source.norm, source.path);
        return portion.ok ? [portion.value.passage] : [];
      }
      const norm = normOf(state.norms, ctx, source.norm);
      return norm.ok ? norm.value.passages.map(({ passage }) => passage) : [];
    }
    case "clause": {
      const found = clauseAt(state.contracts, ctx, source.clause);
      return found.ok ? [found.value.clause.passage] : [];
    }
    case "recommendation":
      return [source.cites];
    case "practice":
      return source.cites;
    default:
      return [];
  }
}

/** Whether those passages are all of the source's text: none went, and the call may see each. */
function isTextWhole(
  state: ObligationsState,
  ctx: CallContext,
  { source }: ObligationFields,
  passages: readonly CitedPassage[],
): boolean {
  if ((source.kind !== "norm" && source.kind !== "court") || source.path !== null) return true;
  const norm = normOf(state.norms, ctx, source.norm);
  if (!norm.ok || norm.value.removed.length > 0) return false;
  const seen = new Set<string>(passages.map(({ document }) => document));
  return (normHeld(state.norms, source.norm, ANY_DAY)?.documents ?? []).every((document) => seen.has(document));
}
/** The documents of a norm's text are the same on every day. */
const ANY_DAY = "2000-01-01";

/** Whether the text that an obligation is adopted from holds the clause as it was given; `null` where that can't be told,
 *  as where there is no such text. */
// canon:8ghvb1 — Undetermined is a first-class answer
export async function clauseInText(
  state: ObligationsState,
  ctx: CallContext,
  fields: ObligationFields,
  clause: string,
): Promise<boolean | null> {
  const passages = textOf(state, ctx, fields);
  if (state.slots.texts === null || passages.length === 0) return null;
  const has = await state.slots.texts(ctx, passages, clause);
  return has === false && !isTextWhole(state, ctx, fields, passages) ? null : has;
}

/** The day that a due date states itself, its own or its trigger's date, with the passage cited for it; `null` where it
 *  states none, or cites nothing. */
function dayStated({ due, trigger }: ObligationFields) {
  if (!("cites" in due) || !("date" in due)) return null;
  const date = due.date ?? (trigger.kind === "date" ? trigger.date : null);
  return date === null ? null : { date: date as DateTime, cites: due.cites };
}

/** A version's answer to whether the passage cited for its stated day gives it, from its row; absent where it states
 *  none. */
export const dueInTextOf = (fields: ObligationFields, said: unknown): { readonly dueInText?: DueInText } =>
  !("due" in fields) || dayStated(fields) === null
    ? {}
    : { dueInText: said === null || said === undefined ? null : Number(said) === 1 };

/** The same as it is asked for a version about to be made. What can't be told takes back nothing that was told of the
 *  same day at the same place in the version before. */
// canon:8ghvb1 — Undetermined is a first-class answer
export async function askDueInText(
  state: ObligationsState,
  ctx: CallContext,
  fields: ObligationFields,
  before: Pick<ObligationVersion, "fields" | "dueInText"> | null,
): Promise<DueInText> {
  const stated = dayStated(fields);
  if (stated === null) return null;
  const told = state.slots.days === null ? null : await state.slots.days(ctx, stated.cites, stated.date);
  if (told !== null || before === null) return told;
  const isSame = canonicalJson(dayStated(before.fields) as JsonValue) === canonicalJson(stated as unknown as JsonValue);
  return isSame ? (before.dueInText ?? null) : null;
}

/** The document a money fact was read from, or the fact it was taken from; none for one of a table, whose document only
 *  `substrate/datasets` knows. */
export function factIn(state: ObligationsState, ctx: CallContext, id: string): readonly string[] {
  const read = factOf(state.money, ctx, id);
  if (!read.ok) return [];
  const { source } = read.value;
  if ("passage" in source) return [source.passage.document];
  return "fact" in source ? factIn(state, ctx, source.fact) : [];
}

/** The documents behind a version's clause, with those of its contract's text (`contractTexts`), the norms it names and its
 *  money facts, each once for each it is behind. */
export function behindOf(
  state: ObligationsState,
  ctx: CallContext,
  { fields, texts }: { readonly fields: ObligationFields; readonly texts: readonly string[] },
  version: number,
): readonly Behind[] {
  const { source } = fields;
  const clause = source.kind === "clause" ? { named: clauseKey(source.clause) } : {};
  return [
    ...clauseBehind(state, ctx, source).map((document) => ({ version, document, by: "text" as const, ...clause })),
    ...[...new Set([...texts, ...normsIn(state, ctx, fields)])].map((document) => ({
      version,
      document,
      by: "text" as const,
    })),
    ...moneyFactsIn(fields).flatMap((named) =>
      factIn(state, ctx, named).map((document) => ({ version, document, by: "fact" as const, named })),
    ),
  ];
}

/** The documents of the passages that a value names, wherever in it they stand. */
export function documentsIn(value: unknown): readonly string[] {
  if (Array.isArray(value)) return value.flatMap(documentsIn);
  if (!isObject(value)) return [];
  const own = typeof value.document === "string" ? [value.document] : [];
  return [...own, ...Object.values(value).flatMap(documentsIn)];
}

/** The documents that attest what an attestation of the event states: its dated fact's, and that of the passage. */
export function attestedIn(
  state: ObligationsState,
  ctx: CallContext,
  event: string,
  attestation: AttestationId,
): readonly string[] {
  const read = eventOf(state.time, ctx, event);
  const by = read.ok ? read.value.attestations.find(({ id }) => id === attestation)?.by : undefined;
  if (by === undefined || !("datedFact" in by)) return [];
  const fact = datedFactOf(state.time, ctx, by.datedFact);
  return [fact, by].flatMap((one) => (one?.passage == null ? [] : [one.passage.document]));
}

/** Whether documents that tell of something give the day of an event it goes by too, so that whoever sees them reads it. */
export const isDayIn = (
  state: ObligationsState,
  ctx: CallContext,
  { event, governing, putOffBy }: DatedBy,
  documents: readonly string[],
): boolean =>
  [governing, putOffBy].every((one) => {
    const attested = one === null ? null : attestedIn(state, ctx, event, one);
    return attested === null || (attested.length > 0 && attested.every((document) => documents.includes(document)));
  });

/** A portion of a norm. */
export type PortionAt = { readonly norm: NormId; readonly path: PortionPath };
/** The documents of the passages that portions were entered with, one that was withdrawn among them, of which that is told:
 *  whoever doesn't see all of a portion's is told of none, and reads the norm whole, or no answer. One of these that is
 *  gone is named only where it was limited, to be kept from everybody else: nobody sees it any more, and of one that was
 *  open to all, all are told. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const portionsIn = (state: ObligationsState, ctx: CallContext, portions: readonly PortionAt[]) =>
  portions.flatMap(({ norm, path }): readonly string[] => {
    const held = portionOf(state.norms, ctx, norm, path);
    if (!held.ok)
      return (withdrawnPapers(state.norms, ctx, norm, path) ?? []).filter(
        (one) => bundleHeld(state.record, one) || limitedTo(state.time, one).length > 0,
      );
    return [held.value.passage, ...held.value.requires].map(({ document }) => document);
  });

/** What it takes to see an occurrence's event, as it was read, beside the documents its day was read from (`triggerFrom`):
 *  nothing (`null`) where one of these attests its day, its status and that it names the entity, as whoever sees them then
 *  sees the event. The event may go with one of them, and what it takes beside them is then known by this alone. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function eventBeside(
  state: ObligationsState,
  ctx: CallContext,
  { trigger }: Pick<Occurrence, "trigger">,
  { concerning = null, governing = null, status = null }: Pick<Rests, "concerning" | "governing" | "status">,
): EventBeside | null {
  if (trigger.kind !== "event") return null;
  const day = governing !== null && attestedIn(state, ctx, trigger.ref, governing).length > 0 ? governing : null;
  const event = eventOf(state.time, ctx, trigger.ref);
  const isNamedThere = (entity: string) => {
    const ids = entityIds(state, ctx, entity);
    return (
      day !== null &&
      event.ok &&
      (event.value.attestations.length === 1 ||
        event.value.participants.some((one) => one.attestation === day && ids.has(one.entity)))
    );
  };
  const beside = {
    entity: concerning === null || isNamedThere(concerning) ? null : concerning,
    governing: day === null ? governing : null,
    status: status === day ? null : status,
  };
  return day !== null && Object.values(beside).every((one) => one === null) ? null : beside;
}

/** The documents that the day of an occurrence's trigger was read from: those of its event's day, or those that a trigger
 *  source names for its item. */
export function triggerFrom(
  state: ObligationsState,
  ctx: CallContext,
  obligation: string,
  { trigger }: Pick<Occurrence, "trigger">,
  { governing, triggerSource }: Pick<Rests, "governing" | "triggerSource">,
): readonly Id<string>[] {
  const from: string[] = [];
  if (trigger.kind === "event" && governing != null) from.push(...attestedIn(state, ctx, trigger.ref, governing));
  if (trigger.kind === "source" && triggerSource !== null)
    from.push(...(itemOf(state, ctx, obligation, triggerSource, trigger.ref).item?.documents ?? []));
  return [...new Set(from)].sort() as Id<string>[];
}

/** The documents that a source's in-force answer cites, beside those that the obligation itself names: those of the norm's
 *  bounds, of the day it is known through, and of the clauses that state the contract's period. */
export function answerFrom(
  state: ObligationsState,
  ctx: CallContext,
  { source }: ObligationFields,
  sourceInForce: InForceRead,
): readonly Id<string>[] {
  const from: string[] = [];
  if ("answer" in sourceInForce) {
    from.push(...documentsIn(sourceInForce.answer.reason));
    if ("pastCurrentThrough" in sourceInForce.answer.reason && "norm" in source) {
      const norm = normOf(state.norms, ctx, source.norm);
      if (norm.ok) from.push(...documentsIn(norm.value.copy.currentThrough));
    }
  }
  if (sourceInForce.source === "clause" && sourceInForce.period !== null)
    for (const bound of [sourceInForce.period.start, sourceInForce.period.end, sourceInForce.period.longestExtension])
      if (bound.stated === true) from.push(...clauseIn(state, ctx, bound.cites));
  return [...new Set(from)].sort() as Id<string>[];
}
