// What reads at a glance on a dashboard, each drawn once.

import type { BriefEvent, NextStep, ReadingShown, View, ViewPart } from "../../contract.ts";
import { type Content, contentOf, element, made, type Phrase, parts, sayIt } from "../view.ts";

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

export const machineWork = (by: ViewPart, ...body: readonly ViewPart[]): View =>
  made(
    element("div", { class: "cs-machinework" }, [
      element("span", { class: "by" }, [sayIt("mark.origin.machine.name"), { is: "text", text: ". " }, ...parts(by)]),
      ...body.flatMap(parts),
    ]),
  );
