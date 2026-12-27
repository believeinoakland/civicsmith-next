// Who may act: the one place that says what a caller is to a project and to a prepared case (rule: who may act).
import type { NotAnOwner, NotASession } from "@civicsmith/kernel-authority";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldStateOf, type PreparationUnknown } from "@civicsmith/slice-case-preparation";
import type { State } from "./state.ts";
import { accept, refuse } from "./values.ts";

export const isSession = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null && !ctx.away;

/** What the caller is to a project they have joined, or `null`: to everyone else it is as one that isn't there. */
export function positionIn(state: State, ctx: CallContext, project: string): "owner" | "joined" | null {
  const position = state.given.position(ctx, project as Id<string>);
  return position === "owner" || position === "joined" ? position : null;
}

export type Named = { readonly project: Id<string>; readonly preparation: Id<string> };
/** Takes what a call names, and answers it to an owner of the project in their own session, or refuses. */
export function doorFor(
  state: State,
  ctx: CallContext,
  asked: { readonly project: string; readonly preparation: string },
): Outcome<Named, NotASession | PreparationUnknown | NotAnOwner> {
  if (!isSession(ctx)) return refuse("not_a_session");
  const named = { project: asked.project as Id<string>, preparation: asked.preparation as Id<string> };
  const position = positionIn(state, ctx, named.project);
  if (position === null || heldStateOf(state.given.preparing, named.project, named.preparation) === null)
    return refuse("preparation_unknown");
  return position === "owner" ? accept(named) : refuse("not_an_owner");
}
