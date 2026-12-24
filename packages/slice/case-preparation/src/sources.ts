// What a case may say of who gave a document, as `intake/sources` tells it for the public, and the days on which an
// unnamed source's material came in.
import { arrivalsOf } from "@civicsmith/intake-capture";
import { type Attribution, attributionOf, type SourceTold } from "@civicsmith/intake-sources";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Actor } from "@civicsmith/kernel-store";
import {
  type CaseDay,
  type CaseMoment,
  dayOf,
  type NamedSource,
  type ShownGenuine,
} from "@civicsmith/slice-case-document";
import type { PreparingState } from "./state.ts";

/** What is told of a document's giver: the attribution as its package has it; whether the case withholds them; how they
 *  are named where it may; which members took the document in from somebody, who say they know the source, and who have
 *  not said; what shows it genuine; and the first instant and every day it came in. */
export type Attributed = {
  readonly told: Attribution;
  readonly isWithheld: boolean;
  readonly named: NamedSource | null;
  readonly takenInBy: readonly Actor[];
  readonly knowers: readonly Actor[];
  readonly unsaid: readonly Actor[];
  readonly genuine: { readonly shown: ShownGenuine; readonly by: Actor } | null;
  readonly days: readonly CaseDay[];
};

/** The ways of arriving by which somebody outside the team gave a document. */
const GIVEN = ["given", "pulled"];

/** What is told of a document's giver, or `null` where the call is not told. */
// canon:wf89sa — Only the source's identity is withheld, labeled "Withheld" with the reason
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
export function attributedOf(state: PreparingState, ctx: CallContext, document: Id<string>): Attributed | null {
  const read = attributionOf(state.given.sources, ctx, document, "public");
  if (!read.ok) return null;
  const told = read.value;
  const arrivals = arrivalsOf(state.given.capturing, document);
  // A document that no person gave is cited by that, and nothing is told of anyone who gave it as well.
  const isWithheld = told.rests === "withheld" || told.rests === "undetermined";
  const said = told.sources.flatMap((one) => one.said);
  const takenInBy = arrivals.flatMap(({ came, by }) => (by !== null && GIVEN.includes(came) ? [by] : []));
  const knowers = [...new Set(said.filter(({ knows }) => knows).map(({ by }) => by))];
  return {
    told,
    isWithheld,
    named: told.rests === "named" ? namedAs(told.sources) : null,
    takenInBy: [...new Set(takenInBy)],
    knowers,
    unsaid: isWithheld ? [...new Set(takenInBy)].filter((member) => !said.some(({ by }) => by === member)) : [],
    genuine: told.genuine,
    days: isWithheld
      ? daysOf(
          arrivals.map(({ at }) => at),
          told.sources,
        )
      : [],
  };
}
const daysOf = (arrived: readonly Instant[], sources: readonly SourceTold[]): readonly CaseDay[] =>
  [
    ...new Set([
      ...arrived.map(dayOf),
      ...sources.flatMap(({ receipts }) => receipts.map(({ day }) => day as CaseDay)),
    ]),
  ].sort();

/** A source as the case may name them: by a detail that may be shown to everyone, a name before a pseudonym. */
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
function namedAs(sources: readonly SourceTold[]): NamedSource | null {
  const shown = sources.flatMap((one) => one.shown);
  const best = shown.find(({ is }) => is === "name") ?? shown.find(({ is }) => is === "pseudonym") ?? shown[0];
  if (best === undefined) return null;
  return best.basis === "consent"
    ? { named: best.value, basis: "consent" }
    : {
        named: best.value,
        basis: "already_public",
        citation: "address" in best.where ? best.where.address : best.where.document,
      };
}

/** How the case states an instant: by its day alone where that is a day an unnamed source's material came in. */
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
export const momentBy =
  (days: ReadonlySet<CaseDay>) =>
  (at: Instant): CaseMoment =>
    days.has(dayOf(at)) ? dayOf(at) : at;
