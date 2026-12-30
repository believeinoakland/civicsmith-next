// The assistant's panel, as a whole: which account serves its reader, what they asked over the thing beside it and what
// that came to, what they are about to ask with what it would take, and what teammates and exploring brought there.

import type { AccountOwner } from "@civicsmith/slice-ai-accounts";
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
  paragraph,
  press,
  type Reading,
  refreshed,
  type Screen,
  type ScreenView,
  said,
  screenAddress,
  section,
  state,
  strong,
  taken,
  together,
  type View,
} from "@civicsmith/ui-shell";
import { ASKING, type Asking, composer, moreAsked, quoteShown, type StepsOpen } from "./asking.ts";
import { askNames, isOver, itemOf, kindOf, type Named, namesOf, type OverAsked, standsBeside } from "./beside.ts";
import {
  askedAbout,
  elsewhereShown,
  isTold,
  namesIn,
  ofListed,
  type Speaking,
  type Turn,
  teamsShown,
  turnShown,
  turnsOf,
} from "./conversation.ts";
import { asideShown, type Finds, findsShown } from "./finds.ts";
import { HELD_NOTHING, type Held, Keeper, type Quote, type Quoted, type Shown } from "./keeper.ts";
import { type Answer, OPS } from "./ops.ts";
import { AT, aiNamed, amountOf, type Catalog, type Known, line, ownerNamed, type Standings, space } from "./parts.ts";
import { isMine } from "./serving.ts";
import { determinationsIn, type Stated, type StatedRead, statedOf } from "./stated.ts";
import { cannotBegin, ownerKey, servesNone, type Ways } from "./stopped.ts";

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
  /** Those set aside, apart. */
  readonly findsAside: WithNames<Finds>;
  readonly steps: StepsOpen;
  readonly log: Answer<"runLog">;
  /** What Civicsmith states of each determination that an answer shown here names. */
  readonly stated: { readonly each: readonly Reading<Stated>[] };
  readonly engines: Answer<"searchSettings">;
  /** Who sets the accounts of the team, of each project that may pay here and of whoever's account stopped work: asked
   *  where something can't go on. */
  readonly setters: { readonly each: readonly Reading<{ readonly of: string; readonly decide: readonly string[] }>[] };
};
export type Memory = {
  readonly keeper: Keeper | null;
  readonly held: Held;
  readonly quote: Quote | null;
  readonly begun: number;
  readonly lacks: Phrase | null;
  /** Whose log of looks is open. */
  readonly log: string | null;
};
type PanelView = ScreenView<Reads, Memory>;

/** How many pieces of work over one thing are listed, how many finds, steps and looks. */
const PAGE = 20;
const LOOKS = 100;

/** The things named in what the reader's own work asked and said, and in what they are about to ask. */
const inTurns = ({ held, quote }: Memory): readonly string[] => [
  ...turnsOf(held, []).flatMap(namesIn),
  ...(quote === null
    ? []
    : [itemOf(quote.asked.over), askedAbout(quote.asked.asked as Parameters<typeof askedAbout>[0])].filter(
        (id) => id !== null,
      )),
];
/** The projects whose accounts the reader's own work was paid by. */
const payersIn = ({ held }: Memory): readonly string[] =>
  turnsOf(held, []).flatMap(({ shown: { own } }) =>
    (own?.cost ?? []).flatMap(({ payer }) => (payer?.kind === "project" ? [String(payer.project)] : [])),
  );

const cannotOf = ({ quote }: Memory): Quoted["cannot"] => (quote?.came.is === "read" ? quote.came.value.cannot : null);
/** Whose accounts stopped the reader's own work that waits or ended, where that is told. */
const stoppersIn = ({ held }: Memory): readonly AccountOwner[] =>
  turnsOf(held, []).flatMap(({ state }) => {
    const by =
      state?.state === "waiting" && state.wait.for === "until"
        ? state.wait.by
        : state?.state === "ended" && state.end.why === "refused"
          ? state.end.by
          : null;
    return by?.payer == null ? [] : [by.payer];
  });
