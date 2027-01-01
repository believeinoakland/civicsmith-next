// Watched addresses: everything the team's Civicsmith looks at by itself, whether that goes on, what is due, and asking
// for something to be gathered regularly.

import { codeWord, foreignCodeWord } from "@civicsmith/edge-words";
import type { ArchiveSaving } from "@civicsmith/intake-attestations";
import type { ArchiveSaveChoice } from "@civicsmith/intake-fetch";
import type { CaptureOutcome, PageAs } from "@civicsmith/intake-gathering";
import type { ProjectStanding } from "@civicsmith/kernel-authority";
import type { FollowingPage } from "@civicsmith/slice-follow-readings";
import type { Follow } from "@civicsmith/slice-following";
import type { Look, NamedRequest, RequestFields, Watch } from "@civicsmith/slice-operations";
import type { ActEntry, OperationsPage, PauseHeld } from "@civicsmith/slice-standing-acts";
import type { DueAct, LinkPassed, Sweep, SweepFields, SweepRun } from "@civicsmith/slice-sweeps";
import {
  type Ask,
  act,
  called,
  checked,
  empty,
  field,
  fold,
  form,
  heading,
  identifier,
  layout,
  link,
  lit,
  look,
  moment,
  type Phrase,
  paragraph,
  type Reading,
  type RefusalCame,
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
import { often, op, requestShown, stoppedOr, sweepShown, watchShown } from "./standing-act.ts";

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
  /** The one act that the address names, of whichever kind it is, with its looks or its runs. */
  readonly watch: WithProjects<Watch>;
  readonly request: WithProjects<NamedRequest>;
  readonly sweep: WithProjects<Sweep>;
  readonly looks: OperationsPage<Look>;
  readonly runs: OperationsPage<SweepRun>;
  /** What was done to the sweep, the newest first, which alone still has who put one in force that was stopped. */
  readonly history: OperationsPage<ActEntry>;
  /** What the run that is looked into passed over. */
  readonly passed: OperationsPage<LinkPassed>;
};
type OfProject = { readonly project: string | null };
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
  /** The run whose links passed over are listed, `null` for none. */
  readonly passed: number | null;
  readonly turnedPassed: Turned;
  /** The one of them that the member is bringing in all the same, by its key; and what the last such came to. */
  readonly bringing: string | null;
  readonly brought: { readonly link: string; readonly came: CaptureOutcome } | null;
  /** Of the form that was last refused for what was entered, what was wrong with which field. */
  readonly faults: {
    readonly of: "request" | "sweep";
    readonly each: readonly FieldFault[];
    readonly nth: number;
  } | null;
};
type FieldFault = { readonly field: string; readonly fault: string };
export type Watching = ScreenView<Reads, Memory>;

const PAGE = 25;
/** The most that one page of what is due lists, since a copy or a file holds a page of it. */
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
                    reason: "own",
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
    says: [
      unread(one.failing, unreadWhy(one.last)),
      one.reliedOn && !stoppedOr(one, "stopped") ? said("screen.watched.relied-on") : null,
    ],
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
/** What is due, for the team or for the project the screen was opened from, as rows; and as lines of text, for a member
 *  who does the looking by hand. */
