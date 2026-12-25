// The local facts a live due date is counted on that somebody has to confirm, on How this date was worked out: the days
// closed in a year, an office's hours and a place's time zone, each with its value, what members said of it, and
// confirming, correcting or disputing it.

import { codeWord, type WordKey } from "@civicsmith/edge-words";
import type { DeadlinesRead, LocalFact } from "@civicsmith/substrate-calendar";
import {
  act,
  called,
  field,
  fold,
  form,
  identifier,
  layout,
  list,
  moment,
  type Reading,
  row,
  said,
  section,
  state,
  strong,
  together,
  undetermined,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import { dateShown, gapless, inLine, note } from "./parts.ts";

export type FactsRead = {
  readonly items: readonly LocalFact[];
  readonly next: string | null;
  readonly read: DeadlinesRead;
};
type Value = LocalFact["governing"];
type ClosedDay = { readonly date: string; readonly name: string };
type Span = { readonly day: string; readonly open: string; readonly close: string };
type Told =
  | { readonly is: "zone"; readonly zone: string }
  | { readonly is: "closed"; readonly days: readonly ClosedDay[] }
  | { readonly is: "hours"; readonly weekly: readonly Span[] };

const WEEKDAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
const isWeekday = (day: string): day is (typeof WEEKDAYS)[number] => WEEKDAYS.some((one) => one === day);
const texts = (given: unknown, ...names: readonly string[]): boolean =>
  typeof given === "object" &&
  given !== null &&
  names.every((name) => typeof (given as Readonly<Record<string, unknown>>)[name] === "string");
/** What a fact says, by its form: a zone is a name, closed days a list, and hours a week. `null` where it has another. */
function toldBy(value: Value): Told | null {
  if (typeof value === "string") return { is: "zone", zone: value };
  if (Array.isArray(value))
    return value.every((one) => texts(one, "date", "name"))
      ? { is: "closed", days: value as unknown as readonly ClosedDay[] }
      : null;
  const weekly = typeof value === "object" && value !== null && "weekly" in value ? value.weekly : null;
  return Array.isArray(weekly) && weekly.every((one) => texts(one, "day", "open", "close"))
    ? { is: "hours", weekly: weekly as unknown as readonly Span[] }
    : null;
}

/** What a fact is of, read from its path: `<profile>/holidays/<year>/list=…`, `<profile>/hours/role=…,body=…` or
 *  `<profile>/time_zone`. The path itself stands beneath, as the profiles have it. */
function ofWhat(path: string): View {
  const [, kind = "", ...rest] = path.split("/");
  const year = kind === "holidays" ? rest.shift() : undefined;
  const whose = rest
    .join("/")
    .split(",")
    .flatMap((part) => {
      const name = part.slice(part.indexOf("=") + 1);
      return name === "" ? [] : [called(plain(name))];
    });
  const what =
    kind === "time_zone"
      ? said("screen.due-date.fact-zone")
      : kind === "hours"
        ? said("screen.due-date.fact-hours")
        : year !== undefined
          ? said({ key: "screen.due-date.fact-closed", values: { year } })
          : null;
  return what === null ? identifier(path) : inLine(what, ...whose);
}
function plain(part: string): string {
  try {
    return decodeURIComponent(part);
  } catch {
    return part;
  }
}

function valueSaid(value: Value): View {
  const told = toldBy(value);
  if (told === null) return undetermined(said("screen.due-date.fact-unworded"));
  if (told.is === "zone") return called(told.zone);
  const lines =
    told.is === "closed"
      ? told.days.map(({ date, name }) => together(dateShown(date), called(` · ${name}`)))
      : told.weekly.map(({ day, open, close }) =>
          together(isWeekday(day) ? said(codeWord("civil-time", day)) : called(day), called(` · ${open} – ${close}`)),
        );
  return lines.length === 0 ? said("screen.due-date.fact-none") : list(lines);
}

/** A value as lines that a member can change, and back. */
const linesOf = (told: Told): string =>
  told.is === "zone"
    ? told.zone
    : told.is === "closed"
      ? told.days.map(({ date, name }) => `${date} ${name}`).join("\n")
      : told.weekly.map(({ day, open, close }) => `${day} ${open} ${close}`).join("\n");
const CLOSED = /^(\d{4}-\d{2}-\d{2})\s+(\S.*)$/;
const HOURS = /^(mon|tue|wed|thu|fri|sat|sun)\s+(\d{2}:\d{2})\s+(\d{2}:\d{2})$/i;
export function valueFrom(is: Told["is"], typed: string): Value | null {
  const lines = typed
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line !== "");
  if (is === "zone") return lines.length === 1 ? (lines[0] ?? null) : null;
  if (is === "closed") {
    const days = lines.map((line) => CLOSED.exec(line));
    return days.includes(null) ? null : days.map((found) => ({ date: found?.[1] ?? "", name: found?.[2] ?? "" }));
  }
  const spans = lines.map((line) => HOURS.exec(line));
  return spans.includes(null)
    ? null
    : {
        weekly: spans.map((found) => ({
          day: (found?.[1] ?? "").toLowerCase(),
          open: found?.[2] ?? "",
          close: found?.[3] ?? "",
        })),
      };
}
const HELP = {
  zone: "screen.due-date.correct-zone",
  closed: "screen.due-date.correct-closed",
  hours: "screen.due-date.correct-hours",
} as const satisfies Readonly<Record<Told["is"], WordKey>>;

