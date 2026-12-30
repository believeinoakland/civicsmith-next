// Who sees a proposal, and what one may rest on: its plan alone doesn't tell, since it names things of the record that
// fewer may see.
import type { CallContext, RunId } from "@civicsmith/kernel-ops";
import type { WorkProposalId } from "@civicsmith/kernel-work";
import type { Reason } from "@civicsmith/slice-action";
import { BIAS_SET_ID } from "@civicsmith/slice-bias";
import { consequenceOf } from "@civicsmith/slice-breach-effects";
import { determinationOf } from "@civicsmith/slice-determinations";
import { INQUIRY_ID, questionOf } from "@civicsmith/slice-inquiry";
import {
  adoptedProposal,
  type OptionAsked,
  type OptionId,
  type OptionProposal,
  optionSeen,
  type PlanAt,
  type PlanId,
  planWhole,
} from "@civicsmith/slice-plans";
import { tellsOfSource } from "@civicsmith/slice-project-stances";
import { chainOf } from "@civicsmith/slice-question-reading";
import { type NormId, normOf } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { type Held, planSeen, type State } from "./state.ts";
import { isOf } from "./values.ts";

/** In the place of each reason that whoever takes the proposal up writes, until they do. Nothing keeps it. */
const NOT_WRITTEN_YET: Reason = { words: "undetermined", drafted: null };
/** What a proposal states, as `slice/plans` takes an option that is written: every date is a new one, and the words
 *  began as no draft, since the option's origin tells whose they were. `reasons` are those a proposal leaves out. */
export const asAsked = ({ states }: OptionProposal, reasons?: C.ReasonsLeft): OptionAsked => ({
  ...states,
  to: states.to?.is === "undetermined" ? { is: "undetermined", why: reasons?.nobodyYet ?? NOT_WRITTEN_YET } : states.to,
  summary: { words: states.summary, drafted: null },
  detail: states.detail === null ? null : { words: states.detail, drafted: null },
  dates: states.dates.map(({ says, basis }, n) => ({
    ...{ date: null, says: { words: says, drafted: null } },
    basis: basis.basis === "dependency" ? { ...basis, why: (reasons?.dates[n] ?? NOT_WRITTEN_YET).words } : basis,
  })),
});

/** In the place of a day, which names nothing. */
const NO_DAY = "1970-01-01T00:00:00Z";
type Basis = OptionProposal["states"]["dates"][number]["basis"];
/** A date's basis with only what it names, `null` where it names nothing: neither its day nor why. */
function basisNames(basis: Basis): Basis | null {
  if (basis.basis === "window") return null;
  if (basis.basis === "other_side") return { ...basis, date: NO_DAY };
  if (basis.basis === "dependency") return { ...basis, lead: 0 };
  if ("cites" in basis) {
    const { document } = basis.cites;
    return {
      basis: "commitment",
      date: NO_DAY,
      cites: { document, extent: { kind: "document", ref: "document" } },
    } as Basis;
  }
  const { rule, anchor, office } = basis;
  return { basis: "rule", rule, anchor: "at" in anchor ? { at: NO_DAY } : anchor, office };
}
function toNames(to: OptionProposal["states"]["to"]): OptionProposal["states"]["to"] {
  if (to === null || to.is === "audience" || to.is === "undetermined") return null;
  if (to.is === "office") return to;
  return to.is === "press" ? { ...to, role: "", name: null } : { ...to, role: "" };
}
/** What a proposal names, by ids alone, in a proposal's own form so that its sight is judged as that of any: none of
 *  its words, and no day. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const namesOf = ({ plan, states, from }: OptionProposal): OptionProposal => ({
  plan,
  states: {
    ...{ summary: "", detail: null, category: "other", serves: states.serves, to: toNames(states.to) },
    dates: states.dates.flatMap(({ basis }) => {
      const names = basisNames(basis);
      return names === null ? [] : [{ says: "", basis: names }];
    }),
    ...{ tier: null, lobbies: states.lobbies, takesUp: null },
  },
  why: "",
  from,
});

/** Whether a thing that a proposal was reasoned from is held and seen: a question, a determination, a norm, a
 *  consequence, or another plan of the same project. A plan of no project is none's. */
function supportSeen(state: State, ctx: CallContext, at: PlanAt, id: string): boolean {
  const { inquiries, determinations, effects, norms } = state.given;
  if (isOf(INQUIRY_ID, id)) return questionOf(inquiries, ctx, id).ok;
  if (determinationOf(determinations, ctx, id).ok || consequenceOf(effects, ctx, id).ok) return true;
  const other = planSeen(state, ctx, id);
  if (other !== null) return other.plan !== at.plan && other.project !== null && other.project === at.project;
  return normOf(norms, ctx, id as NormId).ok;
}
/** Those of what a proposal was reasoned from that aren't held, or that the call may not see. */
export const supportMissing = (state: State, ctx: CallContext, at: PlanAt, from: readonly string[]) =>
  from.filter((id) => !isOf(BIAS_SET_ID, id) && !supportSeen(state, ctx, at, id));

