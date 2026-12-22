// Dated facts: the dates a document states about itself, drawn only for a document a member cites or requests, each
// with its passage, kind, value at its precision and zone, how it was read and its grade on the capture scale.
import type { DateTime } from "@civicsmith/found-civil-time";
import type { Grade } from "@civicsmith/kernel-dimension";
import { canonicalJson, type Id, type JsonValue, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { readBundle } from "@civicsmith/kernel-record";
import { append, sql } from "@civicsmith/kernel-store";
import type { CitationRefused, CitedPassage, UncheckedBound } from "@civicsmith/substrate-entities";
import type { DatedFact, DatedFactId, DatedFactKind } from "../contract.ts";
import { mayCite } from "./citing.ts";
import { plain, readDate } from "./dates.ts";
import { DATED_FACT_KINDS, parseDocumentArgs, parseRecordDatedFacts } from "./declare.ts";
import { inTransaction } from "./event-acts.ts";
import { accept, must, refuse } from "./outcome.ts";
import {
  boundedList,
  heldBound,
  idText,
  isObject,
  json,
  keysAre,
  memberText,
  NAME_MAX,
  passage,
  text,
  uncheckedOf,
} from "./shapes.ts";
import { runIn, type TimeState } from "./state.ts";
import { DATED_FACT } from "./tables.ts";
import { type Taking, takeUp } from "./uptake.ts";

export type Given = {
  readonly passage: CitedPassage;
  readonly kind: DatedFactKind;
  readonly value: DateTime;
  readonly method: string;
  readonly grade: Grade;
  readonly unchecked: UncheckedBound | null;
};

/** One fact from outside, as the slice that reads documents draws it: the passage in the document that states the
 *  date, the kind, the value (read in the jurisdiction's zone where it states none), how it was read, and the capture
 *  grade the reading earns (`A`, `B` or `C`, or `null` for undetermined). */
function givenFact(
  state: TimeState,
  ctx: CallContext,
  document: string,
  value: unknown,
): Omit<Given, "unchecked"> | "arguments_malformed" | "passage_unknown" | "date_malformed" {
  if (!isObject(value) || !keysAre(value, ["passage", "kind", "value", "method"], ["grade"]))
    return "arguments_malformed";
  const at = passage(value.passage);
  if (at === null) return "arguments_malformed";
  if (at.document !== document) return state.sees(ctx, at.document) ? "arguments_malformed" : "passage_unknown";
  if (typeof value.kind !== "string" || !(DATED_FACT_KINDS as readonly string[]).includes(value.kind))
    return "arguments_malformed";
  const method = memberText(value.method, NAME_MAX);
  const letter = value.grade ?? null;
  if (method === null || (letter !== null && letter !== "A" && letter !== "B" && letter !== "C"))
    return "arguments_malformed";
  const date = readDate(value.value, state.zone());
  if (date === null) return "date_malformed";
  return {
    passage: at,
    kind: value.kind as DatedFactKind,
    value: date,
    method,
    grade: { scale: "capture", letter },
  };
}

const factOf = (row: Readonly<Record<string, unknown>>): DatedFact => ({
  id: text(row.id) as DatedFactId,
  passage: json<CitedPassage>(row.passage),
  kind: text(row.kind) as DatedFactKind,
  value: { value: text(row.value), precision: text(row.precision) as DateTime["precision"], zone: text(row.zone) },
  method: text(row.method),
  grade: json<Grade>(row.grade),
  ...uncheckedOf(row),
});

/** Whether the request names the document: a bundle the call may see, other than the document, whose standing edges
 *  include one to it, as a finding citing it or a member's request for it holds. */
// canon:f49wsh — A dated fact is drawn out only for a capture a member cites or requests
// canon:25zm7h — Extraction of facts is targeted, never a sweep of every reading
function requests(state: TimeState, ctx: CallContext, request: string, document: string): boolean {
  if (request === document) return false;
  const read = readBundle(state.record, ctx, request as Id<string>);
  return read.ok && read.value.edges.some((edge) => edge.target === document && edge.status !== "severed");
}

/** Holds the dates the slice that reads documents drew from a document, for the member's request it answers: a bundle
 *  the call may see with an edge to the document. A fact already held is answered, not held twice. */
// canon:f49wsh — A dated fact is drawn out only for a capture a member cites or requests
// canon:5w9vtw — A document's own date and the happening it may attest are never held as one thing
// canon:9prx0w — A day-precision fact is never an exact midnight, and a civil date is never a bare instant or accepted on its shape alone
export async function recordDatedFactsRun(
  state: TimeState,
  ctx: CallContext,
  given: unknown,
): Promise<
  Outcome<
    readonly DatedFact[],
    "arguments_malformed" | "passage_unknown" | "date_malformed" | "document_not_requested" | CitationRefused,
    OffendingItems
  >
> {
  const args = parseRecordDatedFacts(given);
  if (!args.ok) return args;
  const document = idText(args.value.document);
  const request = idText(args.value.requestedBy);
  const list = boundedList(args.value.facts);
  if (document === null || request === null || list === null) return refuse("arguments_malformed");
  if (!state.sees(ctx, document)) return refuse("passage_unknown");
  if (!requests(state, ctx, request, document)) return refuse("document_not_requested");
  const facts: Omit<Given, "unchecked">[] = [];
  for (const value of list) {
    const fact = givenFact(state, ctx, document, value);
    if (typeof fact === "string") return refuse(fact);
    facts.push(fact);
  }
  const judged = await mayCite(
    state,
    ctx,
    facts.map((fact) => fact.passage),
  );
  if (!judged.ok) return judged;
  const held = facts.map((fact, i) => ({ ...fact, unchecked: judged.value[i] ?? null }));
  return holdFacts(state, ctx, document, request, held);
}

/** Holds the facts drawn from a document for the request given, each once, answering them in the order given; where
 *  they take a proposal up, it is marked so in the same transaction. */
export function holdFacts(
  state: TimeState,
  ctx: CallContext,
  document: string,
  request: string,
  facts: readonly Given[],
  taking: Taking | null = null,
): Outcome<readonly DatedFact[], never> {
  return inTransaction(state, ctx, (tx) => {
    const ids: string[] = [];
    for (const fact of facts) {
      const id = sha256(
        canonicalJson([
          document,
          fact.passage as unknown as JsonValue,
          fact.kind,
          plain(fact.value) as unknown as JsonValue,
        ]),
      ).slice(0, 32);
      ids.push(id);
      if (runIn(tx, sql`SELECT 1 AS held FROM ${DATED_FACT} WHERE id = ${id}`).length > 0) continue;
      must(
        append(tx, DATED_FACT, {
          id,
          document,
          passage: canonicalJson(fact.passage as unknown as JsonValue),
          kind: fact.kind,
          value: fact.value.value,
          precision: fact.value.precision,
          zone: fact.value.zone,
          method: fact.method,
          grade: canonicalJson(fact.grade as unknown as JsonValue),
          unchecked: heldBound(fact.unchecked),
          requested_by: request,
          author: ctx.caller,
          made_at: state.now(),
        }),
        "a dated fact",
      );
    }
    if (taking !== null) must(takeUp(state, tx, ctx, taking, ids[0] ?? null), "a proposal's uptake");
    const list = canonicalJson(ids);
    const held = runIn(tx, sql`SELECT * FROM ${DATED_FACT} WHERE id IN (SELECT value FROM json_each(${list}))`);
    const byId = new Map(held.map((row) => [text(row.id), factOf(row)]));
    return accept([...new Set(ids)].flatMap((id) => byId.get(id) ?? []));
  });
}

/** A document's dated facts, in the order drawn, where the call may see the document. */
export async function datedFactsForRun(
  state: TimeState,
  ctx: CallContext,
  given: unknown,
): Promise<Outcome<readonly DatedFact[], "arguments_malformed" | "passage_unknown", OffendingItems>> {
  const args = parseDocumentArgs(given);
  if (!args.ok) return args;
  const document = idText(args.value.document);
  if (document === null) return refuse("arguments_malformed");
  if (!state.sees(ctx, document)) return refuse("passage_unknown");
  return accept(
    state.rows(sql`SELECT * FROM ${DATED_FACT} WHERE document = ${document} ORDER BY write_order`).map(factOf),
  );
}
