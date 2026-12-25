// Setting something noticed aside, for one project: an authored decision with its reason, which is never undone but by
// another. Nothing of a member's own quiet is touched here.
import type { Id } from "@civicsmith/kernel-grammar";
import { type ItemId, judgeSetAside, type ReadItem } from "@civicsmith/kernel-notice";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { kindIn, notFound } from "./quiet.ts";
import { caseNamed, type Mine, mineOf, quietOf, readProducers, standingAside } from "./reading.ts";
import { addTo, isIn, isSession, type State } from "./state.ts";
import { ASIDE, ASIDE_ITEM, ASIDE_OVER } from "./tables.ts";
import { accept, lineOf, refuse } from "./values.ts";

export const TEXT_MAX: typeof C.FEED_TEXT_MAX = 2000;

/** Why the caller may not decide for a project, or `null`. */
async function decidesFor(state: State, ctx: CallContext, project: string) {
  if (!isSession(ctx)) return refuse("not_a_session");
  if ((await caseNamed(state, ctx, project))?.kind !== "project") return refuse("case_unknown");
  if (!state.given.contribute(ctx)) return refuse("capability_missing");
  return isIn(state, ctx, project) ? null : refuse("not_joined");
}
/** The caller may have lost it while the items were read, so it is asked again in the commit. */
const decidesStill = (state: State, ctx: CallContext, project: string) =>
  !state.given.contribute(ctx) ? refuse("capability_missing") : isIn(state, ctx, project) ? null : refuse("not_joined");

type Decided = {
  readonly item: string;
  readonly kind: string;
  readonly subject: { readonly kind: string; readonly id: string };
};
function decide(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  what: { readonly project: string; readonly did: C.SetAsideAs | "taken_back"; readonly reason: string },
  { item, kind, subject }: Decided,
): string {
  const decision = state.drawn();
  const { project, did, reason } = what;
  addTo(tx, ASIDE, { decision, project, did, reason, by_actor: ctx.caller, at: state.instant() });
  addTo(tx, ASIDE_ITEM, { decision, item, kind, subject_kind: subject.kind, subject: subject.id });
  return decision;
}
/** Keeps what an item held as it was decided, each thing once. */
function over(tx: Transaction, decision: string, { instances, basis }: ReadItem): void {
  const held = new Map(
    [
      ...instances.map((ref) => ({ part: "instance", kind: ref.kind, id: ref.id })),
      ...basis.rests.map((ref) => ({ part: "rests", kind: ref.kind, id: ref.id })),
    ].map((one) => [`${one.part} ${one.kind} ${one.id}`, one]),
  );
  for (const one of held.values()) addTo(tx, ASIDE_OVER, { decision, ...one });
}

/** Why a project may not set one of the caller's items aside, or `null`. */
function notAside({ item, homes }: Mine, project: string) {
  const projects = homes.cases.filter(({ kind }) => kind === "project").map(({ id }) => id);
  const judged = judgeSetAside(item, projects);
  if (!judged.ok) return judged;
  return projects.some((id) => id === project) ? null : refuse("not_under_project");
}

export async function setItemsAsideRun(
  state: State,
  ctx: CallContext,
  args: { readonly project: string; readonly items: readonly string[]; readonly as: string; readonly reason: string },
) {
  const refused = await decidesFor(state, ctx, args.project);
  if (refused !== null) return refused;
  const reason = lineOf(args.reason, TEXT_MAX);
  if (reason === null) return refuse("text_malformed");
  const asked = [...new Set(args.items)];
  const kinds = new Set(asked.map(kindIn));
  const [only] = kinds;
  const read = await readProducers(state, ctx, kinds.size === 1 ? (only ?? null) : null);
  const named = new Set(asked);
  const mine = await mineOf(
    state,
    ctx,
    read.items.filter(({ id }) => named.has(id)),
    quietOf(state, ctx),
  );
  const held = new Map(mine.map((one) => [String(one.item.id), one]));
  const project = args.project as Id<string>;
  const as = args.as as C.SetAsideAs;
  return state.transact(ctx, (tx) => {
    const lost = decidesStill(state, ctx, project);
    if (lost !== null) return lost;
    return accept(
      asked.map((id) => {
        const one = held.get(id);
        if (one === undefined) return { item: id as Id<string>, outcome: notFound(state, read, id) };
        const why = notAside(one, project);
        if (why !== null) return { item: id as Id<string>, outcome: why };
        const { item } = one;
        const decided = { item: item.id, kind: item.kind.name, subject: item.subject };
        over(tx, decide(state, tx, ctx, { project, did: as, reason }, decided), item);
        return { item: id as Id<string>, outcome: accept({ project, as }) };
      }),
    );
  });
}

export async function takeBackRun(
  state: State,
  ctx: CallContext,
  args: { readonly project: string; readonly item: string; readonly reason: string },
) {
  const refused = await decidesFor(state, ctx, args.project);
  if (refused !== null) return refused;
  const reason = lineOf(args.reason, TEXT_MAX);
  if (reason === null) return refuse("text_malformed");
  return state.transact(ctx, (tx) => {
    const lost = decidesStill(state, ctx, args.project);
    if (lost !== null) return lost;
    const standing = standingAside(state, args.project, args.item);
    const [held] = standing === null ? [] : state.rows(sql`SELECT * FROM ${ASIDE_ITEM} WHERE decision = ${standing}`);
    if (held === undefined) return refuse("item_unknown");
    const { item, kind, subject_kind, subject } = held;
    const what = { project: args.project, did: "taken_back", reason } as const;
    decide(state, tx, ctx, what, {
      item: String(item),
      kind: String(kind),
      subject: { kind: String(subject_kind), id: String(subject) },
    });
    return accept({ item: String(item) as ItemId });
  });
}
