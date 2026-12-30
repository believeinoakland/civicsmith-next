// Changing what a version says: its name, and the words, the order and the side trips of its steps, any of which can be left
// out. It adds none: a step nobody recorded is refused, and new ones come by recording again.
//
// canon:ka5293 — A team's script is versioned and retired, never deleted; no person approves or widens it, and every change is recorded

import {
  act,
  type Choice,
  field,
  form,
  layout,
  type Phrase,
  press,
  row,
  said,
  section,
  strong,
  together,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import { LIMITS, OWN, pageOf, small } from "./parts.ts";
import type { Memory, Script, WizardsView } from "./seen.ts";
import { placeOf } from "./steps.ts";
import { walker } from "./walker.ts";

type Body = NonNullable<Script["body"]>;
type Revising = NonNullable<Memory["revising"]>;
const NONE = "none";
const oneLine = (text: string): string => text.replace(/\s+/g, " ").trim();

/** Every step as it stands. A side trip that nobody is offered any more is let go, since no version may be saved with it. */
export const revisingOf = ({ steps }: Body): Revising => ({
  steps: steps.map((_, at) => at),
  trips: new Map(steps.map(({ trip }, at) => [at, trip === null ? null : (walker.find(trip)?.wizard ?? null)])),
});

/** The step moved up, or left out where `to` is `null`. */
const movedIn = (steps: readonly number[], from: number, to: number | null): readonly number[] => {
  const rest = steps.filter((_, at) => at !== from);
  return to === null ? rest : [...rest.slice(0, to), steps[from] as number, ...rest.slice(to)];
};

/** The form for it. */
export function revisingForm(view: WizardsView, { script, version }: Script, body: Body, now: Revising): View {
  const { remember, go } = view;
  const change = (revising: Partial<Revising>): void => remember({ revising: { ...now, ...revising } });
  // canon:2t76ny — A wizard step may start another wizard and return to the step it left
  const trips: readonly Choice[] = [
    { value: NONE, words: said("screen.wizards.trip-none") },
    ...[...OWN, ...walker.now.team]
      .filter(({ wizard, begins }) => wizard !== script && begins !== null)
      .map(({ wizard, name }) => ({ value: wizard, words: name })),
  ];
  const moves = (label: Phrase, means: Phrase, step: number, at: number, to: number | null): View =>
    press({
      label,
      means,
      key: `${step}-${to === null ? "out" : to < at ? "up" : "down"}`,
      tone: "quiet",
      does: () => change({ steps: movedIn(now.steps, at, to) }),
    });
  const says = (step: number, part: "what" | "why", label: Phrase): View =>
    field({
      name: `${part}-${step}`,
      label,
      takes: "lines",
      most: LIMITS[part],
      starts: body.steps[step]?.[part] ?? "",
    });
  const stepOf = (step: number, at: number): View | null => {
    const one = body.steps[step];
    if (one === undefined) return null;
    return row({
      key: `step-${step}`,
      words: together(strong(said({ key: "screen.wizards.step-at", values: { step: at + 1 } })), placeOf(one)),
      says: layout(
        "stack",
        says(step, "what", "screen.wizards.what"),
        says(step, "why", "screen.wizards.why-needed"),
        one.draft === null
          ? null
          : [
              small(said("screen.wizards.draft")),
              layout("passage", written(one.draft)),
              field({
                name: `draft-${step}`,
                label: "screen.wizards.draft-words",
                takes: { any: [{ value: "out", words: said("screen.wizards.draft-out") }] },
                choices: "plain",
              }),
            ],
        field({
          name: `trip-${step}`,
          label: "screen.wizards.trip-through",
          takes: { one: trips },
          choices: "menu",
          atOnce: {
            stands: now.trips.get(step) ?? NONE,
            choose: (value) => change({ trips: new Map([...now.trips, [step, value === NONE ? null : value]]) }),
          },
        }),
        layout(
          "acts",
          at === 0 ? null : moves("screen.wizards.step-up", "screen.wizards.step-up-means", step, at, at - 1),
          at === now.steps.length - 1
            ? null
            : moves("screen.wizards.step-down", "screen.wizards.step-down-means", step, at, at + 1),
          moves("screen.wizards.step-out", "screen.wizards.step-out-means", step, at, null),
        ),
      ),
    });
  };
  return section(
    "screen.wizards.revising",
    form(
      layout("note", said("screen.wizards.revising-says")),
      field({
        name: "name",
        label: "screen.wizards.name",
        help: "screen.wizards.name-help",
        takes: "line",
        most: LIMITS.name,
        starts: body.name,
      }),
      layout("sheet", ...now.steps.map(stepOf)),
      layout(
        "acts",
        act(OPS.reviseScript, {
          on: script,
          tone: "primary",
          args: ({ typed, ticked }) => {
            if (oneLine(typed("name")) === "") return { missing: "screen.wizards.name-needed" };
            if (now.steps.length === 0) return { missing: "screen.wizards.steps-needed" };
            const steps = now.steps.flatMap((step) => {
              const one = body.steps[step];
              if (one === undefined) return [];
              const [what, why] = [oneLine(typed(`what-${step}`)), oneLine(typed(`why-${step}`))];
              return [
                {
                  screen: one.screen,
                  act: one.act,
                  what: what === "" ? null : what,
                  why: why === "" ? null : why,
                  draft: ticked(`draft-${step}`).includes("out") ? null : one.draft,
                  trip: now.trips.get(step) ?? null,
                },
              ];
            });
            return { script, version, body: { name: oneLine(typed("name")), steps }, mark: null };
          },
          then: ({ written: made }) => {
            remember({ revising: null });
            go(pageOf(script, made.version));
          },
        }),
        press({
          label: "screen.wizards.revising-stop",
          means: "screen.wizards.revising-stop-means",
          tone: "quiet",
          does: () => remember({ revising: null }),
        }),
      ),
    ),
  );
}
