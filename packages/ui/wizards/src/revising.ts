// Changing what a version says: its name, and the words, the order and the side trips of its steps, any of which can be left
// out. It adds none: a step nobody recorded is refused, and new ones come by recording again.
//
// canon:ka5293 — A team's script is versioned and retired, never deleted; no person approves or widens it, and every change is recorded

import {
  act,
  type Choice,
  called,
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

type Revising = NonNullable<Memory["revising"]>;
const NONE = "none";
const oneLine = (text: string): string => text.replace(/\s+/g, " ").trim();

/** Every step as it stands. A side trip that the program finds at fault is let go, since no version may be saved with it. */
export const revisingOf = ({ version, faults }: Script, body: Revising["body"]): Revising => {
  const astray = new Set(faults.flatMap(({ code, step }) => (code.startsWith("trip_") ? [step - 1] : [])));
  return {
    version,
    body,
    steps: body.steps.map((_, at) => at),
    trips: new Map(body.steps.map(({ trip }, at) => [at, astray.has(at) ? null : trip])),
  };
};

/** The step moved up, or left out where `to` is `null`. */
const movedIn = (steps: readonly number[], from: number, to: number | null): readonly number[] => {
  const rest = steps.filter((_, at) => at !== from);
  return to === null ? rest : [...rest.slice(0, to), steps[from] as number, ...rest.slice(to)];
};

/** The form for it. A colleague's version is never passed over unseen: one saved since is said before this one is. */
export function revisingForm(view: WizardsView, { script, newest: read }: Script, now: Revising): View {
  const { remember, go } = view;
  const { version, body } = now;
  const newest = Math.max(read, view.memory.newest);
  const change = (revising: Partial<Revising>): void => remember({ revising: { ...now, ...revising } });
  // canon:2t76ny — A wizard step may start another wizard and return to the step it left
  const trips: readonly Choice[] = [
    { value: NONE, words: said("screen.wizards.trip-none") },
    ...[...OWN, ...walker.now.team]
      .filter(({ wizard, begins }) => wizard !== script && begins !== null)
      .map(({ wizard, name }) => ({ value: wizard, words: name })),
  ];
  // The team's own may not have been read: what the step has is kept all the same.
  const tripsOf = (stands: string): readonly Choice[] =>
    trips.some(({ value }) => value === stands)
      ? trips
      : [...trips, { value: stands, words: said("screen.wizards.trip-kept") }];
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
      name: `${part}-${version}-${step}`,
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
      words: together(
        strong(said({ key: "screen.wizards.step-at", values: { step: at + 1 } })),
        called(" "),
        placeOf(one),
      ),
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
                name: `draft-${version}-${step}`,
                label: "screen.wizards.draft-words",
                takes: { any: [{ value: "out", words: said("screen.wizards.draft-out") }] },
                choices: "plain",
              }),
            ],
        field({
          name: `trip-${version}-${step}`,
          label: "screen.wizards.trip-through",
          takes: { one: tripsOf(now.trips.get(step) ?? NONE) },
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
      newest === version
        ? null
        : layout("note", said({ key: "screen.wizards.revising-newer", values: { version, newest } })),
      field({
        name: `name-${version}`,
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
            if (oneLine(typed(`name-${version}`)) === "") return { missing: "screen.wizards.name-needed" };
            if (now.steps.length === 0) return { missing: "screen.wizards.steps-needed" };
            const steps = now.steps.flatMap((step) => {
              const one = body.steps[step];
              if (one === undefined) return [];
              const [what, why] = [oneLine(typed(`what-${version}-${step}`)), oneLine(typed(`why-${version}-${step}`))];
              return [
                {
                  screen: one.screen,
                  act: one.act,
                  what: what === "" ? null : what,
                  why: why === "" ? null : why,
                  draft: ticked(`draft-${version}-${step}`).includes("out") ? null : one.draft,
                  trip: now.trips.get(step) ?? null,
                },
              ];
            });
            return { script, version, body: { name: oneLine(typed(`name-${version}`)), steps }, mark: null };
          },
          first: async (args, _, send) => {
            const { newest: there } = await send(OPS.readScript, { script, version: null });
            if (there <= newest) return args;
            remember({ newest: there });
            return { missing: "screen.wizards.revised-meanwhile" };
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
