// Holding an event a member found in a document, such as an agenda or minutes, with the date the same document gives it:
// the date, the event and what the date was drawn for are written in one transaction, or none of them.
import { canonicalJson, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type { CitationRefused, CitedPassage } from "@civicsmith/substrate-entities";
import type { Event } from "../contract.ts";
import { mayCite } from "./citing.ts";
import { type AsGiven, daysInText, givenFact, holdFacts, keepDrawnFor } from "./dated-facts.ts";
import { parseHoldEventFound } from "./declare.ts";
import { inTransaction, judgeEvent, newEventId, readBack, writeEvent } from "./event-acts.ts";
import { type AttestationRefused, givenAttestation, isMember } from "./events.ts";
import { accept, refuse } from "./outcome.ts";
import { idText, isObject, passage, text } from "./shapes.ts";
import type { TimeState } from "./state.ts";
import { DATED_FACT } from "./tables.ts";

/** What attests an event found: the passage that states it, and the date's own passage as it is held, with the id of
 *  the dated fact held or the date as the member reads it. */
type Found = {
  readonly passage: CitedPassage;
  readonly dated: string;
  readonly date: string | AsGiven;
};

/** Judges the passage that states the event and the date beside it, which the same document states. */
function foundAt(
  state: TimeState,
  ctx: CallContext,
  at: CitedPassage,
  date: unknown,
  directness: string,
): Found | AttestationRefused {
  if (directness !== "direct" && directness !== "reported") return "arguments_malformed";
  if (!state.captured(ctx, at.document)) return "passage_unknown";
  if (typeof date !== "string") {
    const read = givenFact(state, ctx, at.document, date, false);
    if (typeof read === "string") return read;
    return { passage: at, dated: canonicalJson(read.passage as unknown as JsonValue), date: read };
  }
  const id = idText(date);
  if (id === null) return "arguments_malformed";
  const [fact] = state.rows(sql`SELECT document, passage, made_at FROM ${DATED_FACT} WHERE id = ${id}`);
  if (fact === undefined || state.wentBefore(text(fact.document), fact.made_at)) return "part_unknown";
  if (!state.sees(ctx, text(fact.document))) return "passage_unknown";
  if (fact.document !== at.document) return "arguments_malformed";
  return { passage: at, dated: text(fact.passage), date: id };
}

/** Holds an event from the passage of a document that states it, as the member's act, attested by the date the same
 *  document states, which is drawn for the event. */
// canon:e21cm5 — From a document to an event: a member holds an event from a cited passage, and further records attest it
// canon:a864g2 — An attestation from a captured document cites the dated fact and never copies the date
// canon:f49wsh — A dated fact is drawn out only for a capture a member cites or requests
export async function holdEventFoundRun(
  state: TimeState,
  ctx: CallContext,
  given: unknown,
): Promise<
  Outcome<
    Event,
    | AttestationRefused
    | "not_a_member"
    | "vocabulary_unknown"
    | "entity_unknown"
    | "event_unknown"
    | "hypothesis_cited"
    | "hypotheses_unreadable"
    | CitationRefused,
    OffendingItems
  >
> {
  const args = parseHoldEventFound(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const { date, directness } = args.value;
  const at = passage(args.value.passage);
  if (at === null) return refuse("arguments_malformed");
  if (!state.captured(ctx, at.document)) return refuse("passage_unknown");
  const cited = await mayCite(state, ctx, [at, isObject(date) ? passage(date.passage) : null]);
  if (!cited.ok) return cited;
  const [inText = null] = await daysInText(state, ctx, [
    typeof date === "string" ? date : givenFact(state, ctx, at.document, date, false),
  ]);
  if (!cited.value.isOfNow()) return holdEventFoundRun(state, ctx, given);
  const { bounds } = cited.value;
  const event = judgeEvent(state, ctx, args.value, () => foundAt(state, ctx, at, date, directness));
  if (!event.ok) return event;
  const found = event.value.attestation;
  // The dated fact cites its own passage, so the attestation names only another one.
  const other = found.dated === canonicalJson(at as unknown as JsonValue) ? null : at;
  const held = inTransaction(state, ctx, (tx) => {
    const id = newEventId(state, tx);
    const asked = { as: "asked", id } as const;
    let datedFact: string | undefined;
    if (typeof found.date === "string") {
      datedFact = found.date;
      keepDrawnFor(state, tx, ctx, { id: datedFact, document: at.document }, asked);
    } else {
      const read = { ...found.date, unchecked: bounds[1] ?? null, inText };
      [datedFact] = holdFacts(state, tx, ctx, at.document, asked, [read]);
    }
    const attestation = givenAttestation(state, ctx, { datedFact, passage: other, directness }, tx);
    if (typeof attestation === "string")
      throw new TypeError(`time: a date just drawn attests nothing (${attestation})`);
    writeEvent(state, tx, ctx, id, event.value, attestation, other === null ? null : (bounds[0] ?? null));
    return accept(id);
  });
  return held.ok ? accept(readBack(state, ctx, held.value)) : held;
}
