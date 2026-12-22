// Putting a set in force at a level, and taking it out: a member's authored act, pinned to the revision they read.
import { canonicalJson, type Id, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import { sql } from "@civicsmith/kernel-store";
import type {
  Adoption,
  AdoptionAbsent,
  ArgumentsMalformed,
  BiasSetId,
  NotAMember,
  NotAnAdministrator,
  ReasonMissing,
  ReasonOver,
  RevisionNotOffered,
  RevisionNumber,
  RevisionStale,
  RevisionUnknown,
  SetMadeForProject,
  SetUnknown,
} from "../contract.ts";
import { ADOPTION_REASON_MAX } from "./declare.ts";
import { tellFallen } from "./evidence.ts";
import { seenSet, standsAt, wordsOf } from "./held.ts";
import { accept, refuse } from "./outcome.ts";
import { mayAdopt, reasonOf } from "./powers.ts";
import { addEntry } from "./sets.ts";
import { plain } from "./shapes.ts";
import { type BiasState, isMember, positionRefused, runIn } from "./state.ts";
import { ADOPTION } from "./tables.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;
type PositionCode = "project_absent" | "not_a_participant" | "not_joined" | "not_an_owner";

// canon:yez18h — Only a member's authored adoption of an adopted revision puts a lens in force
// canon:w9sxtm — An adoption pins exactly the revision the member read and chose
// canon:8fjfcz — An adoption carries the adopter's own reason, in their words
export async function adoptRun(
  state: BiasState,
  ctx: CallContext,
  args: { readonly set: string; readonly revision: number; readonly project: string | null; readonly reason: string },
): Answer<
  Adoption,
  | ArgumentsMalformed
  | NotAMember
  | SetUnknown
  | PositionCode
  | NotAnAdministrator
  | SetMadeForProject
  | RevisionUnknown
  | RevisionStale
  | RevisionNotOffered
  | ReasonMissing
  | ReasonOver
> {
  const { project, revision } = args;
  if (!Number.isInteger(revision)) return refuse("arguments_malformed");
  if (!isMember(ctx)) return refuse("not_a_member");
  const adopted = state.transact(ctx, (tx) => {
    // canon:m97ce0 — An adoption's reason is at most 2,000 characters
    if (project !== null && positionRefused(state, ctx, project, "joined") === "project_absent")
      return refuse("project_absent");
    const held = seenSet(state, ctx, args.set);
    if (held === null) return refuse("set_unknown");
    const may = mayAdopt(state, ctx, project);
    if (may !== null) return refuse(may);
    if (held.project !== null && held.project !== project) return refuse("set_made_for_project");
    const stands = standsAt(state, held.set, revision);
    const content = stands === null ? null : wordsOf(state, held.set, revision);
    if (stands === null || content === null) return refuse("revision_unknown");
    if (stands === "superseded") return refuse("revision_stale");
    if (stands === "draft" || stands === "retired" || held.state === "retired") return refuse("revision_not_offered");
    const reason = reasonOf(args.reason, ADOPTION_REASON_MAX);
    if (!reason.ok) return reason;
    const at = state.now();
    const level = project ?? "";
    const { source } = content;
    runIn(
      tx,
      sql`INSERT INTO ${ADOPTION} (project, set_id, revision, author, made_at, reason, source) VALUES (${level}, ${held.set}, ${revision}, ${ctx.caller}, ${at}, ${reason.value}, ${source === null ? null : canonicalJson(plain(source))}) ON CONFLICT (project, set_id) DO UPDATE SET revision = excluded.revision, author = excluded.author, made_at = excluded.made_at, reason = excluded.reason, source = excluded.source`,
    );
    addEntry(state, tx, ctx, held.set, { entry: "adopted", project: level, revision, reason: reason.value }, at);
    if (stands === "adopted") tellFallen(state, tx, held.set, level);
    return accept<Adoption>({
      set: held.set,
      project: project as Id<string> | null,
      revision: revision as RevisionNumber,
      pins: stands === "adopted" ? "in_force" : "proposed",
      by: ctx.caller,
      at,
      reason: reason.value,
      source,
    });
  });
  if (adopted.ok) await arm(state.scheduler);
  return adopted;
}

// canon:bczhmt — Whoever may adopt a set for the team or a project changes its adopted words, retires it, or takes its adoption back, with a reason
export async function withdrawRun(
  state: BiasState,
  ctx: CallContext,
  args: { readonly set: string; readonly project: string | null; readonly reason: string },
): Answer<
  { readonly set: BiasSetId; readonly project: Id<string> | null },
  | ArgumentsMalformed
  | NotAMember
  | SetUnknown
  | PositionCode
  | NotAnAdministrator
  | AdoptionAbsent
  | ReasonMissing
  | ReasonOver
> {
  const { project } = args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const withdrawn = state.transact(ctx, (tx) => {
    const held = seenSet(state, ctx, args.set);
    if (held === null) return refuse("set_unknown");
    const may = mayAdopt(state, ctx, project);
    if (may !== null) return refuse(may);
    const level = project ?? "";
    const reason = reasonOf(args.reason, ADOPTION_REASON_MAX);
    const [row] = runIn(
      tx,
      sql`DELETE FROM ${ADOPTION} WHERE set_id = ${held.set} AND project = ${level} RETURNING revision`,
    );
    if (row === undefined) return refuse("adoption_absent");
    if (!reason.ok) return reason;
    const revision = Number(row.revision);
    const entry = { entry: "adoption_withdrawn", project: level, revision, reason: reason.value } as const;
    addEntry(state, tx, ctx, held.set, entry, state.now());
    return accept({ set: held.set, project: project as Id<string> | null });
  });
  if (withdrawn.ok) await arm(state.scheduler);
  return withdrawn;
}
