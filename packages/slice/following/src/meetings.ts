// Whose meetings a document is about, as members said, and when a look before each is due: counted back from every
// meeting held or expected by the notice rule the member named, as the whole team sees them.
import { bounds, type DateTime } from "@civicsmith/found-civil-time";
import type { InformationId } from "@civicsmith/intake-capture";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { type DueAsk, dueDate, expectedMeetings } from "@civicsmith/substrate-calendar";
import { type EntityId, entityOf } from "@civicsmith/substrate-entities";
import { type Attestation, datedFactOf, type Event, type EventId, eventOf } from "@civicsmith/substrate-time";
import type { EntityUnknown, MeetingsNamed, MeetingUntold, NoticeUnknown } from "../contract.ts";
import { instantIn } from "./counting.ts";
import { accept, refuse } from "./outcome.ts";
import { dayOf } from "./schedule.ts";
import { limitsOf, seesDocument } from "./sight.ts";
import { add, type FollowingState, runIn } from "./state.ts";
import { MEETING, NAMED } from "./tables.ts";
import { at, DAY, isObject, msOf, numberOrNull } from "./values.ts";

/** How far ahead a body's meetings are looked for: as far as a recurrence is expanded. */
// canon:e8d7zz — A recurrence is expanded within bounds: at most 24 months or 500 instances
const AHEAD = 730 * DAY;

/** A meeting to come, and when a look before it is due. */
type Coming = { readonly meeting: number; readonly from: "held" | "expected"; readonly due: number };
type Comings = readonly Coming[] | { readonly why: MeetingUntold };

/** Whether the active profiles hold a rule that counts back from a meeting or a hearing and cites its primary source. */
// canon:swbmf2 — A computed deadline states the calendar's confirmation, or says "undetermined" with why
function isNotice(state: FollowingState, key: string): boolean {
  const { deadlines } = state.given.view();
  const rule = (Array.isArray(deadlines) ? deadlines : []).find((one) => isObject(one) && one.rule === key);
  return (
    isObject(rule) &&
    rule.direction === "backward" &&
    (rule.starts === "act" || rule.starts === "hearing") &&
    (rule.status === "researched" || rule.status === "ruled") &&
    typeof rule.citation === "string" &&
    rule.citation !== ""
  );
}

/** Whether what attests an event is open to the whole team, so that what it states moves a look that others can read. */
// canon:m3nb22 — A count is a disclosure
function isOpen(state: FollowingState, ctx: CallContext, { by }: Attestation): boolean {
  if (!("datedFact" in by)) return true;
  const fact = datedFactOf(state.given.time, ctx, by.datedFact);
  const documents = [fact?.passage.document, by.passage?.document].filter((one) => one !== undefined);
  return fact !== null && documents.every((one) => limitsOf(state, one) === null);
}

/** An event as the whole team sees its day and whether it is off, `null` where its day rests on what only some see. */
function heldOpenly(
  state: FollowingState,
  ctx: CallContext,
  id: EventId,
): { readonly event: Event; readonly isOff: boolean } | null {
  const read = eventOf(state.given.time, ctx, id);
  if (!read.ok) return null;
  const event = read.value;
  const governing = event.attestations.find(({ governs }) => governs);
  if (governing === undefined || !isOpen(state, ctx, governing) || event.when === null) return null;
  const stating = event.attestations.find((one) => one.id === event.statusBy);
  const isTold = stating === undefined || isOpen(state, ctx, stating);
  return { event, isOff: isTold && (event.status === "canceled" || event.putOff) };
}

const earliest = (when: DateTime): number | null => {
  const span = bounds(when);
  return "refused" in span || span.earliest === null ? null : msOf(span.earliest);
};

/** When a look before a meeting is due, by the notice the body owes; or why that cannot be told. */
function dueBefore(
  state: FollowingState,
  ctx: CallContext,
  notice: string,
  body: string,
  anchor: Extract<DueAsk, { readonly basis: "rule" }>["anchor"],
): number | "notice_unread" | "notice_undetermined" {
  const answer = dueDate(state.given.calendar, ctx, { basis: "rule", rule: notice, anchor, office: body as EntityId });
  if (!answer.ok) return answer.code === "rule_unknown" ? "notice_unread" : "notice_undetermined";
  if (!("due" in answer.value)) return "notice_undetermined";
  const { due } = answer.value;
  const times = ("candidates" in due ? due.candidates : [due]).map(earliest).filter((one) => one !== null);
  return times.length === 0 ? "notice_undetermined" : Math.min(...times);
}

/** The coming meetings of a body, with when a look before each is due. An event held governs over the day expected for
 *  it, and one canceled or put off earns no look. */
// canon:v4vvtc — What is followed, and how each is read
async function comingOf(state: FollowingState, ctx: CallContext, body: string, notice: string): Promise<Comings> {
  if (!isNotice(state, notice)) return { why: "notice_unread" };
  const now = state.now();
  const answer = await call(state.given.ops, ctx, expectedMeetings, {
    body,
    from: dayOf(state, now),
    to: dayOf(state, now + AHEAD),
    sight: "team",
  });
  if (!answer.ok) return { why: "no_meeting" };
  const coming: Coming[] = [];
  let untold: MeetingUntold | null = null;
  const take = (meeting: number | null, from: Coming["from"], anchor: Parameters<typeof dueBefore>[4]): void => {
    if (meeting === null || meeting <= now) return;
    const due = dueBefore(state, ctx, notice, body, anchor);
    if (typeof due === "number") coming.push({ meeting, from, due });
    else untold = due;
  };
  const takeHeld = (id: EventId): boolean => {
    const held = heldOpenly(state, ctx, id);
    if (held === null) return false;
    if (!held.isOff) take(earliest(held.event.when as DateTime), "held", { event: id });
    return true;
  };
  for (const { instance, meeting } of answer.value.expected) {
    if (meeting !== null && takeHeld(meeting)) continue;
    const { value, precision, zone, instant } = instance;
    take(msOf(instant), "expected", { at: { value, precision, zone } });
  }
  for (const id of answer.value.unexpected) takeHeld(id);
  if (coming.length === 0) return { why: untold ?? "no_meeting" };
  return coming.sort((a, b) => a.due - b.due || a.meeting - b.meeting).slice(0, 500);
}

