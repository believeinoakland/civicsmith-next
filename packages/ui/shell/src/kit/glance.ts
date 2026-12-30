// What reads at a glance on a dashboard, each drawn once.

import type {
  AreaShown,
  BriefEvent,
  DaysShown,
  HourGridShown,
  MeterShown,
  NextStep,
  ReadingShown,
  Urgent,
  View,
  ViewPart,
} from "../../contract.ts";
import { type Content, contentOf, element, icon, made, mark, type Phrase, parts, sayIt } from "../view.ts";

const count = (value: number): Content => ({ is: "figure", value });

const bars = (weeks: readonly number[], word: Phrase): Content => {
  const most = Math.max(1, ...weeks);
  // canon:0rsab6 — Every chart and badge has a text equivalent a screen reader can speak
  return element("span", { class: "mk-spark", role: "img", "aria-label": { words: [sayIt(word)] } }, [
    ...weeks.map((value, at) =>
      element("i", {
        class: at === weeks.length - 1 ? "now" : null,
        "data-tall": Math.max(1, Math.round((20 * value) / most)),
      }),
    ),
    element("b", {}, [sayIt(word)]),
  ]);
};

// canon:rv0aqz — What reads at a glance on a dashboard
export const activity = (weeks: readonly number[], word: Phrase): View => made(bars(weeks, word));

export const reading = (given: ReadingShown): View =>
  made(
    element("div", { class: "mk-tile" }, [
      element("span", { class: "k" }, [sayIt(given.label)]),
      element("b", { class: "v" }, [count(given.value)]),
      ...(given.change === undefined ? [] : [element("span", { class: "d" }, parts(given.change))]),
      ...(given.weeks === undefined ? [] : [bars(given.weeks.counts, given.weeks.word)]),
    ]),
  );

const PEOPLE_MOST = 4;
export const people = (handles: readonly string[]): View =>
  made(
    element(
      "span",
      {
        class: "mk-people",
        role: "img",
        "aria-label": {
          words: [
            sayIt({ key: "screen.shell.people", values: { count: handles.length, handles: handles.join(", ") } }),
          ],
        },
      },
      [
        ...handles
          .slice(0, PEOPLE_MOST)
          .map((handle) => element("i", {}, [{ is: "text", text: handle.slice(0, 1).toUpperCase() }])),
        element("span", {}, [count(handles.length)]),
      ],
    ),
  );

export const nextSteps = (steps: readonly NextStep[]): View =>
  made(
    element(
      "ol",
      { class: "mk-next" },
      steps.map((step) =>
        element("li", { "aria-current": step.now === true ? "step" : null }, [
          element("span", {}, parts(step.words)),
          ...parts(step.act),
        ]),
      ),
    ),
  );

export const storyInBrief = (events: readonly BriefEvent[]): View =>
  made(
    element(
      "div",
      { class: "mk-tl", role: "list" },
      events.map((event) => {
        const words = [element("b", {}, [{ is: "day", day: event.day }]), ...parts(event.words)];
        const side = (whose: "they" | "we"): Content =>
          element("span", { class: "t" }, event.did === whose ? words : []);
        return element("div", { class: event.did === "we" ? "ev us" : "ev", role: "listitem" }, [
          side("they"),
          element("i", { "aria-hidden": "true" }),
          side("we"),
        ]);
      }),
    ),
  );

/** The most readings a strip holds. */
export const STRIP_MOST = 4;
// canon:zmnsc2 — Every dashboard has three tiers, keeps the rail, and passes two tests
// canon:97p86s — The home never shows a reading at zero or a block with nothing in it
export const strip = (readings: readonly ReadingShown[]): View => {
  const drawn = readings.filter(({ value }) => value !== 0);
  if (drawn.length > STRIP_MOST) throw new Error("a strip of more than four readings");
  if (drawn.length === 0) return made({ is: "several", parts: [] });
  return made(
    element(
      "div",
      { class: "mk-tiles", role: "region" },
      drawn.map((one) => contentOf(reading(one))),
    ),
  );
};

