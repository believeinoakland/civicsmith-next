// Action: the dates it is due with, each with how it was worked out, how it ended and the reader's own reminder; the dates
// that rules would give; a date given by hand; and the dates as a file for a calendar.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  day,
  field,
  fold,
  form,
  layout,
  row,
  said,
  section,
  state,
  tag,
  together,
  toKeep,
  type View,
} from "@civicsmith/ui-shell";
import { entriesOf, entryInLine, lettersToChoose } from "./action-letters.ts";
import { asksForRecords } from "./action-recording.ts";
import { type Action, type ActionView, type Clock, mayBeReminded, mayHere } from "./action-seen.ts";
import { proposals, statingDate } from "./dating.ts";
import { type DueTold, workedOut } from "./due.ts";
import { OPS } from "./ops.ts";
import {
  asked,
  byAndWhen,
  courtBefore,
  courtBeforeAny,
  dayAt,
  line,
  maybe,
  note,
  small,
  space,
  valueOf,
  worded,
  wordedOrNone,
  wordsOf,
} from "./parts.ts";
import { clockSaid, subjectsOf } from "./shown.ts";

const SETTLED: readonly Clock["stands"][] = ["met", "met_late", "waived"];
const today = ({ now, readings }: ActionView): string => dayAt(now(), valueOf(readings.zone)?.zone);

/** Saying how a date ended, or opening one again that was settled by mistake. */
// canon:fjz8my — A date that was met is shown with the same care as one that was missed
function settling(view: ActionView, { clock, stands }: Clock): View | null {
  const id = String(clock);
  const { memory, readings, remember } = view;
  const { after } = courtBefore(readings.court, OPS.settleClock.name);
  const why = field({
    name: `why-${id}`,
    label: "screen.action.settle-why",
    takes: "lines",
    most: 2_000,
    ownWords: true,
  });
  if (stands === "taken_back") return null;
  if (SETTLED.includes(stands))
    return fold(
      `open-${id}`,
      "screen.action.settle-open",
      form(
        why,
        act(OPS.settleClock, {
          key: `${id}-open`,
          label: "screen.action.settle-open",
          args: ({ typed }) => {
            const words = typed(`why-${id}`);
            return words.trim() === ""
              ? { missing: "screen.action.settle-why-needed" }
              : { clock: id, as: { open: true as const }, why: worded(words) };
          },
          ...after,
        }),
      ),
    );
  const chose = memory.settled.startsWith(`${id}:`) ? memory.settled.slice(id.length + 1) : "";
  return fold(
    `settle-${id}`,
    "screen.action.settle",
    form(
      field({
        name: `settle-${id}`,
        label: "screen.action.settle-how",
        takes: {
          one: [
            { value: "met", words: said("screen.action.settle-met") },
            { value: "waived", words: said("screen.action.settle-waived") },
          ],
        },
        choices: "plain",
        atOnce: { stands: chose, choose: (value) => remember({ settled: `${id}:${value}` }) },
      }),
      chose === "met" ? field({ name: `met-${id}`, label: "screen.action.settle-day", takes: "day" }) : null,
      chose === "" ? null : why,
      act(OPS.settleClock, {
        key: id,
        args: ({ typed }) => {
          const [words, on] = [typed(`why-${id}`), typed(`met-${id}`)];
          if (chose === "") return { missing: "screen.action.settle-needed" };
          if (chose === "waived")
            return words.trim() === ""
              ? { missing: "screen.action.settle-why-needed" }
              : { clock: id, as: { waived: true as const }, why: worded(words) };
          return on === ""
            ? { missing: "screen.due-date.day-needed" }
            : { clock: id, as: { met: on }, why: wordedOrNone(words) };
        },
        ...after,
        then: () => remember({ settled: "" }),
      }),
    ),
  );
}

/** The reader's own reminder of a date: the day, whose it is and whether it came; and asking for one, or for another. */
// canon:n6t54g — A reminder is a record of a member's request, never part of the action's document
// canon:xh9rrm — Action
function reminding(view: ActionView, action: Action, { clock, reminder, stands }: Clock): View | null {
  const id = String(clock);
  const has = reminder !== null;
  const { after } = courtBefore(view.readings.court, OPS.remindMe.name);
  const isOver = SETTLED.includes(stands) || stands === "taken_back";
  if (!mayBeReminded(view, action) || (isOver && !has)) return null;
  const remind = act(OPS.remindMe, {
    key: id,
    label: has ? "screen.action.remind-again" : "screen.action.remind",
    args: ({ typed }) => {
      const on = typed(`remind-${id}`);
      return on === "" ? { missing: "screen.due-date.day-needed" } : { clock: id, on };
    },
    ...after,
  });
  return layout(
    "stack",
    !has
      ? null
      : small(
          said(reminder <= today(view) ? "screen.action.reminder-came" : "screen.action.reminder-set"),
          space,
          day(reminder),
        ),
    fold(
      `remind-${id}`,
      "screen.action.remind",
      form(
        small(said("screen.action.remind-says")),
        field({ name: `remind-${id}`, label: "screen.action.remind-on", takes: "day" }),
        remind,
        !has
          ? null
          : act(OPS.remindMe, {
              key: `${id}-none`,
              label: "screen.action.remind-no-more",
              tone: "quiet",
              args: () => ({ clock: id, on: null }),
            }),
      ),
    ),
  );
}

