// What the composition root hands on of this family: to the signer of a case, to steps, the calendar, watches and
// withholding, and to whoever follows what happened to dates.

import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { despiteHoldWithWords, documentOutside, restingOutside } from "@civicsmith/kernel-passages";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { type ActionDeed, type ActionId, deedsOf, type EntryShown, kindNow, placeOf } from "@civicsmith/slice-action";
import type { DueAsk } from "@civicsmith/substrate-calendar";
import type * as C from "../contract.ts";
import { goesOn, inOrder } from "./dates.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { Eyes } from "./eyes.ts";
import { clocksCiting, clocksForStep, clocksOf, datedActions, type HeldClock } from "./held.ts";
import { everyAction } from "./page.ts";
import { isLineTold } from "./passed.ts";
import { askReminder, reminderOf } from "./reminders.ts";
import { basisOf, clockHeld, readingOf, takenBack } from "./shown.ts";
import { DAY_UNTOLD } from "./stands.ts";
import type { State } from "./state.ts";
import { CLOCK, DEED, FEED, PROPOSED, UNDER_HOLD } from "./tables.ts";
import { accept, limitOf, refuse } from "./values.ts";

const FEED_MAX = 500;

// ---- the signer of a case ----

const replies = (entries: readonly EntryShown[]) =>
  entries.filter((one) => one.is === "received" && one.stands && one.saidBy === "addressee");
/** The requests for comment on some questions. What an action only advances is on no list by what it rests on, so the
 *  requests are gone through, as a signer asks them: once for a case. */
// canon:havbwy — At signing, each open request for comment on the case is shown once as one line of fact, never a gate
export function openRequestsFor(
  state: State,
  ctx: CallContext,
  findings: readonly Id<string>[],
): readonly C.OpenRequest[] | null {
  const eyes = new Eyes(state, ctx);
  const isOnOne = (action: ActionId): boolean =>
    eyes.action(action)?.rests.some(({ on }) => "question" in on && findings.includes(on.question)) === true;
  const found = everyAction(state, ctx, null)
    .filter(({ kind }) => kindNow(state.given.actions, kind)?.own === "request_for_comment")
    .map(({ action }) => action)
    .filter((action) => goesOn(eyes, action) && isOnOne(action));
  return found.flatMap((action) => {
    const entries = eyes.entries(action);
    const to = eyes.action(action)?.to;
    const asked = entries.find((one) => one.is === "sent" && one.stands);
    if (asked === undefined || to === undefined) return [];
    const closes = inOrder(eyes, [action]).find(
      ({ date, reading }) =>
        date.owedBy === "them" &&
        !["met", "met_late", "waived", "taken_back", "nothing_owed", "source_ended"].includes(reading.stands),
    );
    // As the date is shown to the call, without the passage it may not see. That a day is stated is told, where it can't be
    // told which, or it was found missing: to none as anything else.
    const held = closes === undefined ? null : clockHeld(eyes, closes.date);
    const due = held === null ? null : held.isDueUnfound === true ? DAY_UNTOLD : (held.due ?? DAY_UNTOLD);
    return [
      {
        ...{ action, to, asked: asked.at, closes: due as C.OpenRequest["closes"] },
        replies: replies(entries).map((one) => ({
          entry: one.entry,
          came: one.at,
          answers: one.claims?.map(({ claim, bearing }) => ({ claim, bearing })) ?? null,
          // Words that say it may not be quoted, or may have said so and are gone or withheld, leave it unquoted.
          quotable: one.notQuotable === null && !one.expunged && !one.withheld,
        })),
      },
    ];
  });
}

// ---- steps ----

