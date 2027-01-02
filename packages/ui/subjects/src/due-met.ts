// What met a duty: which event a member said it was, saying so, and withdrawing a duty. Whether it was in time is told by
// the record alone, from that event's day; nobody is asked whether a rule was followed.

import type { Page } from "@civicsmith/substrate-entities";
import type { Obligation, Occurrence } from "@civicsmith/substrate-obligations";
import type { Event } from "@civicsmith/substrate-time";
import {
  type Ask,
  act,
  called,
  facts,
  form,
  layout,
  link,
  type Missing,
  press,
  type Reading,
  type SendStep,
  said,
  state,
  together,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import {
  calculationAt,
  dateShown,
  daysOf,
  type EventHeld,
  formButton,
  gapless,
  inLine,
  labelSaid,
  menuAtOnce,
  moneyAt,
  type Named,
  note,
  type Turned,
  thisMinute,
  timelineOf,
  today,
  UNTOLD,
  utcDay,
} from "./parts.ts";
import { recordedBy } from "./standard-page.ts";
import { askHappened, chooseHappened, eventSaid } from "./timeline-page.ts";

export type MeetingMemory = {
  /** The form that says what met one time a duty falls due, while it stands open: which time, whose events are listed
   *  (empty until chosen), and the first day they are listed from, `null` for every one. */
  readonly meeting: { readonly of: string; readonly whose: string; readonly from: string | null } | null;
  readonly turnedMet: Turned;
  /** How many times the form was sent, so that its fields begin blank for the next. */
  readonly metMade: number;
  /** How many times the duty was read anew, since an act on it found it changed. */
  readonly again: number;
};
export const NO_MEETING = { meeting: null, turnedMet: [] } as const;
type Happened = Named<Page<Event>>;
export type MeetingView = {
  readonly memory: MeetingMemory;
  readonly remember: (some: Partial<MeetingMemory>) => void;
  readonly now: () => number;
};
/** One time a duty falls due, with the event matched to it as it was read. */
type Time = Occurrence & { readonly matched?: Reading<EventHeld> | undefined };

/** The events there are to choose from: up to today, since one still to come has met nothing yet. */
export const askMeeting = ({ meeting, turnedMet }: MeetingMemory, now: () => number): Ask<Happened> | null =>
  meeting === null || meeting.whose === ""
    ? null
    : askHappened(meeting.whose, { kinds: null, from: meeting.from, to: today(now).value }, turnedMet);

// ---- what met it ----

/** What a match names, which happened, was paid or excuses it. */
const namedBy = ({ event, payment }: NonNullable<Occurrence["match"]>, matched: Time["matched"]): View =>
  event !== null
    ? link(
        timelineOf([event]),
        matched?.is === "read"
          ? eventSaid({ event: matched.value, names: null })
          : // One that was withdrawn isn't unread: its page tells by whom and why.
            matched?.is === "refused" && matched.refusal.code === "event_unknown"
            ? said("screen.explore.an-event")
            : said(UNTOLD[matched === undefined || matched.is === "waiting" ? "waiting" : "unread"]),
      )
    : payment !== null
      ? inLine(...payment.map((id) => link(moneyAt(id), said("screen.due-date.met-by-payment"))))
      : said("screen.due-date.met-by-exception");
const wordOf = ({ by, at, reason }: Pick<NonNullable<Occurrence["match"]>, "by" | "at" | "reason">): View =>
  together(recordedBy(by, at), called(": "), written(reason));

/** Why a duty stays undetermined though something was matched to it, where what was measured may still tell that it was
 *  met: among them that the event was withdrawn, so that the member sees what else there is to match. */
const UNSETTLED: readonly (string | null)[] = [
  "match_unsure",
  "measure_not_judged",
  "event_withdrawn",
  "paid_amount_not_found",
];
type Evidence = Occurrence["evidence"][number];
/** Whether a calculation counts for the time it was worked out for. */
const isCounting = ({ current, when }: Evidence): boolean => current && when !== null;
/** Whether a time is one of a prohibition, which nothing meets, as far as how it stands tells it. */
export const isKeptUntold = ({ reason }: Pick<Occurrence, "reason">): boolean => reason === "kept_untold";
/** Whether a calculation was held against a prohibition by the prohibition's own rule. What came of it is for whoever opens it
 *  to read: no page says whether a prohibition was kept. */
// canon:5wvpvb — "Overdue" raises a question, shown as "Noticed" with its derivation, and never asserts a violation
export const isHeldAgainst = (one: Pick<Occurrence, "reason" | "evidence">): boolean =>
  isKeptUntold(one) && one.evidence.some((each) => isCounting(each) && each.meets !== null);
/** What a time says of what met it. */
type Met = Pick<Time, "match" | "matchTakenBack" | "matched" | "met" | "evidence" | "state" | "reason">;
/** The calculation that met it. Only one by which the duty's own rule is met says what met it. Beside a match it is what met
 *  it where the duty was met on its day, and that isn't the day of the event matched. */
export function measuredBy({ match, matched, met, evidence }: Omit<Met, "matchTakenBack" | "state" | "reason">) {
  const isOnItsDay = match !== null && matched?.is === "read" && matched.value.when?.value === met?.value;
  return met === null || isOnItsDay
    ? undefined
    : evidence.find(
        (one) => isCounting(one) && one.meets === true && (match === null || one.when?.value === met.value),
      );
}
/** What a member said to have met it, who said so, when and why, called what met it only where it did, since it may be
 *  still to come; else what had been said and was taken back, by whom and why; and the calculation it was measured by. Nothing
 *  met a prohibition: each calculation worked out for it is told, and none as what met it. */
// canon:nee22w — Matching an event to an occurrence is a member's act, recorded with who, when and why, and correctable by a later act that keeps the earlier one
// canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
export function metBy(one: Met): View | null {
  const { match, matchTakenBack: back, matched, met, evidence, state: is, reason } = one;
  const counting = evidence.filter(isCounting);
  const isUntold = isKeptUntold({ reason });
  // A figure that isn't judged by the duty's own rule is told as such.
  const measured = measuredBy(one);
  // Where nothing met it by now, one that says that the rule is met tells of days that aren't over.
  const isWaiting = is === "pending" || is === "overdue" || UNSETTLED.includes(reason);
  const unjudged = isUntold
    ? counting
    : measured === undefined && (match === null || isWaiting)
      ? counting.filter(({ meets }) => meets === null || (meets === true && isWaiting))
      : [];
  if (match === null && back === undefined && measured === undefined && unjudged.length === 0) return null;
  const isByMatch =
    match !== null && !isUntold && (match.exception !== null || (met !== null && measured === undefined));
  return facts([
    ...(match === null
      ? []
      : ([
          [isByMatch ? "screen.due-date.met-by" : "screen.due-date.matched-to", namedBy(match, matched)],
          ["screen.due-date.met-says", wordOf(match)],
        ] as const)),
    ...(match !== null || back === undefined
      ? []
      : ([
          ["screen.due-date.met-taken-back", namedBy(back.match, matched)],
          ["screen.due-date.met-says", wordOf(back.match)],
          ["screen.due-date.met-taken-back-by", wordOf(back)],
        ] as const)),
    ...(measured === undefined
      ? []
      : ([
          [
            "screen.due-date.met-by",
            link(calculationAt(measured.calculation), said("screen.due-date.met-by-calculation")),
          ],
        ] as const)),
    ...unjudged.map(({ calculation, meets }) => {
      const what =
        meets === null
          ? "screen.due-date.worked-out-unjudged"
          : isUntold
            ? "screen.due-date.worked-out-held"
            : "screen.due-date.worked-out-so-far";
      return ["screen.due-date.worked-out", link(calculationAt(calculation), said(what))] as const;
    }),
  ]);
}

// ---- saying what met it ----

const DAY = 86_400_000;
/** The days that a time may fall on, as they are held; none where that isn't known. */
const duesOf = (due: Occurrence["due"]): readonly string[] =>
  (!("due" in due) ? [] : "candidates" in due.due ? due.due.candidates : [due.due]).map((one) =>
    typeof one === "string" ? one : one.value,
  );
/** Whether a time is still to come: that of a prohibition, which nobody waits for, by its day alone. */
export const isToCome = (one: Occurrence, today: string): boolean =>
  one.state === "pending" || (isKeptUntold(one) && duesOf(one.due).some((each) => (daysOf(each)?.[1] ?? "") >= today));
/** The first day from which events are listed: that of the event which set it off, unless it was due before that, as a
 *  notice of a meeting is; else a year before it was due. `null` where neither day is known. */
// canon:m9j4zm — An occurrence is matched to the events that discharge or miss it
export function firstDay({ trigger, due }: Pick<Occurrence, "trigger" | "due">, last: string): string | null {
  const [by = null] = duesOf(due)
    .map((one) => daysOf(one)?.[0] ?? "")
    .filter((one) => one !== "")
    .toSorted();
  const begun = trigger.kind === "event" && trigger.when !== null ? (daysOf(trigger.when.value)?.[0] ?? "") : "";
  const until = by === null || by > last ? last : by;
  if (begun !== "" && (by === null || begun <= by)) return begun < last ? begun : last;
  return by === null ? null : utcDay(Date.parse(until) - 365 * DAY);
}

/** Says that the duty was changed since the page was read, and has it read anew: what was typed stays. */
export function changed({ memory, remember }: MeetingView): Missing {
  remember({ again: memory.again + 1 });
  return { missing: "screen.due-date.met-changed" };
}
type Matched = Pick<Occurrence, "match" | "matchTakenBack">;
const isSameMatch = (one: Matched, other: Matched): boolean =>
  one.match?.at === other.match?.at &&
  one.match?.by === other.match?.by &&
  one.match?.event === other.match?.event &&
  one.matchTakenBack?.at === other.matchTakenBack?.at;
/** Whether a duty is still as the page shows it. */
export async function stands({ now }: MeetingView, { id, version }: Obligation, send: SendStep): Promise<boolean> {
  const held = await send(OPS.readObligation, { obligation: id, at: utcDay(now()) });
  return held.version === version && held.withdrawn === null;
}

type Windows = readonly { readonly from: string | null; readonly to: string | null }[];
/** Asks, before an act on what met one time a duty falls due, that the duty and what governs that time still are as the
 *  page shows them: what governs is the latest word, so nobody's is replaced or taken back that the member hasn't seen. */
const stillShown =
  (view: MeetingView, duty: Obligation, one: Time, windows: Windows) =>
  async <A>(args: A, _: unknown, send: SendStep): Promise<A | Missing> => {
    if (!(await stands(view, duty, send))) return changed(view);
    for (const days of windows) {
      const asked = { obligation: duty.id, asOf: thisMinute(view.now), ...days };
      const { occurrences, undated } = await send(OPS.occurrencesOf, asked);
      const is = [...occurrences, ...undated].find(({ key }) => key === one.key);
      if (is !== undefined) return isSameMatch(is, one) ? args : changed(view);
    }
    return changed(view);
  };

/** Whether what met a time may be said: of a duty alone, while it stands and something is owed. */
// canon:xpbt1b — What would fall due after its source ended is no longer owed
const mayBeSaid = ({ fields: { modality }, withdrawn }: Obligation, { due }: Time): boolean =>
  modality === "duty" && withdrawn === null && !("nothingOwed" in due);

/** Taking back what was said to have met one time a duty falls due, so that nothing is, until somebody says so. */
// canon:nee22w — Matching an event to an occurrence is a member's act, recorded with who, when and why, and correctable by a later act that keeps the earlier one
export const takingMatchBack = (view: MeetingView, duty: Obligation, one: Time, windows: Windows): ViewPart =>
  one.match === null || !mayBeSaid(duty, one)
    ? null
    : together(
        note("screen.due-date.met-take-back-means"),
        layout(
          "acts",
          act(OPS.matchOccurrence, {
            key: "met-back",
            label: "screen.due-date.met-take-back",
            tone: "quiet",
            args: ({ reason }) => ({
              ...{ obligation: duty.id, occurrence: one.key, event: null, exception: null, payment: null },
              reason,
            }),
            first: stillShown(view, duty, one, windows),
          }),
        ),
      );

/** Saying which event met one time a duty falls due. */
// canon:nee22w — Matching an event to an occurrence is a member's act, recorded with who, when and why, and correctable by a later act that keeps the earlier one
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
export function sayingWhatMet(
  view: MeetingView,
  { given: duty, names }: Named<Obligation>,
  one: Time,
  /** The days in which the page looked for the times of the duty. */
  windows: Windows,
  happened: Reading<Happened> | undefined,
): ViewPart {
  const { memory, remember, now } = view;
  const { obligor, matter } = duty.fields;
  if (!mayBeSaid(duty, one)) return null;
  const meeting = memory.meeting?.of === one.key ? memory.meeting : null;
  const first = firstDay(one, today(now).value);
  const others = matter !== null && "proceeding" in matter ? [matter.proceeding] : [];
  const change = (some: Partial<NonNullable<MeetingMemory["meeting"]>>): void => {
    if (meeting !== null) remember({ meeting: { ...meeting, ...some }, turnedMet: [] });
  };
  return together(
    layout(
      "acts",
      formButton(
        meeting === null ? "" : "met",
        (open) =>
          remember({
            ...NO_MEETING,
            metMade: memory.metMade + 1,
            meeting: open === "" ? null : { of: one.key, whose: others.length === 0 ? obligor : "", from: first },
          }),
        "met",
        one.match === null ? "screen.due-date.met-say" : "screen.due-date.met-say-other",
      ),
    ),
    meeting === null
      ? null
      : form(
          note("screen.due-date.met-says-nothing-else"),
          others.length === 0
            ? layout("note", together(said("screen.due-date.met-theirs"), gapless, labelSaid(names, obligor)))
            : menuAtOnce(
                `met-whose-${one.key}-${memory.metMade}`,
                "screen.due-date.met-whose",
                [obligor, ...others].map((id) => ({ value: id, words: labelSaid(names, id) })),
                meeting.whose,
                (whose) => change({ whose }),
              ),
          meeting.whose === ""
            ? null
            : together(
                listing(view, duty, one, windows, meeting, happened),
                // It stays once pressed, and turns back: the keyboard stays on it.
                first === null
                  ? null
                  : layout(
                      "acts",
                      press({
                        key: "met-further",
                        label: meeting.from === null ? "screen.due-date.met-nearer" : "screen.due-date.met-further",
                        means:
                          meeting.from === null
                            ? "screen.due-date.met-nearer-means"
                            : "screen.due-date.met-further-means",
                        tone: "quiet",
                        does: () => change({ from: meeting.from === null ? first : null }),
                      }),
                    ),
                layout(
                  "links",
                  link(timelineOf([meeting.whose]), withIcon("timeline", said("screen.due-date.met-record"))),
                ),
              ),
        ),
  );
}
/** The events listed, and the act. An event out of sight is never the one sent: the field has the list in its name. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function listing(
  view: MeetingView,
  duty: Obligation,
  one: Time,
  windows: Windows,
  { whose, from }: NonNullable<MeetingMemory["meeting"]>,
  happened: Reading<Happened> | undefined,
): View {
  const { memory, remember } = view;
  const { turnedMet: turned, metMade } = memory;
  const name = `met-${one.key}-${whose}-${from ?? "all"}-${turned.length}-${metMade}`;
  const since =
    from === null
      ? note("screen.due-date.met-all")
      : layout("note", together(said("screen.due-date.met-since"), gapless, dateShown(from)));
  return state(happened ?? { is: "waiting" }, (events) =>
    events.given.items.length === 0 && turned.length === 0
      ? together(note("screen.due-date.met-none"), since, note("screen.due-date.met-undated"))
      : together(
          since,
          chooseHappened({
            ...{ name, events, turned },
            ...{ label: "screen.due-date.met-which", help: "screen.due-date.met-which-help" },
            turn: (turnedMet) => remember({ turnedMet }),
          }),
          layout(
            "acts",
            act(OPS.matchOccurrence, {
              key: "met",
              label: "screen.due-date.met-do",
              tone: "primary",
              args: ({ chosen, reason }) => {
                const event = chosen(name);
                return event
                  ? { obligation: duty.id, occurrence: one.key, event, exception: null, payment: null, reason }
                  : { missing: "screen.due-date.met-needed" };
              },
              first: stillShown(view, duty, one, windows),
              then: () => remember({ metMade: metMade + 1, turnedMet: [] }),
            }),
          ),
        ),
  );
}

// ---- withdrawing ----

/** That a duty was withdrawn, with who did, when and why; else withdrawing it, whole, whichever of its times is shown. */
// canon:43wr4h — How this date was worked out
export const withdrawnSaid = ({ by, at, reason }: NonNullable<Obligation["withdrawn"]>): View =>
  together(
    note("screen.due-date.withdrawn"),
    facts([["screen.power.withdrawn", together(recordedBy(by, at), called(": "), written(reason))]]),
  );
export const withdrawing = (view: MeetingView, duty: Obligation, isOneTime: boolean): ViewPart =>
  duty.withdrawn !== null
    ? null
    : together(
        isOneTime ? note("screen.due-date.withdraw-whole") : null,
        note("screen.due-date.withdraw-says"),
        layout(
          "acts",
          act(OPS.withdrawObligation, {
            key: "withdraw",
            label: "screen.due-date.withdraw",
            tone: "quiet",
            args: ({ reason }) => ({ obligation: duty.id, reason }),
            first: async (args, _, send) => ((await stands(view, duty, send)) ? args : changed(view)),
          }),
        ),
      );
