// What of a filing keeps it from being published whole: what bars its document, which `slice/docket-documents` judges as
// what the filing is, and what the filing has against it itself.
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  copiesFor,
  type DocumentAsked,
  type DocumentSaid,
  type DocumentsKnown,
  documentBars,
} from "@civicsmith/slice-docket-documents";
import type * as C from "../contract.ts";
import { type Held, removedFrom, statedTo } from "./held.ts";
import type { State } from "./state.ts";
import { withdrawalOf } from "./withdrawal.ts";

/** What is asked of a filing's document; `null` where it rests on none. */
export function askedOf(state: State, ctx: CallContext, held: Held): DocumentAsked | null {
  const { document } = held.stated;
  if (document === null) return null;
  const says = statedTo(state, ctx, held);
  const sender = says !== null && "from" in says ? says.from.name : null;
  return { document, as: held.kind, case: held.case, sender };
}
/** Where what somebody sent by the docket's own form came from, as its entry says it, where the filing says nothing
 *  else: Civicsmith received it itself. Of a reaction it isn't said, whose entry is to link to where anyone reads it. */
// canon:41fn5w — A public "Reactions elsewhere" entry shows date, source, links and a summary in the team's words, never the article whole
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
const SENT_HERE = "Sent to this docket";
/** What a filing says beside its document, `null` where the call isn't told what it states. */
export function saidOf({ item }: Pick<Held, "item">, says: C.FilingStated | null): DocumentSaid | null {
  if (says === null) return null;
  const looked = says.kind === "reaction" ? undefined : says.looked;
  return {
    origin: says.origin ?? (item === null || says.kind === "reaction" ? null : SENT_HERE),
    printed: "printed" in says ? says.printed : null,
    ...(looked !== undefined && { looked }),
  };
}

/** Selects filings, and asks which copy of each one's document would go, as `copiesFor` of `slice/docket-documents`
 *  does. A list doesn't look through its documents for homes and telephones, which grow with the docket: one filing
 *  does, where it is read or placed. */
export const knownFor = <T>(
  state: State,
  ctx: CallContext,
  select: () => T,
  among: (selected: T) => readonly Held[],
  looks: boolean,
): Promise<{ readonly selected: T; readonly known: DocumentsKnown }> =>
  copiesFor(
    state.given.documents,
    ctx,
    select,
    (selected) => among(selected).flatMap((held) => askedOf(state, ctx, held) ?? []),
    looks,
  );

/** What a filing has against it itself, beside its document. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:ytjbfz — A subject's reply naming a private person is listed as received, without its text, and the subject asked to resend
export function filingBars(state: State, ctx: CallContext, held: Held): readonly C.PlacingBar[] {
  const bars: C.PlacingBar[] = [];
  const withdrawn = withdrawalOf(state, ctx, held)?.bar ?? null;
  if (withdrawn !== null) bars.push(withdrawn);
  const says = statedTo(state, ctx, held);
  if (says === null) return [...bars, removedFrom(state, held) === null ? "document_gone" : "expunged"];
  if ("namesPrivatePerson" in says && says.namesPrivatePerson) bars.push("names_private_person");
  if ("homeDetails" in says && says.homeDetails === "not_to_show") bars.push("tells_home_details");
  if (says.kind === "reaction" && says.summary === null) bars.push("summary_missing");
  return bars;
}

/** Everything that keeps a filing from being published whole now, each once; `known` as `knownFor` answered it. */
export function barsOf(state: State, ctx: CallContext, held: Held, known: DocumentsKnown): readonly C.PlacingBar[] {
  const asked = askedOf(state, ctx, held);
  const said = saidOf(held, statedTo(state, ctx, held));
  const its = asked === null ? [] : documentBars(state.given.documents, ctx, asked, said, known);
  return [...new Set<C.PlacingBar>([...its, ...filingBars(state, ctx, held)])];
}

/** Whether a receipt is for a filing: it says that it names a private person or tells of anyone's home, or a whole copy
 *  of a standard that is sold is in what somebody sent, `isWhole`, `null` where that can't be told; the answer is then
 *  `null` too where the filing says neither. */
// canon:ytjbfz — A subject's reply naming a private person is listed as received, without its text, and the subject asked to resend
// canon:yq4kcs — Only the submitter redacts its own material
// canon:86xy7f — An outsider's reply that holds a whole standard that is sold is listed as received, without its text, and the sender asked to send it again without it
export function receiptFor(says: C.FilingStated, isWhole: boolean | null): boolean | null {
  if ("namesPrivatePerson" in says && says.namesPrivatePerson) return true;
  if ("homeDetails" in says && says.homeDetails === "not_to_show") return true;
  return says.kind === "response" || says.kind === "statement" ? isWhole : false;
}
