// The assistant's panel, as a whole: which account serves its reader, what they asked over the thing beside it and what
// that came to, what they are about to ask with what it would take, and what teammates and exploring brought there.

import type { OwnerGiven } from "@civicsmith/slice-ai-catalog";
import type { StepListed } from "@civicsmith/slice-steps";
import {
  type Ask,
  called,
  defineScreen,
  docked,
  each,
  fold,
  layout,
  link,
  look,
  type Panel,
  type Phrase,
  press,
  type Reading,
  refreshed,
  type Screen,
  type ScreenView,
  said,
  screenAddress,
  section,
  strong,
  taken,
  together,
  type View,
} from "@civicsmith/ui-shell";
import { ASKING, type Asking, composer, moreAsked, quoteShown } from "./asking.ts";
import { askNames, isOver, kindOf, type Named, namesOf, standsBeside } from "./beside.ts";
import {
  elsewhereShown,
  isTold,
  namesIn,
  ofListed,
  type Speaking,
  teamsShown,
  turnShown,
  turnsOf,
} from "./conversation.ts";
import { type Finds, findsShown } from "./finds.ts";
import { HELD_NOTHING, type Held, Keeper, type Quote, type Quoted, type Shown } from "./keeper.ts";
import { type Answer, OPS } from "./ops.ts";
import { AT, aiNamed, amountOf, type Catalog, type Known, line, ownerNamed, type Standings, space } from "./parts.ts";
import { isMine } from "./serving.ts";
import { cannotBegin } from "./stopped.ts";

type MyAi = Answer<"myAi">;
/** An answer, with the names of the things it speaks of. */
type WithNames<T> = { readonly given: T; readonly each: readonly Reading<Named>[] };
type Reads = {
  readonly ai: { readonly given: MyAi; readonly each: Standings };
  readonly catalog: Catalog;
  readonly runs: WithNames<Answer<"runs">>;
  readonly court: Answer<"courtNotice">;
  /** What the usual work here would take: asked only for whether the assistant can work at all. */
  readonly able: Quoted;
  readonly finds: WithNames<Finds>;
  readonly steps: readonly StepListed[];
  readonly log: Answer<"runLog">;
  readonly engines: Answer<"searchSettings">;
  /** Who sets the team's accounts, and those of the project whose account can't go on: asked where something can't. */
  readonly admins: Answer<"ownersAi">["decide"];
  readonly owners: Answer<"ownersAi">["decide"];
};
export type Memory = {
  readonly keeper: Keeper | null;
  readonly held: Held;
  readonly quote: Quote | null;
  readonly goesAlong: boolean;
  readonly begun: number;
  readonly lacks: Phrase | null;
  /** Whose log of looks is open. */
  readonly log: string | null;
};
type PanelView = ScreenView<Reads, Memory>;

/** How many pieces of work over one thing are listed, how many finds, steps and looks. */
const PAGE = 20;
const LOOKS = 100;

/** The things named in what the reader's own work asked and said. */
const inTurns = ({ held }: Memory): readonly string[] => turnsOf(held, []).flatMap(namesIn);

const cannotOf = ({ quote }: Memory): Quoted["cannot"] => (quote?.came.is === "read" ? quote.came.value.cannot : null);
/** Whether something can't go on, by which who could change that is asked. */
const isStopped = (memory: Memory): boolean =>
  cannotOf(memory) !== null ||
  turnsOf(memory.held, []).some(
    ({ state }) => state?.state === "waiting" || (state?.state === "ended" && state.end.why === "refused"),
  );
const decidersOf = (of: OwnerGiven): Ask<Reads["admins"]> => taken(look(OPS.ownersAi, { of }), ({ decide }) => decide);