/** Whether something can't go on, by which who could change that is asked. */
const isStopped = (memory: Memory): boolean =>
  cannotOf(memory) !== null ||
  turnsOf(memory.held, []).some(
    ({ state }) => state?.state === "waiting" || (state?.state === "ended" && state.end.why === "refused"),
  );

/** The reader's turns over what the panel stands beside, as this page and their device hold them. */
const hereOf = ({ held }: Memory, over: Shown["over"] | OverAsked): readonly Turn[] =>
  turnsOf(held, []).filter(({ shown }) => isOver(shown.over, over));

const findsAsked = (question: string, aside: boolean) =>
  each(refreshed(look(OPS.finds, { questions: [question], aside, after: null, limit: PAGE })), ({ items }) =>
    askNames(items.flatMap(({ found, heldLater }) => (heldLater === null ? [found] : [found, heldLater]))),
  );

const asks = (address: PanelView["address"], memory: Memory): { readonly [K in keyof Reads]: Ask<Reads[K]> } => {
  const { over, about, kind } = standsBeside(address);
  const { held, log } = memory;
  const project = over.kind === "project" ? over.item : null;
  const payer = cannotOf(memory)?.detail?.payer;
  const stoppers = [...stoppersIn(memory), ...(payer === undefined ? [] : [payer])];
  const here = hereOf(memory, over);
  const searches =
    (memory.quote?.came.is === "read" && memory.quote.came.value.uses.includes("web")) ||
    turnsOf(held, []).some(({ came }) => (came?.searches.length ?? 0) > 0);
  return {
    ai: each(look(OPS.myAi, { project }), ({ paying }) => {
      const owners = [...paying.map(({ owner }) => owner), ...stoppers].flatMap((owner) =>
        owner.kind === "project" ? [String(owner.project)] : [],
      );
      const all = [...owners, ...payersIn(memory), ...inTurns(memory).filter((id) => kindOf(id) === "project")];
      return [...new Set(all)].map((one) => look(OPS.projectStanding, { project: one }));
    }),
    catalog: look(OPS.aiCatalog, { project }),
    runs: each(refreshed(look(OPS.runs, { over, open: false, after: null, limit: PAGE })), ({ items }) =>
      askNames([...inTurns(memory), ...items.flatMap((one) => namesIn(ofListed(one, true)))]),
    ),
    court: look(OPS.courtNotice, {}),
    able: look(OPS.quoteRun, { over, asked: { is: "pursue", words: null }, bounds: null, remakes: null, agreed: [] }),
    ...(kind === "question" &&
      about !== null && {
        finds: findsAsked(about, false),
        findsAside: findsAsked(about, true),
        steps: taken(
          look(OPS.steps, {
            which: { of: "question", question: about },
            states: ["planned"],
            after: null,
            limit: PAGE,
          }),
          // One that was placed in a project is done there, and not over the question.
          ({ items, next }) => ({ items: items.filter(({ place }) => place.on !== "project"), isMore: next !== null }),
        ),
      }),
    ...(determinationsIn(here).length > 0 && { stated: each(look(OPS.courtNotice, {}), () => statedOf(here)) }),
    ...(log !== null && { log: refreshed(look(OPS.runLog, { run: log, after: null, limit: LOOKS })) }),
    setters: each(look(OPS.myAi, { project }), ({ paying, serving }) => {
      if (serving.ask.served && !isStopped(memory)) return [];
      const all = [...paying.map(({ owner }) => owner), ...stoppers];
      return [...new Map(all.map((owner) => [ownerKey(owner), owner])).values()].flatMap((owner) =>
        owner.kind === "member"
          ? []
          : [taken(look(OPS.ownersAi, { of: owner }), ({ decide }) => ({ of: ownerKey(owner), decide }))],
      );
    }),
    ...(searches && { engines: look(OPS.searchSettings, {}) }),
  } as { readonly [K in keyof Reads]: Ask<Reads[K]> };
};

// ---- what serves the reader ----

/** Which account serves the reader's asking here, whose it is and its AI, or that none does and why; and what the
 *  assistant does and never does. */
