// How hard the team is being tried, over a period the administrator chooses, against its own usual: the level in a word,
// then the counts by kind, by hour and by country. The team's security tools stand beneath, in `tools.ts`.

import { codeWord } from "@civicsmith/edge-words";
import type { AttemptKind } from "@civicsmith/kernel-credentials";
import {
  type Ask,
  called,
  empty,
  field,
  figure,
  fold,
  heading,
  hourGrid,
  layout,
  level,
  link,
  look,
  moment,
  type Phrase,
  paragraph,
  press,
  ranked,
  type Screen,
  type ScreenView,
  said,
  screenAddress,
  section,
  state,
  strong,
  subsection,
  table,
  together,
  type View,
} from "@civicsmith/ui-shell";
import { type Answer, OPS } from "./ops.ts";
import { AT, asked, hourOf, midnight, space } from "./parts.ts";
import { checking, NO_TOOL, type ToolMemory, tools } from "./tools.ts";

type Picture = Answer<"securityPeriod">;
export type SecurityReads = {
  readonly picture?: Picture;
  readonly zone?: Answer<"teamZone">;
  readonly tools?: Answer<"securityTools">;
  readonly scanner?: Answer<"scannerState">;
  readonly catalog?: Answer<"toolCatalog">;
};
type Memory = ToolMemory & {
  readonly period: Period;
  /** The first instant and the last of the days the member set, where they did. */
  readonly dates: { readonly from: string; readonly to: string } | null;
  /** The first hour of the day of the period whose hours are drawn; the one with the busiest hour until another is chosen. */
  readonly day: string | null;
  /** That the days were to be shown before both were given. */
  readonly undated: boolean;
};
export type Security = ScreenView<SecurityReads, Memory>;

const [HOUR, DAY] = [3_600_000, 86_400_000];
/** The periods offered, and how many whole hours each reaches back beyond the hour going on. */
// canon:a48ekq — The security screen: a period, the level in a word, an hour grid, and counts by country
const PERIODS = { hour: 1, day: 23, week: 167, month: 719 } as const;
type Period = keyof typeof PERIODS | "dates";

const instant = (at: number): string => new Date(at).toISOString();
/** What is asked for a period: from its first hour through the one going on, or the days the member set, whole; `null`
 *  until those are set. */
function spanOf({ period, dates }: Pick<Memory, "period" | "dates">, now: number): Memory["dates"] {
  if (period === "dates") return dates;
  const hour = hourOf(now);
  return { from: instant(hour - PERIODS[period] * HOUR), to: instant(hour + HOUR) };
}
/** The days a member set, both whole in the team's zone, but never past the hour going on. */
const daysSet = (from: string, to: string, zone: string, now: number): NonNullable<Memory["dates"]> => ({
  from: instant(midnight(from, zone)),
  to: instant(Math.min(midnight(nextDay(to), zone), hourOf(now) + HOUR)),
});
const nextDay = (day: string): string => new Date(Date.parse(`${day}T00:00:00Z`) + DAY).toISOString().slice(0, 10);

// ---- the period ----

const PERIOD_WORDS = {
  hour: "screen.security.period-hour",
  day: "screen.security.period-day",
  week: "screen.security.period-week",
  month: "screen.security.period-month",
  dates: "screen.security.period-dates",
} as const satisfies Record<Period, Phrase>;

const zoneOf = ({ readings }: Security): string => {
  const zone = asked(readings.zone);
  return zone.is === "read" ? (zone.value.zone ?? "UTC") : "UTC";
};
const choosing = (view: Security): View => {
  const { memory, remember, now } = view;
  return together(
    field({
      name: "period",
      label: "screen.security.period",
      takes: { one: Object.entries(PERIOD_WORDS).map(([value, words]) => ({ value, words: said(words) })) },
      choices: "menu",
      atOnce: {
        stands: memory.period,
        choose: (value) => {
          if (value in PERIOD_WORDS) remember({ period: value as Period, day: null, undated: false });
        },
      },
    }),
    memory.period !== "dates"
      ? null
      : together(
          layout(
            "columns",
            field({ name: "from", label: "screen.security.from", takes: "day" }),
            field({
              name: "to",
              label: "screen.security.to",
              help: "screen.security.dates-help",
              takes: "day",
            }),
          ),
          layout(
            "acts",
            press({
              label: "screen.security.show",
              means: "screen.security.show-means",
              icon: "search",
              does: ({ typed }) => {
                const [from, to] = [typed("from"), typed("to")];
                const undated = from === "" || to === "";
                remember({
                  dates: undated ? null : daysSet(from, to, zoneOf(view), now()),
                  day: null,
                  undated,
                });
              },
            }),
          ),
          memory.undated ? layout("note", said("screen.security.dates-needed")) : null,
        ),
  );
};