/** Those plans that a proposal was reasoned from which were opened no earlier than its own. When one was opened never
 *  changes, so this is asked once, as the proposal is sent. */
// canon:mfsxfm — Action plan
export async function supportLater(state: State, ctx: CallContext, at: PlanAt, from: readonly string[]) {
  const others = from.filter((id) => planSeen(state, ctx, id) !== null);
  if (others.length === 0) return [];
  const openedAt = async (plan: string): Promise<string | null> => {
    const whole = await planWhole(state.given.plans, ctx, plan as PlanId);
    return whole.ok ? whole.value.at : null;
  };
  const own = await openedAt(at.plan);
  const later: string[] = [];
  for (const id of others) {
    const opened = await openedAt(id);
    if (own === null || opened === null || opened >= own) later.push(id);
  }
  return later;
}

/** Whether a question has nothing but hunches under it, through whatever finding it rests on, of what the call may see:
 *  what it may not see changes nothing of the answer. */
// canon:tz8j21 — Bias is factored out of the action options, and a hunch is never shown as an option's support
// canon:m3nb22 — A count is a disclosure
async function hunchesAlone(state: State, ctx: CallContext, question: string): Promise<boolean> {
  const asked = { question, version: null, stands: new Map(), audience: "team", credits: [] };
  const chain = await chainOf(state.given.reading, ctx, asked as unknown as Parameters<typeof chainOf>[2]);
  if (!chain.ok) return false;
  const { facts, findings } = chain.value;
  const alone = (key: string, above: readonly string[]): boolean => {
    const shown = findings.get(key)?.legs ?? [];
    const legs = (facts.get(key) ?? []).filter((_, place) => shown[place]?.seen === true);
    return (
      legs.length > 0 &&
      !above.includes(key) &&
      legs.every(
        ({ hunch, inherits }) => hunch || (inherits?.from === "finding" && alone(inherits.finding, [...above, key])),
      )
    );
  };
  return alone(question, []);
}
/** Those of what a proposal was reasoned from that support no option: a declared lens, and a question that is no matter
 *  of the plan and has nothing but hunches under it. */
// canon:tz8j21 — Bias is factored out of the action options, and a hunch is never shown as an option's support
// canon:0yfne9 — A premise not yet established is not bias: an option resting on a suspected matter is listed, shown as suspected
export async function supportHunches(
  state: State,
  ctx: CallContext,
  at: PlanAt,
  from: readonly string[],
): Promise<readonly string[]> {
  const lenses = from.filter((id) => isOf(BIAS_SET_ID, id));
  const questions = from.filter((id) => isOf(INQUIRY_ID, id));
  if (questions.length === 0) return lenses;
  const whole = await planWhole(state.given.plans, ctx, at.plan);
  const matters: readonly (string | null)[] = whole.ok
    ? whole.value.about.map(({ about }) => ("question" in about ? about.question : about.was))
    : [];
  const hunches: string[] = [];
  for (const question of questions)
    if (!matters.includes(question) && (await hunchesAlone(state, ctx, question))) hunches.push(question);
  return [...lenses, ...hunches];
}

/** Whether the call sees everything that what is proposed names. */
const namesSeen = (state: State, ctx: CallContext, at: PlanAt, proposed: OptionProposal): boolean =>
  optionSeen(state.given.plans, ctx, at.plan, asAsked(proposed)) &&
  supportMissing(state, ctx, at, proposed.from).length === 0;

/** A proposal as the call may read it, `null` where something of it is kept from the call, its words gone or not. `at` is
 *  its plan, which the call sees. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function shown(state: State, ctx: CallContext, at: PlanAt, held: Held): C.OptionProposed | null {
  if (at.reads === "opened" && at.project !== null && tellsOfSource(state.given.stances, at.project, held.proposal, []))
    return null;
  if (!namesSeen(state, ctx, at, held.names)) return null;
  const answer = (states: OptionProposal | null): C.OptionProposed => ({
    proposal: held.proposal as WorkProposalId,
    states,
    run: held.run as RunId | null,
    instructions: held.instructions,
    machine: held.machine,
    by: held.by as C.OptionProposed["by"],
    at: held.at as C.OptionProposed["at"],
    became:
      held.option !== null ? { option: held.option as OptionId } : held.stands === "set_aside" ? "set_aside" : null,
    // Why may quote what the words said, and goes with them. No machine is told of it, or it would draw on it.
    ...(held.aside === null || ctx.class === "assistant"
      ? {}
      : { aside: states === null ? { ...held.aside, reason: null } : held.aside }),
    ...(held.taken === null || ctx.class === "assistant" ? {} : { taken: held.taken }),
  });
  if (held.option !== null) {
    const now = adoptedProposal(state.given.plans, ctx, held.option as OptionId);
    if (now === null) return null;
    if (now.gone === "withheld") return null;
    return answer(now.gone === null ? now.proposed : null);
  }
  return answer(held.states);
}
