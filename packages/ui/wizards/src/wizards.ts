// Wizards: every wizard there is, Civicsmith's own and the team's, and one of them read whole. Starting one is the guide's,
// and so is recording one; one of the team's is `teams.ts`.
//
// canon:1zf3sf — Wizards

import { codeWord } from "@civicsmith/edge-words";
import {
  type Ask,
  act,
  called,
  each,
  empty,
  heading,
  layout,
  link,
  look,
  moment,
  type Phrase,
  press,
  type Reading,
  row,
  type Screen,
  said,
  section,
  state,
  strong,
  tabs,
  together,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { LIBRARY, type LibraryWizard } from "./library.ts";
import { records, takingIn } from "./making.ts";
import { type Answer, OPS } from "./ops.ts";
import { AT, contributes, OWN, offeredTo, pageOf, small, timesSaid, type Wizard } from "./parts.ts";
import { BLANK, type Memory, type Reads, type WizardsView } from "./seen.ts";
import { stepsShown } from "./steps.ts";
import { teamsWhole } from "./teams.ts";
import { libraryTexts } from "./texts.ts";
import { walker } from "./walker.ts";

const PAGE = 50;
/** The version an address names, `null` where it names none. */
const versionIn = (within: string | null): number | null =>
  /^[1-9]\d{0,8}$/.test(within ?? "") ? Number(within) : null;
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

const beneath = (required: boolean, isOffered: boolean, times: number | null | undefined): View | null => {
  const says: Phrase[] = [
    ...(isOffered ? [] : (["screen.wizards.administrator-does"] as const)),
    ...(required ? (["screen.wizards.required"] as const) : []),
    ...(typeof times === "number" ? [timesSaid(times)] : []),
  ];
  return says.length === 0 ? null : together(...says.flatMap((one) => [said(one), called(" ")]));
};

/** Civicsmith's own stand whether or not anything was answered: only how often each was finished is asked. */
// canon:6axazg — Two libraries of wizards, and three that are required
function own({ me, readings: { times } }: WizardsView): View {
  const counted = times?.is === "read" ? times.value.finished : [];
  return section(
    "screen.wizards.own",
    layout(
      "sheet",
      ...LIBRARY.map(({ wizard, name, says, required, administrators, begins }, at) => {
        const isOffered = offeredTo(me, { administrators });
        return row({
          key: wizard,
          mark: withIcon("wizard"),
          words: strong(link(pageOf(wizard), said(name))),
          says: said(says),
          // Whoever sets a team up is taken through it before there is anybody to count.
          beneath: beneath(required, isOffered, begins === null ? null : counted[at]),
          end: begins === null || !isOffered ? null : start(wizard),
        });
      }),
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

const SHOWN = ["in_use", "drafts", "awaiting", "retired"] as const;
/** The team's own, by how they stand, and the ways to a new one. */
function teams(view: WizardsView, reading: Reading<Answer<"listScripts">>): View {
  const { shown, turned } = view.memory;
  const listed = state(reading, ({ items, next }) =>
    items.length === 0 && turned.length === 0
      ? empty(shown === "in_use" ? "screen.wizards.team-none" : "screen.wizards.none-so")
      : together(
          layout(
            "sheet",
            ...items.map(({ script, name, broken, finished, newest, inUse, by, at }) =>
              row({
                key: script,
                mark: withIcon("wizard"),
                // Of a draft the newest version is meant, which isn't the one in use.
                words: strong(link(pageOf(script, shown === "drafts" ? newest : null), nameOf(name))),
                ...(broken ? { says: said("screen.wizards.broken") } : {}),
                beneath:
                  shown === "in_use"
                    ? said(timesSaid(finished))
                    : together(
                        called(by),
                        called(", "),
                        moment(at),
                        inUse === null ? null : [called(" · "), said("screen.wizards.older-in-use")],
                      ),
                // One put in use a moment ago by somebody else is started once the guide has read it.
                end: shown !== "in_use" || broken || walker.find(script) === null ? null : start(script),
              }),
            ),
          ),
          turning(view, next),
        ),
  );
  return section(
    "screen.wizards.team",
    together(
      contributes(view) ? layout("acts", records(null, null, "screen.wizards.record")) : null,
      tabs({
        name: "shown",
        label: "screen.wizards.team",
        tabs: SHOWN.map((value) => ({ value, words: codeWord("wizard-scripts.shown", value) })),
        stands: shown,
        choose: (value) => view.remember({ shown: SHOWN.find((one) => one === value) ?? "in_use", turned: [] }),
        body: listed,
      }),
    ),
    { means: "screen.wizards.team-means" },
  );
}

// ---- one of them ----

const toAll = (): View => layout("links", link(pageOf(null), withIcon("back", said("screen.wizards.all"))));

/** Makes the team a copy, to be changed. It can't have the wizards whose first steps are taken before there is a member. */
function copies(view: WizardsView, { wizard, begins }: LibraryWizard): View | null {
  const body = libraryTexts().find((one) => one.wizard === wizard)?.body;
  if (begins !== 1 || body === undefined || !contributes(view)) return null;
  return act(OPS.copyScript, {
    args: () => ({ from: { wizard, body }, name: null }),
    then: ({ written: { script } }) => view.go(pageOf(script)),
  });
}

function ownWhole(found: LibraryWizard, wizard: Wizard, view: WizardsView): View {
  const { times } = view.readings;
  const count = times?.is === "read" ? times.value.finished[0] : null;
  const isOffered = offeredTo(view.me, wizard);
  return together(
    heading("screen.wizards.purpose", found.name, said(found.says)),
    small(beneath(found.required, isOffered, found.begins === null ? null : count)),
    found.begins === null
      ? small(
          said("screen.wizards.by-itself"),
          called(" "),
          link(pageOf("team-identity"), said("screen.wizards.team-identity")),
        )
      : together(
          found.begins > 1 ? small(said("screen.wizards.from-home")) : null,
          isOffered
            ? layout("acts", start(found.wizard, "primary"), copies(view, found))
            : contributes(view)
              ? layout("acts", copies(view, found))
              : null,
        ),
    stepsShown(wizard.steps),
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
  memory: BLANK,
  asks: ({ subject, within }, { shown, turned, versions, acts }) =>
    ({
      ...(subject === null && {
        times: look(OPS.timesFinished, { wizards: LIBRARY.map(({ wizard }) => wizard) }),
        team: look(OPS.listScripts, { show: shown, after: turned.at(-1) ?? null, limit: PAGE }),
      }),
      ...(subject !== null &&
        LIBRARY.some(({ wizard }) => wizard === subject) && { times: look(OPS.timesFinished, { wizards: [subject] }) }),
      ...(subject !== null &&
        isTeams(subject) && {
          script: look(OPS.readScript, { script: subject, version: versionIn(within) }),
          versions: each(
            look(OPS.scriptVersions, { script: subject, after: versions.at(-1) ?? null, limit: PAGE }),
            ({ items }) =>
              items
                .filter(({ beginning }) => beginning.how === "copied_from_civicsmith")
                .map(({ script, version }) => look(OPS.readScript, { script, version })),
          ),
          history: look(OPS.scriptHistory, { script: subject, after: acts.at(-1) ?? null, limit: PAGE }),
        }),
    }) as { readonly [K in keyof Reads]: Ask<Reads[K]> },
  draw: (view: WizardsView) => {
    const { subject } = view.address;
    const { script, team } = view.readings;
    if (subject === null)
      return together(
        heading("screen.wizards.purpose", "screen.wizards.title", said("screen.wizards.head-says")),
        own(view),
        team === undefined ? null : teams(view, team),
        contributes(view) ? takingIn(view) : null,
      );
    const at = LIBRARY.findIndex(({ wizard }) => wizard === subject);
    const [found, wizard] = [LIBRARY[at], OWN[at]];
    if (found !== undefined && wizard !== undefined) return ownWhole(found, wizard, view);
    if (script !== undefined) return together(teamsWhole(view, script), toAll());
    return together(
      heading("screen.wizards.purpose", "screen.wizards.title"),
      empty("screen.wizards.none-here"),
      toAll(),
    );
  },
};
