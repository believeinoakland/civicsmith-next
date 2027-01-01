// Asking for work on office acts: one document and the acts that a member named, judged as they see them and as a run
// that does the work would, and handed to the member's route. Nothing is written here, and nothing is looked for that the
// member didn't name.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode, OffendingItems } from "@civicsmith/kernel-ops";
import { askForWork, type RouteAbsent, type WorkRequestId } from "@civicsmith/kernel-work";
import type { DocumentId, DocumentNotInUse } from "@civicsmith/substrate-entities";
import { eventKnownAs, eventOf } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { notInUse } from "./citing.ts";
import { OFFICE_ACTS_WORK_KIND, parseAskFor } from "./declare.ts";
import { accept, refuse } from "./outcome.ts";
import { keepsSome } from "./reading.ts";
import { actAsked, canonical } from "./shapes.ts";
import { ActsState, isMember, seesProject } from "./state.ts";
import { actsThere } from "./there.ts";

/** The most acts that one request names. */
// canon:25zm7h — Extraction of facts is targeted, never a sweep of every reading
const ASKED_OF_MAX = 20;

/** The acts asked of, or `null` where one is malformed or none is given. */
function actsFrom(given: readonly unknown[]): readonly C.ActAsked[] | null {
  const acts = given.map(actAsked).filter((one) => one !== null);
  return acts.length === 0 || acts.length < given.length ? null : acts;
}

const isTooMany = (acts: readonly C.ActAsked[]): boolean =>
  acts.length > ASKED_OF_MAX || new Set(acts.map(canonical)).size < acts.length;

/** The call with the sight of a run over that project, or over the team's record alone, and never more than its own. */
// canon:4d7cme — A run names its context: a question, a project, or the team's record alone
const asRun = (ctx: CallContext, project: string | null): CallContext => {
  const { keptAway } = ctx.sight;
  const projects = project !== null && seesProject(ctx, project) ? [project] : [];
  const sight = { projects, skeleton: [], administers: false, ...(keptAway !== undefined && { keptAway }) };
  return { ...ctx, sight } as unknown as CallContext;
};

/** The acts as the run is answered them, each event by the id that it knows it by: its AI is handed what was asked beside
 *  what its tools answer, and proposes of an act by that. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function asAnswered(state: ActsState, run: CallContext, acts: readonly C.ActAsked[]): readonly C.ActAsked[] {
  const { time } = state.given;
  const named = acts.map((act): C.ActAsked => {
    const event = "event" in act ? eventOf(time, run, act.event) : null;
    return event?.ok && "event" in act ? { ...act, event: eventKnownAs(time, run, event.value.id) } : act;
  });
  return [...new Map(named.map((act) => [canonical(act), act])).values()];
}

/** Why an act isn't there for the call, or `null` where every one is. */
async function actsMissing(state: ActsState, ctx: CallContext, acts: readonly C.ActAsked[]) {
  const there = actsThere(state, ctx);
  for (const act of acts) {
    const found = await there(act);
    if (typeof found === "string") return found;
  }
  return null;
}

type NamedRefused = C.DocumentUnknown | DocumentNotInUse | C.KeptFromAssistant | C.ActUnknown | C.ActUnread;

/** Whether all that was named is there for the call, may be read by the assistant, and is there for the run too: else its
 *  AI would be paid for work on what it never sees. No answer names which act it is of. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
async function named(
  state: ActsState,
  ctx: CallContext,
  project: string | null,
  { document, acts }: C.OfficeActsWork,
): Promise<Outcome<true, NamedRefused | C.OutOfReach, OffendingItems>> {
  if (state.document(ctx, document) === null) return refuse("document_unknown");
  const held = notInUse(state, ctx, document);
  if (held !== null) return held;
  if (keepsSome(state, ctx, document)) return refuse("kept_from_assistant");
  const missing = await actsMissing(state, ctx, acts);
  if (missing !== null) return refuse(missing);
  const run = asRun(ctx, project);
  if (state.document(run, document) === null) return refuse("out_of_reach");
  const unreached = await actsMissing(state, run, acts);
  return unreached === null ? accept(true) : refuse(unreached === "act_unread" ? unreached : "out_of_reach");
}

// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export async function askForRun(
  state: ActsState,
  ctx: CallContext,
  given: unknown,
): Promise<
  Outcome<
    { readonly request: WorkRequestId },
    | ("arguments_malformed" | C.NotAMember | C.TooMany | C.ProjectUnknown)
    | (NamedRefused | C.OutOfReach | RouteAbsent | ForeignCode),
    OffendingItems
  >
> {
  const args = parseAskFor(given);
  if (!args.ok) return args;
  const { project, document } = args.value;
  const acts = actsFrom(args.value.acts);
  if (acts === null) return refuse("arguments_malformed");
  if (!isMember(ctx)) return refuse("not_a_member");
  if (isTooMany(acts)) {
    const facts = [
      { name: "size", value: acts.length },
      { name: "bound", value: ASKED_OF_MAX },
    ];
    return refuse("too_many", { facts });
  }
  if (project !== null && !seesProject(ctx, project)) return refuse("project_unknown");
  const work: C.OfficeActsWork = { document: document as DocumentId, acts };
  const judged = await named(state, ctx, project, work);
  if (!judged.ok) return judged;
  const kept = { ...work, acts: asAnswered(state, asRun(ctx, project), acts) };
  const asked = await askForWork(state.given.work, ctx, OFFICE_ACTS_WORK_KIND, kept, project as Id<string> | null);
  if (asked.ok) return accept({ request: asked.value.request });
  if (asked.code === "kind_not_asked") throw new TypeError("office-acts: its own kind of work isn't bound");
  return refuse(asked.code);
}

export async function officeActsWorkStands(
  handle: C.OfficeActs,
  ctx: CallContext,
  project: Id<string> | null,
  ask: unknown,
): Promise<boolean> {
  const state = ActsState.of(handle).serve();
  const args = parseAskFor(typeof ask === "object" && ask !== null ? { ...ask, project } : ask);
  const acts = args.ok ? actsFrom(args.value.acts) : null;
  if (!args.ok || acts === null || isTooMany(acts)) return false;
  return (await named(state, ctx, project, { document: args.value.document as DocumentId, acts })).ok;
}