const asks = (address: PanelView["address"], memory: Memory): { readonly [K in keyof Reads]: Ask<Reads[K]> } => {
  const { over, about, kind } = standsBeside(address);
  const { held, log } = memory;
  const project = over.kind === "project" ? over.item : null;
  const payer = cannotOf(memory)?.detail?.payer;
  const engine = turnsOf(held, []).some(({ came }) =>
    came?.searches.some(({ by, others }) => by.by === "engine" || others.length > 0),
  );
  return {
    ai: each(look(OPS.myAi, { project }), ({ paying }) => {
      const owners = paying.flatMap(({ owner }) => (owner.kind === "project" ? [String(owner.project)] : []));
      const all = [...owners, ...inTurns(memory).filter((id) => kindOf(id) === "project")];
      return [...new Set(all)].map((one) => look(OPS.projectStanding, { project: one }));
    }),
    catalog: look(OPS.aiCatalog, { project }),
    runs: each(refreshed(look(OPS.runs, { over, open: false, after: null, limit: PAGE })), ({ items }) =>
      askNames([...inTurns(memory), ...items.map(ofListed).flatMap(namesIn)]),
    ),
    court: look(OPS.courtNotice, {}),
    able: look(OPS.quoteRun, { over, asked: { is: "pursue", words: null }, bounds: null, remakes: null, agreed: [] }),
    ...(kind === "question" &&
      about !== null && {
        finds: each(refreshed(look(OPS.finds, { question: about, after: null, limit: PAGE })), ({ items }) =>
          askNames(items.flatMap(({ found, heldLater }) => (heldLater === null ? [found] : [found, heldLater]))),
        ),
        steps: taken(
          look(OPS.steps, {
            which: { of: "question", question: about },
            states: ["planned"],
            after: null,
            limit: PAGE,
          }),
          ({ items }) => items,
        ),
      }),
    ...(log !== null && { log: refreshed(look(OPS.runLog, { run: log, after: null, limit: LOOKS })) }),
    ...(isStopped(memory) && { admins: decidersOf({ kind: "team" }) }),
    ...(payer?.kind === "project" && { owners: decidersOf({ kind: "project", project: payer.project }) }),
    ...(engine && { engines: look(OPS.searchSettings, {}) }),
  } as { readonly [K in keyof Reads]: Ask<Reads[K]> };
};

// ---- what serves the reader ----

/** Which account serves the reader's asking here, whose it is and its AI; and what the assistant does and never does. */
// canon:jyarfw — The assistant panel
// canon:0c1qrv — The record names which account paid; when no account resolves, the capability says it is unavailable
function servedBy({ readings: { ai }, me }: PanelView, known: Known): View | null {
  if (ai.is !== "read") return null;
  const { serving } = ai.value.given;
  if (!serving.ask.served) return null;
  const { account, ai: by } = serving.ask;
  return layout(
    "small",
    line(
      strong(
        isMine(account, String(me?.member))
          ? said("screen.assistant.your-account")
          : account.owner.kind === "team"
            ? said("screen.assistant.teams-account")
            : together(said("screen.assistant.account-of"), space, ownerNamed(known, account.owner)),
      ),
      called(account.name),
      called(aiNamed(known, by)),
    ),
    called(". "),
    said("screen.assistant.says"),
  );
}
/** What is left to the reader of the account that serves them: their budget on another's, or the first limit of their
 *  own that stops it. */
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
function leftOver({ readings: { ai }, liking: { language } }: PanelView): View | null {
  if (ai.is !== "read") return null;
  const { serving, budgets, accounts } = ai.value.given;
  if (!serving.ask.served) return null;
  const { account } = serving.ask.account;
  const budget = budgets.find((one) => one.account === account);
  const own = accounts
    .find((one) => one.account === account)
    ?.limits.find(({ covers, does }) => covers === "all" && does === "stop");
  const of = budget === undefined ? own : { ...budget.limit, used: budget.used };
  if (of === undefined) return null;
  const values = { used: amountOf(of.used, language), limit: amountOf(of.amount, language) };
  return said({ key: of.per === "day" ? "screen.assistant.left-today" : "screen.assistant.left-month", values });
}

// ---- the whole ----

/** What the panel's parts are told of the reader and of the things they name. */
function speakingOf({ readings, memory, remember, me, now, liking: { language } }: PanelView): Speaking {
  const { ai, catalog, engines, log } = readings;
  const { runs, finds, admins, owners } = readings;
  const known: Known = {
    catalog: catalog.is === "read" ? catalog.value : null,
    language,
    projects: ai.is === "read" ? ai.value.each : [],
  };
  const accounts: Speaking["accounts"] =
    ai.is === "read" ? Object.fromEntries(ai.value.given.paying.map(({ account, name }) => [account, name])) : {};
  const names = namesOf([runs, finds].flatMap((one) => (one?.is === "read" ? one.value.each : [])));
  return {
    known,
    names,
    log: {
      run: memory.log,
      read: log ?? { is: "waiting" },
      open: (run) =>
        press({
          key: run,
          label: "screen.assistant.where-looked",
          means: "screen.assistant.where-looked-means",
          tone: "quiet",
          does: () => remember({ log: run }),
        }),
    },
    engines:
      engines?.is === "read" ? Object.fromEntries(engines.value.engines.map(({ engine, name }) => [engine, name])) : {},
    accounts,
    ways: {
      known,
      accounts,
      keeper: memory.keeper,
      me: me === null ? null : String(me.member),
      administers: me?.administrator === true,
      decide: {
        team: admins?.is === "read" ? admins.value : null,
        project: owners?.is === "read" ? owners.value : null,
      },
      now,
    },
  };
}

const listedOf = ({ runs }: PanelView["readings"]): readonly Shown[] =>
  runs.is === "read" ? runs.value.given.items : [];

