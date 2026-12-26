// The kinds of action a member can start, by risk. What is said of each is `slice/action-keeping`'s (`kindNow`,
// `kindForOffice`).
import type { ArgumentsMalformed } from "@civicsmith/kernel-authority";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { kindForOffice, kindNow, type OwnActionKind, type SpokenTo } from "@civicsmith/slice-action-keeping";
import type { RiskTier } from "@civicsmith/slice-case-facts";
import { type Entity, type EntityUnknown, entityOf } from "@civicsmith/substrate-entities";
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
  const { kind, tier, evidenceSeeking, recognition, guide } = of;
  return { kind, tier, evidenceSeeking, recognition, guide, ...there };
}
/** The keys of the kinds there are now: the profiles' in their order, then the product's own they don't have. */
// canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
export function kindKeys(state: State): readonly string[] {
  const given = rowsOf(state.given.profiles().view.action_kinds);
  const named = given.flatMap(({ kind }) => (typeof kind === "string" ? [kind] : []));
  return [...new Set([...named, ...Object.keys(OWN)])];
}

/** A name as it is compared: "the Town Clerk's office" and "Town Clerk" are one. */
const plain = (name: string): string =>
  name
    .toLowerCase()
    .replace(/^the /, "")
    .replace(/(?:['’]s)? office$/, "")
    .trim();
/** The names an office goes by: its own, and its role where a profile names it as the role of a body. */
function namesOf(state: State, office: Entity): ReadonlySet<string> {
  const own = [office.label, ...office.aliases];
  const roles = rowsOf(state.given.profiles().view.counterparties).flatMap(({ role, body }) =>
    typeof role === "string" && own.includes(`${role}, ${String(body)}`) ? [role] : [],
  );
  return new Set([...own, ...roles].map(plain));
}
/** A profile gives a kind for an office where the kind's venue is that office, by name: a profile ties the two in no
 *  other way. */
// canon:ws0537 — See what actions are available against an office
export async function actionKindsRun(
  state: State,
  ctx: CallContext,
  { office }: { readonly office: string | null },
): Promise<Outcome<{ readonly kinds: readonly C.KindOffered[] }, ArgumentsMalformed | EntityUnknown, OffendingItems>> {
  const held = office === null ? null : entityOf(state.given.entities, ctx, office);
  if (held !== null && !held.ok) return refuse("entity_unknown", { items: idsOf(office as string) });
  const names = held === null ? new Set<string>() : namesOf(state, held.value);
  const isFor = ({ kind }: C.KindOffered) => {
    const venue = kindNow(state.handle, kind)?.venue ?? null;
    return venue !== null && names.has(plain(venue));
  };
  const kinds = kindKeys(state)
    .flatMap((key) => kindOffered(state, ctx, key, { office: held?.value.id ?? null, follows: null }) ?? [])
    .sort((a, b) => Number(isFor(b)) - Number(isFor(a)) || RISK[a.tier] - RISK[b.tier]);
  return accept({ kinds });
}
