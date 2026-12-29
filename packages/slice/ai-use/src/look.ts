// Choosing an account for what nobody asked for: an AI's looking by itself through a document limited to some projects,
// for what bears on another project's question. It is paid as its holder's own work on it would be, and counted as
// nobody's.
import type { ProjectId } from "@civicsmith/kernel-authority";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Actor } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { barred, benchOf, decide, hold, isRoom, mayPayFor, ready, type Work, wakeFor } from "./choose.ts";
import { accept, refuse } from "./outcome.ts";
import { said, whole } from "./shapes.ts";
import { placeOf } from "./standing.ts";
import type { UseState } from "./state.ts";
import { ID_MAX, LOOK } from "./words.ts";

type LookAsked = Parameters<C.AccountsForWork["chooseToLook"]>[1];

/** The project as whose work a look is judged: of those the document is limited to and its holder has joined, the first
 *  that has an account of its own turned on; else the first of them; `null` where they have joined none. */
// canon:fhxaxx — The paying account is the project's if it has one, else the member's own, else the team's
function workedIn(state: UseState, work: Work, holder: Actor, limitedTo: readonly ProjectId[]): ProjectId | null {
  const joined = limitedTo.filter((project) => placeOf(state, project, holder).ok);
  const pays = (project: ProjectId): boolean =>
    mayPayFor(state, { ...work, project }).some(
      ({ line: { owner, on } }) => on && owner.kind === "project" && owner.project === project,
    );
  return joined.find(pays) ?? joined[0] ?? null;
}

// canon:htd9m6 — An AI looks by itself through material limited to some projects for what bears on another project's question, and tells only its holder
// canon:fxg4qc — Every AI run starts at a member's act, with four exceptions
// canon:c93069 — A project's "no AI" covers what is its own; material it shares follows the team's setting
export async function chooseToLook(
  state: UseState,
  ctx: CallContext,
  { holder, projects, act, room, reads }: LookAsked,
): Promise<Outcome<C.Chosen, C.ChooseCode, C.ChooseDetail>> {
  const limitedTo = [...new Set(projects)].sort();
  if (
    limitedTo.length === 0 ||
    ![holder, act, ...limitedTo].every((id) => said(ID_MAX)(id) !== undefined) ||
    !isRoom(room) ||
    whole(0)(reads) === undefined
  )
    return refuse("arguments_malformed", {});
  // No member's call starts one, its holder's own among them.
  if (ctx.class !== "scheduler") return refuse("member_not_served", {});
  const waited = await ready(state, ctx, { project: null, member: holder });
  const upTo = { tokens: room.tokens, calls: room.calls };
  const paid = { member: holder, answers: holder, act, part: "check", use: LOOK, unattended: true } as const;
  const none: Work = { ...paid, project: null, room: upTo, reads, limitedTo };
  const work: Work = { ...none, project: workedIn(state, none, holder, limitedTo) };
  const refused = barred(state, ctx, work, waited);
  if (refused !== null) return refused;
  const bench = benchOf(state, waited.days);
  // Nobody is there to agree to another payer, so it waits at a limit.
  const decided = decide(bench, work, { agreed: [], instead: null });
  if (!decided.ok) return decided;
  const chosen = hold(bench, ctx, work, decided, decided.movedFrom);
  await wakeFor(state, work.project, chosen.payer);
  return accept(chosen);
}