// canon:jyarfw — The assistant panel
// canon:5em39g — The assistant is docked beside the screen it serves, and some of the work always stays visible
function draw(view: PanelView): View {
  const { address, memory, remember, readings } = view;
  const beside = standsBeside(address);
  const speaking = speakingOf(view);
  const listed = listedOf(readings);
  const all = turnsOf(memory.held, listed);
  const here = all.filter(({ shown }) => isOver(shown.over, beside.over));
  const elsewhere = all.filter((turn) => !here.includes(turn) && isTold(turn, view.now()));
  const others = listed.filter(({ own }) => own === null);
  const { able, court } = readings;
  const unable = able.is === "read" && able.value.cannot?.code === "assistant_unavailable" ? able.value.cannot : null;
  const asking: Asking = {
    beside,
    turns: here,
    keeper: memory.keeper,
    speaking,
    goesAlong: memory.goesAlong,
    letGoAlong: (goesAlong) => remember({ goesAlong }),
    begun: memory.begun,
    hasBegun: () => remember({ begun: memory.begun + 1 }),
    lacks: memory.lacks,
    lack: (lacks) => remember({ lacks }),
    suggestions: readings.ai.is === "read" && readings.ai.value.given.suggestions,
    serving: readings.ai.is === "read" ? readings.ai.value.given : null,
    steps: readings.steps ?? { is: "waiting" },
    tellsOfCourt:
      court.is === "read" && court.value.tell === true && !court.value.told.some(({ occasion }) => occasion === ASKING),
  };
  const [newest, ...earlier] = here;
  return docked({
    beside: leftOver(view),
    body: [
      servedBy(view, speaking.known),
      unable === null ? null : cannotBegin(unable, speaking.ways),
      unable !== null || memory.quote === null ? null : quoteShown(memory.quote, asking),
      newest === undefined ? null : turnShown(newest, speaking),
      elsewhere.length === 0 ? null : section("screen.assistant.elsewhere", elsewhereShown(elsewhere, speaking)),
      unable === null ? moreAsked(asking) : null,
      earlier.length === 0
        ? null
        : fold(
            "earlier",
            "screen.assistant.earlier",
            layout("stack", ...earlier.map((turn) => turnShown(turn, speaking))),
          ),
      others.length === 0 ? null : fold("others", "screen.assistant.others", teamsShown(others, speaking)),
      beside.kind === "question" && readings.finds !== undefined
        ? fold("finds", "screen.assistant.finds", findsShown(readings.finds, speaking))
        : null,
      layout("small", link(screenAddress(AT.yours), said("screen.assistant.your-ai"))),
    ],
    foot: unable === null ? composer(asking) : null,
  });
}

export const panel: Screen<Reads, Memory> = {
  id: "assistant",
  at: ["app", "assistant"],
  frame: "working",
  title: "screen.shell.assistant",
  memory: {
    keeper: null,
    held: HELD_NOTHING,
    quote: null,
    goesAlong: true,
    begun: 0,
    lacks: null,
    log: null,
  },
  asks,
  begins: ({ remember, ...desk }) => {
    const keeper = new Keeper({ ...desk, remember });
    remember({ keeper });
    return () => keeper.end();
  },
  draw,
};

/** Whose accounts pay: those for the reader's work in no project, and, where there are none, of each project they joined
 *  whether one is on. What can't be read is not taken for an account. */
type Paying = {
  readonly given: Pick<MyAi, "paying">;
  readonly each: readonly Reading<{ readonly each: readonly Reading<boolean>[] }>[];
};
export const isReached = ({ given: { paying }, each: [projects] }: Paying): boolean =>
  paying.length > 0 || (projects?.is === "read" && projects.value.each.some((one) => one.is === "read" && one.value));

/** Whether an account pays for the reader's work: in no project, or in one they joined. */
// canon:78xxc3 — Where no account reaches a member, the assistant is absent, and settings say "not connected"
const reaches: Ask<boolean> = taken(
  each(look(OPS.myAi, { project: null }), ({ paying }) =>
    paying.length > 0
      ? []
      : [
          each(look(OPS.ownProjects, {}), (all) =>
            all
              .filter(({ position }) => position === "joined" || position === "owner")
              .map(({ project }) =>
                taken(look(OPS.ownersAi, { of: { kind: "project", project } }), ({ accounts }) =>
                  accounts.some(({ on }) => on),
                ),
              ),
          ),
        ],
  ),
  ({ given: { paying }, each: [projects] }) =>
    paying.length > 0 || (projects?.is === "read" && projects.value.each.some((one) => one.is === "read" && one.value)),
);

export const assistant: Panel = {
  screen: defineScreen(panel),
  serves: reaches,
  uses: [OPS.quoteRun, OPS.startRun, OPS.runs, OPS.runProgress],
};
