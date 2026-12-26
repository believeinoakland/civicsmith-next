// Every project a member may see: those they take part in, those they are invited to and those they may ask to join; who
// asks to join theirs; starting one; and the way to the team's themes.

import { codeWord } from "@civicsmith/edge-words";
import type { StageRead } from "@civicsmith/slice-projects";
import {
  type Ask,
  act,
  called,
  each,
  expunged,
  field,
  fold,
  form,
  heading,
  layout,
  link,
  look,
  moment,
  people,
  press,
  type Reading,
  refreshed,
  row,
  type Screen,
  type ScreenView,
  said,
  screenAddress,
  searchBox,
  section,
  state,
  strong,
  table,
  tag,
  together,
  undetermined,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { type Answer, OPS } from "./ops.ts";
import {
  AT,
  courtBefore,
  joined,
  line,
  orNull,
  pageAt,
  projectNamed,
  sentences,
  space,
  type Turned,
  themeNamed,
  turning,
} from "./parts.ts";
import { stageBars } from "./stage.ts";

type Standing = Answer<"ownProjects">[number];
type Work = Answer<"readProject">;
type Who = Answer<"participants">;
type Requests = Answer<"joinRequests">;
type Given<T, U> = { readonly given: T; readonly each: readonly Reading<U>[] };

type Reads = {
  /** The member's own, with what is read of each of those shown: its work and who takes part, in that order. */
  readonly mine: Given<Answer<"ownProjects">, Work | Who>;
  /** The same, with the requests to join each one they own. */
  readonly asking: Given<Answer<"ownProjects">, Requests>;
  /** The listed ones they are not in, with the member's own requests to those they ever asked to join, and then, for
   *  whoever sees every listed project whole, who takes part in each. */
  readonly listed: Given<Answer<"directory">, Requests | Who>;
  readonly themes: Answer<"themes">;
  readonly court: Answer<"courtNotice">;
};
type Memory = {
  readonly words: string;
  readonly owned: boolean;
  /** Where the member's own list, and the listed ones, were turned to. */
  readonly turned: Turned;
  readonly listedOn: Turned;
};
type ProjectsView = ScreenView<Reads, Memory>;

/** How many projects a page of each list holds, and how many of the newest themes stand here. */
const PAGE = 20;
const THEMES = 3;

const owns = ({ position }: Standing): boolean => position === "owner";
const takesPart = (one: Standing): boolean => one.position === "joined" || owns(one);

/** The projects a member takes part in, as they narrowed them, and the page of those that is shown. */
function shownOf(all: readonly Standing[], { words, owned, turned }: Memory) {
  const each = words.toLowerCase().split(/\s+/).filter(Boolean);
  const kept = all.filter(
    (one) =>
      takesPart(one) && (!owned || owns(one)) && each.every((word) => String(one.name).toLowerCase().includes(word)),
  );
  const from = Number(pageAt(turned) ?? 0);
  return { page: kept.slice(from, from + PAGE), next: from + PAGE < kept.length ? String(from + PAGE) : null };
}
/** The listed projects the member ever asked to join, whose requests are read. */
const askedOf = ({ entries }: Answer<"directory">) => entries.filter(({ request }) => request !== null);

/** Whether a member sees every listed project whole, whether or not they are in it. */
// canon:cpep47 — Administrators and the founder see every discoverable project in full
const seesListed = (me: ProjectsView["me"]): boolean => me !== null && (me.administrator || me.founder);

const asks = (memory: Memory, me: ProjectsView["me"]): { readonly [K in keyof Reads]: Ask<Reads[K]> } => ({
  mine: each(refreshed(look(OPS.ownProjects, {})), (all): readonly Ask<Work | Who>[] =>
    shownOf(all, memory).page.flatMap(({ project }) => [
      look(OPS.readProject, { project }),
      look(OPS.participants, { project }),
    ]),
  ),
  asking: each(refreshed(look(OPS.ownProjects, {})), (all) =>
    all.filter(owns).map(({ project }) => look(OPS.joinRequests, { project })),
  ),
  listed: each(
    refreshed(look(OPS.directory, { after: pageAt(memory.listedOn), limit: PAGE })),
    (page): readonly Ask<Requests | Who>[] => [
      ...askedOf(page).map(({ project }) => look(OPS.joinRequests, { project })),
      ...(seesListed(me) ? page.entries.map(({ project }) => look(OPS.participants, { project })) : []),
    ],
  ),
  themes: look(OPS.themes, { words: null, after: null, limit: THEMES }),
  court: look(OPS.courtNotice, {}),
});

// ---- those the member is in ----

type Row = { readonly standing: Standing; readonly work: Reading<Work>; readonly who: Reading<Who> };

const WAITING = { is: "waiting" } as const;
const rowsOf = ({ given, each }: Reads["mine"], memory: Memory): readonly Row[] =>
  shownOf(given, memory).page.map((standing, at) => ({
    standing,
    work: (each[2 * at] ?? WAITING) as Reading<Work>,
    who: (each[2 * at + 1] ?? WAITING) as Reading<Who>,
  }));

/** How many questions a project has, of those the member may see; one it left is none of its own. */
const questionsOf = ({ questions: { open, concluded, deferred, dismissed }, withheld }: Work): View =>
  line(
    said({ key: "screen.projects.questions", values: { count: open + concluded + deferred + dismissed } }),
    withheld ? said("screen.projects.some-withheld") : null,
  );
/** Who owns a project, or that nobody does. */
const ownersOf = (who: Who): View => {
  const owners = who.filter(({ owner }) => owner);
  return owners.length === 0
    ? tag("screen.projects.no-owner", { as: "attention" })
    : together(said("screen.projects.owned-by"), space, joined(owners.map(({ member }) => called(member))));
};

/** How far along a project is, for putting the list in that order: one closed comes after every open one, and one whose
 *  stage isn't known before them. */
const FAR: readonly StageRead["stage"][] = ["undetermined", "forming", "investigating", "matured", "closed"];
const farOf = ({ work }: Row): number => (work.is === "read" ? FAR.indexOf(work.value.stage.stage) : -1);

function mine(view: ProjectsView): View {
  const { memory, readings, remember } = view;
  return state(readings.mine, (read) => {
    if (!read.given.some(takesPart)) return layout("note", said("screen.projects.none"));
    const narrowed = memory.words !== "" || memory.owned;
    return together(
      layout(
        "columns",
        searchBox(
          { name: "words", label: "screen.projects.words", starts: memory.words },
          press({
            label: "screen.projects.search",
            means: "screen.projects.search-means",
            icon: "search",
            tone: "primary",
            does: ({ typed }) => remember({ words: typed("words").trim(), turned: [] }),
          }),
        ),
        field({
          name: "show",
          label: "screen.projects.show",
          takes: {
            one: [
              { value: "every", words: said("screen.projects.show-every") },
              { value: "owned", words: said("screen.projects.show-owned") },
            ],
          },
          choices: "menu",
          atOnce: {
            stands: memory.owned ? "owned" : "every",
            choose: (chosen) => remember({ owned: chosen === "owned", turned: [] }),
          },
        }),
      ),
      table({
        name: "projects",
        rows: rowsOf(read, memory),
        key: ({ standing }) => standing.project,
        columns: [
          {
            heading: "screen.projects.column-project",
            cell: ({ standing: { project, name }, work, who }) =>
              layout(
                "stack",
                strong(projectNamed(project, name)),
                layout(
                  "small",
                  line(
                    work.is === "read" ? questionsOf(work.value) : null,
                    who.is === "read" ? ownersOf(who.value) : null,
                  ),
                ),
              ),
            sortedBy: ({ standing: { name } }) => name,
          },
          {
            heading: "screen.projects.column-stage",
            means: "screen.projects.column-stage-means",
            cell: ({ work }) => state(work, ({ stage }) => stageBars(stage)),
            sortedBy: farOf,
          },
          {
            heading: "screen.projects.column-members",
            means: "screen.projects.column-members-means",
            cell: ({ who }) => state(who, (all) => people(all.filter((one) => one.joined).map(({ member }) => member))),
            sortedBy: ({ who }) => (who.is === "read" ? who.value.filter((one) => one.joined).length : -1),
          },
        ],
        empty: said(narrowed ? "screen.projects.none-such" : "screen.projects.none"),
      }),
      turning("mine", memory.turned, shownOf(read.given, memory).next, (turned) => remember({ turned })),
    );
  });
}

// ---- who asks to join theirs ----

/** The open requests to join the member's own projects, each answered here by an owner; an administrator who owns none of
 *  them is offered no answer. */
// canon:ekw4sp — An owner grants or declines a request; administrators answer none
function asking({ readings: { asking: read } }: ProjectsView): View | null {
  if (read.is !== "read") return null;
  const { given, each } = read.value;
  const requests = given.filter(owns).flatMap((standing, at) => {
    const told = each[at];
    return told?.is === "read"
      ? told.value.filter(({ state: stands }) => stands === "open").map((request) => ({ standing, request }))
      : [];
  });
  const isUnread = each.some(({ is }) => is === "refused" || is === "unreached");
  if (requests.length === 0 && !isUnread) return null;
  return section(
    "screen.projects.asking",
    together(
      requests.length === 0
        ? null
        : layout(
            "sheet",
            ...requests.map(({ standing: { project, name }, request: { member, comment, words, at } }) => {
              const key = `${project}-${member}`;
              const answer = (to: "grant" | "decline"): View =>
                act(OPS.answerRequest, {
                  on: project,
                  key: `${key}-${to}`,
                  label: codeWord("authority", to),
                  ...(to === "decline" && { tone: "quiet" as const }),
                  args: ({ typed }) => ({ project, member, answer: to, comment: orNull(typed(`answer-${key}`)) }),
                });
              return row({
                key,
                mark: withIcon("group"),
                words: sentences(
                  strong(called(member)),
                  said("screen.projects.asks-to-join"),
                  projectNamed(project, name),
                ),
                beneath: moment(at),
                says: together(
                  comment !== null ? written(comment) : words === "expunged" ? expunged : null,
                  fold(
                    `answer-${key}`,
                    "screen.projects.answer-words",
                    field({
                      name: `answer-${key}`,
                      label: "screen.projects.answer-words-label",
                      help: "screen.projects.answer-words-help",
                      takes: "line",
                      most: WORDS_MAX,
                      ownWords: true,
                    }),
                  ),
                ),
                end: layout("acts", answer("grant"), answer("decline")),
              });
            }),
          ),
      isUnread ? layout("small", undetermined(said("screen.projects.asking-unread"))) : null,
    ),
    { means: "screen.projects.asking-means" },
  );
}
/** The most characters of a comment beside an act (`Remark` of `kernel/authority`). */
const WORDS_MAX = 1_000;

// ---- invited, and listed ----

function invited({ readings: { mine: read } }: ProjectsView): View | null {
  if (read.is !== "read") return null;
  const all = read.value.given.filter(({ position }) => position === "invited");
  if (all.length === 0) return null;
  return section(
    "screen.projects.invited",
    layout(
      "sheet",
      ...all.map(({ project, name, sight }) =>
        row({
          key: project,
          mark: withIcon("group"),
          words: strong(projectNamed(project, name)),
          beneath: sentences(
            said("screen.projects.you-are-invited"),
            sight === null ? null : said(codeWord("authority", sight)),
          ),
          end: act(OPS.joinProject, { on: project, label: "screen.projects.join", args: () => ({ project }) }),
        }),
      ),
    ),
    { means: "screen.projects.invited-means" },
  );
}

/** What became of a member's last request to join, where they made one: when they asked, and what its owners said. */
function requested(request: Requests[number] | undefined, stands: Requests[number]["state"]): View | null {
  const answered = request?.answerComment ?? null;
  const what =
    stands === "open"
      ? said("screen.projects.you-asked")
      : stands === "declined"
        ? said("screen.projects.was-declined")
        : null;
  return what === null
    ? null
    : sentences(
        what,
        request === undefined ? null : moment(request.at),
        answered !== null ? written(answered) : request?.answerWords === "expunged" ? expunged : null,
      );
}

/** The listed projects the member is not in, each with asking to join it, or taking back a request that waits. */
// canon:cecz6q — A member may ask to join a discoverable project
function listed(view: ProjectsView): View | null {
  const { memory, readings, remember, me } = view;
  const { listed: read } = readings;
  if (read.is === "read" && read.value.given.entries.length === 0 && memory.listedOn.length === 0) return null;
  return section(
    "screen.projects.listed",
    state(read, ({ given, each }) =>
      together(
        layout(
          "sheet",
          ...given.entries.map(({ project, name, request: stands }, at) => {
            const wanted = askedOf(given);
            const told = each[wanted.findIndex((one) => one.project === project)] as Reading<Requests> | undefined;
            const who = each[wanted.length + at] as Reading<Who> | undefined;
            const own =
              told?.is === "read"
                ? told.value.filter(({ member, state: one }) => member === me?.member && one === stands).at(-1)
                : undefined;
            const isOpen = stands === "open";
            return row({
              key: project,
              mark: withIcon("group"),
              words: strong(projectNamed(project, name)),
              beneath: line(
                (stands === null ? null : requested(own, stands)) ?? said("screen.projects.listed-is"),
                who?.is === "read" ? ownersOf(who.value) : null,
              ),
              ...(isOpen
                ? {
                    end: act(OPS.withdrawRequest, {
                      on: project,
                      label: "screen.projects.withdraw",
                      tone: "quiet",
                      args: () => ({ project }),
                    }),
                  }
                : {
                    says: fold(
                      `join-${project}`,
                      "screen.projects.ask",
                      form(
                        field({
                          name: `join-${project}`,
                          label: "screen.projects.ask-words",
                          help: "screen.projects.ask-words-help",
                          takes: "line",
                          most: WORDS_MAX,
                          ownWords: true,
                        }),
                        act(OPS.requestToJoin, {
                          on: project,
                          args: ({ typed }) => ({ project, comment: orNull(typed(`join-${project}`)) }),
                        }),
                      ),
                    ),
                  }),
            });
          }),
        ),
        turning("listed", memory.listedOn, given.more ? given.after : null, (listedOn) => remember({ listedOn })),
      ),
    ),
    { means: "screen.projects.listed-means" },
  );
}

// ---- the themes, and starting one ----

const newest = ({ readings }: ProjectsView): View =>
  section(
    "screen.themes.title",
    together(
      state(readings.themes, ({ items }) =>
        items.length === 0
          ? layout("note", said("screen.themes.none"))
          : layout(
              "sheet",
              ...items.map((theme) => row({ key: theme.id, mark: withIcon("connection"), words: themeNamed(theme) })),
            ),
      ),
      layout("links", link(screenAddress(AT.themes, {}), said("screen.projects.every-theme"))),
    ),
    { means: "screen.projects.themes-means" },
  );

const START: typeof OPS.createProject.name = "create_project";
const SIGHTS = ["hidden", "discoverable"] as const;

/** Starting a project, for a member who may; its starter is its owner. Who can find it is asked and never chosen for
 *  them, and what hiding it does not do stands beside the choice. */
// canon:8j4w2w — Creating or forking a project forces a choice of sight
// canon:zvhwga — No interface overstates what membership or hiding protects
function starting({ me, readings: { court }, go }: ProjectsView): View | null {
  if (me === null) return null;
  if (!me.administrator && !me.capabilities.some((one) => one === "create_projects"))
    return layout("note", said("screen.projects.may-not-start"));
  const before = courtBefore(court, START);
  return fold(
    "start",
    "screen.projects.start",
    form(
      field({
        name: "name",
        label: "screen.projects.name",
        help: "screen.projects.name-help",
        takes: "line",
        ownWords: true,
      }),
      field({
        name: "sight",
        label: "screen.projects.sight",
        help: ["screen.projects.sight-help", "screen.projects.hidden-is-not-secret"],
        takes: { one: SIGHTS.map((value) => ({ value, words: said(codeWord("authority", value)) })) },
        choices: "plain",
      }),
      before.note,
      layout(
        "acts",
        act(OPS.createProject, {
          label: "screen.projects.start-it",
          tone: "primary",
          args: ({ typed, chosen }) => {
            const name = typed("name").trim();
            const sight = SIGHTS.find((one) => one === chosen("sight"));
            if (name === "") return { missing: "screen.projects.name-needed" };
            return sight === undefined ? { missing: "screen.projects.sight-needed" } : { name, sight };
          },
          ...before.after,
          then: ({ written: { project } }) => go(screenAddress(AT.project, { subject: project })),
        }),
      ),
    ),
  );
}

// canon:tg81jp — Projects
export const projects: Screen<Reads, Memory> = {
  id: "projects",
  at: AT.projects,
  frame: "working",
  title: "screen.projects.title",
  place: "projects",
  opensPlace: true,
  memory: { words: "", owned: false, turned: [], listedOn: [] },
  asks: (_address, memory, me) => asks(memory, me),
  draw: (view) =>
    together(
      heading("screen.projects.purpose", "screen.projects.title", said("screen.projects.says")),
      mine(view),
      asking(view),
      invited(view),
      listed(view),
      newest(view),
      starting(view),
    ),
};
