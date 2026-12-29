// The edges from where an escalation stands: the one table of what meets each and what it lacks (rule: the stages), and
// the declines that stand beside a proposal (rule: a proposal declined). Everything is worked out as it is read.
import type { Due } from "@civicsmith/found-civil-time";
import type { Instant } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type { EntryShown } from "@civicsmith/slice-action";
import type { ClockHeld } from "@civicsmith/slice-action-dates";
import type * as C from "../contract.ts";
import { type AttachedSeen, isReply } from "./attached.ts";
import { isPressed, toldOf } from "./breach.ts";
import { wasSent } from "./courses.ts";
import { dayOf, daysBetween, lastDay, lastMoment, teamDay } from "./days.ts";
import { STAGE_EDGES } from "./effects.ts";
import { reasonShown, type Seen, tells } from "./eyes.ts";
import type { FactKept } from "./facts.ts";
import { lastOf } from "./line.ts";
import { oneEach } from "./offices.ts";
import type { State } from "./state.ts";
import { ACT, ANSWERED, EVALUATED } from "./tables.ts";
import { parsed } from "./values.ts";

/** A fact that meets an edge, with the day it counts from and when the record came to hold it, each `null` where that
 *  can't be told: of a date that passed nothing was recorded. */
export type Fact = FactKept & { readonly day: string | null; readonly known: Instant | null };
/** What the edges are read from: the escalation, and of its actions, letters and dates what the call sees. */
export type Ground = {
  readonly state: State;
  readonly one: Seen;
  readonly attached: readonly AttachedSeen[];
  readonly waiting: readonly EntryShown[];
};
type Read = { readonly by: readonly Fact[]; readonly lacks: readonly C.StillLacks[] };
type Condition = (ground: Ground) => Read;
const met = (by: readonly Fact[]): Read => ({ by, lacks: [] });
const lacking = (...lacks: readonly C.StillLacks[]): Read => ({ by: [], lacks });

const letter = ({ state }: Ground, entry: EntryShown): Fact => ({
  met: { entry: entry.entry },
  action: entry.action,
  day: dayOf(state, entry.at, entry.recordedAt),
  known: entry.recordedAt,
});
/** The last day a due date may fall on; one that passed has one. */
function dueDay(state: State, due: ClockHeld["due"]): string | null {
  const on = (due as { readonly due?: Due } | null)?.due;
  if (on === undefined) return null;
  const days = ("candidates" in on ? on.candidates : [on]).map((when) => lastDay(state, when));
  return days.reduce((late, day) => (late === null || day === null ? null : day > late ? day : late), days[0] ?? null);
}

// ---- what meets each ----

const breachStands: Condition = ({ state, one }) => {
  const { determination, standing, at } = lastOf(one.line);
  return standing.is === "live"
    ? met([{ met: { determination }, action: null, day: teamDay(state, at), known: at }])
    : lacking("live_determination");
};
/** Something sent that `counts`, under an action attached at the stage. */
const sent =
  (stage: C.Stage, counts: (ground: Ground, of: AttachedSeen, entry: EntryShown) => boolean): Condition =>
  (ground) => {
    const here = ground.attached.filter((of) => of.stage === stage);
    if (here.length === 0) return lacking("attached_action", "sending");
    const by = here.flatMap((of) => of.entries.filter((one) => wasSent(one) && counts(ground, of, one)));
    return by.length === 0 ? lacking("sending") : met(by.map((one) => letter(ground, one)));
  };
/** Whether something was sent since the stage was entered: by the last moment it may have been, and never after it was
 *  recorded. */
function sentSince({ one }: Ground, { at, recordedAt }: EntryShown): boolean {
  const entered = Date.parse(one.stands.since);
  return Date.parse(recordedAt) > entered && (lastMoment(at) ?? Number.POSITIVE_INFINITY) > entered;
}

/** Of an action, what came of what was sent under it: the replies; of a sending without one, the silence recorded; and
 *  the dates that the other side owes and that passed. No action whose addressee owes no reply is met by time. */
