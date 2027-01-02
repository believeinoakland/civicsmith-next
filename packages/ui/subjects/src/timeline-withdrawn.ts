// Withdrawing an event that was recorded by mistake, and bringing it back: the form on its page, and what stands there, and
// beside what goes by it, afterward. All of it goes by what the member sees, and the same words stand whether or not
// something else attests the event, since nothing here may hint at a paper that they can't see.

import type { Occurrences } from "@civicsmith/substrate-obligations";
import type { EventPutRight } from "@civicsmith/substrate-time";
import {
  act,
  called,
  facts,
  form,
  heading,
  itemClass,
  layout,
  link,
  loading,
  moment,
  type Phrase,
  press,
  row,
  said,
  state,
  subsection,
  together,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { editionSays } from "./edition-says.ts";
import { OPS } from "./ops.ts";
import { atTimes, dueDateOf, gapless, inLine, type Names, note, timelineOf, today } from "./parts.ts";
import { becameOf, eventSaid, recorded, type TimelineView } from "./timeline-page.ts";

/** What was withdrawn of an event, as the member could see it. */
export type Withdrawn = NonNullable<EventPutRight["withdrawn"]>;

/** Who withdrew it, when and why. */
const byWhom = ({ by, at, reason }: Withdrawn): View =>
  inLine(
    together(said({ key: "screen.timeline.withdrawn-by", values: { member: by } }), gapless, moment(at)),
    written(reason),
  );

// ---- withdrawing ----

/** Who recorded what the member sees of it, each once, with how many sources. */
function whose(recordedBy: EventPutRight["recorded"]): ViewPart {
  const counts = new Map<string, number>();
  for (const { by } of recordedBy) counts.set(by, (counts.get(by) ?? 0) + 1);
  return facts([
    [
      "screen.timeline.withdraw-whose",
      layout(
        "stack",
        ...[...counts].map(([member, count]) =>
          said({ key: "screen.timeline.withdraw-count", values: { member, count } }),
        ),
      ),
    ],
  ]);
}

/** The duties that lose what the event set off, as far as the member sees them, each leading to that; nothing where there
 *  are none, since the page says nowhere that something may rest on it that they can't see. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
// canon:5wvpvb — "Overdue" raises a question, shown as "Noticed" with its derivation, and never asserts a violation
const going = ({ readings }: TimelineView): ViewPart =>
  state(atTimes(readings.goes) ?? { is: "waiting" }, (all) =>
    all.length === 0
      ? null
      : together(
          note("screen.timeline.withdraw-duties"),
          layout(
            "sheet",
            ...all.map(({ obligation, act: requires, occurrence, overdue }) =>
              row({
                key: occurrence,
                mark: withIcon("clock"),
                words: link(dueDateOf(obligation, occurrence), called(requires)),
                ...(overdue && { beneath: said("screen.timeline.withdraw-overdue") }),
              }),
            ),
          ),
          all.some(({ overdue }) => overdue)
            ? layout("note", itemClass("noticed"), gapless, said("screen.timeline.withdraw-asks"))
            : null,
        ),
  );

/** The form that withdraws the event, once the member has read what that does, whose word it is and who reads their
 *  reason. Of one that a public register names there is none, but the way to say what became of it. */
// canon:c8rw4e — The member corrects a wrong match going forward, with notice
export function withdrawing(view: TimelineView): ViewPart {
  const { memory, remember, readings } = view;
  const own = atTimes(readings.own);
  if (memory.form !== "withdraw" || own?.is !== "read") return null;
  const { id, attestations } = own.value.given;
  return subsection(
    "screen.timeline.by-mistake",
    attestations.some(({ by }) => "sourceRow" in by)
      ? together(
          note("screen.timeline.withdraw-register"),
          layout(
            "acts",
            press({
              key: "register-became",
              label: "screen.timeline.became",
              means: "screen.timeline.opens-form",
              opens: [OPS.setStatus],
              does: () => remember({ ...recorded(memory), form: "became" }),
            }),
          ),
        )
      : form(
          note("screen.timeline.withdraw-says"),
          state(atTimes(readings.right) ?? { is: "waiting" }, ({ given }) =>
            together(
              whose(given.recorded),
              given.joined.length === 0 ? null : note("screen.timeline.withdraw-joined"),
              going(view),
              editionSays(atTimes(readings.stated) ?? { is: "waiting" }, id),
              // The button comes once the duties and the editions were read, or couldn't be.
              [readings.goes, readings.stated].some((one) => (one?.is ?? "waiting") === "waiting")
                ? null
                : layout(
                    "acts",
                    act(OPS.withdrawEvent, {
                      key: id,
                      tone: "primary",
                      args: ({ reason }) => ({ event: id, reason }),
                      then: ({ written: { cascade } }) =>
                        remember({ ...recorded(memory), form: "", unmarked: cascade.unreached.length > 0 }),
                    }),
                  ),
            ),
          ),
        ),
  );
}

// ---- afterward ----

const bringingBack = ({ memory, remember }: TimelineView, event: string): View =>
  act(OPS.bringEventBack, {
    key: event,
    args: () => ({ event }),
    then: ({ written: { cascade } }) =>
      remember({ ...recorded(memory), form: "", unmarked: cascade.unreached.length > 0 }),
  });

/** What stands of a withdrawal beside an event that the member still sees by something else. */
export const withdrawnInPart = (view: TimelineView, withdrawn: Withdrawn, names: Names): View =>
  row({
    key: "withdrawn",
    mark: withIcon("timeline"),
    words: said("screen.timeline.withdrawn-some"),
    beneath: [
      together(said("screen.timeline.withdrawn-was"), gapless, eventSaid({ event: withdrawn.was, names })),
      byWhom(withdrawn),
      layout("acts", bringingBack(view, withdrawn.was.id)),
    ],
  });

/** The page of an event of which the member sees nothing any more: what it was, by whom it was withdrawn, when and why,
 *  and bringing it back; `null` where it wasn't withdrawn, as far as they could tell. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export function withdrawnPage(view: TimelineView): View | null {
  const right = atTimes(view.readings.right);
  if (right === undefined || (right.is === "refused" && right.refusal.code === "event_unknown")) return null;
  const head = (...beneath: readonly ViewPart[]): View =>
    heading("screen.timeline.purpose", "screen.timeline.title", ...beneath);
  if (right.is === "waiting") return together(head(), loading);
  if (right.is !== "read") return together(head(), note("screen.timeline.right-unread"));
  const { given, names } = right.value;
  const { withdrawn } = given;
  if (withdrawn === null) return null;
  const { was } = withdrawn;
  return together(
    head(eventSaid({ event: was, names })),
    view.memory.unmarked ? note("screen.timeline.unmarked") : null,
    layout("note", said("screen.timeline.withdrawn")),
    byWhom(withdrawn),
    becameOf(was, today(view.now).value),
    layout("acts", bringingBack(view, was.id)),
  );
}

// ---- beside what goes by it ----

/** The events that something goes by and the member sees no more, since they were withdrawn, each leading to its page; or
 *  those that had undone what it goes by (`says`). */
export const withdrawnBehind = (
  all: readonly Withdrawn[],
  says: Phrase = "screen.standard.withdrawn-event",
): View | null =>
  all.length === 0
    ? null
    : together(
        note(says),
        layout(
          "sheet",
          ...all.map((one) =>
            row({
              key: one.was.id,
              mark: withIcon("timeline"),
              words: link(timelineOf([one.was.id]), eventSaid({ event: one.was, names: null })),
              beneath: byWhom(one),
            }),
          ),
        ),
      );

/** What went of a duty's dates with events of which something was withdrawn, as far as the member could see it. */
type WentDate = NonNullable<Occurrences["withdrawn"]>[number];
const eventOn = ({ event, at }: Pick<WentDate, "event" | "at">): View =>
  inLine(
    link(timelineOf([event]), said("screen.explore.an-event")),
    together(said("screen.due-date.withdrawn-on"), gapless, moment(at)),
  );

/** One date of a duty, opened by an old link, that went with its event: that page tells by whom, and why. */
// canon:c8rw4e — The member corrects a wrong match going forward, with notice
export const wentDate = (one: WentDate): View => together(note("screen.due-date.withdrawn-date"), eventOn(one));

/** Each event from which no date of a duty is counted any more, once, whatever other ids it was known by; or those that
 *  had undone a rule behind it (`says`). */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const wentDates = (
  all: readonly Pick<WentDate, "event" | "at">[],
  says: Phrase = "screen.due-date.withdrawn-events",
): View | null =>
  all.length === 0
    ? null
    : together(
        note(says),
        layout(
          "sheet",
          ...[...new Map(all.map((one) => [one.event, one])).values()].map((one) =>
            row({ key: one.event, mark: withIcon("timeline"), words: eventOn(one) }),
          ),
        ),
      );
