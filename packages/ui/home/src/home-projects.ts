// The projects, on the home: those the member works in, those they may join or ask to join, and starting one.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  called,
  field,
  fold,
  form,
  type LadderStep,
  ladder,
  layout,
  link,
  people,
  quiet,
  type Reading,
  row,
  said,
  section,
  state,
  strong,
  table,
  tag,
  thing,
  together,
  type View,
  type ViewPart,
  withIcon,
} from "@civicsmith/ui-shell";
import { courtBefore, toldOf } from "./acting.ts";
import { type HomeView, LISTED_MOST, listedOwn, OWN_MOST, working } from "./home-seen.ts";
import { invitations } from "./home-waiting.ts";
import { type Answer, OPS } from "./ops.ts";
import { asked, joined, sentences, space } from "./parts.ts";

const PROJECTS = "/app/projects";

/** Whether the member may start a project. What is offered goes by the kind of session alone, and says nothing of what
 *  its member was given. */
export const mayStart = ({ me, offers }: Pick<HomeView, "me" | "offers">): boolean =>
  offers(OPS.createProject) &&
  (me?.administrator === true || me?.capabilities.some((one) => one === "create_projects") === true);

type Own = Answer<"ownProjects">[number];
type Come = Answer<"readProject">["stage"];

const named = (project: string, name: string): View =>
  thing({ kind: "project", id: project, name: called(name), card: [called(name), said("screen.projects.card")] });

// ---- how far one has come ----

/** A project's stages, each reached one with what it was reached by. */
// canon:rv0aqz — What reads at a glance on a dashboard
function stages({ stages: all, life }: Come): View {
  const steps: LadderStep[] = all.map(({ stage, reached, earnedBy }) => {
    const word = codeWord("projects", stage);
    if (reached === null) return { word, state: "unjudged", how: said("screen.project.stage-untold") };
    if (!reached) return { word, state: "ahead" };
    const by =
      stage === "forming"
        ? "screen.project.stage-begins"
        : earnedBy === null
          ? "screen.project.stage-passed"
          : stage === "matured" && String(earnedBy).startsWith("CASE")
            ? "screen.project.stage-by-case"
            : "screen.project.stage-by-question";
    return { word, state: "reached", how: said(by) };
  });
  const closed = codeWord("projects", "closed");
  return ladder("stage", [
    ...steps,
    life.is === "open"
      ? { word: closed, state: "ahead" }
      : life.as === "abandoned"
        ? { word: closed, state: "closed", how: said(codeWord("projects", life.as)) }
        : { word: closed, state: "reached", how: said(codeWord("projects", life.as)) },
  ]);
}

type Row = {
  readonly own: Own;
  readonly come: Reading<Answer<"readProject">> | undefined;
  readonly who: Reading<Answer<"participants">> | undefined;
};
/** The questions of a project that are open to it, where there are any. */
const openIn = ({ come }: Row): ViewPart =>
  come?.is === "read" && come.value.questions.open > 0
    ? quiet(said({ key: "screen.home.questions-open", values: { count: come.value.questions.open } }))
    : null;

/** The projects the member works in, as a table. */
const ownTable = (view: HomeView, all: readonly Own[]): View => {
  const { own, takingPart } = view.readings;
  const rows = listedOwn(all).map(
    (one, at): Row => ({
      own: one,
      come: own.is === "read" ? own.value.each[at] : undefined,
      who: takingPart.is === "read" ? takingPart.value.each[at] : undefined,
    }),
  );
  return table<Row>({
    name: "projects",
    rows,
    key: ({ own: { project } }) => project,
    columns: [
      {
        heading: "screen.home.project",
        cell: (one) => [
          strong(named(one.own.project, one.own.name)),
          one.own.position === "owner" ? [space, tag(codeWord("authority", "owner"))] : null,
          layout("small", openIn(one)),
        ],
        sortedBy: ({ own: { name } }) => name,
      },
      {
        heading: "screen.projects.column-stage",
        means: "screen.projects.column-stage-means",
        cell: ({ come }) => state(asked(come), ({ stage }) => stages(stage)),
      },
      {
        heading: "screen.members.title",
        means: "screen.projects.column-members-means",
        cell: ({ who }) =>
          state(asked(who), (taking) => {
            const joined = taking.filter((one) => one.joined).map(({ member }) => member);
            return people(joined);
          }),
      },
    ],
  });
};

// ---- those they are not in ----

/** The projects the member may ask to join, as the directory gives its first page. */
// canon:97p86s — The home never shows a reading at zero or a block with nothing in it
const listedRows = (view: HomeView): readonly View[] => {
  const { me } = view;
  const { listed } = view.readings;
  return listed.is !== "read"
    ? []
    : listed.value.entries.map(({ project, name, request }) =>
        row({
          key: `listed-${project}`,
          mark: withIcon("group"),
          words: strong(me?.administrator === true ? named(project, name) : called(name)),
          beneath: said(
            request === "open"
              ? "screen.home.asked-to-join"
              : me?.administrator === true
                ? "screen.projects.listed-whole"
                : "screen.projects.listed-is",
          ),
          end:
            request === "open"
              ? act(OPS.withdrawRequest, {
                  on: project,
                  label: "screen.projects.withdraw",
                  tone: "quiet",
                  args: () => ({ project }),
                })
              : act(OPS.requestToJoin, {
                  on: project,
                  args: () => ({ project, comment: null }),
                  ...toldOf(view, OPS.requestToJoin),
                }),
        }),
      );
};

