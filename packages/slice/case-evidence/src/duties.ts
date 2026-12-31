// A cited duty as it fell due, as a case of one project has it for a call. What only something not open to all the project
// takes away, or gives another day, stays as the project's own papers have it, whoever asks, since the case says besides that a record not shown
// is in conflict with it (`slice/case-checks`). Every reader of one for a case asks here.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { dutyEnded, type OccurrenceRead, occurrenceAt, type SourceEnded } from "@civicsmith/substrate-obligations";
import type * as C from "../contract.ts";
import type { State } from "./state.ts";
import { json } from "./values.ts";

type Asked = Parameters<typeof occurrenceAt>[2];
type Refused = Extract<Awaited<ReturnType<typeof occurrenceAt>>, { readonly ok: false }>;

/** The end of the duty's law or order, where a sight has no such duty because that came before the day that set it
 *  running; else `null`. */
// canon:xpbt1b — What would fall due after its source ended is no longer owed
function endedFirst({ given }: State, sight: CallContext, asked: Asked, refused: Refused): SourceEnded | null {
  const answered = "notOwed" in refused ? refused.notOwed?.sourceInForce : undefined;
  if (answered === undefined || !("answer" in answered)) return null;
  const { answer, reason } = answered.answer;
  if (answer !== "not_in_force" || !("excludedBy" in reason) || reason.excludedBy !== "end") return null;
  return dutyEnded(given.obligations, sight, asked.obligation, asked.asOf.slice(0, 10));
}

/** The sight of a project itself, which is no caller's. It stays the scheduler's call, since of a text kept inside the team
 *  only that call and a member's own are told of the sections, and so of when the law behind such a duty ended. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
const ownSight = ({ given }: State, project: Id<string>): CallContext =>
  ({
    ...given.whole(),
    sight: { projects: [project], skeleton: [], administers: false },
  }) as unknown as CallContext;
/** Whether a call sees all that a project does, so that whatever it has otherwise comes of something the project hasn't. The
 *  assistant doesn't, from whom a team may keep what is a project's. */
const seesAllOf = ({ class: is, sight: { projects } }: CallContext, project: Id<string>): boolean =>
  is !== "assistant" && (projects === "all" || projects.includes(project));
const daysOf = ({ occurrence: { derivation } }: OccurrenceRead): string =>
  json([derivation.triggerDate, derivation.dueDate]);

/** | The call has | The project's own papers have the duty, and the call sees all they do | Else |
 *  |---|---|---|
 *  | the duty, set running and due on the same days | the call's | the call's |
 *  | it by another day | the project's, told otherwise (`apart`) | the call's |
 *  | none, for its law wasn't in force that day | the project's, told otherwise | the project's, or none where that has none |
 *  | none, since nothing set it running that day, as an event called off | the project's, told otherwise | none |
 *  | none, by an amount outside its limits, or it can't be read | the call's refusal | the call's refusal | */
// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:gswtca — An obligation may state limits for an amount, and then only an event within them sets it running
export async function dutyIn(
  state: State,
  ctx: CallContext,
  project: Id<string>,
  asked: Asked,
): Promise<Awaited<ReturnType<typeof C.dutyBehind>>> {
  const { obligations } = state.given;
  const read = await occurrenceAt(obligations, ctx, asked);
  const ended = read.ok ? null : endedFirst(state, ctx, asked, read);
  const isAll = seesAllOf(ctx, project);
  const isNotOwed = !read.ok && "notOwed" in read && read.notOwed !== undefined;
  const isNone = !read.ok && read.code === "occurrence_unknown" && !("outside" in read && read.outside !== undefined);
  if (read.ok ? !isAll : !isNone || !(isAll || isNotOwed)) return { read, ended, apart: false };
  const own = await occurrenceAt(obligations, ownSight(state, project), asked);
  if (!own.ok || (read.ok && daysOf(own.value) === daysOf(read.value))) return { read, ended, apart: false };
  return { read: own, ended, apart: true };
}