// canon:t39epn — Due slate
function isDue({ readings, memory, remember }: Watching): View {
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
            listed(items, standings),
            next === null && memory.turnedDue.length === 0 ? null : layout("note", said("screen.watched.due-on-page")),
            turning("due", memory.turnedDue, next, (turnedDue) => remember({ turnedDue })),
          ),
        {
          none: ({ items }) => items.length === 0 && memory.turnedDue.length === 0,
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

/** What was wrong with each field, as a refusal for what was entered tells it: a fact that names the field, and after it
 *  one that says what is wrong. */
export function faultsOf({ code, facts = [] }: RefusalCame): readonly FieldFault[] {
  if (code !== "fields_refused") return [];
  return facts.flatMap(({ name, value }, at) => {
    const why = facts[at + 1];
    return name === "field" && typeof value === "string" && why?.name === "reason" && typeof why.code === "string"
      ? [{ field: value, fault: why.code }]
      : [];
  });
}
/** What was wrong with a field, as it stands beneath it. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
function marked({ memory: { faults } }: Watching, form: "request" | "sweep", field: string): View | null {
  if (faults === null || faults.of !== form) return null;
  const each = [...new Set(faults.each.filter((one) => one.field === field).map(({ fault }) => fault))];
  if (each.length === 0) return null;
  return checked(
    false,
    ...each.flatMap((fault, at) => [
      at === 0 ? null : space,
      said(
        foreignCodeWord("@civicsmith/slice-sweeps" as never, fault) ??
          foreignCodeWord("@civicsmith/slice-operations" as never, fault) ??
          "screen.watched.look-again",
      ),
      fault === "address_malformed" ? [space, said("screen.watched.https")] : null,
    ]),
  );
}

/** The fields of each form that may be marked, as they stand one beneath another. */
const FIELDS = {
  request: ["title", "description", "addresses"],
  sweep: ["title", "scope", "pages", "terms", "budget.perRun", "budget.backlog"],
} as const;
/** What a refusal marks; each is counted, so that a second one brings the member back to a field marked before. */
const refusedAnew = ({ faults }: Memory, of: "request" | "sweep", came: RefusalCame): Memory["faults"] => ({
  of,
  each: faultsOf(came),
  nth: (faults?.nth ?? 0) + 1,
});
/** A field with what was wrong with it beneath. The first of them is lit and brought into view, the keyboard with it,
 *  since the button that was pressed stands at the form's end. */
// canon:n7xh77 — Every member screen, and the published case as page, print and file, meets WCAG 2.2 at level AA
function withFault(view: Watching, form: "request" | "sweep", field: string, shown: View): View {
  const wrong = marked(view, form, field);
  const { faults } = view.memory;
  if (wrong === null || faults === null) return shown;
  return FIELDS[form].find((name) => faults.each.some((one) => one.field === name)) === field
    ? lit(row({ key: `wrong-${form}-${faults.nth}`, words: shown, says: wrong }), { brings: "keyboard" })
    : together(shown, wrong);
}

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
        withFault(
          view,
          "request",
          "title",
          field({ name: of(view, "title"), label: "screen.watched.what", takes: "line", ownWords: true }),
        ),
        withFault(
          view,
          "request",
          "description",
          field({
            name: of(view, "description"),
            label: "screen.watched.more-of-it",
            help: "screen.leads.optional",
            takes: "lines",
            ownWords: true,
          }),
        ),
        withFault(
          view,
          "request",
          "addresses",
          lines(view, "addresses", "screen.watched.where-to", "screen.watched.where-to-help"),
        ),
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
            refused: (came) => remember({ faults: refusedAnew(memory, "request", came) }),
            then: () => remember({ recorded: memory.recorded + 1, turnedRequests: [], faults: null }),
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
        withFault(
          view,
          "sweep",
          "title",
          field({ name: of(view, "name"), label: "screen.watched.name", takes: "line", ownWords: true }),
        ),
        withFault(view, "sweep", "scope", lines(view, "sites", "screen.watched.sites", "screen.watched.sites-help")),
        withFault(view, "sweep", "pages", lines(view, "pages", "screen.watched.pages", "screen.watched.pages-help")),
        withFault(view, "sweep", "terms", lines(view, "terms", "screen.watched.keeps", "screen.watched.keeps-help")),
        cadence(view, "turns", TURNS, op),
        withFault(
          view,
          "sweep",
          "budget.perRun",
          field({
            name: of(view, "per-run"),
            label: "screen.watched.most-run",
            help: "screen.watched.most-run-help",
            takes: "number",
          }),
        ),
        withFault(
          view,
          "sweep",
          "budget.backlog",
          field({
            name: of(view, "backlog"),
            label: "screen.watched.most-waiting",
            help: "screen.watched.most-waiting-help",
            takes: "number",
          }),
        ),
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
            refused: (came) => remember({ faults: refusedAnew(memory, "sweep", came) }),
            then: () => remember({ recorded: memory.recorded + 1, turnedSweeps: [], faults: null }),
          }),
        ),
        layout("small", said("screen.watched.define-says")),
      ),
    ),
  );
}