const urgentOf = ({ count: many, words, to }: Urgent): Content =>
  element("a", { class: "cs-ref", href: to }, [element("b", {}, [count(many)]), ...parts(words)]);
// canon:zmnsc2 — Every dashboard has three tiers, keeps the rail, and passes two tests
// canon:97p86s — The home never shows a reading at zero or a block with nothing in it
export const cannotWait = (readings: readonly Urgent[], all: string): View => {
  const drawn = readings.filter((one) => one.count !== 0);
  if (drawn.length > STRIP_MOST) throw new Error("a strip of more than four readings");
  if (drawn.length === 0) return made({ is: "several", parts: [] });
  const summed = drawn.reduce((sum, one) => sum + one.count, 0);
  return made(
    element(
      "div",
      { class: "mk-strip", role: "region", "aria-label": { words: [sayIt("screen.shell.cannot-wait")] } },
      [
        {
          is: "narrow",
          wide: { is: "several", parts: drawn.map(urgentOf) },
          phone: element("span", { class: "mk-strip-sum" }, [
            urgentOf({ count: summed, words: made(sayIt("screen.shell.cannot-wait-all")), to: all }),
          ]),
        },
      ],
    ),
  );
};

// canon:97p86s — The home never shows a reading at zero or a block with nothing in it
export const area = ({ title, to, needs, readings = [], body }: AreaShown): View => {
  const name = element("b", {}, [sayIt(title)]);
  const shown = readings.filter(({ value }) => value !== 0);
  const under = parts(body);
  return made(
    element("div", { class: "mk-ablock" }, [
      element("div", { class: "h" }, [
        to === undefined ? name : element("a", { class: "cs-ref", href: to }, [name]),
        ...(needs === undefined
          ? []
          : needs === null
            ? [element("span", { class: "need quiet" }, [sayIt("screen.shell.block-quiet")])]
            : [element("span", { class: "need" }, parts(needs))]),
      ]),
      ...(shown.length === 0
        ? []
        : [
            element(
              "div",
              { class: "rd" },
              shown.map(({ value, words }) =>
                element("span", { class: "mk-rd" }, [
                  element("b", {}, typeof value === "number" ? [count(value)] : parts(value)),
                  ...parts(words),
                ]),
              ),
            ),
          ]),
      ...under,
    ]),
  );
};

/** From which part of a limit its use is close to it. */
const NEAR = 80;
// canon:rv0aqz — What reads at a glance on a dashboard
export const meter = ({ says, used, limit, small }: MeterShown): View => {
  // Rounded down, so that no part is said to be reached before it is; the least bit more is what a fraction loses.
  const percent = limit === null ? 0 : limit <= 0 ? 100 : Math.floor((100 * used) / limit + 1e-6);
  const near = percent >= NEAR;
  const word =
    percent >= 100 ? "screen.shell.meter-reached" : near ? "screen.shell.meter-near" : "screen.shell.percent";
  return made(
    element(
      "div",
      { class: small === true ? "mk-meter small" : "mk-meter", "data-near": near },
      [
        element("div", { class: "l" }, [
          element("span", {}, parts(says)),
          ...(limit === null ? [] : [element("span", { class: "pct" }, [sayIt({ key: word, values: { percent } })])]),
        ]),
        limit === null
          ? element("div", { class: "track", "aria-hidden": "true" })
          : element(
              "div",
              {
                class: "track",
                role: "img",
                "aria-label": { words: [sayIt({ key: "screen.shell.meter", values: { percent } })] },
              },
              [element("i", { "data-share": Math.min(100, percent) }), element("b", { "data-from": NEAR })],
            ),
      ],
      { tip: mark(sayIt(limit === null ? "screen.shell.meter-unlimited-means" : "screen.shell.meter-means")) },
    ),
  );
};

