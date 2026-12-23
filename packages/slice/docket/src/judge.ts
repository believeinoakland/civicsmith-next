// What a filing states, held to its form alone: whom it is from, its days, where it goes and its words. Whether any of it
// is right is never asked.
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type Case, caseOf, editionOf, namesIn } from "./cases.ts";
import { heldNow } from "./documents.ts";
import { type Filing, filingRead, filingSeen, hasStanding, type Stated, standsOf } from "./filing.ts";
import { accept, type Judged, refuse, refuseOf } from "./outcome.ts";
import { standingGiven } from "./standing.ts";
import type { DocketState } from "./state.ts";
import { FILING } from "./tables.ts";
import { earliestDay, isDay, keyOf } from "./values.ts";

type From = Extract<Stated, { readonly from: unknown }>["from"];

/** Why somebody a filing or a suggestion is said to be from cannot be. */
// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
export function fromRefused(
  state: DocketState,
  of: string,
  edition: number,
  from: From,
  received: string | null,
): C.NotNamedInCase | C.NoStanding | null {
  if (from.who === "subject") return namesIn(state, of, edition, from.name) ? null : "not_named_in_case";
  if (from.who === "other") return null;
  const grant = standingGiven(state, of).find((one) => one.grant === from.grant && one.holder === from.name);
  const isLive = grant !== undefined && (grant.ended === null || received === null || received <= grant.ended.day);
  return isLive ? null : "no_standing";
}

/** Whether a day is one something stated can bear: of the calendar, and no later than today where the team is. */
const isPast = (state: DocketState, day: string): boolean => isDay(day) && day <= state.given.today();

export type StatedJudged = { readonly one: Case; readonly states: Stated };

/** What a filing states as it is kept, or why it is refused. The document it rests on is judged where `document` is
 *  given: one not held, or that the call may not see, is refused alike. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
export function judgeStated(
  state: DocketState,
  ctx: CallContext,
  given: Stated,
  document: string | null | "to_come",
): Judged<StatedJudged, C.StatedRefused> {
  const one = caseOf(state, given.case);
  if (one === null) return refuse("case_unknown");
  const edition = editionOf(state, one.id, given.edition);
  if (edition === null) return refuse("edition_unknown");
  if (document === null && given.kind !== "outcome" && given.kind !== "disclosure") return refuse("document_missing");
  if (document !== null && document !== "to_come" && !hasCopy(state, ctx, document)) return refuse("document_unknown");

  const reason = state.words(given.reason, "reason");
  const origin = given.origin === null ? null : state.words(given.origin, "origin");
  if (reason === null || (given.origin !== null && origin === null)) return refuse("text_malformed");
  if (given.kind === "outcome" || given.kind === "disclosure") {
    if (given.kind === "outcome" && !isPast(state, given.on)) return refuse("day_malformed");
    const says = state.words(given.says, "says");
    return says === null ? refuse("text_malformed") : accept({ one, states: { ...given, reason, says, origin } });
  }
  if (!isPast(state, given.received)) return refuse("day_malformed");
  if (given.kind === "court_order") return accept({ one, states: { ...given, reason, origin } });

  if (given.kind === "response" && given.received < earliestDay(edition.publishedAt)) return refuse("day_malformed");
  const name = state.words(given.from.name, "name");
  if (name === null) return refuse("text_malformed");
  const from = { ...given.from, name };
  const fromWhom = fromRefused(state, one.id, given.edition, from, given.received);
  if (fromWhom !== null) return refuse(fromWhom);
  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  if (hasStanding(from) && given.where.on === "record_only") return refuse("must_be_listed");
  const note = given.where.on === "both" ? state.words(given.where.note, "note") : null;
  if (given.where.on === "both" && note === null) return refuse("text_malformed");
  const where = note === null ? given.where : { on: "both" as const, note };
  const said = { reason, origin, where };
  if (given.kind === "reaction") {
    const summary = given.summary === null ? null : state.words(given.summary.words, "summary");
    if (given.summary !== null && summary === null) return refuse("text_malformed");
    const kept = given.summary === null || summary === null ? null : { ...given.summary, words: summary };
    return accept({ one, states: { ...given, ...said, from: from as typeof given.from, summary: kept } });
  }
  if (given.kind === "statement")
    return accept({ one, states: { ...given, ...said, from: from as typeof given.from } });
  if (given.inPlaceOf !== null && !isReceipted(state, ctx, one, from, given.inPlaceOf))
    return refuse("nothing_replaced");
  return accept({ one, states: { ...given, ...said, from } });
}
const hasCopy = (state: DocketState, ctx: CallContext, document: string): boolean =>
  (heldNow(state, ctx, document)?.capture ?? null) !== null;

/** Whether a filing is one listed as received without its text, from the same. */
// canon:ytjbfz — A subject's reply naming a private person is listed as received, without its text, and the subject asked to resend
function isReceipted(state: DocketState, ctx: CallContext, { id }: Case, from: From, filing: string): boolean {
  const earlier = filingSeen(state, ctx, filing);
  if (earlier === null || earlier.case !== id || earlier.states === null || !("from" in earlier.states)) return false;
  const stands = standsOf(state, earlier);
  return stands.is === "received" && stands.takenBackBy === null && keyOf(earlier.states.from) === keyOf(from);
}

/** The filing that rests on the same document, on the same edition, as the same kind and from the same, which nobody has
 *  taken back; `null` where there is none. */
export function filedBefore(
  state: DocketState,
  states: Pick<Stated, "case" | "edition" | "kind"> & { readonly from?: From },
  document: string | null,
): Filing | null {
  if (document === null) return null;
  const fromOf = (value: object | null): string => keyOf(value !== null && "from" in value ? value.from : null);
  return (
    state
      .rows(
        sql`SELECT * FROM ${FILING} WHERE document = ${document} AND case_id = ${states.case} AND edition = ${states.edition} AND kind = ${states.kind} AND (ended IS NULL OR ended <> 'taken_back') ORDER BY n`,
      )
      .map((row) => filingRead(state, row))
      .find((one) => fromOf(one.states) === fromOf(states)) ?? null
  );
}
/** That the same is filed already, naming the filing. */
export const alreadyFiled = (one: Filing) => refuseOf("filed_already" as const, [one.id]);
