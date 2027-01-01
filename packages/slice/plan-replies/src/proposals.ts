// Options proposed for a plan: asking for some, holding one apart, listing them, and a member's taking one up or setting
// it aside. An act judges, waits for whatever only waiting answers, and judges again inside its transaction.
import { readExtent } from "@civicsmith/found-passages";
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode, OffendingItems, RunId } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import {
  type Acceptance,
  askForWork,
  judgeUptake,
  newProposalId,
  type Proposed,
  uptakeKept,
  type WorkProposalId,
} from "@civicsmith/kernel-work";
import {
  adoptInto,
  judgeOption,
  type OptionProposal,
  type OptionShown,
  PLAN_MAX,
  type PlanAt,
  planWhole,
} from "@civicsmith/slice-plans";
import type * as C from "../contract.ts";
import { type CodesOf, PLAN_WORK } from "./declare.ts";
import { leftIn, tellingTo } from "./free-words.ts";
import { asAsked, namesOf, supportHunches, supportLater, supportMissing } from "./sight.ts";
import { decide, type Held, mayAsk, planSeen, proposalOf, proposalsOf, runIn, type State } from "./state.ts";
import { PROPOSAL, WORDS } from "./tables.ts";
import { accept, must, refuse, refuseField, refuseOf, refuseText, wordsOf } from "./values.ts";

/** The most that one proposal may be reasoned from. */
const FROM_MAX = 50;

export async function askRun(state: State, ctx: CallContext, { plan }: { readonly plan: string }) {
  const at = planSeen(state, ctx, plan);
  if (at === null) return refuseOf("plan_unknown", [plan]);
  if (!mayAsk(at, "hand")) return at.acts.may ? refuseOf("plan_closed", [plan]) : refuse(at.acts.why);
  const ask = { plan: at.plan, reply: null };
  const asked = await askForWork(state.given.work, ctx, PLAN_WORK, ask, at.plan);
  return asked.ok ? asked : refuse(asked.code as string as ForeignCode);
}

/** All that can be judged at once of what is proposed. The assistant acts for the member who started its run, and only
 *  proposes; a member who proposes is one who may act on the plan. */
function judged(state: State, ctx: CallContext, { plan, ...proposal }: OptionProposal) {
  const at = planSeen(state, ctx, plan);
  if (at === null) return refuseOf("plan_unknown", [plan]);
  if (ctx.class === "interface" && !at.acts.may) return refuse(at.acts.why);
  if (at.state === "closed") return refuseOf("plan_closed", [plan]);
  const { from } = proposal;
  if (from.length > FROM_MAX)
    return refuseField("too_many", "from", [
      { name: "size", value: from.length },
      { name: "bound", value: FROM_MAX },
    ]);
  // An AI may give no reason: if none could, one left out for whoever may not be told it would show.
  const isSilent = ctx.class === "assistant" && proposal.why.trim() === "";
  const why = isSilent ? "" : wordsOf(proposal.why, PLAN_MAX.note);
  if (why === null) return refuseText("why", proposal.why, PLAN_MAX.note);
  const option = judgeOption(state.given.plans, ctx, at.plan, asAsked({ plan, ...proposal }));
  if (!option.ok) return option;
  const missing = supportMissing(state, ctx, at, from);
  if (from.length === 0 || missing.length > 0) return refuseOf("support_unknown", missing);
  return accept({ at, states: { plan: at.plan, states: proposal.states, why, from } satisfies OptionProposal });
}

/** What the run behind a call was told, read as it proposes. */
function instructionsOf(state: State, run: RunId | null): readonly string[] | null {
  return run === null ? null : state.given.instructions(run);
}

/** What is proposed, with each passage that a date's basis cites as its place was read: the form a person reads is the
 *  place's own, never words of whoever sent it. One that can't be read stays as it is, to be refused as it is judged. */
