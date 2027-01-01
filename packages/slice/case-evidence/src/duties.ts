// A cited duty as it fell due, as a case of one project has it for a call. What only something not open to all the project
// takes away, or gives another day, stays as the project's own papers have it, whoever asks, since the case says besides that a record not shown
// is in conflict with it (`slice/case-checks`). Every reader of one for a case asks here.
import { compare } from "@civicsmith/found-civil-time";
import { gradeOf } from "@civicsmith/intake-capture";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { normOf } from "@civicsmith/substrate-norms";
import {
  dutyEnded,
  type OccurrenceRead,
  obligationOf,
  occurrenceAt,
  type SourceEnded,
} from "@civicsmith/substrate-obligations";
import { eventListed, isDayUnfound } from "@civicsmith/substrate-time";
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
export const ownSight = ({ given }: State, project: Id<string>): CallContext =>
  ({
    ...given.whole(),
    sight: { projects: [project], skeleton: [], administers: false },
  }) as unknown as CallContext;
/** Whether a call sees all that a project does, so that whatever it has otherwise comes of something the project hasn't. The
 *  assistant doesn't, from whom a team may keep what is a project's. */
export const seesAllOf = ({ class: is, sight: { projects } }: CallContext, project: Id<string>): boolean =>
  is !== "assistant" && (projects === "all" || projects.includes(project));
type Day = OccurrenceRead["occurrence"]["derivation"]["triggerDate"];
/** Whether the project's own papers give a day that can't be so where the call's is: a day that lies wholly before or after
 *  it, or none. One less exact, or an hour of that very day, tells nothing otherwise, nor does any where they give none. */
// canon:25jh66 — Comparison is three-valued: before, after or undetermined
function isAnother(own: Day, other: Day): boolean {
  if (own === null || other === null) return own !== null;
  const order = compare(own as never, other as never);
  return order === "before" || order === "after";
}
/** Whether the day of the event that set a duty running is one that no paper was found to give, to the sight that has it so. */
// canon:8ghvb1 — Undetermined is a first-class answer
function isUngiven({ given }: State, sight: CallContext, { occurrence: { trigger } }: OccurrenceRead): boolean {
  const event = trigger.kind === "event" ? eventListed(given.time, sight, trigger.ref as Id<string>) : null;
  return event !== null && isDayUnfound(given.time, sight, event);
}
type Seen = { readonly sight: CallContext; readonly as: OccurrenceRead };
/** The same of what set a duty running and of when it was due, which follows from that where only that isn't alike. Nothing
 *  is told otherwise by a day that no paper was found to give, nor of one, since the case gives none such: the event's own,
 *  whatever the duty is due by, and the day it is due. */
// canon:8ghvb1 — Undetermined is a first-class answer
function isApart(state: State, own: Seen, other: Seen): boolean {
  if ([own, other].some(({ sight, as }) => isUngiven(state, sight, as))) return false;
  const [mine, its] = [own.as.occurrence.derivation, other.as.occurrence.derivation];
  if (isAnother(mine.triggerDate, its.triggerDate)) return true;
  if ([own, other].some(({ as }) => as.occurrence.isDueUnfound === true)) return false;
  const isSet = json(mine.triggerDate) === json(its.triggerDate);
  return isAnother(mine.dueDate, its.dueDate) && (isSet || its.dueDate !== null);
}
/** A duty as the call has it, with its days and the papers that show them as the project's own papers have these: another
 *  paper that gives the same day, or a more exact one, is none that the case rests on, and keeps no owner from it. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
const asOwn = (
  read: OccurrenceRead,
  { trigger, source, occurrence: { trigger: by, due, isDueUnfound, derivation } }: OccurrenceRead,
): OccurrenceRead => {
  const { triggerDate, dueDate } = derivation;
  const { isDueUnfound: _, ...occurrence } = read.occurrence;
  const its = { ...occurrence.derivation, triggerDate, dueDate };
  const dated = { trigger: by, due, ...(isDueUnfound === true ? { isDueUnfound } : {}), derivation: its };
  return { ...read, trigger, source, occurrence: { ...occurrence, ...dated } };
};

/** What the law behind a duty is held in, as the project's own papers have it. The sight of a project is no member's, so that
 *  sight is told no passage of a whole text kept inside the team: these are told as the call reads them, where the project
 *  sees their papers. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
function sourceIn(
  { given }: State,
  ctx: CallContext,
  sight: CallContext,
  { obligation, asOf, source }: OccurrenceRead,
): OccurrenceRead["source"] {
  const held = source.passages.length > 0 ? null : obligationOf(given.obligations, ctx, obligation, asOf.slice(0, 10));
  const by = held?.ok ? held.value.fields.source : null;
  if (by === null || (by.kind !== "norm" && by.kind !== "court") || by.path !== null) return source;
  const norm = normOf(given.norms, ctx, by.norm);
  const text = norm.ok && norm.value.held.state === "text" ? norm.value.held.text : [];
  const passages = text.filter(({ document }) => gradeOf(given.capturing, sight, document).ok);
  return { ...source, passages: passages.map(({ document, extent }) => ({ document, extent })) };
}

/** | The call has | The project's own papers have the duty, and the call sees all they do | Else |
 *  |---|---|---|
 *  | the duty | the call's, with the project's days and what shows them | the call's |
 *  | it by a day that can't be so beside theirs | the project's, told otherwise (`apart`) | the call's |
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
  const sight = ownSight(state, project);
  const held = await occurrenceAt(obligations, sight, asked);
  if (!held.ok) return { read, ended, apart: false };
  const own = { ...held.value, source: sourceIn(state, ctx, sight, held.value) };
  if (read.ok && !isApart(state, { sight, as: own }, { sight: ctx, as: read.value }))
    return { read: { ...read, value: asOwn(read.value, own) }, ended, apart: false };
  return { read: { ...held, value: own }, ended, apart: true };
}
