// Every text kept on a hypothesis and on what bears on one, and the removing of what may not be held. `cut` is the one
// function by which words are removed, whether a member asks for it or a document they were written on was expunged.

import type { Id, Instant, Refused } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import {
  type Actor,
  askHold,
  type ExpungeGround,
  expunge,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type Judged, judgedOn, legsOf, standing, weighedSeen } from "./bearings.ts";
import { type ArgsOf, TEXT_MAX, UNDERSTANDING_PAGE_MAX } from "./declare.ts";
import { hypothesisFor, standsNow } from "./hypotheses.ts";
import { isPurged, Look } from "./named.ts";
import { proposalFor } from "./proposals.ts";
import { actRefused, nextPosition, type Part, positionRefused, runIn, type State } from "./state.ts";
import {
  ACT,
  DECIDED,
  DECISION,
  EXPUNGED,
  HYPOTHESIS,
  NAMED,
  OFFERED,
  SAID,
  TAKEN,
  UNDER_HOLD,
  WORDS,
} from "./tables.ts";
import { type ActHeld, actHeld, writtenIn } from "./texts.ts";
import { accept, fact, fieldFact, limitOf, refuse, textJudged, textOrNull } from "./values.ts";

// ---- every text kept ----

type Kept = { readonly act: ActHeld; readonly part: Part; readonly bearing: Judged | null; readonly stands: boolean };
const PARTS: readonly Part[] = ["statement", "why"];
export async function hypothesisWordsRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.hypothesisWords>) {
  const look = new Look(state, ctx);
  const held = hypothesisFor(look, args.hypothesis);
  if (held === null) return refuse("hypothesis_unknown");
  const list = `words/${held.id}`;
  const after = state.placeAfter(list, args.after);
  if (!after.ok) return after;
  const legs = legsOf(look, held.question);
  const judged = judgedOn(state, legs, held.id).filter((one) => weighedSeen(look, legs, one));
  const standingNow = new Set(standing(judged));
  const form = standsNow(held).act;
  const all: Kept[] = [
    // A reason stands with what it was given for: the form that stands, or the withdrawing.
    ...held.acts.map((act) => ({ act, bearing: null, stands: act === form || act.did === "withdrawn" })),
    ...judged.map((one) => ({ act: one.act, bearing: one, stands: standingNow.has(one) })),
  ]
    .sort((a, b) => b.act.n - a.act.n)
    .flatMap((one) => PARTS.filter((part) => part in one.act.wrote).map((part) => ({ ...one, part })));
  const placeOf = ({ act, part }: Kept) => JSON.stringify([act.n, part]);
  const from = after.value === null ? 0 : all.findIndex((one) => placeOf(one) === after.value) + 1;
  const page = all.slice(from, from + limitOf(args.limit, UNDERSTANDING_PAGE_MAX));
  const last = page.at(-1);
  return accept({
    items: page.map(({ act, bearing, part, stands }) => ({
      on: bearing === null ? ("hypothesis" as const) : ("bearing" as const),
      text: part,
      written: writtenIn(look, act, part, bearing?.named ?? held.named) as C.Written,
      by: act.by,
      at: act.at,
      stands,
    })),
    next: last !== undefined && from + page.length < all.length ? state.positionAt(list, placeOf(last)) : null,
  });
}

// ---- cutting words ----

/** Words to be removed: the rows of one act or one proposal, and the project those were made for, or `null`. */
type Cut = {
  readonly table: TableDeclaration;
  readonly key: Readonly<Record<string, string>>;
  readonly project: string | null;
};
/** What an act wrote, whose words are still held. */
const cutsOfAct = (state: State, act: string, project: string | null): readonly Cut[] =>
  state
    .rows(sql`SELECT part FROM ${WORDS} WHERE owner = ${act}`)
    .map(({ part }) => ({ table: WORDS, key: { owner: act, part: String(part) }, project }));
const cutsOfProposal = (state: State, proposal: string, project: string | null): readonly Cut[] =>
  [TAKEN.words, OFFERED.words].flatMap((table) =>
    state
      .rows(sql`SELECT part FROM ${table} WHERE owner = ${proposal}`)
      .map(({ part }) => ({ table, key: { owner: proposal, part: String(part) }, project })),
  );