/** Correcting a fact: its value as it stands, there to be changed. How the member checked is the reason the act asks. */
function correcting({ path, governing }: LocalFact): ViewPart {
  const told = toldBy(governing);
  if (told === null) return null;
  const name = `correct-${path}`;
  return fold(
    name,
    codeWord("calendar", "correct"),
    form(
      field({
        name,
        label: "screen.due-date.correct-value",
        help: HELP[told.is],
        takes: told.is === "zone" ? "line" : "lines",
        starts: linesOf(told),
      }),
      layout(
        "acts",
        act(OPS.actOnLocalFact, {
          key: "correct",
          label: codeWord("calendar", "correct"),
          args: ({ typed, reason }) => {
            const value = valueFrom(told.is, typed(name));
            return value === null
              ? { missing: "screen.due-date.correct-form" }
              : { path, act: "correct", value, how: reason };
          },
        }),
      ),
    ),
  );
}

/** Confirming a fact as it stands, or disputing it. */
const onFact = (path: string, by: "confirm" | "dispute"): View =>
  act(OPS.actOnLocalFact, {
    key: by,
    label: codeWord("calendar", by),
    ...(by === "dispute" && { tone: "quiet" as const }),
    args: ({ reason }) => ({ path, act: by, value: null, how: reason }),
  });

const factRow = (fact: LocalFact): View => {
  const { path, status, governing, acts, lapses } = fact;
  return row({
    key: path,
    mark: withIcon("clock"),
    words: strong(ofWhat(path)),
    end: said(codeWord("civil-time", status)),
    beneath: [
      identifier(path),
      lapses === null ? null : together(said("screen.due-date.lapses"), gapless, dateShown(lapses)),
    ],
    says: together(
      valueSaid(governing),
      acts.length === 0
        ? null
        : fold(
            `said-${path}`,
            "screen.due-date.fact-said",
            list(
              acts.map(({ act: did, by, at, how }) =>
                together(
                  said(codeWord("calendar", did)),
                  called(` · ${by} · `),
                  moment(at),
                  called(": "),
                  written(how),
                ),
              ),
            ),
          ),
      layout("acts", onFact(path, "confirm"), onFact(path, "dispute")),
      correcting(fact),
    ),
  });
};

/** The holidays, hours and zones that a due date of the team's rests on and nobody has confirmed lately. */
// canon:c6qy4p — A confirmation lapses at its horizon, and the facts a live deadline reads that are due for confirmation are listed
// canon:c5aw5h — Each member's confirmation, correction or dispute of a local fact is recorded, and only a member confirms
export const toConfirm = (facts: Reading<FactsRead>): View =>
  section(
    "screen.due-date.confirm",
    state(facts, ({ items, next, read: { sources, refused } }) =>
      together(
        items.length === 0
          ? null
          : together(note("screen.due-date.confirm-says"), layout("sheet", ...items.map(factRow))),
        next === null ? null : note("screen.due-date.confirm-more"),
        // canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
        sources === 0 || refused.length > 0
          ? undetermined(said("screen.due-date.confirm-unread"))
          : items.length === 0
            ? note("screen.due-date.confirm-none")
            : null,
      ),
    ),
  );
