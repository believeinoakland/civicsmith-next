// What the active profiles set beside a plan's legal options, read as they stand at the moment asked.
import type { CallContext } from "@civicsmith/kernel-ops";
import { planWhole } from "@civicsmith/slice-plans";
import type * as C from "../contract.ts";
import type { State } from "./state.ts";
import { accept, refuseOf } from "./values.ts";

/** An entry of a section, as `validate` of `found/jurisdictions` lets one pass; a fact the profiles differ on is left
 *  out of the view. */
type Entry = Readonly<Record<string, unknown>>;
const entries = (value: unknown): readonly Entry[] => (Array.isArray(value) ? (value as readonly Entry[]) : []);
const words = (value: unknown): string | null => (typeof value === "string" ? value : null);
const wordsIn = (value: unknown): readonly string[] =>
  Array.isArray(value) ? value.filter((one) => typeof one === "string") : [];

// canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
export async function legalRun(
  state: State,
  ctx: CallContext,
  { plan }: { readonly plan: string },
): Promise<ReturnType<typeof refuseOf<"plan_unknown">> | { ok: true; value: { legal: C.LegalBeside | null } }> {
  const whole = await planWhole(state.given.plans, ctx, plan as Parameters<typeof planWhole>[2]);
  if (!whole.ok) return refuseOf("plan_unknown", [plan]);
  if (!whole.value.options.some(({ category }) => category === "legal")) return accept({ legal: null });
  const { view } = state.given.profiles();
  const venues = entries(view.action_kinds).flatMap(({ kind, venue }): C.LegalBeside["venues"] => {
    const held = venue as Entry | undefined;
    const basis = words(held?.basis);
    if (held === undefined || held === null || basis === null) return [];
    const [name, how, undetermined] = [words(held.name), words(held.how), words(held.undetermined)];
    const bodies = Array.isArray(held.bodies) ? wordsIn(held.bodies) : null;
    const said = { kind: String(kind), bodies, citation: words(held.citation), basis };
    if (undetermined !== null) return [{ ...said, undetermined }];
    return name === null || how === null ? [] : [{ ...said, name, how }];
  });
  const organizations = entries(view.legal_organisations).map((one) => ({
    name: String(one.name),
    evaluates: wordsIn(one.evaluates),
    defends: typeof one.defends === "boolean" ? one.defends : null,
    contacts: entries(one.contacts).map(({ how, value }) => ({ how: String(how), value: String(value) })),
    basis: String(one.basis),
  }));
  return accept({ legal: { venues, organizations } });
}