/** The letter that a date goes with, where one is named. */
const withLetter = (view: ActionView, entry: string): View => {
  const letter = entriesOf(view).find((one) => String(one.entry) === entry);
  return together(
    said(codeWord("action-dates", "entry")),
    space,
    letter === undefined ? said("screen.action.earlier-letter") : entryInLine(letter),
  );
};

function dateRow(view: ActionView, action: Action, clock: Clock): View {
  const { metOn, why, proposed, statedBy, at, toldBy, stands } = clock;
  const id = String(clock.clock);
  return row({
    key: id,
    words: clockSaid(view, clock),
    end: stands === "overdue" ? tag("screen.action.passed", { as: "attention" }) : null,
    beneath: line(
      byAndWhen({ by: String(statedBy), at }),
      proposed === null ? null : said(codeWord("action-dates", proposed)),
      clock.entry === null ? null : withLetter(view, String(clock.entry)),
    ),
    says: layout(
      "stack",
      why === null
        ? null
        : small(said(metOn === null ? "screen.action.settled-why" : "screen.action.met-why"), space, wordsOf(why)),
      toldBy === null ? null : small(said("screen.action.told-by-duty")),
      clock.due === null
        ? null
        : fold(
            `${id}-how`,
            "screen.due-date.how",
            workedOut(id, clock.due as DueTold, { isUnfound: clock.isDueUnfound === true }),
          ),
      reminding(view, action, clock),
      mayHere(view, action) ? settling(view, clock) : null,
    ),
  });
}

/** The dates in one file, which the member saves and opens in a calendar of their own. */
// canon:hjf749 — A member may download a one-off file of their own deadlines; a subscription feed is rejected
function asFile(view: ActionView, action: Action): View {
  const { file } = view.memory;
  return layout(
    "stack",
    layout(
      "acts",
      act(OPS.deadlinesFile, {
        label: "screen.action.file",
        args: () => ({ actions: [String(action.action)] }),
        then: ({ file: text, undated }) => view.remember({ file: { text, undated } }),
      }),
    ),
    file === null
      ? null
      : together(
          small(said("screen.action.file-is")),
          toKeep({ text: file.text, file: "dates.ics", shown: false }),
          file.undated === 0
            ? null
            : small(said({ key: "screen.action.file-undated", values: { count: file.undated } })),
        ),
  );
}

/** Every date of the action, those a rule would give, and stating one. */
// canon:3x3dej — Every deadline names its basis, one of five kinds, and a duty takes only the first four
export function dates(view: ActionView, action: Action): View {
  const { memory, readings, remember, liking } = view;
  const { court, zone } = readings;
  const subject = String(action.action);
  const office = subjectsOf(action.to)[0] ?? null;
  const may = mayHere(view, action);
  const read = valueOf(readings.clocks);
  return section(
    "screen.action.dates",
    layout(
      "stack",
      courtBeforeAny(
        court,
        ...(may ? [OPS.settleClock.name] : []),
        ...(mayBeReminded(view, action) && read !== null && read.items.length > 0 ? [OPS.remindMe.name] : []),
      ),
      state(readings.clocks, ({ items }) => layout("sheet", ...items.map((one) => dateRow(view, action, one))), {
        none: ({ items }) => items.length === 0,
        empty: note(said("screen.action.dates-none")),
      }),
      read?.next == null ? null : small(said("screen.start-action.dates-more")),
      read === null || read.items.length === 0 ? null : asFile(view, action),
      !may
        ? null
        : together(
            state(readings.proposed, (told) =>
              told.dates.length === 0
                ? null
                : together(
                    small(said("screen.action.dates-proposed")),
                    proposals({
                      ...{ action: subject, dates: told.dates, laws: action.laws, court, zone, liking },
                      needsLaw: asksForRecords(view, action) !== false,
                      letter: (entry) => withLetter(view, entry),
                    }),
                  ),
            ),
            statingDate({
              ...{ action: subject, laws: action.laws, court, zone, liking, remember },
              ...{ basis: memory.basis, cites: memory.cites, looking: memory.looking, found: maybe(readings.held) },
              replies: lettersToChoose(view, ({ is }) => is === "received"),
              ...(office !== null && {
                events: {
                  found: asked(readings.events),
                  isAsked: memory.eventsOf !== null,
                  ask: () => remember({ eventsOf: office }),
                },
              }),
            }),
          ),
    ),
  );
}
