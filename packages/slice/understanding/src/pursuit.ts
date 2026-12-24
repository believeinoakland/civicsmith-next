// What pursuing an aspiration left: what was done on it here, with its goals, the objectives that serve them and what
// their projects decided; and what the packages that keep requests and measurements tell of it.
import type { PositionCode } from "@civicsmith/kernel-authority";
import { canonicalJson, type Id, type Instant, instantAt, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { aspirationSeen, keepPursued } from "./aspirations.ts";
import { linksOf } from "./goals.ts";
import type { ActRefused } from "./hypotheses.ts";
import { TEXT_MAX, UNDERSTANDING_PAGE_MAX } from "./limits.ts";
import { findingRead, keyOf } from "./noticed.ts";
import { type Answer, accept, refuse } from "./outcome.ts";
import { pageOf, readAfter } from "./positions.ts";
import { Eyes } from "./sight.ts";
import { actRefused, positionRefused, runIn, type UnderstandingState } from "./state.ts";
import { DECISION, GOAL, GOAL_ACT, LINK, PURSUED } from "./tables.ts";
import { bit, compared, limitOf, plain, textOrNull } from "./values.ts";
import { wordingOf, written, writtenOrNone } from "./wording.ts";

// canon:3dvba9 — Retiring an aspiration states what it taught; a dead end carries the member's note
export async function deadEndRun(
  state: UnderstandingState,
  ctx: CallContext,
  args: { readonly aspiration: string; readonly project: string | null; readonly note: C.Wording },
): Answer<
  { readonly entry: C.PursuitEntry },
  ActRefused | PositionCode | C.AspirationUnknown | C.NotYourAspiration | C.TextMalformed
> {
  return state.transact(ctx, (tx): Awaited<ReturnType<typeof deadEndRun>> => {
    const { project } = args;
    const refused = actRefused(state, ctx) ?? positionRefused(state, ctx, project);
    if (refused !== null) return refuse(refused);
    const row = aspirationSeen(new Eyes(state, ctx), args.aspiration);
    if (row === null) return refuse("aspiration_unknown");
    if (row.scope === "member" && row.member !== ctx.caller) return refuse("not_your_aspiration");
    const note = wordingOf(args.note, TEXT_MAX.reason);
    if (note === null) return refuse("text_malformed");
    const aspiration = String(row.aspiration);
    const act = keepPursued(state, tx, ctx, { aspiration, project, did: "dead_end", words: [["note", note]] });
    const [kept] = runIn(tx, sql`SELECT * FROM ${PURSUED} WHERE act = ${act}`);
    if (kept === undefined) throw new TypeError("understanding: a dead end just written is not held");
    return accept({ entry: pursuedOf(state, kept) });
  });
}

const base = (row: Row) => ({
  at: String(row.at) as Instant,
  by: String(row.by_actor) as Actor,
  project: textOrNull<Id<string>>(row.project),
});
function pursuedOf(state: UnderstandingState, row: Row): C.PursuitEntry {
  const what = String(row.did) as "declared" | "revised" | "retired" | "dead_end";
  if (what === "dead_end") return { ...base(row), what, note: written(state, row.act, "note") };
  const said = written(state, row.act, what === "retired" ? "taught" : "statement");
  return { ...base(row), what, said, why: writtenOrNone(state, row.act, "why") };
}

const DECIDED = {
  adopted: "finding_adopted",
  deferred: "finding_deferred",
  set_aside: "finding_set_aside",
} as const;
/** Every entry kept here that the call may see whole; any other is left out unsaid. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
// canon:z0917b — Pursuit record
function kept(
  eyes: Eyes,
  aspiration: string,
): { readonly entries: readonly C.PursuitEntry[]; readonly projects: readonly Id<string>[] } {
  const { state } = eyes;
  const entries: C.PursuitEntry[] = [];
  for (const row of state.rows(sql`SELECT * FROM ${PURSUED} WHERE aspiration = ${aspiration}`)) {
    const project = textOrNull(row.project);
    if (row.did === "dead_end" && project !== null && !eyes.reads(project)) continue;
    entries.push(pursuedOf(state, row));
  }
  const serving = new Set<Id<string>>();
  for (const { goal } of state.rows(sql`SELECT goal FROM ${GOAL} WHERE under = ${aspiration}`)) {
    const of = String(goal);
    for (const row of state.rows(sql`SELECT * FROM ${GOAL_ACT} WHERE goal = ${of} AND did <> 'revised'`))
      entries.push({
        ...base({ ...row, project: null }),
        what: row.did === "closed" ? "goal_closed" : "goal_opened",
        goal: of as C.GoalId,
      });
    for (const row of state.rows(sql`SELECT * FROM ${LINK} WHERE goal = ${of}`))
      if (eyes.learnsOf(String(row.project)))
        entries.push({
          ...base(row),
          what: bit(row.serves) ? "objective_linked" : "objective_unlinked",
          goal: of as C.GoalId,
        });
    for (const { project } of linksOf(state, of)) serving.add(String(project) as Id<string>);
  }
  for (const project of serving) {
    if (!eyes.reads(project)) continue;
    for (const row of state.rows(sql`SELECT * FROM ${DECISION} WHERE project = ${project} AND did <> 'asked'`))
      entries.push({
        ...base(row),
        what: DECIDED[String(row.did) as keyof typeof DECIDED],
        finding: keyOf(state, findingRead(row.finding)),
      });
  }
  return { entries, projects: [...serving].filter((project) => eyes.learnsOf(project)).sort() };
}

type Order = readonly [string, string];
const orderOf = (entry: C.PursuitEntry): Order => [entry.at, sha256(canonicalJson(plain(entry))).slice(0, 16)];
const inOrder = ([a, x]: Order, [b, y]: Order): number => Date.parse(b) - Date.parse(a) || compared(x, y);

// canon:7wj7d7 — An aspiration keeps a pursuit record, dead ends included, that survives its retirement
export async function pursuitRun(
  state: UnderstandingState,
  ctx: CallContext,
  args: { readonly aspiration: string; readonly after: string | null; readonly limit: number },
): Answer<
  C.UnderstandingPage<C.PursuitEntry> & { readonly unread: readonly string[] },
  C.AspirationUnknown | C.PositionMalformed
> {
  const eyes = new Eyes(state, ctx);
  const row = aspirationSeen(eyes, args.aspiration);
  if (row === null) return refuse("aspiration_unknown");
  const aspiration = String(row.aspiration) as C.AspirationId;
  const list = ["pursuit", aspiration];
  const from = readAfter<Order>(state, list, args.after);
  if (!from.ok) return from;
  const most = limitOf(args.limit, UNDERSTANDING_PAGE_MAX);
  const { entries, projects } = kept(eyes, aspiration);
  // The instant after the position's own, since several entries may bear that one.
  const before = from.value === null ? null : instantAt(Date.parse(from.value[0]) + 1, "millisecond");
  const all: C.PursuitEntry[] = [...entries];
  const unread: string[] = [];
  for (const [name, source] of state.pursuits) {
    const told = await source(ctx, { aspiration, projects, before, limit: most + 1 });
    if (told === null) unread.push(name);
    else all.push(...told);
  }
  const rest = all
    .filter((entry) => from.value === null || inOrder(orderOf(entry), from.value) > 0)
    .sort((a, b) => inOrder(orderOf(a), orderOf(b)));
  const page = await pageOf(
    state,
    list,
    rest,
    most,
    (entry) => plain(orderOf(entry)),
    (entry) => entry,
  );
  return accept({ ...page, unread });
}