const cutsOfSaid = (state: State, act: string, project: string | null): readonly Cut[] =>
  state.rows(sql`SELECT act FROM ${SAID} WHERE act = ${act}`).map(() => ({ table: SAID, key: { act }, project }));

/** The project for which all that goes was made, or `null`, by which it is said what a hold is asked of. */
function madeFor(cuts: readonly Cut[]): string | null {
  const [first] = cuts;
  return first !== undefined && cuts.every(({ project }) => project === first.project) ? first.project : null;
}
type Hold = Parameters<Parameters<typeof askHold<unknown>>[2]>[0];
/** Removes words in an open transaction, each leaving a tombstone in the name of the member given, with a line for the
 *  package that keeps the holds where one stood. An answer asked of a project covers rows that name it alone, so words
 *  held under their question are put under the project first. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
function cut(
  state: State,
  tx: Transaction,
  cuts: readonly Cut[],
  by: { readonly ground: ExpungeGround; readonly by: Actor; readonly over: string | null; readonly hold: Hold },
) {
  const { ground, hold, over } = by;
  let stood: boolean | null = false;
  for (const { key, table } of cuts) {
    if (over !== null && table !== SAID)
      runIn(
        tx,
        sql`UPDATE ${table} SET bundle = ${over} WHERE owner = ${key.owner ?? ""} AND part = ${key.part ?? ""}`,
      );
    const gone = expunge(tx, table, key, ground, by.by, hold);
    if (!gone.ok) {
      if (gone.code === "hold_in_place" || gone.code === "hold_unknown" || gone.code === "ground_incomplete")
        return refuse(gone.code);
      throw new TypeError(`understanding: removing words was refused (${gone.code})`);
    }
    stood = gone.value.hold.stands;
  }
  if (cuts.length > 0 && stood !== false)
    runIn(
      tx,
      sql`INSERT INTO ${UNDER_HOLD} (position, over_project, ground, by_actor, at, hold) VALUES (${nextPosition(tx, "expunged")}, ${over}, ${ground.ground}, ${by.by}, ${state.instant()}, ${stood === null ? "unknown" : "in_place"})`,
    );
  return accept(true as const);
}
/** Asks the hold of the project for which all that goes was made, or of the whole team, and removes it in one
 *  transaction, with `then` as the last of it. What goes is judged before the asking, which waits, and again after;
 *  where by then it was made for another, the hold is asked anew. */
export async function removeAsking<J extends Refused<string, object>>(
  state: State,
  ctx: CallContext | null,
  as: { readonly ground: ExpungeGround; readonly by: Actor; readonly isWholeTeam: boolean },
  judge: () => { readonly ok: true; readonly value: readonly Cut[] } | J,
  then: (tx: Transaction, over: string | null, cuts: readonly Cut[]) => void,
) {
  for (;;) {
    const first = judge();
    if (!first.ok) return first;
    const over = as.isWholeTeam ? null : madeFor(first.value);
    const what =
      over === null ? ({ form: "whole" } as const) : ({ form: "bundle", bundle: over as Id<string> } as const);
    const done = await askHold(state.given.store, what, (hold) =>
      state.transact(ctx, (tx) => {
        const now = judge();
        if (!now.ok) return now;
        if (over !== null && madeFor(now.value) !== over) return refuse("asked_of_another");
        const gone = cut(state, tx, now.value, { ground: as.ground, by: as.by, over, hold });
        if (gone.ok) then(tx, over, now.value);
        return gone;
      }),
    );
    if (done.ok || done.code !== "asked_of_another") return done as Exclude<typeof done, Refused<"asked_of_another">>;
  }
}

// ---- what names something ----

/** The words of whatever names a thing, written until an instant: of a hypothesis, where any form of it names it; of
 *  what is judged to bear, by what it weighs; of every proposal; and what a finding decided on said that rests on it.
 *  With `isWithheld`, that nobody sees the thing any more, a hypothesis takes with it all that was said to bear on it,
 *  since nobody can name that either; without, a decision loses its reason too, which may repeat what the finding
 *  said. */
