// The dates that an option hangs on, as it is written: each with what is due, the day, and where that comes from. No day of a
// rule is typed here: only one that a law, a report, a contract or a commitment states itself, by a passage that states it.

import { codeWord } from "@civicsmith/edge-words";
import {
  called,
  day,
  field,
  foundIn,
  type Given,
  layout,
  type Missing,
  type Phrase,
  press,
  row,
  said,
  section,
  state,
  together,
  undetermined,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { chosenRow } from "./choosing.ts";
import type { Answer } from "./ops.ts";
import { asked, asText, choosingAtOnce, joined, line, small, wentFrom, whenOf } from "./parts.ts";
import { lookedFor } from "./plan-looking.ts";
import { missing, whenDay } from "./plan-parts.ts";
import type { DateMade, Option, Place, PlanView, Writing } from "./plan-seen.ts";

const BASES = ["window", "commitment", "report", "contract", "law", "dependency"] as const;
type From = (typeof BASES)[number];
export const WORDS = {
  window: ["screen.due-date.by-window", "screen.due-date.by-window-means"],
  commitment: ["screen.due-date.by-commitment", "screen.due-date.by-commitment-means"],
  report: ["screen.due-date.by-report", "screen.due-date.by-report-means"],
  contract: ["screen.due-date.by-contract", "screen.due-date.by-contract-means"],
  law: ["screen.due-date.by-law", "screen.due-date.by-law-means"],
  dependency: ["screen.due-date.by-dependency", "screen.due-date.by-dependency-means"],
} as const satisfies Readonly<Record<From, readonly [Phrase, Phrase]>>;
/** The most dates that one option holds. */
const MOST = 20;

/** The dates an option has, as the form begins with them: each keeps its basis unless it is taken off. */
export const datesOf = ({ dates }: Option): readonly DateMade[] =>
  dates.map(({ date, says }, nth) => ({ nth, key: date, says: says.words ?? "", basis: null, shown: null }));

const placeSaid = (place: Place): View =>
  place.kind === "document"
    ? said("screen.document.whole")
    : "page" in place && typeof place.page === "number"
      ? said({ key: "screen.document.page", values: { page: place.page + 1 } })
      : called(asText(place.ref));
const nameIn = (found: Answer<"search">, id: unknown): string => {
  const held = found.documents.find(({ document }) => String(document) === String(id));
  return held === undefined ? "" : asText(held.name?.trim() || held.address || held.uncaptured || "");
};
const documentCalled = (name: string): View => (name === "" ? said("screen.intake.no-name") : called(name));

/** The passage that states the day. */
// canon:3x3dej — Every deadline names its basis, one of five kinds, and a duty takes only the first four
const citing = ({ readings }: PlanView, writing: Writing, remake: (change: Partial<Writing>) => void): View =>
  writing.cites !== null
    ? chosenRow(
        "cites",
        documentCalled(writing.cites.name),
        () => remake({ cites: null }),
        placeSaid(writing.cites.place),
      )
    : lookedFor(writing, remake, {
        ...{ slot: "cites", label: "screen.action.cites", help: "screen.action.cites-help" },
        found: asked(readings.passages),
        all: (found) => ({
          isWhole: found.lanes.every((lane) => lane.searched && lane.looked === "whole" && lane.next === null),
          offered: found.lanes
            .flatMap((lane) => (lane.searched && lane.of === "passages" ? lane.hits : []))
            .flatMap(({ document, place, excerpt }, at) => {
              if (place === null || excerpt === null) return [];
              const name = nameIn(found, document);
              const shift = excerpt.cutBefore ? 1 : 0;
              return [
                {
                  key: `${document}-${at}`,
                  shown: foundIn(
                    `${excerpt.cutBefore ? "…" : ""}${excerpt.text}${excerpt.cutAfter ? "…" : ""}`,
                    excerpt.matches.map(({ from, to }) => ({ from: from + shift, to: to + shift })),
                  ),
                  says: line(documentCalled(name), placeSaid(place)),
                  take: () => remake({ cites: { id: String(document), name, place }, sought: null }),
                },
              ];
            }),
        }),
      });

/** The events that a day may have to come before: those of the office it addresses. */
function events(view: PlanView, { whom, to, nth }: Writing): View {
  if (whom !== "office" || to === null) return small(said("screen.plan.event-office-first"));
  return state(asked(view.readings.events), ({ items, next, removed }) =>
    together(
      items.length === 0
        ? small(said("screen.action.events-none"))
        : field({
            ...{ name: `event-${nth}`, label: "screen.action.which-event", choices: "menu" },
            takes: {
              one: items.map(({ id, kind, when, putOff }) => ({
                value: String(id),
                words: joined([
                  said(codeWord("time", kind)),
                  putOff
                    ? undetermined(said("screen.person.event-put-off"))
                    : when === null
                      ? undetermined(said("screen.person.event-undated"))
                      : whenOf(when),
                ]),
              })),
            },
          }),
      next === null ? null : small(said("screen.project.choices-part")),
      wentFrom(view, [...removed, ...items.flatMap((one) => one.removed)]),
    ),
  );
}

/** The day as its fields give it, with its basis; or what is missing of it. */
function basisGiven(
  { readings }: PlanView,
  { nth, dateFrom, cites }: Writing,
  { typed, chosen }: Given,
): { readonly basis: unknown; readonly day: string | null } | Missing {
  const from = BASES.find((one) => one === dateFrom);
  if (from === undefined) return missing("screen.due-date.basis-needed");
  if (from === "dependency") {
    const [event, lead, why] = [chosen(`event-${nth}`), typed(`lead-${nth}`).trim(), typed(`before-${nth}`).trim()];
    if (event === null) return missing("screen.action.event-needed");
    if (!/^\d{1,4}$/.test(lead)) return missing("screen.due-date.lead-needed");
    if (why === "") return missing("screen.due-date.why-needed");
    return { day: null, basis: { basis: from, precedes: event, lead: Number(lead), why } };
  }
  if (from !== "window" && cites === null) return missing("screen.action.cites-needed");
  const on = typed(`day-${nth}`);
  if (on === "") return missing("screen.due-date.day-needed");
  const when = whenDay(asked(readings.zone), on);
  if ("missing" in when) return when;
  const date = when.at;
  const passage = cites === null ? null : { document: cites.id, extent: cites.place };
  return {
    day: on,
    basis:
      from === "window"
        ? { basis: "window", date }
        : from === "commitment"
          ? { basis: "commitment", date, cites: passage }
          : from === "law"
            ? { basis: "rule", statedBy: "law", anchor: { at: date }, cites: passage }
            : { basis: "commitment", statedBy: from, date, cites: passage },
  };
}

/** The dates of the option as it is written: those there, each to be worded anew or taken off, and adding one more. */
// canon:qd7rb1 — Computed dates are derived, never stored, and no deadline is invented
// canon:qmmacp — The team's own checkpoint is never a finding about government, and a dependency date is never a legal deadline
export function datesMade(view: PlanView, writing: Writing, remake: (change: Partial<Writing>) => void): View {
  const { memory, remember } = view;
  const { nth, dates, dateFrom } = writing;
  const from = BASES.find((one) => one === dateFrom) ?? null;
  const drop = (at: number) =>
    press({
      ...{ key: `date-off-${at}`, label: "screen.plan.date-off", means: "screen.plan.date-off-means", tone: "quiet" },
      does: () => remake({ dates: dates.filter((one) => one.nth !== at) }),
    });
  return section(
    "screen.plan.dates",
    layout(
      "stack",
      small(said("screen.plan.dates-says")),
      dates.length === 0
        ? null
        : layout(
            "sheet",
            ...dates.map(({ nth: at, key, says, shown }) =>
              row({
                key: `date-${at}`,
                words:
                  key === null
                    ? joined([written(says), shown], ": ")
                    : field({
                        ...{ name: `date-${nth}-${at}`, label: "screen.action.what-is-due", takes: "line" },
                        ...{ most: 2_000, ownWords: true, starts: says },
                      }),
                beneath: key === null ? null : small(said("screen.plan.date-stays")),
                end: drop(at),
              }),
            ),
          ),
      dates.length >= MOST
        ? small(said("screen.plan.dates-full"))
        : choosingAtOnce({
            ...{ name: `date-from-${nth}`, label: "screen.plan.date-add", stands: dateFrom, menu: true },
            all: BASES.map((value) => ({ value, words: said(WORDS[value][0]) })),
            choose: (value) => remake({ dateFrom: value, cites: null, sought: null }),
          }),
      from === null
        ? null
        : layout(
            "stack",
            small(said(WORDS[from][1])),
            field({ name: `due-${nth}`, label: "screen.action.what-is-due", takes: "line", most: 500, ownWords: true }),
            from === "window" || from === "dependency" ? null : citing(view, writing, remake),
            from === "dependency"
              ? together(
                  events(view, writing),
                  field({ name: `lead-${nth}`, label: "screen.due-date.lead", takes: "number" }),
                  field({
                    name: `before-${nth}`,
                    label: "screen.due-date.why",
                    takes: "lines",
                    most: 2_000,
                    ownWords: true,
                  }),
                )
              : field({ name: `day-${nth}`, label: "screen.due-date.stated-day", takes: "day" }),
            memory.dateMissing === null ? null : small(said(memory.dateMissing)),
            press({
              ...{ key: "date-in", label: "screen.plan.date-in", means: "screen.plan.date-in-means" },
              does: (given) => {
                const says = given.typed(`due-${nth}`).trim();
                const got =
                  says === "" ? missing("screen.action.what-is-due-needed") : basisGiven(view, writing, given);
                if ("missing" in got) return remember({ dateMissing: got.missing });
                const last = Math.max(-1, ...dates.map((one) => one.nth));
                remember({
                  dateMissing: null,
                  count: memory.count + 1,
                  writing: {
                    ...writing,
                    dates: [
                      ...dates,
                      {
                        ...{ nth: last + 1, key: null, says, basis: got.basis },
                        shown: together(
                          got.day === null ? said(WORDS.dependency[0]) : day(got.day),
                          called(" · "),
                          said(WORDS[from][0]),
                        ),
                      },
                    ],
                    ...{ dateFrom: "", cites: null, sought: null },
                  },
                });
              },
            }),
          ),
    ),
  );
}
