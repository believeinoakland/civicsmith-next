// Aspirations that meet, and what members judge of it. A pair is kept, asked and told ordered by id.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import { questionOf, questionsDrawnOn } from "@civicsmith/slice-inquiry";
import { TEXT_MAX, UNDERSTANDING_PAGE_MAX } from "@civicsmith/slice-understanding";
import type * as C from "../contract.ts";
import type { ArgsOf } from "./declare.ts";
import {
  actsOn,
  aspirationSeen,
  aspirationUnknown,
  countsIn,
  departed,
  directs,
  type Held,
  inForce,
  sees,
  seesAct,
  shownOf,
  type Targets,
  targetsOf,
} from "./held.ts";
import { type Act, actRefused, lastOf, NEWEST_FIRST, pageOf, type State, write, writtenIf } from "./state.ts";
import { accept, limitOf, refuse, textOf } from "./values.ts";

type Pair = { readonly a: Held; readonly b: Held };
const ordered = (one: Held, other: Held): Pair =>
  one.aspiration < other.aspiration ? { a: one, b: other } : { a: other, b: one };

/** What each project the call may see puts in its queue: what the questions it draws on, still worked at and seen by
 *  the call, are over; and which aspirations of the team's it departs from. */
type Queue = {
  readonly project: Id<string>;
  readonly over: readonly Targets[];
  readonly departures: ReturnType<typeof departed>;
};
/** The questions a project draws on are its thinking, so only one whose thinking the call may read is looked at. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
function queuesOf(state: State, ctx: CallContext): readonly Queue[] {
  const { inquiries } = state.given;
  // Neither a member nor the assistant sees every project, and nobody else asks.
  const projects = ctx.sight.projects === "all" ? [] : ctx.sight.projects;
  return projects.map((project) => {
    const over: Targets[] = [];
    for (let after: number | null = null, more = true; more; ) {
      const page: ReturnType<typeof questionsDrawnOn> = questionsDrawnOn(inquiries, project, after, 200);
      for (const question of page.questions) {
        const held = questionOf(inquiries, ctx, question);
        if (held.ok && (held.value.state === "open" || held.value.state === "surfaced"))
          over.push(targetsOf(state, ctx, question));
      }
      after = page.next;
      more = after !== null;
    }
    return { project, over, departures: departed(state, project) };
  });
}
/** Where each of the two, in one project, puts first a question the other does not. */
// canon:rjpqyc — Contact between aspirations is detected and shown; whether it is a contradiction is a member's judgment
const orderedDifferently = (state: State, { a, b }: Pair, queues: readonly Queue[]): readonly Id<string>[] =>
  queues
    .filter(({ project, over, departures }) => {
      if (![a, b].every((one) => countsIn(state, one, project, departures))) return false;
      const first = (one: Held, other: Held) =>
        over.some((targets) => directs(one, targets) && !directs(other, targets));
      return first(a, b) && first(b, a);
    })
    .map(({ project }) => project);

type Met = Pair & Pick<C.Contact, "entities" | "progressions" | "orderedDifferently">;
/** How two aspirations meet, or `null` where they don't. */
// canon:rjpqyc — Contact between aspirations is detected and shown; whether it is a contradiction is a member's judgment
function meeting(state: State, pair: Pair, queues: () => readonly Queue[]): Met | null {
  const { a, b } = pair;
  const entities = a.entities.filter((entity) => b.entities.includes(entity));
  const progressions = a.progressions.filter((progression) => b.progressions.includes(progression));
  const differently = orderedDifferently(state, pair, queues());
  const met = entities.length + progressions.length + differently.length > 0;
  return met ? { ...pair, entities, progressions, orderedDifferently: differently } : null;
}
/** What is worked out once, when it is first asked for. */
const lazily = <T>(work: () => T): (() => T) => {
  let made: { readonly value: T } | null = null;
  return () => {
    made ??= { value: work() };
    return made.value;
  };
};