/** What a reply says at a stage at which what was asked for hasn't come yet. */
const ON_ITS_WAY: readonly (EntryShown["stage"] | null)[] = [
  "acknowledgment",
  "fee_estimate",
  "fee_waiver_decision",
  "extension",
];
// canon:tbh9sh — A records request a step needs is started as an action, and what comes back is the step's product
export const actionReader = (state: State): ReturnType<typeof C.actionReader> => ({
  seen: (ctx, action) => new Eyes(state, ctx).sight(action) !== null,
  answered: (action) => {
    const eyes = new Eyes(state, state.given.whole());
    if (eyes.action(action) === null) return null;
    const came = eyes.entries(action).filter((one) => one.is === "received" && one.stands);
    const answers = came.filter((one) => !ON_ITS_WAY.includes(one.stage));
    if (answers.some((one) => one.saidBy === "addressee")) return true;
    // Words nobody can say whose they are may be the answer.
    return answers.some((one) => one.saidBy !== null && typeof one.saidBy === "object" && "undetermined" in one.saidBy)
      ? null
      : false;
  },
  // canon:xenz0n — One date gives one reminder
  holdsDay: (ctx, step, day) => {
    const eyes = new Eyes(state, ctx);
    return clocksForStep(state, step).some((date) => {
      if (eyes.action(date.action)?.step !== step || !goesOn(eyes, date.action)) return false;
      const { days, stands, unfound } = readingOf(eyes, date);
      const isOver = ["waived", "taken_back", "source_ended"].includes(stands);
      if (days === null || days.first !== day || days.last !== day || isOver) return false;
      // One whose day was found missing is never told as passed, so the step tells its own, until the date is met.
      return stands === "met" || !unfound();
    });
  },
});

// ---- the calendar ----

// canon:c6qy4p — A confirmation lapses at its horizon, and the facts a live deadline reads that are due for confirmation are listed
export const actionDeadlines =
  (state: State): ReturnType<typeof C.actionDeadlines> =>
  (ctx) => {
    const eyes = new Eyes(state, ctx);
    const open = datedActions(state, null).filter((action) => goesOn(eyes, action));
    return accept(
      inOrder(eyes, open).flatMap(({ date, reading }) => {
        const basis = basisOf(state, date);
        const isLive = reading.stands === "pending" || reading.stands === "possibly_overdue";
        if (!isLive || basis.basis === "other_side" || eyes.hides(date, date.document)) return [];
        return [{ deadline: date.clock as string, ask: basis as DueAsk }];
      }),
    );
  };

// ---- watches ----

const CHANGED: Partial<Readonly<Record<ActionDeed["did"], "state_moved" | "words_changed">>> = {
  moved: "state_moved",
  changed: "words_changed",
  expunged: "words_changed",
};
// canon:yjtmcf — Watch mark
export const markableActions = (state: State): ReturnType<typeof C.markableActions> => ({
  titled: (ctx, id) => {
    const action = new Eyes(state, ctx).action(id);
    return action === null ? refuse("item_unknown") : accept(action.name.words);
  },
  changes: (ctx, id, since) => {
    const eyes = new Eyes(state, ctx);
    const action = eyes.action(id);
    if (action === null) return [];
    const found: { readonly at: Instant; readonly what: "state_moved" | "words_changed" | "parts_changed" }[] = [];
    for (let before: { readonly at: Instant; readonly act: string } | null = null; ; ) {
      const page = deedsOf(state.given.actions, ctx, action.action, before, 200);
      const deeds = page.ok ? page.value.filter((one) => one.at > since) : [];
      for (const { at, did } of deeds) if (did !== "started") found.push({ at, what: CHANGED[did] ?? "parts_changed" });
      const last = deeds.at(-1);
      if (last === undefined || deeds.length < 200) break;
      before = { at: last.at, act: last.act };
    }
    // What was removed of a proposal changed nothing that a member marked.
    for (const line of state.rows(
      sql`SELECT at, did, clock, day, day_by FROM ${DEED} WHERE action = ${id} AND at > ${since}`,
    )) {
      const { at, did, clock } = line;
      if (clock !== null && isLineTold(eyes, line))
        found.push({ at: at as Instant, what: did === "expunged" ? "words_changed" : "parts_changed" });
    }
    return found.sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0));
  },
});

// ---- withholding ----

