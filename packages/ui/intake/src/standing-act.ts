// One thing the team has looked at by itself: a watched address, a named request or a sweep, with every look or run of
// it, and what a member may do with it.

import { codeWord } from "@civicsmith/edge-words";
import type { Found, NamedRequest, Schedule, Watch } from "@civicsmith/slice-operations";
import type { Frequency, FrequencyReason } from "@civicsmith/slice-standing-acts";
import type { Sweep, SweepRun } from "@civicsmith/slice-sweeps";
import {
  act,
  called,
  day,
  empty,
  facts,
  field,
  fold,
  form,
  identifier,
  layout,
  list,
  moment,
  paragraph,
  press,
  row,
  said,
  section,
  state,
  strong,
  tag,
  together,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { pageKept, savedToo } from "./address.ts";
import { addressList, failingTold, foundWords, lookRow, turnOf } from "./found.ts";
import { OPS } from "./ops.ts";
import { documentAt, orNull, projectNamed, type Standings, turning } from "./parts.ts";
import { passedOver } from "./passed.ts";
import type { Watching } from "./watched.ts";

const space = called(" ");
export const op = (code: Parameters<typeof codeWord<"operations">>[1]): View => said(codeWord("operations", code));

/** How often a watched address is looked at, and what governs it. */
export function often(schedule: Schedule): View {
  switch (schedule.governs) {
    case "own":
      return schedule.set.frequency === null
        ? said("screen.watched.no-frequency")
        : together(op(schedule.set.frequency), called(", "), op("own"));
    case "contract":
      return together(op(schedule.now), called(", "), op("contract"));
    case "unread":
      return op(schedule.now);
    case "nothing":
      return op("nothing");
  }
}

/** Who a thing is fetched as, and whether they are here still. */
const behind = ({ member, since }: Watch["behind"]): View => together(called(member), called(", "), moment(since));
const forWhom = (project: string | null, standings: Standings): View =>
  project === null ? said("screen.watched.for-team") : projectNamed(project, standings);

const orphaned = ({ running }: Pick<Watch, "running">): boolean =>
  !running.runs && running.why.some((why) => why === "member_gone" || why === "browser_unread");
export const stoppedOr = ({ running }: Pick<Watch, "running">, ...over: readonly string[]): boolean =>
  !running.runs && running.why.some((why) => over.includes(why));

/** Stopping, with a reason where the member gives one. */
const stopping = (on: string): View =>
  fold(
    "stop",
    "screen.watched.stop",
    form(
      field({
        name: "why-stop",
        label: "screen.watched.why",
        help: "screen.leads.optional",
        takes: "line",
        ownWords: true,
      }),
      layout("acts", act(OPS.stopAct, { on, args: ({ typed }) => ({ act: on, reason: orNull(typed("why-stop")) }) })),
    ),
  );

const looks = ({ readings, memory, remember }: Watching): View =>
  section(
    "screen.watched.looks",
    state(
      readings.looks,
      ({ items, next }) =>
        together(
          layout("sheet", ...items.map(lookRow)),
          turning("looks", memory.turnedLooks, next, (turnedLooks) => remember({ turnedLooks })),
        ),
      {
        none: ({ items }) => items.length === 0 && memory.turnedLooks.length === 0,
        empty: empty("screen.watched.looks-none"),
      },
    ),
  );

// ---- a watched address ----

const FREQUENCIES = ["hourly", "daily", "weekly", "monthly", "per_meeting"] as const satisfies Frequency[];
const REASONS = [
  "changes_rarely",
  "changes_often",
  "deadline_approaching",
  "unreliable",
] as const satisfies FrequencyReason["reason"][];
const AS_IT_IS = "as_it_is";
const OWN_WORDS = "own_words";

// canon:3ws79s — An address's own authored frequency governs how often it is checked; otherwise its contract does
function howOften({ memory, remember }: Watching, { watch, project }: Watch): View {
  if (project === null) return layout("small", said("screen.watched.often-project"));
  return fold(
    "often",
    "screen.watched.set-often",
    form(
      paragraph(said("screen.watched.often-owner")),
      field({
        name: "frequency",
        label: "screen.watched.how-often",
        takes: {
          one: [
            ...FREQUENCIES.map((value) => ({ value, words: op(value) })),
            { value: AS_IT_IS, words: said("screen.watched.as-it-is") },
          ],
        },
        choices: "plain",
      }),
      field({
        name: "why-often",
        label: "screen.watched.why",
        takes: {
          one: [
            ...REASONS.map((value) => ({ value, words: op(value) })),
            { value: OWN_WORDS, words: said("screen.watched.own-words") },
          ],
        },
        choices: "plain",
        atOnce: { stands: memory.whyOften ?? "", choose: (whyOften) => remember({ whyOften }) },
      }),
      memory.whyOften === OWN_WORDS
        ? field({ name: "words-often", label: "screen.watched.your-words", takes: "line", ownWords: true })
        : null,
      layout(
        "acts",
        act(OPS.setFrequency, {
          on: watch,
          args: ({ chosen, typed }) => {
            const picked = chosen("frequency");
            const words = memory.whyOften === OWN_WORDS ? typed("words-often").trim() : "";
            const reason = REASONS.find((one) => one === memory.whyOften);
            if (picked === null) return { missing: "screen.watched.often-needed" };
            if (reason === undefined && words === "") return { missing: "screen.watched.why-needed" };
            return {
              watch,
              frequency: FREQUENCIES.find((one) => one === picked) ?? null,
              why: (reason === undefined ? { reason: OWN_WORDS, words } : { reason }) satisfies FrequencyReason,
            };
          },
          reason: "own",
        }),
      ),
    ),
  );
}

const lastDay = ({ watch }: Watch): View =>
  fold(
    "end",
    "screen.watched.set-end",
    form(
      field({ name: "until", label: "screen.watched.last-day", help: "screen.watched.last-day-help", takes: "day" }),
      layout(
        "acts",
        act(OPS.setWatchEnd, { on: watch, args: ({ typed }) => ({ watch, until: orNull(typed("until")) }) }),
      ),
    ),
  );

export function watchShown(view: Watching, watch: Watch, standings: Standings): View {
  const { address, against, project, basis, schedule, running, until, last, lastReached, failing, reliedOn } = watch;
  const on = watch.watch;
  const unread = failingTold(failing);
  return together(
    layout(
      "box",
      paragraph(strong(identifier(address))),
      facts([
        ["screen.watched.how-often", often(schedule)],
        ["screen.watched.turn", turnOf(running).map((one) => (one === null ? null : [one, space]))],
        [
          "screen.watched.last-look",
          last === null ? said("screen.watched.never") : [moment(last.at), called(". "), foundWords(last)],
        ],
        ["screen.watched.last-reached", lastReached === null ? said("screen.watched.never") : moment(lastReached)],
        ["screen.watched.last-day", until === null ? said("screen.watched.no-end") : day(until.day)],
        ["screen.watched.for", forWhom(project, standings)],
        ["screen.watched.under", behind(watch.behind)],
        ["screen.watched.came-by", op(basis)],
        ["screen.add.page", pageKept(watch.page)],
        ["screen.add.save", savedToo(view.readings.saving, watch.archiveSave)],
        ...(against === null ? [] : [["screen.watched.compared", documentAt(against)] as const]),
      ]),
      last?.rendered ? layout("small", said("screen.watched.rendered")) : null,
      unread === null ? null : paragraph(unread),
    ),
    layout(
      "acts",
      act(OPS.checkNow, { on, args: () => ({ act: on }), tone: "primary" }),
      orphaned(watch) ? act(OPS.takeOverAct, { on, args: () => ({ act: on }) }) : null,
    ),
    howOften(view, watch),
    lastDay(watch),
    // canon:mwn6jz — A watch another open plan or project relies on is shown but not offered for stopping
    stoppedOr(watch, "stopped")
      ? layout("small", said("screen.watched.again"))
      : reliedOn
        ? layout("small", said("screen.watched.relied-on"))
        : stopping(on),
    looks(view),
  );
}

// ---- a named request ----

export function requestShown(view: Watching, request: NamedRequest, standings: Standings): View {
  const { fields, project, running, against, last } = request;
  const on = request.request;
  return together(
    layout(
      "box",
      paragraph(strong(written(fields.title))),
      fields.description === null ? null : paragraph(written(fields.description)),
      facts([
        ["screen.watched.where", addressList(fields.addresses)],
        ["screen.watched.how-often", op(fields.cadence)],
        ["screen.watched.turn", turnOf(running).map((one) => (one === null ? null : [one, space]))],
        [
          "screen.watched.last-look",
          last === null ? said("screen.watched.never") : [moment(last.at), called(". "), foundWords(last)],
        ],
        ["screen.watched.held", against === null ? said("screen.watched.not-held") : documentAt(against)],
        ["screen.watched.for", forWhom(project, standings)],
        ["screen.watched.under", behind(request.behind)],
        ["screen.add.page", pageKept(fields.page)],
        ["screen.add.save", savedToo(view.readings.saving, fields.archiveSave)],
      ]),
      last?.rendered ? layout("small", said("screen.watched.rendered")) : null,
    ),
    layout(
      "acts",
      act(OPS.checkNow, { on, args: () => ({ act: on }), tone: "primary" }),
      orphaned(request) ? act(OPS.takeOverAct, { on, args: () => ({ act: on }) }) : null,
      stoppedOr(request, "stopped") ? act(OPS.resumeRequest, { on, args: () => ({ request: on }) }) : null,
    ),
    stoppedOr(request, "stopped", "done") ? null : stopping(on),
    looks(view),
  );
}

// ---- a sweep ----

/** What may need a look about a sweep, each in its words. */
// canon:phyj1j — What a sweep keeps of its runs, and five conditions that may need a member's look
const conditions = ({ conditions: all }: Sweep): View | null =>
  all.length === 0
    ? null
    : layout(
        "sheet",
        ...all.map((one) =>
          row({
            key: one.condition,
            mark: withIcon("noticed"),
            words: op(one.condition),
            beneath: [together(said("screen.watched.since"), space, moment(one.since))],
            says:
              one.condition === "pages_unreachable"
                ? addressList(one.pages)
                : one.condition === "redirected_out"
                  ? list(one.redirects.map(({ from, to }) => [identifier(from), called(" → "), identifier(to)]))
                  : one.condition === "yield_anomaly"
                    ? said({ key: "screen.watched.yield", values: { filed: one.filed, usual: one.usual } })
                    : null,
          }),
        ),
      );

/** What came of the links a run fetched, and how many it passed over, by why. */
function runTold({ fetched, skipped, cut, anomaly }: SweepRun): View {
  const count = (key: RunCount, all: number): View | null => (all === 0 ? null : said({ key, values: { count: all } }));
  const found = (...which: readonly Found["found"][]): number =>
    fetched.filter((one) => which.includes(one.found.found)).length;
  const passed = Object.entries(skipped) as [keyof SweepRun["skipped"], number][];
  return together(
    layout(
      "small",
      list(
        [
          said({ key: "screen.watched.run-fetched", values: { count: fetched.length } }),
          count("screen.watched.run-unchanged", found("unchanged")),
          count("screen.watched.run-failed", found("refused", "unreachable", "held_back", "removed", "not_sent")),
          count("screen.watched.run-redirected", fetched.filter(({ movedTo }) => movedTo !== null).length),
          count("screen.watched.run-left", cut),
          ...passed.map(([why, all]) =>
            all === 0 ? null : together(count("screen.watched.run-passed", all), space, op(why)),
          ),
        ].filter((one) => one !== null),
      ),
    ),
    anomaly === null
      ? null
      : paragraph(
          withIcon(
            "noticed",
            said({ key: "screen.watched.run-yield", values: { filed: anomaly.filed, usual: anomaly.usual } }),
          ),
        ),
  );
}
type RunCount = `screen.watched.run-${"unchanged" | "failed" | "redirected" | "left" | "passed"}`;

const runRow = ({ memory, remember }: Watching, run: SweepRun): View =>
  row({
    key: String(run.run),
    mark: withIcon("clock"),
    words: together(
      strong(said({ key: "screen.watched.run", values: { number: run.run } })),
      called(", "),
      moment(run.began),
    ),
    beneath: [
      said({ key: "screen.watched.run-links", values: { links: run.links, matched: run.matched } }),
      said({ key: "screen.watched.run-filed", values: { count: run.filed } }),
      run.ended === null
        ? said("screen.watched.run-on")
        : run.ended.cut === null
          ? null
          : together(said("screen.watched.run-cut"), space, op(run.ended.cut)),
    ],
    says: runTold(run),
    // canon:b7098j — What a search or a standing request finds is listed, not brought in, where the team holds the same data in a later or more final state
    end: Object.values(run.skipped).every((all) => all === 0)
      ? null
      : press({
          label: "screen.watched.passed-show",
          means: "screen.watched.passed-show-means",
          tone: "quiet",
          on: memory.passed === run.run,
          does: () =>
            remember({
              passed: memory.passed === run.run ? null : run.run,
              turnedPassed: [],
              bringing: null,
              brought: null,
            }),
        }),
  });
/** The runs, and beneath the one the member looks into what it passed over. */
function runsShown(view: Watching, sweep: Sweep, runs: readonly SweepRun[]): View {
  const surface = (some: readonly SweepRun[]): View | null =>
    some.length === 0 ? null : layout("sheet", ...some.map((run) => runRow(view, run)));
  const at = runs.findIndex(({ run }) => run === view.memory.passed);
  const into = runs[at];
  return into === undefined
    ? together(surface(runs))
    : together(surface(runs.slice(0, at + 1)), passedOver(view, sweep, into.run), surface(runs.slice(at + 1)));
}

/** What a sweep may reach and what it keeps, as whoever wrote it did. */
const sweepFields = ({ fields }: Pick<Sweep, "fields">): Parameters<typeof facts>[0] => [
  ["screen.watched.sites", addressList(fields.scope)],
  ["screen.watched.pages", addressList(fields.pages)],
  [
    "screen.watched.keeps",
    fields.terms.length === 0 ? said("screen.watched.keeps-all") : list(fields.terms.map((one) => written(one))),
  ],
  ...(fields.paths.length === 0 ? [] : [["screen.watched.paths", addressList(fields.paths)] as const]),
  ...(fields.formats.length === 0 ? [] : [["screen.watched.formats", called(fields.formats.join(", "))] as const]),
  ["screen.watched.how-often", op(fields.cadence)],
  [
    "screen.watched.most",
    said({ key: "screen.watched.most-is", values: { run: fields.budget.perRun, waiting: fields.budget.backlog } }),
  ],
];

const ratifiedBy = (by: string, at: string): View =>
  together(said({ key: "screen.watched.ratified-by", values: { member: by } }), called(", "), moment(at));
/** Who last put a sweep in force that was stopped since: the sweep itself has that no longer, and its history has. */
// canon:0fbxqg — Anyone, the instance included, may take a sweep out of force, and stopping breadth is never refused
const wasRatified = ({ readings }: Watching): View =>
  state(readings.history, ({ items }) => {
    const put = items.find(({ did }) => did === "ratified");
    return put === undefined || put.by === null ? null : paragraph(ratifiedBy(put.by, put.at));
  });

// canon:s58bp3 — A member who may write its record adds or changes an unratified sweep, and only a project owner ratifies one
export function sweepShown(view: Watching, sweep: Sweep, standings: Standings): View {
  const { readings, memory, remember } = view;
  const { fields, project, state: stands, ratified, takenOut, running, waiting, version } = sweep;
  const on = sweep.sweep;
  return together(
    layout(
      "box",
      paragraph(
        strong(written(fields.title)),
        space,
        tag(codeWord("operations", stands), { as: stands === "in_force" ? "good" : "plain" }),
      ),
      facts([
        ...sweepFields(sweep),
        // Of one that was taken out of force, `not_in_force` says no more than its state, and its word is of one that
        // nobody ever put in force.
        [
          "screen.watched.turn",
          stands === "out_of_force" ? op(stands) : turnOf(running).map((one) => (one === null ? null : [one, space])),
        ],
        ["screen.watched.waiting", waiting === null ? op("backlog_unread") : called(String(waiting))],
        ["screen.watched.for", projectNamed(project, standings)],
        ["screen.watched.under", behind(sweep.behind)],
        ["screen.add.save", savedToo(readings.saving, fields.archiveSave)],
      ]),
      ratified === null
        ? stands === "out_of_force"
          ? wasRatified(view)
          : null
        : paragraph(
            ratifiedBy(ratified.by, ratified.at),
            ratified.stillOwner ? null : [called(". "), said("screen.watched.not-owner-now")],
          ),
      takenOut === null
        ? null
        : paragraph(
            said("screen.watched.taken-out"),
            space,
            moment(takenOut.at),
            takenOut.reason === null ? null : [called(": "), written(takenOut.reason)],
          ),
    ),
    conditions(sweep),
    layout("small", said("screen.watched.ratify-says")),
    layout(
      "acts",
      stands === "in_force"
        ? null
        : act(OPS.ratifySweep, {
            on,
            args: () => ({ sweep: on, version }),
            label: "screen.watched.ratify",
            tone: "primary",
          }),
      orphaned(sweep) ? act(OPS.takeOverAct, { on, args: () => ({ act: on }) }) : null,
    ),
    layout("small", said("screen.watched.ratify-who")),
    stands === "in_force" ? stopping(on) : null,
    section(
      "screen.watched.runs",
      state(
        readings.runs,
        ({ items, next }) =>
          together(
            runsShown(view, sweep, items),
            turning("runs", memory.turnedLooks, next, (turnedLooks) => remember({ turnedLooks, passed: null })),
          ),
        {
          none: ({ items }) => items.length === 0 && memory.turnedLooks.length === 0,
          empty: empty("screen.watched.runs-none"),
        },
      ),
    ),
  );
}