// canon:ca9j12 — An extent names its kind and carries a form a person can read
function placed(proposal: OptionProposal): OptionProposal {
  const dates = proposal.states.dates.map((date) => {
    const { basis } = date;
    if (!("cites" in basis)) return date;
    // What it cites is judged only later, and may be anything until then, or nothing.
    const read = readExtent(basis.cites?.extent);
    return read.ok ? { ...date, basis: { ...basis, cites: { ...basis.cites, extent: read.extent } } } : date;
  });
  return { ...proposal, states: { ...proposal.states, dates } };
}

export async function proposeRun(
  state: State,
  ctx: CallContext,
  { request, proposal: given }: Proposed<OptionProposal>,
): Promise<Outcome<{ readonly proposal: WorkProposalId }, CodesOf<typeof C.proposeOption>, OffendingItems>> {
  const proposal = placed(given);
  const first = judged(state, ctx, proposal);
  if (!first.ok) return first;
  const later = await supportLater(state, ctx, first.value.at, proposal.from);
  if (later.length > 0) return refuseOf("support_unknown", later);
  const hunches = await supportHunches(state, ctx, first.value.at, proposal.from);
  if (hunches.length > 0) return refuseOf("support_is_hunch", hunches);
  const run = ctx.run?.id ?? null;
  const instructions = instructionsOf(state, run);
  const id = newProposalId(state.given.work);
  return state.transact(ctx, (tx) => {
    const now = judged(state, ctx, proposal);
    if (!now.ok) return now;
    const { at, states } = now.value;
    runIn(
      tx,
      sql`INSERT INTO ${PROPOSAL} (proposal, plan, project, request, run, instructions, machine, names, by_actor, at, stands) VALUES (${id}, ${at.plan}, ${at.project}, ${request}, ${run}, ${instructions === null ? null : JSON.stringify(instructions)}, ${ctx.class === "assistant" ? 1 : 0}, ${JSON.stringify(namesOf(states))}, ${ctx.caller}, ${state.instant()}, ${"held"})`,
    );
    runIn(tx, sql`INSERT INTO ${WORDS} (proposal, plan, states) VALUES (${id}, ${at.plan}, ${JSON.stringify(states)})`);
    return accept({ proposal: id });
  });
}

/** Every proposal is read under the call's sight each time. That something is withheld is said of the plan, whichever
 *  run is asked for, so that a run whose proposals the call may not see answers as one that proposed nothing; and never of
 *  one that the call isn't told of for its words. */
// canon:yk45f5 — The planning run lists every option it proposes, with no cut-off
export async function proposalsRun(
  state: State,
  ctx: CallContext,
  asked: { readonly plan: string; readonly run: string | null },
) {
  const at = planSeen(state, ctx, asked.plan);
  if (at === null) return refuseOf("plan_unknown", [asked.plan]);
  const held = proposalsOf(state, at.plan);
  const telling = tellingTo(state, ctx);
  const told = held.map((one) => telling(at, one).told);
  const seen = told.filter((one) => one !== null && one !== "withheld");
  const began = new Map<RunId, C.OptionProposed["at"]>();
  for (const { run, at: when } of seen) if (run !== null && !began.has(run)) began.set(run, when);
  const runs = [...began].map(([run, when]) => ({ run, at: when })).reverse();
  const wanted = asked.run ?? runs[0]?.run ?? null;
  return accept({
    proposals: seen.filter(({ run }) => run === wanted || (asked.run === null && run === null)),
    runs,
    withheld: told.includes("withheld"),
  });
}

/** A proposal that nobody has adopted, set aside or not, that the call is told of, with its plan and what it is told that it
 *  states. */
function untaken(state: State, ctx: CallContext, proposal: string) {
  const held = proposalOf(state, proposal);
  const at = held === null ? null : planSeen(state, ctx, held.plan);
  const told = held === null || at === null || held.stands === "adopted" ? null : tellingTo(state, ctx)(at, held).told;
  return held === null || at === null || told === null || told === "withheld"
    ? refuseOf("proposal_unknown", [proposal])
    : accept({ held, at, states: told.states });
}