// ---- the level ----

const LEVELS = {
  ordinary: ["screen.security.level-ordinary", "screen.security.ordinary"],
  raised: ["screen.security.level-raised", "screen.security.raised"],
  high: ["screen.security.level-high", "screen.security.high"],
} as const satisfies Record<Picture["level"], readonly [Phrase, Phrase]>;

/** The level and one plain sentence: what was unusual, since when, and whether anybody may have got in. */
// canon:3xma62 — How hard the team is being tried: the security screen's level and hour grid
const levelOf = (picture: Picture): View => {
  const [word, sentence] = LEVELS[picture.level];
  const through = picture.counted.includes("through") ? picture.totals.counts.through : 0;
  const uncounted = KINDS.filter((kind) => !picture.counted.includes(kind));
  return layout(
    "box",
    paragraph(
      level(picture.level, word, "screen.security.level-means"),
      space,
      strong(said(through > 0 ? "screen.security.through" : sentence)),
    ),
    layout(
      "small",
      picture.since === null
        ? said("screen.security.near-usual")
        : together(said("screen.security.since"), space, moment(picture.since), called(".")),
      through > 0 ? together(space, said("screen.security.through-do")) : null,
    ),
    uncounted.length === 0
      ? null
      : layout(
          "small",
          said("screen.security.uncounted"),
          space,
          ...uncounted.map((kind, index) => [index === 0 ? null : called("; "), said(codeWord("credentials", kind))]),
        ),
  );
};

// ---- the counts ----

const KINDS = ["signin", "credential", "rate", "handover", "through"] as const satisfies readonly AttemptKind[];

/** The period cut into stretches of 24 hours, the last ending with it, so that the hours of each stand in one grid. */
function stretches(hours: Picture["hours"]): readonly Picture["hours"][] {
  const cut: Picture["hours"][] = [];
  for (let end = hours.length; end > 0; end -= 24) cut.unshift(hours.slice(Math.max(0, end - 24), end));
  return cut;
}
const totalOf = (hours: Picture["hours"]): number => hours.reduce((sum, { counts }) => sum + counts.total, 0);

const grid = ({ memory, remember }: Security, { hours, counted, totals }: Picture): View => {
  const days = stretches(hours);
  const shown =
    days.find(([first]) => first?.hour === memory.day) ??
    days.find((one) => one.some(({ hour }) => hour === totals.busiest)) ??
    days.at(-1) ??
    [];
  return subsection(
    "screen.security.by-hour",
    days.length < 2
      ? null
      : field({
          name: "day",
          label: "screen.security.which-day",
          takes: {
            one: days.map((one) => ({
              value: one[0]?.hour ?? "",
              words: together(
                moment(one[0]?.hour ?? ""),
                called(" · "),
                said({ key: "screen.security.attempts", values: { count: totalOf(one) } }),
              ),
            })),
          },
          choices: "menu",
          atOnce: { stands: shown[0]?.hour ?? "", choose: (day) => remember({ day }) },
        }),
    hourGrid({
      label: "screen.security.by-hour",
      hours: shown.map(({ hour }) => hour),
      kinds: KINDS.filter((kind) => counted.includes(kind)).map((kind) => ({
        name: codeWord("credentials", kind),
        counts: shown.map(({ counts }) => counts[kind]),
        usual: shown.map(({ usual }) => usual[kind]),
      })),
    }),
    layout("note", said("screen.security.by-hour-says")),
  );
};