// canon:5j4vm2 — An action to a body that owes no reply never records silence as non-response
const cameOf = (ground: Ground, { held, entries, dates }: AttachedSeen): readonly Fact[] => {
  const sendings = new Set(entries.filter(wasSent).map(({ entry }) => entry));
  const answering = entries.filter(({ answers }) => answers !== null && sendings.has(answers));
  const replies = answering.filter(isReply);
  const byTime = held.replyOwed !== false && sendings.size > 0;
  const answered = new Set(replies.map(({ answers }) => answers));
  const silent = answering.filter(
    ({ is, stands, answers }) => is === "no_response" && stands && !answered.has(answers),
  );
  const passed = dates.filter(({ owedBy, stands }) => owedBy === "them" && stands === "overdue");
  return [
    ...[...replies, ...(byTime ? silent : [])].map((one) => letter(ground, one)),
    ...(byTime ? passed : []).map(
      ({ clock, action, due }): Fact => ({ met: { clock }, action, day: dueDay(ground.state, due), known: null }),
    ),
  ];
};
const MAY_PASS: ReadonlySet<ClockHeld["stands"]> = new Set(["pending", "possibly_overdue", "overdue", "undetermined"]);
/** What time still lacks to meet the edge out of `clock`, the one thing that comes first. */
// canon:rctqk2 — Where the due date is uncertain, an occurrence is overdue only after the latest candidate date
function timeLacks(sentUnder: readonly AttachedSeen[]): C.StillLacks {
  const owing = sentUnder.filter(({ held }) => held.replyOwed !== false);
  if (sentUnder.length > 0 && owing.length === 0) return "no_reply_owed";
  const dates = owing.flatMap((of) => of.dates);
  if (dates.length === 0) return "stated_date";
  const theirs = dates.filter(({ owedBy }) => owedBy === "them");
  // One that was met or waived, or that is owed no more, never passes.
  if (!theirs.some(({ stands }) => MAY_PASS.has(stands))) return "date_of_theirs";
  return theirs.some(({ stands }) => stands === "possibly_overdue" || stands === "undetermined")
    ? "date_uncertain"
    : "date_passed";
}
const answeredOrLate: Condition = (ground) => {
  const here = ground.attached.filter(({ stage }) => stage === "notification");
  const by = here.flatMap((of) => cameOf(ground, of));
  return by.length > 0 ? met(by) : lacking("reply", timeLacks(here.filter(({ entries }) => entries.some(wasSent))));
};
// canon:x4e94f — Partial compliance is documented and does not stop the clock
const foundShort: Condition = ({ state, one }) => {
  const { inForce } = one.stands;
  const row =
    inForce === null
      ? null
      : state.row(
          sql`SELECT e.found, a.at FROM ${EVALUATED} e JOIN ${ACT} a ON a.act = e.act WHERE e.act = ${inForce}`,
        );
  if (inForce === null || row === null) return lacking("evaluation", "found_short");
  if (row.found === "complied") return lacking("found_short");
  const at = String(row.at) as Instant;
  return met([{ met: { evaluation: inForce }, action: null, day: teamDay(state, at), known: at }]);
};
const replyWaits: Condition = (ground) =>
  ground.waiting.length === 0 ? lacking("reply") : met(ground.waiting.map((one) => letter(ground, one)));

type Edges = typeof STAGE_EDGES;
/** The condition of each edge of `STAGE_EDGES`: one is not left out, and none is added. */
// canon:ksjztj — Each stage: how it is entered, its acts, and the trigger to the next
// canon:1kkavw — Each stage has defined entry conditions, actions, timelines and trigger conditions for the next
const CONDITIONS: { readonly [From in keyof Edges]: Readonly<Record<Edges[From][number], Condition>> } = {
  documentation: { notification: breachStands },
  notification: { clock: sent("notification", () => true) },
  clock: { response_evaluation: answeredOrLate },
  response_evaluation: { legal_tools: foundShort, political_accountability: foundShort },
  legal_tools: {
    sustained_attention: sent(
      "legal_tools",
      (ground, of, one) => of.n > ground.one.stands.enteredAs || sentSince(ground, one),
    ),
    political_accountability: foundShort,
  },
  sustained_attention: { response_evaluation: replyWaits },
  political_accountability: { response_evaluation: replyWaits },
};

// ---- an edge as it is read ----