/** A date is seen as its action is, so it rests on its document and on what its action is seen by. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const datesResting =
  (state: State): ReturnType<typeof C.datesResting> =>
  (documents, within, projects) => {
    const { record } = state.given;
    const asked = { documents, within, projects };
    const stands = documentOutside(record, asked);
    const kept = documents.flatMap((document) =>
      clocksCiting(state, document).map((date) => ({
        id: date.clock as Id<string>,
        on: [stands(document), stands(date.action)],
      })),
    );
    return restingOutside(record, asked, kept);
  };

// ---- the reminder of a plan's day ----

/** Keeps a reminder on the date of an action that falls due on a day, unless its member has one there or wanted none. A
 *  member may see what they take part in: whether somebody else may is told of nobody but a caller, and is not guessed. */
export function takeReminder(
  state: State,
  tx: Transaction,
  { action, due, member, on }: Parameters<typeof C.takeReminder>[2],
): C.ClockId | null {
  const { activeMember, joined, whole } = state.given;
  const project = placeOf(state.given.actions, action)?.project;
  if (project === undefined || !activeMember(member) || (project !== null && !joined(project, member))) return null;
  const eyes = new Eyes(state, whole());
  const falls = (date: HeldClock): boolean => {
    const { days, stands } = readingOf(eyes, date);
    return days !== null && days.first === due && days.last === due && stands !== "source_ended";
  };
  const date = clocksOf(state, action).find((one) => one.settled === null && !takenBack(eyes, one) && falls(one));
  if (date === undefined) return null;
  if (reminderOf(state, date.clock, member, false).stands === "none") askReminder(state, tx, date, member, on);
  return date.clock;
}

// ---- what happened ----

const lastOf = <T>(rows: readonly { readonly position?: unknown }[], after: T): number | T =>
  rows.length === 0 ? after : Number(rows.at(-1)?.position);
export function datesChangedAfter(
  state: State,
  after: C.DatesPosition | null,
  limit: number,
): ReturnType<typeof C.datesChangedAfter> {
  const rows = state.rows(
    sql`SELECT f.position, d.did, d.clock, d.action, c.project, d.at FROM ${FEED} f JOIN ${DEED} d ON d.act = f.act JOIN ${CLOCK} c ON c.clock = d.clock WHERE f.position > ${Number(after ?? 0)} ORDER BY f.position LIMIT ${limitOf(limit, FEED_MAX)}`,
  );
  return {
    changes: rows.map((row) => ({ ...row, byMember: row.did !== "date_passed" }) as unknown as C.DateChanged),
    next: lastOf(rows, after) as C.DatesPosition | null,
  };
}
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function datesExpungedUnderHold(
  state: State,
  after: string | null,
  limit: number,
): ReturnType<typeof C.datesExpungedUnderHold> {
  // A machine's words go by an expunging of another thing and by no act here, so they are told from what they left, after a
  // place of their own.
  const [from = "", ofWords = ""] = (after ?? "").split("~");
  const most = limitOf(limit, FEED_MAX);
  const rows = state.rows(
    sql`SELECT f.position, u.action AS over, u.project, u.ground, u.by_actor, u.at, u.hold FROM ${UNDER_HOLD} u JOIN ${FEED} f ON f.act = u.act WHERE f.position > ${Number(from)} ORDER BY f.position LIMIT ${most}`,
  );
  const removed = rows.map(
    ({ position: _, by_actor, ...row }) =>
      ({ ...row, by: by_actor }) as unknown as ReturnType<typeof C.datesExpungedUnderHold>["removed"][number],
  );
  const words = despiteHoldWithWords(
    state.given.store,
    PACKAGE_NAME,
    [],
    [PROPOSED],
    ofWords === "" ? null : Number(ofWords),
    most - rows.length,
  );
  const last = lastOf(rows, from === "" ? null : from);
  const next = [last ?? "", ...(words.next === null ? [] : [words.next])].join("~");
  return {
    removed: [...removed, ...words.expunged.map(({ position: _, ...one }) => ({ ...one, project: null }))],
    next: next === "" ? null : next,
  };
}