const shown = (state: State, ctx: CallContext, met: Met): C.Contact => ({
  a: shownOf(state, met.a),
  b: shownOf(state, met.b),
  entities: met.entities,
  progressions: met.progressions,
  orderedDifferently: met.orderedDifferently,
  judged: judgmentsOf(state, met, (act) => seesAct(state, ctx, act)).map((act) => ({
    contradict: act.contradict === true,
    by: act.by,
    at: act.at,
    why: writtenIf(state, act, "why"),
  })),
});
/** Each member's judgment of a pair that stands, the last given first, by those acts alone that are asked for: one that
 *  the call may not see is not there for it, and replaces nothing. */
const judgmentsOf = (state: State, { a, b }: Pair, counts: (act: Act) => boolean) =>
  lastOf(actsOn(state, a.aspiration).filter((act) => act.other === b.aspiration && counts(act))).filter(
    (act) => act.did === "judged",
  );
/** Where a judgment is given: outside any project (`null`) of two that share an entry or a progression, which whoever
 *  sees both can see; of others, in each project by whose questions they meet, whose thinking that is. */
// canon:m3nb22 — A count is a disclosure
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
const judgedIn = (met: Met): readonly (Id<string> | null)[] =>
  met.entities.length + met.progressions.length > 0 ? [null] : met.orderedDifferently;

export async function contactsRun(state: State, ctx: CallContext, args: ArgsOf<"contacts">) {
  const about = args.aspiration === null ? null : aspirationSeen(state, ctx, args.aspiration);
  if (args.aspiration !== null && about === null) return aspirationUnknown(args.aspiration);
  const held = inForce(state, { project: { any: true }, members: "every" }).filter((one) => sees(ctx, one));
  const queues = lazily(() => queuesOf(state, ctx));
  const found: { readonly met: Met; readonly order: readonly number[] }[] = [];
  for (const newer of [...held].reverse())
    for (const older of [...held].reverse()) {
      if (older.n >= newer.n) continue;
      if (about !== null && about.n !== newer.n && about.n !== older.n) continue;
      const met = meeting(state, ordered(newer, older), queues);
      if (met !== null) found.push({ met, order: [NEWEST_FIRST - newer.n, NEWEST_FIRST - older.n] });
    }
  const list = JSON.stringify(["contacts", about?.aspiration ?? null]);
  const asked = { after: args.after, limit: limitOf(args.limit, UNDERSTANDING_PAGE_MAX) };
  const page = pageOf(state, list, asked, found, ({ order }) => order, 2);
  if (!page.ok) return page;
  return accept({ items: page.value.items.map(({ met }) => shown(state, ctx, met)), next: page.value.next });
}

export async function judgeRun(state: State, ctx: CallContext, args: ArgsOf<"judgeContact">) {
  const done = state.transact(ctx, (tx) => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const one = aspirationSeen(state, ctx, args.a);
    if (one === null) return aspirationUnknown(args.a);
    const other = aspirationSeen(state, ctx, args.b);
    if (other === null) return aspirationUnknown(args.b);
    const pair = ordered(one, other);
    // Two of which one is retired meet no more, and none meets itself.
    const inQuestion = one.n !== other.n && one.retired === null && other.retired === null;
    const met = inQuestion ? meeting(state, pair, () => queuesOf(state, ctx)) : null;
    if (met === null) return refuse("no_contact", { items: [pair.a.aspiration, pair.b.aspiration] });
    const why = args.why === null ? null : textOf("why", args.why, TEXT_MAX.reason);
    if (why !== null && !why.ok) return why;
    // A judgment never given needs no taking back.
    const given = judgmentsOf(state, pair, (act) => act.by === ctx.caller).length > 0;
    for (const project of args.contradict !== null || given ? judgedIn(met) : [])
      write(state, tx, ctx, {
        did: args.contradict === null ? "unjudged" : "judged",
        thing: pair.a.aspiration,
        other: pair.b.aspiration,
        project,
        ...(args.contradict === null ? {} : { contradict: args.contradict }),
        texts: { why: why?.value ?? null },
      });
    return accept({ contact: shown(state, ctx, met), ofProject: pair.a.project !== null || pair.b.project !== null });
  });
  if (!done.ok) return done;
  if (done.value.ofProject) await arm(state.given.scheduler);
  return accept({ contact: done.value.contact });
}
