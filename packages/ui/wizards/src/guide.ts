// The guide: what the dock says of the step a member is at, beside the real screen where it is done; and what it lists of a
// walk-through that a member records.
//
// canon:41emm8 — The wizard opens the surface that owns each step, never a copy, and says what, why and how it serves
// canon:k8va12 — The wizard checks that each step is done before it moves on
// canon:00kyqw — The wizard's guide rings the real control, and a labeled draft has a dashed edge

import {
  type Ask,
  act,
  called,
  defineScreen,
  docked,
  empty,
  field,
  form,
  forWidth,
  type Guide,
  layout,
  link,
  look,
  type Phrase,
  press,
  quiet,
  row,
  type Screen,
  type ScreenView,
  said,
  state,
  strong,
  tag,
  together,
  type View,
  walked,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { records } from "./making.ts";
import { type Answer, OPS } from "./ops.ts";
import { actNamed, contributes, LIMITS, screenNamed, small, timesSaid } from "./parts.ts";
import {
  BLANK,
  type Kind,
  lacksOf,
  type Memory,
  type Recording,
  stepOf,
  type Walk,
  type Walker,
  walker,
} from "./walker.ts";

type Reads = { readonly own: Answer<"ownProjects"> };
type Asked = { readonly own: Ask<Answer<"ownProjects">> };
/** What the panel draws from: the member's projects are asked only where one has to be chosen. */
type GuideView = Pick<ScreenView<Reads, Memory>, "me" | "memory"> & {
  readonly readings: Partial<ScreenView<Reads, Memory>["readings"]>;
};

/** Where something of a kind is found, and what is said of it. */
const FOUND: Readonly<Record<Exclude<Kind, "project">, { readonly at: string; readonly says: Phrase }>> = {
  account: { at: "/app/your-ai", says: "screen.wizards.needs-account" },
  action: { at: "/app/actions", says: "screen.wizards.needs-action" },
  document: { at: "/app/find", says: "screen.wizards.needs-document" },
  matter: { at: "/app/projects", says: "screen.wizards.needs-matter" },
  option: { at: "/app/actions", says: "screen.wizards.needs-option" },
  outcome: { at: "/app/projects", says: "screen.wizards.needs-matter" },
  plan: { at: "/app/projects", says: "screen.wizards.needs-project" },
  question: { at: "/app/projects", says: "screen.wizards.needs-question" },
  subject: { at: "/app/people", says: "screen.wizards.needs-subject" },
};
const findIt = (at: string): View =>
  layout("acts", link(at, withIcon("search", said("screen.wizards.find-it")), { as: "button" }));

/** What the member has to choose before the step's page can be opened. The guide never chooses it for them. */
function lacking(kind: Kind, { readings }: GuideView): View {
  if (kind !== "project") return together(small(said(FOUND[kind].says)), findIt(FOUND[kind].at));
  if (readings.own === undefined) return small(said("screen.wizards.needs-project"));
  return state(readings.own, (all) => {
    const mine = all.filter(({ position }) => position !== "invited");
    if (mine.length === 0) return together(small(said("screen.wizards.needs-project-none")), findIt("/app/projects"));
    return together(
      small(said("screen.wizards.needs-project")),
      layout(
        "sheet",
        ...mine.map(({ project, name }) =>
          row({
            key: project,
            words: strong(called(name)),
            end: press({
              key: project,
              label: "screen.wizards.go",
              means: "screen.wizards.go-means",
              does: () => walker.choose(project),
            }),
          }),
        ),
      ),
    );
  });
}

/** Getting to the step's page, or to its button once the member is there. */
function whereItIs(view: GuideView, walk: Walk): View | null {
  const { memory } = view;
  const step = stepOf(walk);
  if (memory.here?.screen !== step.screen) {
    const lacks = lacksOf(memory);
    if (lacks !== null) return lacking(lacks, view);
    return together(
      small(said("screen.wizards.away")),
      layout(
        "acts",
        press({ label: "screen.wizards.go", means: "screen.wizards.go-means", icon: "next", does: () => walker.go() }),
      ),
    );
  }
  if (step.act === null) return null;
  return together(
    layout(
      "acts",
      press({
        label: "screen.wizards.where",
        means: "screen.wizards.where-means",
        icon: "wizard",
        does: () => walker.show(),
      }),
      // The keys bring the member to what is rung, and what was done isn't.
      walk.done.has(walk.at) ? null : forWidth(quiet(said("screen.wizards.where-keys")), called("")),
    ),
    memory.isAway ? small(said("screen.wizards.button-away")) : null,
  );
}

const nameIn = (
  key: "screen.wizards.trip" | "screen.wizards.back-to" | "screen.wizards.recording-onto",
  name: View,
): readonly View[] =>
  // The name may be the team's own words, which no sentence takes in.
  [said(key), called(" "), name];

function walking(view: GuideView, walk: Walk): View {
  const { wizard, at, done, from } = walk;
  const step = stepOf(walk);
  const isLast = at === wizard.steps.length - 1;
  const trip = walker.tripOf(walk);
  return docked({
    beside: press({
      label: "screen.wizards.stop",
      means: from === null ? "screen.wizards.stop-means" : "screen.wizards.stop-trip-means",
      icon: "close",
      tone: "quiet",
      does: () => walker.leave(),
    }),
    body: walked({
      where: [
        wizard.name,
        called(" · "),
        said({ key: "screen.wizards.step", values: { step: at + 1, steps: wizard.steps.length } }),
        done.has(at) ? [called(" "), tag("screen.wizards.done", { as: "good" })] : null,
      ],
      words: step.what ?? wizard.name,
      says: [
        wizard.isTeams ? small(said("screen.wizards.teams-words")) : null,
        step.why === null ? null : layout("note", strong(said("screen.wizards.why")), called(" "), step.why),
        from === null ? null : small(nameIn("screen.wizards.back-to", from.wizard.name)),
        view.memory.recording === null ? null : small(said("screen.wizards.recording-too")),
        step.draft === null
          ? null
          : together(small(said("screen.wizards.draft")), layout("passage", written(step.draft))),
        trip === null
          ? whereItIs(view, walk)
          : together(
              small(nameIn("screen.wizards.trip", trip.name)),
              layout(
                "acts",
                press({
                  label: "screen.wizards.start",
                  means: "screen.wizards.trip-means",
                  icon: "wizard",
                  does: () => walker.trip(),
                }),
              ),
            ),
      ],
      ways: [
        // No guide stands beside the pages before the step it takes a wizard up at.
        at < (wizard.begins ?? 1)
          ? null
          : press({
              label: "screen.wizards.back",
              means: "screen.wizards.back-means",
              icon: "back",
              tone: "quiet",
              does: () => walker.to(at - 1),
            }),
        isLast
          ? act(OPS.finishWizard, {
              key: wizard.wizard,
              args: () => ({ wizard: wizard.wizard }),
              tone: "primary",
              then: () => walker.leave(true),
            })
          : press({
              label: "screen.wizards.next",
              means: "screen.wizards.next-means",
              icon: "next",
              tone: "primary",
              does: () => walker.to(at + 1),
            }),
      ],
    }),
  });
}

/** The wizards that start where the member pressed the mark, to choose one of. */
const offering = (view: GuideView, screen: string, from: Pick<Walker, "through" | "start">): View =>
  docked({
    beside: press({
      label: "screen.wizards.close",
      means: "screen.wizards.close-means",
      icon: "close",
      tone: "quiet",
      does: () => walker.close(),
    }),
    body: together(
      strong(said("screen.wizards.offered")),
      layout(
        "sheet",
        ...from.through(screen).map(({ wizard, name, isTeams }) => {
          const count = view.memory.times.get(wizard);
          return row({
            key: wizard,
            mark: withIcon("wizard"),
            words: strong(name),
            beneath: [
              isTeams ? said("screen.wizards.team") : null,
              count === undefined ? null : said(timesSaid(count)),
            ],
            end: press({
              key: wizard,
              label: "screen.wizards.start",
              means: "screen.wizards.start-means",
              does: () => from.start(wizard),
            }),
          });
        }),
      ),
      // canon:p6cndm — Wherever wizards begin, a standard mark in a standard place: hover shows them and how often members finish them; a click starts or records one
      contributes(view) ? layout("acts", records(screen, null, "screen.wizards.record-here")) : null,
    ),
  });

/** What is recorded so far: pages and acts, by their names alone, any of which can be taken out before it is kept. */
// canon:37g14z — A member authors a script by recording a walk-through or by asking the assistant
function recorded({ n, onto, steps }: Recording): View {
  const name = `recorded-name-${n}`;
  return docked({
    beside: press({
      label: "screen.wizards.record-stop",
      means: "screen.wizards.record-stop-means",
      icon: "close",
      tone: "quiet",
      does: () => walker.drop(),
    }),
    body: together(
      strong(said("screen.wizards.recording")),
      onto === null
        ? null
        : small(
            nameIn(
              "screen.wizards.recording-onto",
              onto.name === "" ? said("screen.wizards.unnamed") : written(onto.name),
            ),
          ),
      small(said("screen.wizards.recording-says")),
      steps.length === 0
        ? empty("screen.wizards.recording-none")
        : layout(
            "sheet",
            ...steps.map(({ screen, act: pressed, n: step }, at) => {
              const page = screenNamed(screen);
              const does = pressed === null ? null : actNamed(pressed);
              return row({
                key: String(step),
                // A refusal names the step at fault by its number.
                words: strong(
                  said({ key: "screen.wizards.step-at", values: { step: at + 1 } }),
                  called(" "),
                  page === null ? called(screen) : said(page),
                ),
                beneath: does === null ? said("screen.wizards.only-looks") : said(does),
                end: press({
                  key: String(step),
                  label: "screen.wizards.take-out",
                  means: "screen.wizards.take-out-means",
                  tone: "quiet",
                  does: () => walker.takeOut(step),
                }),
              });
            }),
          ),
      layout("note", said("screen.wizards.recording-seen")),
      form(
        field({
          name,
          label: "screen.wizards.name",
          help: "screen.wizards.name-help",
          takes: "line",
          most: LIMITS.name,
          ...(onto !== null && { starts: onto.name }),
        }),
        layout(
          "acts",
          act(OPS.recordScript, {
            key: String(n),
            label: "screen.wizards.record-keep",
            tone: "primary",
            args: ({ typed }) =>
              steps.length === 0
                ? { missing: "screen.wizards.recording-none" }
                : typed(name).trim() === ""
                  ? { missing: "screen.wizards.name-needed" }
                  : {
                      script: onto?.script ?? null,
                      name: typed(name).trim(),
                      steps: steps.map(({ screen, act: pressed }) => ({ screen, act: pressed })),
                    },
            then: ({ written: { script, version } }) => {
              walker.drop();
              walker.opens(script, version);
            },
          }),
        ),
      ),
    ),
  });
}

export const panel: Screen<Reads, Memory> = {
  id: "wizard-guide",
  at: ["app", "wizard-guide"],
  frame: "working",
  title: "screen.shell.guide",
  memory: BLANK,
  asks: (_, memory) => (lacksOf(memory) === "project" ? { own: look(OPS.ownProjects, {}) } : {}) as Asked,
  begins: (desk) => walker.panel(desk),
  draw: (view) => {
    const { walk, offered, recording } = view.memory;
    if (offered !== null) return offering(view, offered, walker);
    if (walk !== null) return walking(view, walk);
    return recording === null ? docked({ body: null }) : recorded(recording);
  },
};

export const guide: Guide = {
  screen: defineScreen(panel),
  begin: (desk) => walker.begin(desk),
  walks: {
    through: (screen) =>
      walker.through(screen).map(({ wizard, name }) => {
        const count = walker.now.times.get(wizard);
        return count === undefined ? name : together(name, called(". "), said(timesSaid(count)));
      }),
    offer: (screen) => walker.offer(screen),
  },
};