/** The last word on whose meetings a document is about, or `null` where nobody says. */
const lastNamed = (state: FollowingState, document: string): Row | null => {
  const row = state.row(sql`SELECT * FROM ${NAMED} WHERE document = ${document} ORDER BY n DESC LIMIT 1`);
  return row === null || row.body === null ? null : row;
};

function told(row: Row, comings: Comings, now: number): MeetingsNamed {
  const next =
    "why" in comings ? null : [...comings].sort((a, b) => a.meeting - b.meeting).find((one) => one.meeting > now);
  return {
    document: String(row.document) as InformationId,
    body: String(row.body) as Id<string>,
    notice: String(row.notice),
    by: String(row.by) as MeetingsNamed["by"],
    at: instantIn(row.at),
    next:
      next == null
        ? { why: "why" in comings ? comings.why : "no_meeting" }
        : { meeting: at(next.meeting), from: next.from, due: at(next.due) },
  };
}

/** Keeps a document's coming meetings, for whoever asks with no time to wait when its next look is due. */
function keep(tx: Transaction, document: string, comings: Comings): void {
  runIn(tx, sql`DELETE FROM ${MEETING} WHERE document = ${document}`);
  if ("why" in comings) return;
  comings.forEach(({ meeting, from, due }, place) => {
    runIn(
      tx,
      sql`INSERT INTO ${MEETING} (document, place, meeting_ms, source, due_ms) VALUES (${document}, ${place}, ${meeting}, ${from}, ${due})`,
    );
  });
}

type Asked = {
  readonly document: string;
  readonly meetings: { readonly body: string; readonly notice: string } | null;
};

// canon:v4vvtc — What is followed, and how each is read
// canon:n3n7eb — Ask for a document to be monitored
export async function nameMeetings(
  state: FollowingState,
  ctx: CallContext,
  { document, meetings }: Asked,
): Promise<Outcome<MeetingsNamed | null, "document_unknown" | EntityUnknown | NoticeUnknown>> {
  if (!seesDocument(state, ctx, document)) return refuse("document_unknown");
  if (meetings !== null) {
    const body = entityOf(state.given.entities, ctx, meetings.body);
    if (!body.ok || body.value.kind !== "body") return refuse("entity_unknown");
    if (!isNotice(state, meetings.notice)) return refuse("notice_unknown");
  } else if (lastNamed(state, document) === null) return accept(null);
  const comings = meetings === null ? null : await comingOf(state, ctx, meetings.body, meetings.notice);
  state.write(ctx.caller, (tx) => {
    const [last] = runIn(tx, sql`SELECT COALESCE(MAX(n), 0) AS n FROM ${NAMED} WHERE document = ${document}`);
    add(tx, NAMED, {
      document,
      n: Number(last?.n) + 1,
      body: meetings?.body ?? null,
      notice: meetings?.notice ?? null,
      by: ctx.caller,
      at: state.instant(),
    });
    keep(tx, document, comings ?? { why: "body_unnamed" });
  });
  await state.arm();
  const row = lastNamed(state, document);
  return accept(row === null || comings === null ? null : told(row, comings, state.now()));
}

export async function meetingsNamed(
  state: FollowingState,
  ctx: CallContext,
  { document }: { readonly document: string },
): Promise<Outcome<MeetingsNamed | null, "document_unknown">> {
  if (!seesDocument(state, ctx, document)) return refuse("document_unknown");
  const row = lastNamed(state, document);
  if (row === null) return accept(null);
  return accept(told(row, await comingOf(state, ctx, String(row.body), String(row.notice)), state.now()));
}

/** Whether any document's body was named, so that there are meetings to work out. */
export const namesAny = (state: FollowingState): boolean =>
  state.row(sql`SELECT 1 AS some FROM ${NAMED} WHERE body IS NOT NULL LIMIT 1`) !== null;

/** Works out anew the coming meetings of every document whose body was named. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export async function workOutMeetings(state: FollowingState, ctx: CallContext): Promise<void> {
  const known = new Map<string, Comings>();
  for (const { document } of state.rows(sql`SELECT DISTINCT document FROM ${NAMED} WHERE body IS NOT NULL`)) {
    const row = lastNamed(state, String(document));
    if (row === null) continue;
    const key = `${String(row.body)} ${String(row.notice)}`;
    const comings = known.get(key) ?? (await comingOf(state, ctx, String(row.body), String(row.notice)));
    known.set(key, comings);
    state.write(null, (tx) => keep(tx, String(document), comings));
  }
}

/** When a document's address should next be looked at for its body's meetings, as operations asks. */
// canon:n3n7eb — Ask for a document to be monitored
export const meetingClock =
  (state: FollowingState) =>
  (document: Id<string>, after: Instant): Instant | null => {
    const row = state.row(
      sql`SELECT MIN(due_ms) AS due FROM ${MEETING} WHERE document = ${document} AND due_ms > ${msOf(after)}`,
    );
    const due = numberOrNull(row?.due);
    return due === null ? null : at(due);
  };