const totalsOf = ({ hours, counted, totals }: Picture): View =>
  subsection(
    "screen.security.totals",
    table({
      name: "totals",
      rows: KINDS.filter((kind) => counted.includes(kind)).map((kind) => ({
        kind,
        busiest: hours.reduce<Picture["hours"][number] | null>(
          (most, one) => (one.counts[kind] > (most?.counts[kind] ?? 0) ? one : most),
          null,
        ),
      })),
      key: ({ kind }) => kind,
      columns: [
        { heading: "screen.security.kind", cell: ({ kind }) => said(codeWord("credentials", kind)) },
        { heading: "screen.security.this-period", figures: true, cell: ({ kind }) => figure(totals.counts[kind]) },
        { heading: "screen.security.usual", figures: true, cell: ({ kind }) => figure(totals.usual[kind]) },
        {
          heading: "screen.security.busiest",
          cell: ({ kind, busiest }) =>
            busiest === null
              ? said("screen.security.busiest-none")
              : together(moment(busiest.hour), called(" · "), figure(busiest.counts[kind])),
        },
      ],
    }),
    layout("note", said("screen.security.counts-only")),
  );

/** How many countries are named; the rest are added up. */
const COUNTRIES = 8;
/** The platform's label for a request that came through the Tor network, which is of no country. */
const TOR = "T1";
/** A country by its name in the member's language, or by the platform's label where the browser has none for it. */
const countryNamed = (country: string, language: string): View => {
  if (country === TOR) return said("screen.security.tor");
  try {
    return called(new Intl.DisplayNames([language], { type: "region" }).of(country) ?? country);
  } catch {
    return called(country);
  }
};
// canon:a48ekq — The security screen: a period, the level in a word, an hour grid, and counts by country
const from = ({ liking }: Security, { countries, unplaced }: Picture): View => {
  const others = countries.slice(COUNTRIES);
  return subsection(
    "screen.security.where",
    countries.length === 0
      ? empty("screen.security.where-none")
      : ranked([
          ...countries.slice(0, COUNTRIES).map(({ country, count }) => ({
            name: countryNamed(country, liking.language),
            count,
          })),
          ...(others.length === 0
            ? []
            : [
                {
                  name: said({ key: "screen.security.where-others", values: { count: others.length } }),
                  count: others.reduce((sum, { count }) => sum + count, 0),
                },
              ]),
        ]),
    unplaced === 0 ? null : layout("small", said({ key: "screen.security.unplaced", values: { count: unplaced } })),
    layout("note", said("screen.security.where-says")),
  );
};

// ---- the screen ----

// canon:pe24m0 — Security
export const security: Screen<SecurityReads, Memory> = {
  id: "security",
  at: AT.security,
  frame: "working",
  title: "screen.security.title",
  place: "settings",
  memory: { period: "day", dates: null, day: null, undated: false, ...NO_TOOL },
  asks: (_, memory, me, _beside, now): { readonly [K in keyof SecurityReads]: Ask<SecurityReads[K]> } => {
    if (me?.administrator !== true) return {};
    const span = spanOf(memory, now());
    return {
      zone: look(OPS.teamZone, {}),
      tools: look(OPS.securityTools, {}),
      scanner: look(OPS.scannerState, {}),
      ...(span !== null && { picture: look(OPS.securityPeriod, span) }),
      ...(memory.adding && { catalog: look(OPS.toolCatalog, {}) }),
    };
  },
  draw: (view) => {
    const { me, memory, readings } = view;
    const head = heading("screen.security.purpose", "screen.security.title", said("screen.security.says"));
    if (me?.administrator !== true) return together(head, layout("note", said("screen.security.administrators-only")));
    return together(
      head,
      choosing(view),
      memory.period === "dates" && memory.dates === null ? null : state(asked(readings.picture), levelOf),
      state(asked(readings.scanner), checking),
      memory.period === "dates" && memory.dates === null
        ? null
        : fold(
            "counts",
            "screen.security.counts",
            state(asked(readings.picture), (picture) =>
              together(grid(view, picture), totalsOf(picture), from(view, picture)),
            ),
          ),
      section("screen.security.told", layout("note", said("screen.security.told-says"))),
      tools(view),
      section(
        "screen.security.do",
        layout(
          "note",
          said("screen.security.do-password"),
          space,
          link(screenAddress(AT.account), said("screen.account.title")),
          called(". "),
          said("screen.security.do-links"),
          space,
          link(screenAddress(AT.members), said("screen.members.title")),
          called(". "),
          said("screen.security.do-hosting"),
        ),
      ),
    );
  },
};
