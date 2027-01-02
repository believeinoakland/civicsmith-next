// Every project a member may see: those they take part in, those they are invited to and those they may ask to join; who
// asks to join theirs; starting one; and the way to the team's themes.

import { codeWord } from "@civicsmith/edge-words";
import type { StageRead } from "@civicsmith/slice-projects";
import {
  type Ask,
  act,
  called,
  each,
  field,
  fold,
  form,
  heading,
  layout,
  link,
  look,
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
} from "@civicsmith/ui-shell";
import { askingToJoin, lastOf, requested, requestRow, withdrawing } from "./joining.ts";
import { type Answer, OPS } from "./ops.ts";
import { askWho, isOwnerless, type WhoWith } from "./owners.ts";
import {
  AT,
  courtBefore,
  courtBeforeAny,
  joined,
  line,
  pageAt,
  projectNamed,
  questionsIn,
  sentences,
  space,
  type Turned,
  themeNamed,
  turning,
} from "./parts.ts";
import { stageBars } from "./stage.ts";

type Standing = Answer<"ownProjects">[number];
type Work = Answer<"readProject">;
type Requests = Answer<"joinRequests">;
type Given<T, U> = { readonly given: T; readonly each: readonly Reading<U>[] };

type Reads = {
  /** The member's own, with what is read of each of those shown: its work and who takes part, in that order. */
  readonly mine: Given<Answer<"ownProjects">, Work | WhoWith>;
  /** The same, with the requests to join each one they own. */
  readonly asking: Given<Answer<"ownProjects">, Requests>;
  /** The listed ones they are not in, with the member's own requests to those they ever asked to join, and then, for
   *  whoever sees every listed project whole, the work of each and who takes part in it. */
  readonly listed: Given<Answer<"directory">, Requests | Work | WhoWith>;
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
/** How many listed projects are looked through at a time for the words in the line. */
const LOOKED_THROUGH = 200;

const owns = ({ position }: Standing): boolean => position === "owner";
const takesPart = (one: Standing): boolean => one.position === "joined" || owns(one);

/** Whether a project's name holds each of the words looked for. */
const isLike = ({ name }: { readonly name: string }, words: string): boolean =>
  words
    .toLowerCase()
    .split(/\s+/)
    .every((word) => name.toLowerCase().includes(word));

/** The projects a member takes part in, as they narrowed them, and the page of those that is shown. */
function shownOf(all: readonly Standing[], { words, owned, turned }: Memory) {
  const kept = all.filter((one) => takesPart(one) && (!owned || owns(one)) && isLike(one, words));
  const from = Number(pageAt(turned) ?? 0);
  return { page: kept.slice(from, from + PAGE), next: from + PAGE < kept.length ? String(from + PAGE) : null };
}
/** The listed projects of a page that hold the words looked for, as many as are shown of them. The program knows no search
 *  by a name, so with words in the line a longer page is read and looked through here. */
const listedLike = ({ entries }: Answer<"directory">, { words }: Memory) => entries.filter((one) => isLike(one, words));
/** Those among them that the member ever asked to join, whose requests are read. */
const askedOf = (shown: Answer<"directory">["entries"]) => shown.filter(({ request }) => request !== null);

/** Whether a member reads the work of every listed project, whether or not they are in it. */
// canon:cpep47 — Administrators and the founder see every discoverable project in full
const seesListed = (me: ProjectsView["me"]): boolean => me !== null && (me.administrator || me.founder);

const asks = (memory: Memory, me: ProjectsView["me"]): { readonly [K in keyof Reads]: Ask<Reads[K]> } => ({
  mine: each(refreshed(look(OPS.ownProjects, {})), (all): readonly Ask<Work | WhoWith>[] =>
    shownOf(all, memory).page.flatMap(({ project }) => [look(OPS.readProject, { project }), askWho(project)]),
  ),
  asking: each(refreshed(look(OPS.ownProjects, {})), (all) =>
    all.filter(owns).map(({ project }) => look(OPS.joinRequests, { project })),
  ),
  listed: each(
    refreshed(
      look(OPS.directory, { after: pageAt(memory.listedOn), limit: memory.words === "" ? PAGE : LOOKED_THROUGH }),
    ),
    (page): readonly Ask<Requests | Work | WhoWith>[] => {
      const shown = listedLike(page, memory).slice(0, PAGE);
      return [
        ...askedOf(shown).map(({ project }) => look(OPS.joinRequests, { project })),
        ...(seesListed(me)
          ? shown.flatMap(({ project }) => [look(OPS.readProject, { project }), askWho(project)])
          : []),
      ];
    },
  ),
  themes: look(OPS.themes, { words: null, after: null, limit: THEMES }),
  court: look(OPS.courtNotice, {}),
});

// ---- those the member is in ----

type Row = { readonly standing: Standing; readonly work: Reading<Work>; readonly who: Reading<WhoWith> };

const WAITING = { is: "waiting" } as const;
const rowsOf = ({ given, each }: Reads["mine"], memory: Memory): readonly Row[] =>
  shownOf(given, memory).page.map((standing, at) => ({
    standing,
    work: (each[2 * at] ?? WAITING) as Reading<Work>,
    who: (each[2 * at + 1] ?? WAITING) as Reading<WhoWith>,
  }));

/** How many questions a project has, of those the member may see; one it left is none of its own. */
const questionsOf = ({ questions, withheld }: Work): View =>
  line(
    said({ key: "screen.projects.questions", values: { count: questionsIn(questions) } }),
    withheld ? said("screen.projects.some-withheld") : null,
  );
/** Who owns a project, and that none of them is active any more, once each is known not to be. */
// canon:wpe044 — An administrator may add one owner when every owner is inactive
const ownersOf = (who: WhoWith): View =>
  line(
    together(
      said("screen.projects.owned-by"),
      space,
      joined(who.given.filter(({ owner }) => owner).map(({ member }) => called(member))),
    ),
    isOwnerless(who) ? tag("screen.projects.no-owner", { as: "attention" }) : null,
  );

/** How far along a project is, for putting the list in that order: one closed comes after every open one, and one whose
 *  stage isn't known before them. */
const FAR: readonly StageRead["stage"][] = ["undetermined", "forming", "investigating", "matured", "closed"];
const farOf = ({ work }: Row): number => (work.is === "read" ? FAR.indexOf(work.value.stage.stage) : -1);

/** The line to search every project by that the member can see, and which of their own to show; nothing where they can
 *  see none. */
function narrowing({ memory, readings, remember }: ProjectsView): View | null {
  const { mine: own, listed: others } = readings;
  const isIn = own.is === "read" && own.value.given.some(takesPart);
  if (!isIn && memory.words === "" && (others.is !== "read" || others.value.given.entries.length === 0)) return null;
  const search = searchBox(
    { name: "words", label: "screen.projects.words", starts: memory.words },
    press({
      label: "screen.projects.search",
      means: "screen.projects.search-means",
      icon: "search",
      tone: "primary",
      does: ({ typed }) => remember({ words: typed("words").trim(), turned: [], listedOn: [] }),
    }),
  );
  return !isIn
    ? search
    : layout(
        "columns",
        search,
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
      );
}

function mine(view: ProjectsView): View {
  const { memory, readings, remember } = view;
  return state(readings.mine, (read) => {
    if (!read.given.some(takesPart)) return layout("note", said("screen.projects.none"));
    const narrowed = memory.words !== "" || memory.owned;
    return together(
      table({
        name: "projects",
        rows: rowsOf(read, memory),
        key: ({ standing }) => standing.project,
        columns: [
          {
            heading: "screen.project.title",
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
            heading: "screen.project.members",
            means: "screen.projects.column-members-means",
            cell: ({ who }) =>
              state(who, ({ given }) => people(given.filter((one) => one.joined).map(({ member }) => member))),
            sortedBy: ({ who }) => (who.is === "read" ? who.value.given.filter((one) => one.joined).length : -1),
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
function asking({ readings: { asking: read, court } }: ProjectsView): View | null {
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
      requests.length === 0 ? null : courtBeforeAny(court, OPS.answerRequest.name),
      requests.length === 0
        ? null
        : layout(
            "sheet",
            ...requests.map(({ standing: { project, name }, request }) =>
              requestRow(project, request, { isOwner: true, court, to: projectNamed(project, name) }),
            ),
          ),
      isUnread ? layout("small", undetermined(said("screen.projects.asking-unread"))) : null,
    ),
    { means: "screen.projects.asking-means" },
  );
}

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

type Listed = Answer<"directory">["entries"][number];
/** What is known of a listed project besides its name: the member's own requests to join it, and, for whoever sees it
 *  whole, its work and who takes part. */
type OfListed = {
  readonly told: Reading<Requests> | undefined;
  readonly work: Reading<Work> | undefined;
  readonly who: Reading<WhoWith> | undefined;
};

/** One of them, with asking to join it, or taking back a request that waits. */
// canon:cpep47 — Administrators and the founder see every discoverable project in full
function listedRow({ me, readings }: ProjectsView, one: Listed, { told, work, who }: OfListed): View {
  const { project, name, request: stands } = one;
  const own = told?.is === "read" ? lastOf(told.value, me?.member, stands ?? undefined) : undefined;
  const isOpen = stands === "open";
  return row({
    key: project,
    mark: withIcon("group"),
    words: strong(projectNamed(project, name)),
    beneath: line(
      (stands === null ? null : requested(own, stands)) ??
        said(seesListed(me) ? "screen.projects.listed-whole" : "screen.projects.listed-is"),
      work?.is === "read" ? questionsOf(work.value) : null,
      who?.is === "read" ? ownersOf(who.value) : null,
    ),
    says: together(
      work === undefined ? null : state(work, ({ stage }) => stageBars(stage)),
      who?.is === "refused" || who?.is === "unreached" ? state(who, () => null) : null,
      isOpen ? null : askingToJoin(project, readings.court),
    ),
    ...(isOpen && { end: withdrawing(project) }),
  });
}

/** The listed projects the member is not in, as they narrowed them. */
function listed(view: ProjectsView): View | null {
  const { memory, readings, remember, me } = view;
  const { listed: read } = readings;
  if (read.is === "read" && read.value.given.entries.length === 0 && memory.listedOn.length === 0) return null;
  return section(
    "screen.projects.listed",
    state(read, ({ given, each }) => {
      const like = listedLike(given, memory);
      const shown = like.slice(0, PAGE);
      const wanted = askedOf(shown);
      return together(
        shown.length === 0
          ? layout("note", said(given.more ? "screen.projects.listed-none-so-far" : "screen.projects.listed-none-such"))
          : layout(
              "sheet",
              ...shown.map((one, at) =>
                listedRow(view, one, {
                  told: each[wanted.indexOf(one)] as Reading<Requests> | undefined,
                  work: (seesListed(me) ? (each[wanted.length + 2 * at] ?? WAITING) : undefined) as OfListed["work"],
                  who: (seesListed(me) ? (each[wanted.length + 2 * at + 1] ?? WAITING) : undefined) as OfListed["who"],
                }),
              ),
            ),
        like.length > PAGE ? layout("small", said("screen.projects.listed-more-such")) : null,
        turning("listed", memory.listedOn, given.more ? given.after : null, (listedOn) => remember({ listedOn })),
      );
    }),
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

/** The cases other teams published that this one brought in: `ui/case`'s (its contract states the address). */
const IMPORTED = "/app/imported-case";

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
      narrowing(view),
      mine(view),
      asking(view),
      invited(view),
      listed(view),
      newest(view),
      layout("links", link(IMPORTED, withIcon("elsewhere", said("screen.projects.imported")))),
      starting(view),
    ),
};