// ---- one of them ----

/** Which kind of act an id is of, by its prefix; one that is of none reads as a watch, and no watch is found by it. */
const kindOf = (id: string): "request" | "sweep" | "watch" =>
  id.startsWith("NREQ-") ? "request" : id.startsWith("SWEEP-") ? "sweep" : "watch";
/** That fetching is paused, as the act's looks or runs tell it. Where they can't be read, their own part says so. */
// canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
const pausedIn = (reading: Reading<Pick<OperationsPage<unknown>, "paused">>): View | null =>
  reading.is === "read" ? pausedNow(reading.value.paused) : null;

/** The act that the screen's address names. */
function oneOf(view: Watching, id: string): View {
  const { readings } = view;
  switch (kindOf(id)) {
    case "request":
      return state(readings.request, (one) =>
        together(pausedIn(readings.looks), requestShown(view, one, one.standings)),
      );
    case "sweep":
      return state(readings.sweep, (one) => together(pausedIn(readings.runs), sweepShown(view, one, one.standings)));
    case "watch":
      return state(readings.watch, (one) => together(pausedIn(readings.looks), watchShown(view, one, one.standings)));
  }
}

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
    passed: null,
    turnedPassed: [],
    bringing: null,
    brought: null,
    faults: null,
  },
  asks: ({ subject }, memory): { readonly [K in keyof Reads]: Ask<Reads[K]> } => {
    const listing = subject === null || isProject(subject);
    const project = projectOf(subject);
    const projects = ({ items }: { readonly items: readonly OfProject[] }) => items.map((one) => one.project);
    const itsProject = ({ project: of }: OfProject) => [of];
    const saving = look(OPS.archiveSaving, {});
    const asked: { [K in keyof Reads]?: Ask<Reads[K]> } = listing
      ? {
          watches: withProjects(
            look(OPS.watches, {
              which: memory.which,
              project,
              address: null,
              document: null,
              after: pageAt(memory.turnedWatches),
              limit: PAGE,
            }),
            projects,
          ),
          requests: withProjects(
            look(OPS.namedRequests, {
              which: "all",
              project,
              after: pageAt(memory.turnedRequests),
              limit: PAGE,
            }),
            projects,
          ),
          sweeps: withProjects(
            look(OPS.sweeps, { which: "all", project, after: pageAt(memory.turnedSweeps), limit: PAGE }),
            projects,
          ),
          due: withProjects(look(OPS.dueSlate, { project, after: pageAt(memory.turnedDue), limit: MOST }), projects),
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
            projects,
          ),
          ...(project !== null && { project: standingOf(project) }),
          saving,
        }
      : kindOf(subject) === "sweep"
        ? {
            sweep: withProjects(look(OPS.readSweep, { sweep: subject }), itsProject),
            saving,
            history: look(OPS.actHistory, { act: subject, after: null, limit: MOST }),
            runs: look(OPS.sweepRuns, { sweep: subject, after: pageAt(memory.turnedLooks), limit: PAGE }),
            ...(memory.passed !== null && {
              passed: look(OPS.sweepPassedOver, {
                sweep: subject,
                run: memory.passed,
                after: pageAt(memory.turnedPassed),
                limit: PAGE,
              }),
            }),
          }
        : {
            ...(kindOf(subject) === "request"
              ? { request: withProjects(look(OPS.readNamedRequest, { request: subject }), itsProject) }
              : { watch: withProjects(look(OPS.readWatch, { watch: subject }), itsProject) }),
            saving,
            looks: look(OPS.looksFor, { act: subject, after: pageAt(memory.turnedLooks), limit: PAGE }),
          };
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
          { thing: said(`screen.watched.one-${kindOf(subject)}`), card: [said("screen.watched.card")] },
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