/** An edge as it is shown, with each fact that meets it. */
export type EdgeRead = { readonly shown: C.EdgeShown; readonly facts: readonly Fact[] };
export const sameFact = (one: C.MetBy): string => JSON.stringify(one);

/** The declines of an edge that stand: those made since the stage was entered, of which a fact still meets it. */
// canon:nrznn4 — A met trigger proposes the next stage, and a member advances or declines it with a reason; the protocol never advances itself
function declinesOf({ state, one }: Ground, to: C.Stage, by: readonly Fact[]): C.EdgeShown["declined"] {
  const meets = new Set(by.map((fact) => sameFact(fact.met)));
  const rows = state.rows(
    sql`SELECT a.act, a.by_actor, a.at, d.facts FROM ${ANSWERED} d JOIN ${ACT} a ON a.act = d.act WHERE d.over_bundle = ${one.escalation} AND a.did = 'declined' AND d.to_stage = ${to} AND a.n > ${one.stands.enteredAs} ORDER BY a.n DESC`,
  );
  return rows.flatMap((row) => {
    const of = parsed<readonly FactKept[]>(row.facts)
      .map((fact) => fact.met)
      .filter((fact) => meets.has(sameFact(fact)));
    return of.length === 0
      ? []
      : [
          {
            by: String(row.by_actor) as C.Declined["by"],
            at: String(row.at) as C.Declined["at"],
            why: reasonShown(state, one.reader, String(row.act)),
            of,
          },
        ];
  });
}
/** Since which of the team's days an edge is met, and how many days ago that is. */
// canon:41geq4 — The feed is judged at the server's own time
export function sinceOf(
  { state, one }: Pick<Ground, "state" | "one">,
  by: readonly Fact[],
): Pick<C.EdgeShown, "since" | "days"> {
  const today = teamDay(state, state.instant());
  const entered = teamDay(state, one.stands.since);
  const days = by.map(({ day }) => day);
  if (today === null || entered === null || days.length === 0 || days.includes(null))
    return { since: null, days: null };
  const earliest = (days as readonly string[]).reduce((first, day) => (day < first ? day : first));
  const from = earliest < entered ? entered : earliest;
  const since = from > today ? today : from;
  return { since, days: daysBetween(since, today) };
}

/** What the call is told went of the events that the dates among these facts go by: one may have passed by an older day. It
 *  is told beside the edge, and no fact that an answer keeps has it. */
// canon:tnxf4b — The removal of cited material is never silent
function goneBeneath({ state, one, attached }: Ground, by: readonly Fact[]): C.EdgeShown["removed"] {
  const clocks = new Set(by.flatMap(({ met: fact }) => ("clock" in fact ? [fact.clock] : [])));
  const dates = attached.flatMap((of) => of.dates).filter(({ clock }) => clocks.has(clock));
  return oneEach(dates.flatMap(({ removed }) => removed)).filter(({ document }) => !tells(state, one.reader, document));
}
/** Every edge from the stage an escalation stands at. While the evidence shows of no norm pursued that it was not followed,
 *  nothing is left to press and none is met; nor for a call that isn't told how each norm of the line reads. */
// canon:3vfby0 — The proposal is computed from the record at the time of reading
// canon:s0wwq3 — An escalation pursues one noncompliant determination, and each determined breach keeps its own
export function edgesOf(ground: Ground): readonly EdgeRead[] {
  const { state, one } = ground;
  const { stage, state: stands } = one.stands;
  const none = !isPressed(state, one) || !toldOf(state, one).isWhole;
  const conditions = CONDITIONS[stage] as Readonly<Partial<Record<C.Stage, Condition>>>;
  return STAGE_EDGES[stage].map((to): EdgeRead => {
    const condition = conditions[to] as Condition;
    const { by, lacks } = none ? lacking("live_determination") : condition(ground);
    return {
      shown: {
        to,
        met: by.length > 0,
        by: by.map((fact) => fact.met),
        lacks,
        ...sinceOf(ground, by),
        proposed: by.length > 0 && stands === "open",
        declined: declinesOf(ground, to, by),
        removed: goneBeneath(ground, by),
      },
      facts: by,
    };
  });
}