export function cutsNaming(state: State, record: string, until: Instant | null, isWithheld: boolean): readonly Cut[] {
  const isMatter = sql`SELECT DISTINCT a.hypothesis, h.project FROM ${NAMED} n JOIN ${ACT} a ON a.act = n.owner JOIN ${HYPOTHESIS} h ON h.hypothesis = a.hypothesis WHERE n.record = ${record} AND n.role IN ('from', 'to', 'about')`;
  const acts = new Map<string, string | null>();
  for (const { hypothesis, project } of state.rows(isMatter)) {
    const own = state.rows(sql`SELECT act, did, at FROM ${ACT} WHERE hypothesis = ${String(hypothesis)}`);
    for (const { act, at, did } of own)
      if ((isWithheld || did !== "bearing") && (until === null || String(at) <= until))
        acts.set(String(act), textOrNull(project));
  }
  const weighing = state.rows(
    sql`SELECT DISTINCT a.act, a.at, h.project FROM ${NAMED} n JOIN ${ACT} a ON a.act = n.owner JOIN ${HYPOTHESIS} h ON h.hypothesis = a.hypothesis WHERE n.record = ${record} AND n.role IN ('weighed', 'leg')`,
  );
  for (const { act, at, project } of weighing)
    if (until === null || String(at) <= until) acts.set(String(act), textOrNull(project));
  const deciding = state
    .rows(
      sql`SELECT DISTINCT d.act, a.at, d.project FROM ${NAMED} n JOIN ${DECISION} d ON d.act = n.owner JOIN ${ACT} a ON a.act = d.act WHERE n.record = ${record}`,
    )
    .filter(({ at }) => until === null || String(at) <= until);
  const proposals = [TAKEN, OFFERED].flatMap(({ named, proposal }) =>
    state.rows(
      sql`SELECT DISTINCT p.proposal, p.project FROM ${named} n JOIN ${proposal} p ON p.proposal = n.owner WHERE n.record = ${record}`,
    ),
  );
  return [
    ...[...acts].flatMap(([act, project]) => cutsOfAct(state, act, project)),
    ...deciding.flatMap(({ act, project }) => [
      ...cutsOfSaid(state, String(act), textOrNull(project)),
      ...(isWithheld ? [] : cutsOfAct(state, String(act), textOrNull(project))),
    ]),
    ...proposals.flatMap(({ project, proposal }) => cutsOfProposal(state, String(proposal), textOrNull(project))),
  ];
}

// ---- a member's act ----

/** The words of an act that the call may name, or none. */
function cutsAsked(look: Look, asked: string): readonly Cut[] {
  const { ctx, state } = look;
  const act = actHeld(state, asked);
  if (act === null) return [];
  if (act.hypothesis === null) {
    const [side] = state.rows(sql`SELECT project FROM ${DECISION} WHERE act = ${act.act}`);
    const project = textOrNull(side?.project);
    return side === undefined || positionRefused(state, ctx, project) !== null
      ? []
      : cutsOfAct(state, act.act, project);
  }
  const held = hypothesisFor(look, act.hypothesis);
  if (held === null) return [];
  if (act.did === "bearing") {
    const legs = legsOf(look, held.question);
    const judged = judgedOn(state, legs, held.id).find((one) => one.act.act === act.act);
    if (judged === undefined || !weighedSeen(look, legs, judged)) return [];
  }
  return cutsOfAct(state, act.act, held.project);
}
/** The other place where the same words show: a proposal taken up as it was proposed is the hypothesis' words too, each
 *  way, as far as the caller may see the other. */
