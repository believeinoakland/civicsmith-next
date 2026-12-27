// The kinds of action a member can start, by risk. What is said of each is `slice/action-keeping`'s (`kindNow`,
// `kindForOffice`).
import type { ArgumentsMalformed } from "@civicsmith/kernel-authority";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { kindForOffice, kindNow, type OwnActionKind, type SpokenTo } from "@civicsmith/slice-action-keeping";
import type { RiskTier } from "@civicsmith/slice-case-facts";
import { type EntityId, type EntityUnknown, entityOf } from "@civicsmith/substrate-entities";
import { officeReadAs, seededOffice } from "@civicsmith/substrate-organisations";
import type * as C from "../contract.ts";
import type { State } from "./state.ts";
import { accept, idsOf, isObject, refuse } from "./values.ts";

// canon:d8jx0s — The product's own kinds of action are only records request, request for comment and other
const OWN = Object.freeze({
  records_request: true,
  request_for_comment: true,
  other: true,
} satisfies Record<OwnActionKind, true>);
/** The order of risk. What nobody stated stands last, and is never taken for the first. */
// canon:bdt86h — A kind's tier comes from the profile, an action's is set by a member, the stricter governs, and undetermined is never tier 1
const RISK: Readonly<Record<RiskTier, number>> = Object.freeze({
  file_freely: 0,
  file_with_caution: 1,
  not_without_counsel: 2,
  undetermined: 3,
});
const rowsOf = (value: unknown): readonly Readonly<Record<string, unknown>>[] =>
  Array.isArray(value) ? value.filter(isObject) : [];

/** A kind as it is offered for whom an action speaks to. */
// canon:70tr0q — A records request's due date cites a governing law, and every law that governs the body and the request is named
export function kindOffered(state: State, ctx: CallContext, key: string, to: SpokenTo): C.KindOffered | null {
  const [of, there] = [kindNow(state.handle, key), kindForOffice(state.handle, ctx, key, to)];
  if (of === null || there === null) return null;
  const { kind, label, tier, evidenceSeeking, recognition, guide } = of;
  return { kind, label, tier, evidenceSeeking, recognition, guide, ...there };
}
/** The keys of the kinds there are now: the profiles' in their order, then the product's own they don't have. */
// canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
export function kindKeys(state: State): readonly string[] {
  const given = rowsOf(state.given.profiles().view.action_kinds);
  const named = given.flatMap(({ kind }) => (typeof kind === "string" ? [kind] : []));
  return [...new Set([...named, ...Object.keys(OWN)])];
}

/** The kinds whose venue is an office: the profiles name as the venue's the entry that the office was made from, read for
 *  the office it was corrected to where it was. Its name tells nothing: another place's office may have the same. */
function broughtTo(state: State, office: EntityId): ReadonlySet<string> {
  const { organisations, profiles, whole } = state.given;
  const { view } = profiles();
  const rule = seededOffice(organisations, whole(), officeReadAs(organisations, office))?.rule;
  const givers = ({ bases }: Readonly<Record<string, unknown>>) => rowsOf(bases).map(({ profile }) => profile);
  // The profile whose venue it is need not be the one that the office was made from, where both list that office alike.
  const listed = rowsOf(view.counterparties)
    .filter(({ role, body }) => rule?.entry === `counterparties/${role}/${body}`)
    .map(givers)
    .find((by) => by.includes(rule?.profile));
  const isIt = (venue: unknown): boolean =>
    isObject(venue) &&
    isObject(venue.office) &&
    rule?.entry === `counterparties/${venue.office.role}/${venue.office.body}` &&
    givers(venue.office).some((by) => listed?.includes(by));
  return new Set(rowsOf(view.action_kinds).flatMap(({ kind, venue }) => (isIt(venue) ? [String(kind)] : [])));
}
// canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
// canon:ws0537 — See what actions are available against an office
export async function actionKindsRun(
  state: State,
  ctx: CallContext,
  { office }: { readonly office: string | null },
): Promise<Outcome<{ readonly kinds: readonly C.KindOffered[] }, ArgumentsMalformed | EntityUnknown, OffendingItems>> {
  const held = office === null ? null : entityOf(state.given.entities, ctx, office);
  if (held !== null && !held.ok) return refuse("entity_unknown", { items: idsOf(office as string) });
  const first = held === null ? new Set<string>() : broughtTo(state, held.value.id);
  const isFor = ({ kind }: C.KindOffered) => first.has(kind);
  const kinds = kindKeys(state)
    .flatMap((key) => kindOffered(state, ctx, key, { office: held?.value.id ?? null, follows: null }) ?? [])
    .sort((a, b) => Number(isFor(b)) - Number(isFor(a)) || RISK[a.tier] - RISK[b.tier]);
  return accept({ kinds });
}