/** The members who can let somebody start a project, by name. */
const administrators = ({ readings: { ai } }: HomeView): View | null =>
  ai.is !== "read" || ai.value.decide.length === 0
    ? null
    : sentences(said("screen.home.administrators"), joined(ai.value.decide.map((one) => called(one))));

/** That starting a project is for members whom the administrators allow, and who those are. */
const mayNotStart = (view: HomeView): View =>
  layout("note", said("screen.projects.may-not-start"), space, administrators(view));

const couldNotRead = (reading: Reading<unknown>): ViewPart =>
  reading.is === "refused" || reading.is === "unreached" ? state(reading, () => null) : null;

/** The ways into a project, for a member who is in none, or whose projects are all closed: those they were invited to and
 *  those they may ask to join; or that there is none, with who can help. */
export function gettingIn(view: HomeView, areClosed: boolean): ViewPart {
  const { own, listed } = view.readings;
  const rows = [...invitations(view), ...listedRows(view)];
  const isKnown = own.is === "read" && listed.is === "read";
  return section(
    "screen.home.getting-in",
    [
      areClosed ? layout("note", said("screen.home.all-closed")) : null,
      rows.length > 0
        ? [areClosed ? null : layout("note", said("screen.home.getting-in-says")), layout("sheet", ...rows)]
        : isKnown
          ? layout("note", said(areClosed ? "screen.home.none-other" : "screen.home.none-open"))
          : null,
      couldNotRead(listed),
      areClosed || (listed.is === "read" && listed.value.more) ? toAll() : null,
      mayStart(view) ? null : mayNotStart(view),
    ],
    { means: "screen.home.getting-in-means" },
  );
}

const toAll = (): View => layout("links", link(PROJECTS, withIcon("project", said("screen.home.every-project"))));

/** The member's own projects, and those they may ask to join. */
export function projects(view: HomeView, all: readonly Own[]): ViewPart {
  const { listed } = view.readings;
  const more = listedRows(view);
  return [
    section(
      "screen.projects.title",
      [
        ownTable(view, all),
        working(all).length > OWN_MOST
          ? layout("small", said({ key: "screen.home.projects-more", values: { count: working(all).length } }))
          : null,
        toAll(),
      ],
      { means: "screen.projects.says" },
    ),
    more.length === 0
      ? couldNotRead(listed)
      : section(
          "screen.projects.listed",
          [
            layout("sheet", ...more),
            listed.is === "read" && listed.value.more
              ? layout("small", said({ key: "screen.home.listed-more", values: { count: LISTED_MOST } }))
              : null,
          ],
          { means: "screen.projects.listed-means" },
        ),
    mayStart(view) ? null : mayNotStart(view),
  ];
}

// ---- starting one ----

const SIGHTS = ["hidden", "discoverable"] as const;
/** Starting a project: what it is about and who can find it. It opens on its own page once it is started. Begun from
 *  something the team looks into (`focus`: its words, and its place among them), its name starts as those words, for the
 *  member to change. */
// canon:97p86s — The home never shows a reading at zero or a block with nothing in it
export function starting(
  view: HomeView,
  focus: { readonly words: string; readonly at: number } | null = null,
): ViewPart {
  if (!mayStart(view)) return null;
  // Each has a field of its own, so that what was typed under one isn't taken for another.
  const nameField = focus === null ? "project-name" : `project-name-${focus.at}`;
  return fold(
    "start",
    "screen.projects.start",
    together(
      courtBefore(view, [OPS.createProject]),
      form(
        field({
          name: nameField,
          label: "screen.projects.name",
          help: "screen.projects.name-help",
          takes: "line",
          ownWords: true,
          ...(focus !== null && { starts: focus.words }),
        }),
        field({
          name: "project-sight",
          label: "screen.projects.sight",
          help: "screen.projects.sight-help",
          takes: { one: SIGHTS.map((value) => ({ value, words: said(codeWord("authority", value)) })) },
          choices: "plain",
        }),
        layout("small", said("screen.projects.hidden-is-not-secret")),
        layout(
          "acts",
          act(OPS.createProject, {
            label: "screen.projects.start-it",
            tone: "primary",
            args: ({ typed, chosen }) => {
              const name = typed(nameField).trim();
              const sight = SIGHTS.find((one) => one === chosen("project-sight"));
              if (name === "") return { missing: "screen.projects.name-needed" };
              if (sight === undefined) return { missing: "screen.projects.sight-needed" };
              return { name, sight };
            },
            then: ({ written: { project } }) => view.go(`/app/project/${encodeURIComponent(project)}`),
            ...toldOf(view, OPS.createProject),
          }),
        ),
      ),
    ),
  );
}
