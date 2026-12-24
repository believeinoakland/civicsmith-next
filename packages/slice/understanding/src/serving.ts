// What work serves: a project's open gap, or an aspiration in force. It orders work and nothing else, and is told to
// nobody.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Row } from "@civicsmith/kernel-store";
import type { Serves } from "@civicsmith/slice-bias";
import { progressionsHolding } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { entitiesOf, heldBy, inForceFor, progressionsOf } from "./aspirations.ts";
import { Eyes } from "./sight.ts";
import { UnderstandingState } from "./state.ts";

/** What work over something is over, as aspirations name such things. */
type Over = { readonly entities: ReadonlySet<string>; readonly progressions: ReadonlySet<string> };
function overOf(eyes: Eyes, id: string): Over {
  const about = id.startsWith("ENT-") ? [id] : [];
  const question = about.length > 0 ? null : eyes.question(id);
  if (question !== null) for (const one of question.about) if ("entity" in one) about.push(one.entity);
  const placed = question === null ? progressionsHolding(eyes.state.given.time, id as Id<string>) : [];
  return { entities: new Set(about), progressions: new Set(placed) };
}
const isServed = ({ entities, progressions }: Over, aspiration: Row): boolean =>
  entitiesOf(aspiration).some((one) => entities.has(one)) ||
  progressionsOf(aspiration).some((one) => progressions.has(one));

// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:vzyb13 — Aspirations set priority and never filter evidence
// canon:9f1kdg — There is no arbiter and no precedence among aspirations
export function workServes(understanding: C.Understanding, over: Id<string>, project: Id<string> | null): Serves {
  const state = UnderstandingState.of(understanding);
  if (state.openGaps?.(over, project)) return "objective_gap";
  const whole = new Eyes(state, state.given.whole());
  const drawing =
    whole.question(over) === null ? null : new Set<string>(whole.drawings(over).map((one) => one.project));
  const inForce = inForceFor(state, project, (one) => drawing === null || drawing.has(one));
  if (inForce.length === 0) return null;
  const what = overOf(whole, over);
  return inForce.some((aspiration) => isServed(what, aspiration)) ? "aspiration" : null;
}

// canon:h0msnz — An aspiration is scoped to the team, a project or a member
export function servesMine(
  understanding: C.Understanding,
  ctx: CallContext,
  over: readonly Id<string>[],
): ReadonlySet<Id<string>> {
  const state = UnderstandingState.of(understanding);
  const mine = heldBy(state, ctx.caller);
  if (mine.length === 0) return new Set();
  const eyes = new Eyes(state, ctx);
  return new Set(
    over.filter((id) => eyes.held(id) && mine.some((aspiration) => isServed(overOf(eyes, id), aspiration))),
  );
}