/** How tall the busiest day stands, and the least a day with nothing does, in pixels. */
const [DAY_TALL, DAY_LEAST] = [44, 2];
// canon:rv0aqz — What reads at a glance on a dashboard
// canon:0rsab6 — Every chart and badge has a text equivalent a screen reader can speak
export const days = ({ label, bars: shown, from, until, says }: DaysShown): View => {
  const most = Math.max(0, ...shown.map(({ value }) => value));
  const under = parts(says);
  return made(
    element("div", { class: "mk-bars" }, [
      element("span", { class: "k" }, [sayIt(label)]),
      element(
        "div",
        { class: "run", role: "group", "aria-label": { words: [sayIt(label)] } },
        shown.map((day, at) =>
          element(
            "i",
            {
              class: at === shown.length - 1 ? "now" : null,
              role: "img",
              "aria-label": { words: parts(day.says) },
              "data-tall": Math.max(DAY_LEAST, most === 0 ? 0 : Math.round((DAY_TALL * day.value) / most)),
            },
            [],
            { tip: mark(...parts(day.says)) },
          ),
        ),
      ),
      element("div", { class: "ax" }, [element("span", {}, parts(from)), element("span", {}, parts(until))]),
      ...(under.length === 0 ? [] : [element("span", { class: "mk-small muted" }, under)]),
    ]),
  );
};

/** The steps above the usual, by how many times it: up to the first, up to the second, and over it. */
const STEPS = [5, 50] as const;
const stepOf = (count: number, usual: number): number => {
  const times = count / Math.max(1, usual);
  return count <= usual ? 0 : times <= STEPS[0] ? 1 : times <= STEPS[1] ? 2 : 3;
};
/** How many columns lie from one hour that is named above the grid to the next. */
const NAMED = 6;
// canon:3xma62 — How hard the team is being tried: the security screen's level and hour grid
export const hourGrid = ({ label, hours, kinds }: HourGridShown): View =>
  made({
    is: "several",
    parts: [
      element(
        "div",
        { class: "cs-heat", role: "group", "aria-label": { words: [sayIt(label)] }, "data-n": hours.length },
        [
          element("span", {}),
          ...hours.map((at, index) => element("span", { class: "t" }, index % NAMED === 0 ? [{ is: "hour", at }] : [])),
          ...kinds.flatMap(({ name, counts, usual }) => [
            element("span", { class: "k" }, [sayIt(name)]),
            ...hours.map((at, index) => {
              const [one, often] = [counts[index] ?? 0, usual[index] ?? 0];
              const says: readonly Content[] = [
                sayIt(name),
                { is: "text", text: ", " },
                { is: "moment", at },
                { is: "text", text: ": " },
                count(one),
                { is: "text", text: ". " },
                sayIt({ key: "screen.shell.hour-usual", values: { usual: often } }),
              ];
              return element("i", { role: "img", "aria-label": { words: says }, "data-x": stepOf(one, often) }, [], {
                tip: mark(...says),
              });
            }),
          ]),
        ],
      ),
      element(
        "div",
        { class: "cs-heatkey" },
        (["hour-step-0", "hour-step-1", "hour-step-2", "hour-step-3"] as const).map((step, index) =>
          element("span", {}, [element("i", { "data-x": index }), sayIt(`screen.shell.${step}`)]),
        ),
      ),
    ],
  });

// canon:rv0aqz — What reads at a glance on a dashboard
export const ranked = (rows: readonly { readonly name: ViewPart; readonly count: number }[]): View => {
  const most = Math.max(1, ...rows.map((one) => one.count));
  return made(
    element(
      "div",
      { class: "mk-where" },
      rows.flatMap((one) => [
        element("span", { class: "k" }, parts(one.name)),
        element("span", {
          class: "bar",
          "aria-hidden": "true",
          "data-share": Math.max(1, Math.round((100 * one.count) / most)),
        }),
        element("span", { class: "n" }, [count(one.count)]),
      ]),
    ),
  );
};

export const message = (...given: readonly ViewPart[]): View =>
  made(element("div", { class: "mk-msg me" }, given.flatMap(parts)));
export const machineWork = (by: ViewPart, ...body: readonly ViewPart[]): View =>
  made(
    element("div", { class: "cs-machinework" }, [
      ...body.flatMap(parts),
      element("span", { class: "by" }, [
        icon("machine"),
        element("span", {}, [sayIt("mark.origin.machine.name"), { is: "text", text: " · " }, ...parts(by)]),
      ]),
    ]),
  );