function sameWords(look: Look, acts: readonly string[], proposals: readonly string[]): readonly Cut[] {
  const { state } = look;
  const taken = (column: "act" | "proposal", id: string) =>
    column === "act"
      ? sql`SELECT d.proposal, d.hypothesis, a.act FROM ${DECIDED} d JOIN ${ACT} a ON a.hypothesis = d.hypothesis AND a.did = 'held' WHERE d.uptake = 'as_proposed' AND a.act = ${id}`
      : sql`SELECT d.proposal, d.hypothesis, a.act FROM ${DECIDED} d JOIN ${ACT} a ON a.hypothesis = d.hypothesis AND a.did = 'held' WHERE d.uptake = 'as_proposed' AND d.proposal = ${id}`;
  const from = acts
    .flatMap((act) => state.rows(taken("act", act)))
    .flatMap(({ proposal }) => {
      const seen = proposalFor(look, proposal);
      return seen === null ? [] : [seen];
    });
  const of = [...proposals, ...from.map(({ id }) => id)]
    .flatMap((proposal) => state.rows(taken("proposal", proposal)))
    .flatMap(({ act }) => cutsAsked(look, String(act)).filter(({ key }) => key.part === "statement"));
  return [...from.flatMap(({ id, project }) => cutsOfProposal(state, id, project)), ...of];
}
function cutsNamed(
  look: Look,
  { acts, proposals }: { readonly acts: readonly string[]; readonly proposals: readonly string[] },
) {
  const { state } = look;
  const missing: ReturnType<typeof fact>[] = [];
  const cuts: Cut[] = [];
  for (const act of acts) {
    const own = cutsAsked(look, act);
    if (own.length === 0) missing.push(fact("act", act));
    cuts.push(...own);
  }
  for (const proposal of proposals) {
    const seen = proposalFor(look, proposal);
    const own = seen === null ? [] : cutsOfProposal(state, seen.id, seen.project);
    if (own.length === 0) missing.push(fact("proposal", proposal));
    cuts.push(...own);
  }
  if (missing.length > 0) return refuse("nothing_there", { facts: missing });
  cuts.push(...sameWords(look, acts, proposals));
  return accept([...new Map(cuts.map((one) => [JSON.stringify([one.table.name, one.key]), one])).values()]);
}
/** Why a ground says too little, or names a kind of demand that no active profile lists. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
function groundRefused(state: State, ground: ExpungeGround) {
  const named = ground.ground === "court_order" ? [ground.order] : [];
  if (ground.ground === "lawful_demand") named.push(ground.demandKind, ground.demand);
  if (named.some((one) => one.trim() === "")) return "ground_incomplete" as const;
  const isUnlisted = ground.ground === "lawful_demand" && !state.given.demandKinds().includes(ground.demandKind);
  return isUnlisted ? ("demand_kind_unlisted" as const) : null;
}

// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export async function expungeRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.expungeFromHypotheses>) {
  const { what } = args;
  const ground = args.ground as ExpungeGround;
  const isPurge = "purged" in what;
  /** Whatever is named, the ground and the reason are judged, and before anything is told of it. */
  const judge = () => {
    const refused = actRefused(state, ctx) ?? groundRefused(state, ground);
    if (refused !== null) return refuse(refused);
    // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
    if (beginsWithAddress(args.reason)) return refuse("text_malformed", { facts: [fieldFact("reason")] });
    const reason = textJudged(args.reason, TEXT_MAX.reason, "reason");
    if (!reason.ok) return reason;
    if (!isPurge) return cutsNamed(new Look(state, ctx), what);
    // canon:arfayn — Purging one record item leaves its observations, withheld from every member
    return accept(isNamedPurged(state, what.purged) ? cutsNaming(state, what.purged, null, true) : []);
  };
  // Of something purged the hold is asked of the whole team, whatever project the words were written in.
  const done = await removeAsking(
    state,
    ctx,
    { ground, by: ctx.caller, isWholeTeam: isPurge },
    judge,
    (tx, over, cuts) => {
      if (cuts.length === 0) return;
      const kept = [over, JSON.stringify(ground), args.reason.trim(), ctx.caller, state.instant()] as const;
      runIn(
        tx,
        sql`INSERT INTO ${EXPUNGED} (project, ground, reason, by_actor, at) VALUES (${kept[0]}, ${kept[1]}, ${kept[2]}, ${kept[3]}, ${kept[4]})`,
      );
    },
  );
  if (!isPurge) return done.ok ? accept({ expunged: true as const }) : done;
  // Neither a hold nor that there was nothing is told of something purged.
  if (done.ok || done.code === "hold_in_place" || done.code === "hold_unknown")
    return accept({ expunged: "not_said" as const });
  return done;
}
/** Whether an id is that of something named here, or once named, that was purged. */
function isNamedPurged(state: State, id: string): boolean {
  const held = [NAMED, OFFERED.named].flatMap((table) =>
    state.rows(sql`SELECT held, limited FROM ${table} WHERE record = ${id} AND held IN ('bundle', 'piece') LIMIT 1`),
  );
  return held.length > 0 && (held.some(({ limited }) => limited === '"purged"') || isPurged(state, id));
}
