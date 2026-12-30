// Wizards: every wizard there is, Civicsmith's own and the team's, and one of them read whole. Starting one is the guide's.
//
// Making a team's own (recording, revising, copying, putting in use, retiring, taking in and giving away) isn't here yet.
//
// canon:1zf3sf — Wizards

import type { ScreenWordKey } from "@civicsmith/edge-words";
import { codeWord } from "@civicsmith/edge-words";
import {
  type Ask,
  called,
  empty,
  heading,
  layout,
  link,
  list,
  look,
  type Phrase,
  press,
  quiet,
  type Reading,
  row,
  type Screen,
  type ScreenView,
  said,
  section,
  state,
  strong,
  together,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { LIBRARY, type LibraryWizard } from "./library.ts";
import { type Answer, OPS } from "./ops.ts";
import { AT, OWN, ofTeam, pageOf, type Step, small, timesSaid, type Wizard } from "./parts.ts";
import { walker } from "./walker.ts";

type Reads = {
  readonly times: Answer<"timesFinished">;
  readonly team: Answer<"listScripts">;
  readonly script: Answer<"readScript">;
};
/** The scripts the member has turned to in the list of the team's, the last being the one before the page shown. */
type Memory = { readonly turned: readonly string[] };
type Whole = ScreenView<Reads, Memory>;
/** What the page draws from: it asks for the list, or for the one wizard its address names. */
type WizardsView = Omit<Whole, "readings"> & { readonly readings: Partial<Whole["readings"]> };

const PAGE = 50;
const isTeams = (wizard: string): boolean => wizard.startsWith("WIZ-");

const start = (wizard: string, tone: "primary" | null = null): View =>
  press({
    key: wizard,
    label: "screen.wizards.start",
    means: "screen.wizards.start-means",
    icon: "wizard",
    ...(tone === null ? {} : { tone }),
    does: () => walker.start(wizard),
  });

// ---- the list ----

const beneath = (required: boolean, times: number | null | undefined): View | null => {
  const says: Phrase[] = [
    ...(required ? (["screen.wizards.required"] as const) : []),
    ...(typeof times === "number" ? [timesSaid(times)] : []),
  ];
  return says.length === 0 ? null : together(...says.flatMap((one) => [said(one), called(" ")]));
};

/** Civicsmith's own stand whether or not anything was answered: only how often each was finished is asked. */
// canon:6axazg — Two libraries of wizards, and three that are required
function own({ readings: { times } }: WizardsView): View {
  const counted = times?.is === "read" ? times.value.finished : [];
  return section(
    "screen.wizards.own",
    layout(
      "sheet",
      ...LIBRARY.map(({ wizard, name, says, required, begins }, at) =>
        row({
          key: wizard,
          mark: withIcon("wizard"),
          words: strong(link(pageOf(wizard), said(name))),
          says: said(says),
          // Whoever sets a team up is taken through it before there is anybody to count.
          beneath: beneath(required, begins === null ? null : counted[at]),
          end: begins === null ? null : start(wizard),
        }),
      ),
    ),
    { means: "screen.wizards.own-means" },
  );
}

function turning({ memory: { turned }, remember }: WizardsView, next: string | null): View | null {
  if (next === null && turned.length === 0) return null;
  const way = (label: Phrase, icon: "back" | "next", to: readonly string[]): View =>
    press({ label, means: "screen.intake.page-means", icon, tone: "quiet", does: () => remember({ turned: to }) });
  return layout(
    "acts",
    turned.length === 0 ? null : way("screen.intake.page-back", "back", turned.slice(0, -1)),
    next === null ? null : way("screen.intake.page-next", "next", [...turned, next]),
  );
}

const nameOf = (name: string | null): View => (name === null ? said("screen.wizards.unnamed") : written(name));

/** The team's own that are in use, where it has any. */
function teams(view: WizardsView, reading: Reading<Answer<"listScripts">>): View | null {
  if (reading.is === "read" && reading.value.items.length === 0 && view.memory.turned.length === 0) return null;
  return section(
    "screen.wizards.team",
    state(reading, ({ items, next }) =>
      together(
        layout(
          "sheet",
          ...items.map(({ script, name, broken, finished }) =>
            row({
              key: script,
              mark: withIcon("wizard"),
              words: strong(link(pageOf(script), nameOf(name))),
              ...(broken ? { says: said("screen.wizards.broken") } : {}),
              beneath: said(timesSaid(finished)),
              // One put in use a moment ago by somebody else is started once the guide has read it.
              end: broken || walker.find(script) === null ? null : start(script),
            }),
          ),
        ),
        turning(view, next),
      ),
    ),
    { means: "screen.wizards.team-means" },
  );
}

// ---- one of them ----

/** A screen by its name, or `null` for one that has none of its own. */
const screenNamed = (id: string): Phrase | null => {
  const key = `screen.${id}.title` as ScreenWordKey;
  return LIBRARY_SCREENS.has(id) ? key : null;
};
/** The screens whose names are known to be there: those that Civicsmith's own wizards name. */
const LIBRARY_SCREENS: ReadonlySet<string> = new Set(LIBRARY.flatMap(({ steps }) => steps.map(({ screen }) => screen)));

function stepShown({ screen, what, why, draft, trip }: Step, fault: Phrase | null): View {
  const named = screenNamed(screen);
  const through = trip === null ? null : walker.find(trip);
  return together(
    what === null ? null : strong(what),
    named === null
      ? null
      : [
          called(" "),
          quiet(said({ key: "screen.wizards.on-screen", values: { screen: { key: named as ScreenWordKey } } })),
        ],
    why === null ? null : small(why),
    draft === null ? null : [small(said("screen.wizards.draft")), layout("passage", written(draft))],
    through === null
      ? null
      : small(said("screen.wizards.through"), called(" "), link(pageOf(through.wizard), through.name)),
    fault === null ? null : small(said(fault)),
  );
}
const stepsShown = (steps: readonly Step[], faults: ReadonlyMap<number, Phrase> = new Map()): View =>
  section(
    "screen.wizards.steps",
    layout(
      "box",
      list(
        steps.map((step, at) => stepShown(step, faults.get(at + 1) ?? null)),
        { numbered: true },
      ),
    ),
  );
const toAll = (): View => layout("links", link(pageOf(null), withIcon("back", said("screen.wizards.all"))));

function ownWhole(found: LibraryWizard, wizard: Wizard, { readings: { times } }: WizardsView): View {
  const count = times?.is === "read" ? times.value.finished[0] : null;
  return together(
    heading("screen.wizards.purpose", found.name, said(found.says)),
    small(beneath(found.required, found.begins === null ? null : count)),
    found.begins === null
      ? small(
          said("screen.wizards.by-itself"),
          called(" "),
          link(pageOf("team-identity"), said("screen.wizards.team-identity")),
        )
      : together(
          found.begins > 1 ? small(said("screen.wizards.from-home")) : null,
          layout("acts", start(found.wizard, "primary")),
        ),
    stepsShown(wizard.steps),
    toAll(),
  );
}

function teamsWhole(reading: Reading<Answer<"readScript">>): View {
  return together(
    state(reading, ({ script, body, faults, state: stands }) => {
      const wizard = body === null ? null : ofTeam(script, body);
      const name = body === null ? said("screen.wizards.unnamed") : written(body.name);
      const canStart = stands === "in_use" && walker.find(script) !== null;
      return together(
        heading("screen.wizards.purpose", { thing: name, card: [] }, said(codeWord("wizard-scripts", stands))),
        canStart
          ? layout("acts", start(script, "primary"))
          : stands !== "in_use"
            ? small(said("screen.wizards.not-in-use"))
            : faults.length === 0
              ? null
              : small(said("screen.wizards.broken")),
        wizard === null
          ? small(said("screen.wizards.words-gone"))
          : stepsShown(
              wizard.steps,
              new Map(faults.map(({ code, step }) => [step, codeWord("wizard-scripts.fault", code)] as const)),
            ),
      );
    }),
    toAll(),
  );
}

export const wizards: Screen<Reads, Memory> = {
  id: "wizards",
  at: AT,
  frame: "working",
  title: "screen.wizards.title",
  place: "settings",
  opens: ["wizard_script"],
  path: ({ address }) => (address.subject === null ? [] : [{ words: said("screen.wizards.title"), to: pageOf(null) }]),
  named: ({ address: { subject }, readings: { script } }: WizardsView) => {
    const found = LIBRARY.find(({ wizard }) => wizard === subject);
    if (found !== undefined) return said(found.name);
    return script?.is === "read" && script.value.body !== null ? written(script.value.body.name) : null;
  },
  memory: { turned: [] },
  asks: ({ subject }, { turned }) =>
    ({
      ...(subject === null && {
        times: look(OPS.timesFinished, { wizards: LIBRARY.map(({ wizard }) => wizard) }),
        team: look(OPS.listScripts, { show: "in_use", after: turned.at(-1) ?? null, limit: PAGE }),
      }),
      ...(subject !== null &&
        LIBRARY.some(({ wizard }) => wizard === subject) && { times: look(OPS.timesFinished, { wizards: [subject] }) }),
      ...(subject !== null && isTeams(subject) && { script: look(OPS.readScript, { script: subject, version: null }) }),
    }) as { readonly [K in keyof Reads]: Ask<Reads[K]> },
  draw: (view: WizardsView) => {
    const { subject } = view.address;
    const { script, team } = view.readings;
    if (subject === null)
      return together(
        heading("screen.wizards.purpose", "screen.wizards.title", said("screen.wizards.head-says")),
        own(view),
        team === undefined ? null : teams(view, team),
      );
    const at = LIBRARY.findIndex(({ wizard }) => wizard === subject);
    const [found, wizard] = [LIBRARY[at], OWN[at]];
    if (found !== undefined && wizard !== undefined) return ownWhole(found, wizard, view);
    if (script !== undefined) return teamsWhole(script);
    return together(
      heading("screen.wizards.purpose", "screen.wizards.title"),
      empty("screen.wizards.none-here"),
      toAll(),
    );
  },
};