export async function adoptRun(
  state: State,
  ctx: CallContext,
  { proposal, taken: given, reasons }: Acceptance<OptionProposal> & { readonly reasons: C.ReasonsLeft },
): Promise<Outcome<{ readonly option: OptionShown }, CodesOf<typeof C.adoptOption>, OffendingItems>> {
  must(judgeUptake(PLAN_WORK, given), "a kind of work that vouches for nothing");
  const judge = (): Outcome<
    {
      readonly held: Held;
      readonly at: PlanAt;
      readonly proposed: OptionProposal;
      readonly taken: Acceptance<OptionProposal>["taken"];
    },
    CodesOf<typeof C.adoptOption>,
    OffendingItems
  > => {
    const one = untaken(state, ctx, proposal);
    if (!one.ok) return one;
    const { held, at } = one.value;
    if (held.states === null || one.value.states === null) return refuseOf("proposal_unknown", [proposal]);
    const taken = uptakeKept(held.states, one.value.states, given);
    if (!at.acts.may) return refuse(at.acts.why);
    if (at.state === "closed") return refuseOf("plan_closed", [at.plan]);
    if (taken.uptake !== "as_proposed" && taken.content.plan !== at.plan) return refuse("arguments_malformed");
    const { to, dates } = (taken.uptake === "as_proposed" ? held.states : taken.content).states;
    if (reasons.dates.length !== dates.length) return refuse("arguments_malformed");
    const left = [
      { asked: to?.is === "undetermined", given: reasons.nobodyYet !== null },
      ...dates.map(({ basis }, n) => ({ asked: basis.basis === "dependency", given: reasons.dates[n] !== null })),
    ];
    if (left.some(({ asked, given }) => given && !asked)) return refuse("arguments_malformed");
    if (left.some(({ asked, given }) => asked && !given)) return refuse("reason_missing");
    return accept({ held, at, proposed: placed(held.states), taken });
  };
  const landed = state.transact(ctx, (tx) => {
    const now = judge();
    if (!now.ok) return now;
    const { held, at, proposed, taken } = now.value;
    const states = asAsked(taken.uptake === "as_proposed" ? proposed : taken.content, reasons);
    const option = adoptInto(state.given.plans, tx, ctx, at.plan, states, {
      proposal,
      proposed,
      machine: held.machine,
      run: held.run as RunId | null,
      instructions: held.instructions,
      uptake: taken.uptake,
      at: held.at as Instant,
      left: leftIn(proposed, taken),
    });
    if (!option.ok) return option;
    decide(state, tx, ctx, held, { adopted: option.value });
    return accept({ option: option.value, plan: at.plan });
  });
  if (!landed.ok) return landed;
  // How well the option's matters are borne out is noted by the consumer of `slice/plans`, which this act gave work.
  await state.given.armPlans();
  const whole = must(await planWhole(state.given.plans, ctx, landed.value.plan), "the plan of an option just adopted");
  const option = whole.options.find((one) => one.option === landed.value.option);
  if (option === undefined) throw new TypeError("plan-replies: an option just adopted is not of its plan");
  return accept({ option });
}

export async function setAsideRun(
  state: State,
  ctx: CallContext,
  { proposal, reason }: { readonly proposal: WorkProposalId; readonly reason: string | null },
) {
  return state.transact(ctx, (tx) => {
    const one = untaken(state, ctx, proposal);
    if (!one.ok) return one;
    const { held, at } = one.value;
    if (held.stands !== "held") return refuseOf("proposal_unknown", [proposal]);
    if (!at.acts.may) return refuse(at.acts.why);
    const when = decide(state, tx, ctx, held, { reason });
    return accept({ proposal, by: ctx.caller, at: when, reason });
  });
}