// canon:jyarfw — The assistant panel
// canon:0c1qrv — The record names which account paid; when no account resolves, the capability says it is unavailable
function servedBy({ readings: { ai }, me }: PanelView, ways: Ways): View | null {
  const { known } = ways;
  if (ai.is === "waiting") return null;
  if (ai.is !== "read")
    return layout(
      "stack",
      paragraph(strong(said("screen.assistant.serves-unread"))),
      state(ai, () => null),
    );
  const { serving } = ai.value.given;
  if (!serving.ask.served) return servesNone(serving.ask.code, ways);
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

/** What was read of each determination that an answer here names, by its id. */
function statedBy({ address, memory, readings: { stated } }: PanelView): StatedRead {
  const ids = determinationsIn(hereOf(memory, standsBeside(address).over));
  const none = { is: "waiting" } as const;
  const read = stated ?? none;
  return Object.fromEntries(ids.map((id, index) => [id, read.is === "read" ? (read.value.each[index] ?? none) : read]));
}

/** What the panel's parts are told of the reader and of the things they name. */
function speakingOf(view: PanelView): Speaking {
  const { readings, memory, remember, me, now } = view;
  const { language } = view.liking;
  const { ai, catalog, engines, log } = readings;
  const { runs, finds, findsAside, setters } = readings;
  const known: Known = {
    catalog: catalog.is === "read" ? catalog.value : null,
    language,
    projects: ai.is === "read" ? ai.value.each : [],
  };
  const mine = ai.is === "read" ? ai.value.given : null;
  const paying = mine?.paying ?? [];
  const told = mine === null ? [] : [...mine.removed, ...mine.canAdd, ...mine.accounts, ...paying];
  const names = namesOf([runs, finds, findsAside].flatMap((one) => (one?.is === "read" ? one.value.each : [])));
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
    searching: engines ?? { is: "waiting" },
    stated: statedBy(view),
    ways: {
      known,
      paying,
      accounts: Object.fromEntries(told.map(({ account, name }) => [account, name])),
      keeper: memory.keeper,
      me: me === null ? null : String(me.member),
      administers: me?.administrator === true,
      decide: Object.fromEntries(
        (setters.is === "read" ? setters.value.each : []).flatMap((one) =>
          one.is === "read" ? [[one.value.of, one.value.decide]] : [],
        ),
      ),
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
  memory.keeper?.lists(listed);
  const all = turnsOf(memory.held, listed);
  const here = all.filter(({ shown }) => isOver(shown.over, beside.over));
  const elsewhere = all.filter((turn) => !here.includes(turn) && isTold(turn, view.now()));
  const others = listed.filter(({ own }) => own === null);
  const { runs } = readings;
  const isMore = runs.is === "read" && runs.value.given.next !== null;
  // What was quoted over something else stays with that; but work that waits shows what it would take wherever it is met.
  const { quote } = memory;
  const quoted = quote !== null && (quote.run !== null || isOver(quote.asked.over, beside.over)) ? quote : null;
  const { able, court } = readings;
  const unable = able.is === "read" && able.value.cannot?.code === "assistant_unavailable" ? able.value.cannot : null;
  const asking: Asking = {
    beside,
    turns: here,
    keeper: memory.keeper,
    speaking,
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
      servedBy(view, speaking.ways),
      unable === null ? null : cannotBegin(unable, speaking.ways),
      unable !== null || quoted === null ? null : quoteShown(quoted, asking),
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
      runs.is === "refused" || runs.is === "unreached"
        ? fold(
            "others",
            "screen.assistant.others",
            state(runs, () => null),
          )
        : others.length === 0 && !isMore
          ? null
          : fold("others", "screen.assistant.others", teamsShown(others, isMore, speaking)),
      beside.kind === "question" && readings.finds !== undefined
        ? fold(
            "finds",
            "screen.assistant.finds",
            layout(
              "stack",
              findsShown(readings.finds, speaking),
              readings.findsAside === undefined ? null : asideShown(readings.findsAside, speaking),
            ),
          )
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
  isReached,
);

export const assistant: Panel = {
  screen: defineScreen(panel),
  serves: reaches,
  uses: [OPS.quoteRun, OPS.startRun, OPS.runs, OPS.runProgress],
};
