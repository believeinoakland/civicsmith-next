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
type MeetingView = {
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

/** What a member said to have met it, who said so, when and why; else the calculation it was measured by. */
// canon:nee22w — Matching an event to an occurrence is a member's act, recorded with who, when and why, and correctable by a later act that keeps the earlier one
// canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
export function metBy({ match, matched, met, evidence }: Time): ViewPart {
  if (match === null) {
    const measured = met === null ? undefined : evidence.find(({ current, when }) => current && when !== null);
    return measured === undefined
      ? null
      : facts([
          [
            "screen.due-date.met-by",
            link(calculationAt(measured.calculation), said("screen.due-date.met-by-calculation")),
          ],
        ]);
  }
  return facts([
    [
      "screen.due-date.met-by",
      match.event !== null
        ? link(
            timelineOf([match.event]),
            matched?.is === "read"
              ? eventSaid({ event: matched.value, names: null })
              : said(UNTOLD[matched === undefined || matched.is === "waiting" ? "waiting" : "unread"]),
          )
        : match.payment !== null
          ? inLine(...match.payment.map((id) => link(moneyAt(id), said("screen.due-date.met-by-payment"))))
          : said("screen.due-date.met-by-exception"),
    ],
    ["screen.due-date.met-says", together(recordedBy(match.by, match.at), called(": "), written(match.reason))],
  ]);
}

// ---- saying what met it ----

const DAY = 86_400_000;
/** The first day from which events are listed: that of the event which set it off, unless it was due before that, as a
 *  notice of a meeting is; else a year before it was due. `null` where neither day is known. */
// canon:m9j4zm — An occurrence is matched to the events that discharge or miss it
export function firstDay({ trigger, due }: Pick<Occurrence, "trigger" | "due">, last: string): string | null {
  const dues = !("due" in due) ? [] : "candidates" in due.due ? due.due.candidates : [due.due];
  const [by = null] = dues
    .map((one) => daysOf(typeof one === "string" ? one : one.value)?.[0] ?? "")
    .filter((one) => one !== "")
    .toSorted();
  const begun = trigger.kind === "event" && trigger.when !== null ? (daysOf(trigger.when.value)?.[0] ?? "") : "";
  const until = by === null || by > last ? last : by;
  if (begun !== "" && (by === null || begun <= by)) return begun < last ? begun : last;
  return by === null ? null : utcDay(Date.parse(until) - 365 * DAY);
}

/** Says that the duty was changed since the page was read, and has it read anew: what was typed stays. */
function changed({ memory, remember }: MeetingView): Missing {
  remember({ again: memory.again + 1 });
  return { missing: "screen.due-date.met-changed" };
}
const isSameMatch = (one: Occurrence["match"], other: Occurrence["match"]): boolean =>
  one?.at === other?.at && one?.by === other?.by && one?.event === other?.event;
/** Whether a duty is still as the page shows it. */
async function stands({ now }: MeetingView, { id, version }: Obligation, send: SendStep): Promise<boolean> {
  const held = await send(OPS.readObligation, { obligation: id, at: utcDay(now()) });
  return held.version === version && held.withdrawn === null;
}

/** Saying which event met one time a duty falls due. Asked of a duty alone, while it stands and something is owed. */
// canon:nee22w — Matching an event to an occurrence is a member's act, recorded with who, when and why, and correctable by a later act that keeps the earlier one
// canon:xpbt1b — What would fall due after its source ended is no longer owed
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
export function sayingWhatMet(
  view: MeetingView,
  { given: duty, names }: Named<Obligation>,
  one: Time,
  /** The days in which the page looked for the times of the duty. */
  windows: readonly { readonly from: string | null; readonly to: string | null }[],
  happened: Reading<Happened> | undefined,
): ViewPart {
  const { memory, remember, now } = view;
  const { modality, obligor, matter } = duty.fields;
  if (modality !== "duty" || duty.withdrawn !== null || "nothingOwed" in one.due) return null;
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
          note("screen.due-date.met-no-way-back"),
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
  windows: readonly { readonly from: string | null; readonly to: string | null }[],
  { whose, from }: NonNullable<MeetingMemory["meeting"]>,
  happened: Reading<Happened> | undefined,
): View {
  const { memory, remember, now } = view;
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
              // What governs is the latest word, so nobody's is replaced that the member hasn't seen.
              first: async (args, _, send) => {
                if (!(await stands(view, duty, send))) return changed(view);
                for (const days of windows) {
                  const asked = { obligation: duty.id, asOf: thisMinute(now), ...days };
                  const { occurrences, undated } = await send(OPS.occurrencesOf, asked);
                  const is = [...occurrences, ...undated].find(({ key }) => key === one.key);
                  if (is !== undefined) return isSameMatch(is.match, one.match) ? args : changed(view);
                }
                return changed(view);
              },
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
