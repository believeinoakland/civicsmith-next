// Watched addresses: everything the team's Civicsmith looks at by itself, whether that goes on, what is due, and asking
// for something to be gathered regularly.

import { codeWord } from "@civicsmith/edge-words";
import type { ArchiveSaving } from "@civicsmith/intake-attestations";
import type { ArchiveSaveChoice } from "@civicsmith/intake-fetch";
import type { PageAs } from "@civicsmith/intake-gathering";
import type { ProjectStanding } from "@civicsmith/kernel-authority";
import type { FollowingPage } from "@civicsmith/slice-follow-readings";
import type { Follow } from "@civicsmith/slice-following";
import type { Look, NamedRequest, RequestFields, Watch } from "@civicsmith/slice-operations";
import type { OperationsPage, PauseHeld } from "@civicsmith/slice-standing-acts";
import type { DueAct, Sweep, SweepFields, SweepRun } from "@civicsmith/slice-sweeps";
import {
  type Ask,
  act,
  called,
  empty,
  field,
  fold,
  form,
  heading,
  identifier,
  layout,
  link,
  look,
  moment,
  type Phrase,
  paragraph,
  row,
  type Screen,
  type ScreenView,
  said,
  screenAddress,
  section,
  state,
  strong,
  thing,
  together,
  toKeep,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { UNBEGUN, type Weighed, weighing } from "./adding.ts";
import { pageField, saving } from "./address.ts";
import { failingTold, pausedNow, turnOf, unreadWhy } from "./found.ts";
import { OPS } from "./ops.ts";
import {
  AT,
  isProject,
  linesOf,
  orNull,
  pageAt,
  projectNamed,
  type Standings,
  standingOf,
  type Turned,
  toRegisters,
  turning,
  type WithProjects,
  withProjects,
} from "./parts.ts";
import { often, op, requestShown, sweepShown, watchShown } from "./standing-act.ts";

type Reads = {
  readonly watches: WithProjects<OperationsPage<Watch>>;
  readonly requests: WithProjects<OperationsPage<NamedRequest>>;
  readonly sweeps: WithProjects<OperationsPage<Sweep>>;
  readonly due: WithProjects<OperationsPage<DueAct>>;
  readonly pauses: OperationsPage<PauseHeld>;
  readonly follows: WithProjects<FollowingPage<Follow>>;
  /** The project the screen was opened from. */
  readonly project: ProjectStanding;
  readonly saving: ArchiveSaving;
  readonly looks: OperationsPage<Look>;
  readonly runs: OperationsPage<SweepRun>;
};
type Which = "all" | "running" | "due" | "not_running" | "flagged";
type Memory = {
  readonly recorded: number;
  readonly which: Which;
  readonly weighed: Weighed;
  readonly page: PageAs;
  readonly save: ArchiveSaveChoice;
  /** The reason chosen for how often an address is looked at. */
  readonly whyOften: string | null;
  readonly turnedWatches: Turned;
  readonly turnedRequests: Turned;
  readonly turnedSweeps: Turned;
  readonly turnedFollows: Turned;
  readonly turnedDue: Turned;
  readonly turnedLooks: Turned;
};
export type Watching = ScreenView<Reads, Memory>;

const PAGE = 25;
/** The most that one page of a list holds: by it one act is looked for among them all, and what is due is listed. */
const MOST = 200;
const space = called(" ");
const of = ({ memory }: Watching, name: string): string => `${name}-${memory.recorded}`;
/** The project the screen was opened from, whose acts alone it then shows. */
const projectOf = (subject: string | null): string | null => (subject !== null && isProject(subject) ? subject : null);

const actAt = (id: string, name: View): View =>
  thing({ kind: "standing_act", id, name, card: [name, said("screen.watched.card")] });
/** That something isn't being read though it runs, as a row's own sentence. */
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
function unread(failing: Watch["failing"], why: View | null = null): View | null {
  const told = failingTold(failing);
  return told === null && why === null
    ? null
    : layout("small", told, told === null || why === null ? null : space, why);
}
const spaced = (all: readonly (View | null)[]): readonly View[] => all.filter((one) => one !== null);

// ---- whether the watching goes on ----

// canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
const running = ({ readings, me }: Watching): View =>
  section(
    "screen.watched.watching",
    state(readings.watches, ({ paused }) =>
      together(
        paused === null
          ? layout(
              "sheet",
              row({
                mark: withIcon("clock"),
                words: strong(said("screen.watched.is-running")),
                beneath: said("screen.watched.who-pauses"),
              }),
            )
          : pausedNow(paused),
        !me?.administrator
          ? paused === null
            ? null
            : layout("small", said("screen.watched.who-pauses"))
          : paused === null
            ? form(
                field({
                  name: "why-pause",
                  label: "screen.watched.why",
                  help: "screen.leads.optional",
                  takes: "line",
                  ownWords: true,
                }),
                layout(
                  "acts",
                  act(OPS.pauseFetching, {
                    args: ({ typed }) => ({ reason: orNull(typed("why-pause")) }),
                    label: "screen.watched.pause",
                  }),
                ),
              )
            : layout("acts", act(OPS.resumeFetching, { args: () => ({}), label: "screen.watched.resume" })),
        state(
          readings.pauses,
          ({ items }) =>
            fold(
              "pauses",
              "screen.watched.pauses",
              layout(
                "sheet",
                ...items.map(({ paused: one, resumed }) =>
                  row({
                    key: one.at,
                    words: [
                      said({ key: "screen.watched.paused-by", values: { member: one.by } }),
                      called(", "),
                      moment(one.at),
                    ],
                    beneath: [
                      one.reason === null ? null : written(one.reason),
                      resumed === null
                        ? said("screen.watched.goes-on-paused")
                        : together(
                            said({ key: "screen.watched.resumed-by", values: { member: resumed.by } }),
                            called(", "),
                            moment(resumed.at),
                          ),
                    ],
                  }),
                ),
              ),
            ),
          { none: ({ items }) => items.length === 0, empty: together() },
        ),
      ),
    ),
  );

// ---- the lists ----

const FILTERS: readonly (readonly [Which, Phrase])[] = [
  ["all", "screen.watched.show-all"],
  ["running", "screen.watched.show-running"],
  ["due", "screen.watched.show-due"],
  ["not_running", "screen.watched.show-not"],
  ["flagged", "screen.watched.show-flagged"],
];

const watchRow = (one: Watch, standings: Standings): View =>
  row({
    key: one.watch,
    mark: withIcon(one.running.runs ? "clock" : one.schedule.governs === "nothing" ? "undetermined" : "hold"),
    words: strong(actAt(one.watch, identifier(one.address))),
    beneath: [
      often(one.schedule),
      one.last === null
        ? said("screen.watched.never")
        : together(said("screen.watched.checked"), space, moment(one.last.at)),
      ...spaced(turnOf(one.running)),
      one.last?.flagged ? withIcon("changed", said("screen.watched.flagged")) : null,
      one.project === null ? null : projectNamed(one.project, standings),
    ],
    says: unread(one.failing, unreadWhy(one.last)),
  });

// canon:8z4wzz — See every watched address, including unscheduled ones
function everyWatched({ readings, memory, remember }: Watching): View {
  return section(
    "screen.watched.every",
    together(
      field({
        name: "which",
        label: "screen.watched.show",
        takes: { one: FILTERS.map(([value, words]) => ({ value, words: said(words) })) },
        choices: "menu",
        atOnce: {
          stands: memory.which,
          choose: (value) =>
            remember({ which: FILTERS.find(([one]) => one === value)?.[0] ?? "all", turnedWatches: [] }),
        },
      }),
      state(
        readings.watches,
        ({ items, next, standings }) =>
          together(
            layout("sheet", ...items.map((one) => watchRow(one, standings))),
            turning("watches", memory.turnedWatches, next, (turnedWatches) => remember({ turnedWatches })),
          ),
        {
          none: ({ items }) => items.length === 0 && memory.turnedWatches.length === 0,
          empty: empty(memory.which === "all" ? "screen.watched.none" : "screen.watched.none-such"),
        },
      ),
      layout("small", said("screen.watched.every-says")),
    ),
  );
}

const dueNamed = (one: DueAct): View => (one.of === "watch" ? identifier(one.address) : written(one.fields.title));
/** What is due, as rows; and as lines of text, for a member who does the looking by hand. The slate is the whole team's,
 *  so what is due for the project the screen was opened from is told apart here, a page at a time. */
// canon:t39epn — Due slate
function isDue({ address, readings, memory, remember }: Watching): View {
  const project = projectOf(address.subject);
  const ours = (all: readonly DueAct[]): readonly DueAct[] =>
    project === null ? all : all.filter((one) => one.project === project);
  const listed = (items: readonly DueAct[], standings: Standings): View =>
    items.length === 0
      ? empty("screen.watched.due-none-on-page")
      : together(
          layout(
            "sheet",
            ...items.map((one) =>
              row({
                key: one.act,
                mark: withIcon("due"),
                words: strong(actAt(one.act, dueNamed(one))),
                beneath: [
                  op(one.of),
                  together(said("screen.watched.due-since"), space, moment(one.due)),
                  one.project === null ? said("screen.watched.for-team") : projectNamed(one.project, standings),
                ],
              }),
            ),
          ),
          toKeep({
            text: items.map((one) => JSON.stringify(one)).join("\n"),
            file: "due.jsonl",
            shown: false,
          }),
        );
  return section(
    "screen.watched.what-is-due",
    together(
      layout("small", said("screen.watched.due-says")),
      state(
        readings.due,
        ({ items, next, standings }) =>
          together(
            listed(ours(items), standings),
            next === null && memory.turnedDue.length === 0 ? null : layout("note", said("screen.watched.due-on-page")),
            turning("due", memory.turnedDue, next, (turnedDue) => remember({ turnedDue })),
          ),
        {
          none: ({ items, next }) => ours(items).length === 0 && next === null && memory.turnedDue.length === 0,
          empty: empty("screen.watched.due-none"),
        },
      ),
    ),
  );
}

const sweepRow = (one: Sweep, standings: Standings): View =>
  row({
    key: one.sweep,
    mark: withIcon(one.state === "in_force" ? "clock" : "hold"),
    words: strong(actAt(one.sweep, written(one.fields.title))),
    beneath: [
      op(one.state),
      op(one.fields.cadence),
      ...(one.state === "in_force" ? spaced(turnOf(one.running)) : []),
      one.conditions.length === 0 ? null : withIcon("noticed", said("screen.watched.may-need")),
      projectNamed(one.project, standings),
    ],
  });
const sweepsOf = ({ readings, memory, remember }: Watching): View =>
  section(
    "screen.watched.sweeps",
    state(
      readings.sweeps,
      ({ items, next, standings }) =>
        together(
          layout("sheet", ...items.map((one) => sweepRow(one, standings))),
          turning("sweeps", memory.turnedSweeps, next, (turnedSweeps) => remember({ turnedSweeps })),
        ),
      {
        none: ({ items }) => items.length === 0 && memory.turnedSweeps.length === 0,
        empty: empty("screen.watched.sweeps-none"),
      },
    ),
    { means: "screen.watched.sweep-is" },
  );

const requestRow = (one: NamedRequest, standings: Standings): View =>
  row({
    key: one.request,
    mark: withIcon(one.running.runs ? "clock" : "hold"),
    words: strong(actAt(one.request, written(one.fields.title))),
    beneath: [
      together(said("screen.watched.where"), called(": "), identifier(one.fields.addresses[0] ?? "")),
      op(one.fields.cadence),
      said(one.against === null ? "screen.watched.not-held" : "screen.watched.is-held"),
      one.last === null
        ? said("screen.watched.never")
        : together(said("screen.watched.checked"), space, moment(one.last.at)),
      ...spaced(turnOf(one.running)),
      one.project === null ? null : projectNamed(one.project, standings),
    ],
    says: unread(null, unreadWhy(one.last)),
  });
// canon:65jd3f — Capturing several documents takes one request for each
const requestsOf = ({ readings, memory, remember }: Watching): View =>
  section(
    "screen.watched.requests",
    together(
      state(
        readings.requests,
        ({ items, next, standings }) =>
          together(
            layout("sheet", ...items.map((one) => requestRow(one, standings))),
            turning("requests", memory.turnedRequests, next, (turnedRequests) => remember({ turnedRequests })),
          ),
        {
          none: ({ items }) => items.length === 0 && memory.turnedRequests.length === 0,
          empty: empty("screen.watched.requests-none"),
        },
      ),
      layout("small", said("screen.watched.requests-says")),
    ),
  );

const followed = ({ subject }: Follow): View => {
  switch (subject.of) {
    case "body":
      return thing({
        kind: "entity",
        id: subject.body,
        name: said(codeWord("following", subject.of)),
        card: [said("screen.watched.body-card")],
      });
    case "policy_portal":
      return identifier(subject.listings[0] ?? "");
    default:
      return identifier(subject.address);
  }
};
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
const followsOf = ({ readings, memory, remember }: Watching): View =>
  section(
    "screen.watched.follows",
    state(
      readings.follows,
      ({ items, next, standings }) =>
        together(
          layout(
            "sheet",
            ...items.map((one) => {
              const on = one.follow;
              const why: readonly string[] = one.running.runs ? [] : one.running.why;
              const over = why.includes("stopped") || why.includes("ended");
              return row({
                key: on,
                mark: withIcon(one.running.runs ? "clock" : "hold"),
                words: strong(followed(one)),
                beneath: [
                  one.subject.of === "body" ? null : said(codeWord("following", one.subject.of)),
                  op(one.settings.every),
                  one.last === null
                    ? said("screen.watched.never")
                    : one.lastReached === null
                      ? said("screen.watched.not-reached")
                      : together(said("screen.watched.reached"), space, moment(one.lastReached)),
                  ...spaced(turnOf(one.running)),
                  one.project === null ? null : projectNamed(one.project, standings),
                ],
                says: [
                  unread(one.failing),
                  one.reliedOn ? said("screen.watched.relied-on") : null,
                  layout(
                    "acts",
                    act(OPS.readFollowNow, { on, args: () => ({ followed: on }) }),
                    why.includes("member_gone") || why.includes("browser_unread")
                      ? act(OPS.takeOverFollow, { on, args: () => ({ followed: on }) })
                      : null,
                    one.reliedOn || over
                      ? null
                      : act(OPS.stopFollow, { on, args: () => ({ follow: on, reason: null }), tone: "quiet" }),
                  ),
                ],
              });
            }),
          ),
          turning("follows", memory.turnedFollows, next, (turnedFollows) => remember({ turnedFollows })),
        ),
      {
        none: ({ items }) => items.length === 0 && memory.turnedFollows.length === 0,
        empty: empty("screen.watched.follows-none"),
      },
    ),
  );

// ---- asking for something ----

const lines = (view: Watching, name: string, label: Phrase, help: Phrase): View =>
  field({ name: of(view, name), label, help, takes: "lines" });
const cadence = <T extends string>(view: Watching, name: string, all: readonly T[], words: (one: T) => View): View =>
  field({
    name: of(view, name),
    label: "screen.watched.how-often",
    takes: { one: all.map((value) => ({ value, words: words(value) })) },
    choices: "plain",
  });

const TIMES = ["hourly", "daily", "weekly", "monthly", "once"] as const satisfies RequestFields["cadence"][];
const TURNS = ["daily", "weekly", "monthly"] as const satisfies SweepFields["cadence"][];

// canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
function asking(view: Watching): View {
  const { address, memory, remember } = view;
  const project = projectOf(address.subject);
  return section(
    "screen.watched.ask",
    layout(
      "panel",
      form(
        paragraph(
          project === null
            ? said("screen.watched.ask-team")
            : together(
                said("screen.watched.ask-project"),
                space,
                projectNamed(project, [view.readings.project], "screen.add.the-project"),
              ),
        ),
        field({ name: of(view, "title"), label: "screen.watched.what", takes: "line", ownWords: true }),
        field({
          name: of(view, "description"),
          label: "screen.watched.more-of-it",
          help: "screen.leads.optional",
          takes: "lines",
          ownWords: true,
        }),
        lines(view, "addresses", "screen.watched.where-to", "screen.watched.where-to-help"),
        cadence(view, "cadence", TIMES, op),
        ...weighing(view, false),
        pageField(view),
        saving(view),
        layout(
          "acts",
          act(OPS.plantRequest, {
            args: ({ typed, chosen }) => {
              const title = typed(of(view, "title")).trim();
              const addresses = linesOf(typed(of(view, "addresses")));
              const every = TIMES.find((one) => one === chosen(of(view, "cadence")));
              if (title === "") return { missing: "screen.watched.what-needed" };
              if (addresses.length === 0) return { missing: "screen.watched.where-needed" };
              if (every === undefined) return { missing: "screen.watched.often-needed" };
              const { classification, criticality } = memory.weighed;
              return {
                project,
                fields: {
                  title,
                  description: orNull(typed(of(view, "description"))),
                  addresses,
                  weighing: { classification, criticality },
                  cadence: every,
                  page: memory.page,
                  archiveSave: memory.save,
                },
              };
            },
            label: "screen.watched.ask-it",
            tone: "primary",
            then: () => remember({ recorded: memory.recorded + 1, turnedRequests: [] }),
          }),
        ),
        layout("small", said("screen.watched.ask-says")),
      ),
    ),
  );
}

const whole = (typed: string): number | null => (/^\d+$/.test(typed.trim()) ? Number(typed.trim()) : null);
// canon:s58bp3 — A member who may write its record adds or changes an unratified sweep, and only a project owner ratifies one
function defining(view: Watching): View {
  const { address, memory, remember } = view;
  const project = projectOf(address.subject);
  if (project === null) return section("screen.watched.define", layout("note", said("screen.watched.define-from")));
  return section(
    "screen.watched.define",
    layout(
      "panel",
      form(
        paragraph(said("screen.watched.sweep-is")),
        field({ name: of(view, "name"), label: "screen.watched.name", takes: "line", ownWords: true }),
        lines(view, "sites", "screen.watched.sites", "screen.watched.sites-help"),
        lines(view, "pages", "screen.watched.pages", "screen.watched.pages-help"),
        lines(view, "terms", "screen.watched.keeps", "screen.watched.keeps-help"),
        cadence(view, "turns", TURNS, op),
        field({
          name: of(view, "per-run"),
          label: "screen.watched.most-run",
          help: "screen.watched.most-run-help",
          takes: "number",
        }),
        field({
          name: of(view, "backlog"),
          label: "screen.watched.most-waiting",
          help: "screen.watched.most-waiting-help",
          takes: "number",
        }),
        saving(view),
        layout(
          "acts",
          act(OPS.draftSweep, {
            args: ({ typed, chosen }) => {
              const title = typed(of(view, "name")).trim();
              const [scope, pages] = [linesOf(typed(of(view, "sites"))), linesOf(typed(of(view, "pages")))];
              const every = TURNS.find((one) => one === chosen(of(view, "turns")));
              const [perRun, backlog] = [whole(typed(of(view, "per-run"))), whole(typed(of(view, "backlog")))];
              if (title === "") return { missing: "screen.watched.name-needed" };
              if (scope.length === 0 || pages.length === 0) return { missing: "screen.watched.sites-needed" };
              if (every === undefined) return { missing: "screen.watched.often-needed" };
              if (perRun === null || backlog === null) return { missing: "screen.watched.most-needed" };
              return {
                project,
                fields: {
                  title,
                  scope,
                  pages,
                  terms: linesOf(typed(of(view, "terms"))),
                  paths: [],
                  formats: [],
                  cadence: every,
                  budget: { perRun, backlog },
                  archiveSave: memory.save,
                },
              };
            },
            label: "screen.watched.define-it",
            tone: "primary",
            then: () => remember({ recorded: memory.recorded + 1, turnedSweeps: [] }),
          }),
        ),
        layout("small", said("screen.watched.define-says")),
      ),
    ),
  );
}

// ---- one of them ----

/** The act of an id among those read, which its own address names. */
function oneOf(view: Watching, id: string): View {
  const { readings, memory, remember } = view;
  const missing = (next: string | null, turned: Turned, turn: (to: Turned) => void): View =>
    together(
      layout("note", said(next === null ? "screen.watched.not-found" : "screen.watched.not-here")),
      turning("find", turned, next, turn),
    );
  if (id.startsWith("NREQ-"))
    return state(readings.requests, ({ items, next, paused, standings }) => {
      const one = items.find(({ request }) => request === id);
      return one === undefined
        ? missing(next, memory.turnedRequests, (turnedRequests) => remember({ turnedRequests }))
        : together(pausedNow(paused), requestShown(view, one, standings));
    });
  if (id.startsWith("SWEEP-"))
    return state(readings.sweeps, ({ items, next, standings }) => {
      const one = items.find(({ sweep }) => sweep === id);
      return one === undefined
        ? missing(next, memory.turnedSweeps, (turnedSweeps) => remember({ turnedSweeps }))
        : sweepShown(view, one, standings);
    });
  return state(readings.watches, ({ items, next, paused, standings }) => {
    const one = items.find(({ watch }) => watch === id);
    return one === undefined
      ? missing(next, memory.turnedWatches, (turnedWatches) => remember({ turnedWatches }))
      : together(pausedNow(paused), watchShown(view, one, standings));
  });
}
const kindOf = (id: string): Phrase =>
  id.startsWith("NREQ-")
    ? "screen.watched.one-request"
    : id.startsWith("SWEEP-")
      ? "screen.watched.one-sweep"
      : "screen.watched.one-watch";

// ---- the screen ----

// canon:tk9pk1 — Watched addresses
export const watched: Screen<Reads, Memory> = {
  id: "watched",
  at: AT.watched,
  frame: "working",
  title: "screen.watched.title",
  place: "add",
  opens: ["standing_act"],
  memory: {
    recorded: 0,
    which: "all",
    weighed: UNBEGUN.weighed,
    page: UNBEGUN.page,
    save: UNBEGUN.save,
    whyOften: null,
    turnedWatches: [],
    turnedRequests: [],
    turnedSweeps: [],
    turnedFollows: [],
    turnedDue: [],
    turnedLooks: [],
  },
  asks: ({ subject }, memory): { readonly [K in keyof Reads]: Ask<Reads[K]> } => {
    const listing = subject === null || isProject(subject);
    const project = projectOf(subject);
    const limit = listing ? PAGE : MOST;
    /** The projects of what is shown: of one act's page, that act's alone. */
    const shown =
      <T extends { readonly project: string | null }>(idOf: (one: T) => string) =>
      ({ items }: { readonly items: readonly T[] }): readonly (string | null)[] =>
        items.filter((one) => listing || idOf(one) === subject).map((one) => one.project);
    const watches = withProjects(
      look(OPS.watches, {
        which: listing ? memory.which : "all",
        project,
        address: null,
        document: null,
        after: pageAt(memory.turnedWatches),
        limit,
      }),
      shown<Watch>(({ watch }) => watch),
    );
    const requests = withProjects(
      look(OPS.namedRequests, { which: "all", project, after: pageAt(memory.turnedRequests), limit }),
      shown<NamedRequest>(({ request }) => request),
    );
    const sweeps = withProjects(
      look(OPS.sweeps, { which: "all", project, after: pageAt(memory.turnedSweeps), limit }),
      shown<Sweep>(({ sweep }) => sweep),
    );
    const saving = look(OPS.archiveSaving, {});
    const looks = { act: subject ?? "", after: pageAt(memory.turnedLooks), limit: PAGE };
    const asked: { [K in keyof Reads]?: Ask<Reads[K]> } = listing
      ? {
          watches,
          requests,
          sweeps,
          due: withProjects(look(OPS.dueSlate, { after: pageAt(memory.turnedDue), limit: MOST }), ({ items }) =>
            items.map((one) => one.project).filter((one) => project === null || one === project),
          ),
          pauses: look(OPS.fetchingPauses, { after: null, limit: PAGE }),
          follows: withProjects(
            look(OPS.follows, {
              which: "all",
              of: null,
              project,
              about: null,
              after: pageAt(memory.turnedFollows),
              limit: PAGE,
            }),
            ({ items }) => items.map((one) => one.project),
          ),
          ...(project !== null && { project: standingOf(project) }),
          saving,
        }
      : subject.startsWith("SWEEP-")
        ? { sweeps, saving, runs: look(OPS.sweepRuns, { sweep: looks.act, after: looks.after, limit: PAGE }) }
        : { ...(subject.startsWith("NREQ-") ? { requests } : { watches }), saving, looks: look(OPS.looksFor, looks) };
    return asked as { readonly [K in keyof Reads]: Ask<Reads[K]> };
  },
  draw: (view) => {
    const {
      address: { subject },
      me,
    } = view;
    if (subject !== null && !isProject(subject))
      return together(
        layout("top", link(screenAddress(AT.watched), said("screen.watched.see-all"))),
        heading(
          "screen.watched.purpose",
          { thing: said(kindOf(subject)), card: [said("screen.watched.card")] },
          said("screen.watched.one-lede"),
        ),
        oneOf(view, subject),
      );
    const writes = me?.capabilities.includes("contribute") ?? false;
    return together(
      heading("screen.watched.purpose", "screen.watched.title", said("screen.watched.lede")),
      subject === null
        ? null
        : layout(
            "sheet",
            row({
              mark: withIcon("project"),
              words: [said("screen.watched.of-project"), space, projectNamed(subject, [view.readings.project])],
              end: link(screenAddress(AT.watched), said("screen.watched.see-all")),
            }),
          ),
      layout("sheet", toRegisters(projectOf(subject))),
      running(view),
      everyWatched(view),
      isDue(view),
      sweepsOf(view),
      requestsOf(view),
      followsOf(view),
      writes ? asking(view) : null,
      writes ? defining(view) : null,
    );
  },
};
