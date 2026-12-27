// Asking a project's owners to sign a draft's case: the act, the read of one, and which askings stand (the table in `state.ts`).
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import { type CaseDraftId, type DraftHeld, draftReached } from "@civicsmith/slice-case-drafts";
import type { DraftAsked } from "../contract.ts";
import { isSession, positionIn } from "./door.ts";
import { endAskings } from "./signings.ts";
import { runIn, type State } from "./state.ts";
import { ASKING } from "./tables.ts";
import { accept, refuse } from "./values.ts";

export type Asking = {
  readonly project: Id<string>;
  readonly place: number;
  readonly draft: CaseDraftId;
  readonly by: Actor;
  readonly at: Instant;
};
const askingOf = (row: Row): Asking =>
  ({
    project: String(row.project),
    place: Number(row.place),
    draft: String(row.draft),
    by: String(row.by_actor),
    at: String(row.at),
  }) as unknown as Asking;
/** Every asking of a project that hasn't ended, the first first. */
const unended = (state: State, project: Id<string>): readonly Asking[] =>
  state
    .rows(project, sql`SELECT * FROM ${ASKING} WHERE project = ${project} AND ended_at IS NULL ORDER BY place`)
    .map(askingOf);
/** The asking of a draft that hasn't ended: one at most. */
const unendedOf = (state: State, project: Id<string>, draft: CaseDraftId): Asking | undefined =>
  unended(state, project).find((one) => one.draft === draft);
/** What a caller is told of a draft's asking. */
const told = (draft: CaseDraftId, asked: Asking | undefined): DraftAsked => ({
  draft,
  asked: asked === undefined ? null : { by: asked.by, at: asked.at },
});

/** Why nobody can be asked to sign a draft as it stands, or `null`. */
const closedBy = ({ stands, aside }: DraftHeld): "draft_published" | "draft_aside" | null =>
  stands.as === "published" ? "draft_published" : aside ? "draft_aside" : null;
/** Every asking that stands for a caller who has joined the project, with its draft. */
export const askingsFor = (
  state: State,
  ctx: CallContext,
  project: Id<string>,
): readonly { readonly asking: Asking; readonly draft: DraftHeld }[] =>
  unended(state, project).flatMap((asking) => {
    const draft = draftReached(state.given.caseDrafts, ctx, project, asking.draft);
    return draft.ok && closedBy(draft.value) === null ? [{ asking, draft: draft.value }] : [];
  });

// canon:cg6zej — Publication ceremony
export async function askToSignRun(
  state: State,
  ctx: CallContext,
  args: { readonly project: string; readonly draft: string; readonly ask: boolean },
) {
  if (!isSession(ctx)) return refuse("not_a_session");
  if (positionIn(state, ctx, args.project) === null) return refuse("draft_unknown");
  const reached = draftReached(state.given.caseDrafts, ctx, args.project, args.draft);
  if (!reached.ok) return reached;
  if (!state.given.contribute(ctx)) return refuse("capability_missing");
  const closed = closedBy(reached.value);
  if (closed !== null) return refuse(closed);
  const { project, draft } = reached.value;
  const standing = () => unendedOf(state, project, draft);
  if (args.ask !== (standing() !== undefined))
    state.transact(project, ctx, (tx) => {
      const at = state.instant();
      if (!args.ask) endAskings(tx, { project, draft }, at);
      else {
        const [last] = runIn(tx, sql`SELECT max(place) AS last FROM ${ASKING} WHERE project = ${project}`);
        const place = Number(last?.last ?? 0) + 1;
        runIn(
          tx,
          sql`INSERT INTO ${ASKING} (project, place, draft, by_actor, at) VALUES (${project}, ${place}, ${draft}, ${ctx.caller}, ${at})`,
        );
      }
      return accept(true);
    });
  return accept(told(draft, standing()));
}

/** Whether a draft's owners are asked now; of one set aside or published it says that nobody asks, as the items do. */
// canon:cg6zej — Publication ceremony
export async function askedToSignRun(
  state: State,
  ctx: CallContext,
  args: { readonly project: string; readonly draft: string },
) {
  if (!isSession(ctx)) return refuse("not_a_session");
  if (positionIn(state, ctx, args.project) === null) return refuse("draft_unknown");
  const reached = draftReached(state.given.caseDrafts, ctx, args.project, args.draft);
  if (!reached.ok) return reached;
  const { project, draft } = reached.value;
  return accept(told(draft, closedBy(reached.value) === null ? unendedOf(state, project, draft) : undefined));
}
