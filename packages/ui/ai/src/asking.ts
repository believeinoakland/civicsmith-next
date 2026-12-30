// Asking the assistant for something: the field to ask by, what else may be asked for where the panel stands, and what it
// would take, which is shown before anything is sent.

import { codeWord } from "@civicsmith/edge-words";
import type { StepListed } from "@civicsmith/slice-steps";
import {
  act,
  called,
  facts,
  field,
  figure,
  fold,
  form,
  layout,
  link,
  list,
  message,
  type Phrase,
  paragraph,
  press,
  type Reading,
  type SendStep,
  said,
  screenAddress,
  state,
  strong,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import type { Beside } from "./beside.ts";
import {
  askedShown,
  BOUNDS,
  interviewed,
  isAskedAgain,
  MOST,
  overNamed,
  type Speaking,
  saidBefore,
  type Turn,
} from "./conversation.ts";
import type { Asked, Keeper, Quote, Quoted } from "./keeper.ts";
import { OPS } from "./ops.ts";
import {
  AT,
  aiNamed,
  entryOf,
  estimateShown,
  isOwn,
  type Known,
  line,
  ownerNamed,
  receiversOf,
  recipientKey,
  recipientSaid,
  space,
} from "./parts.ts";
import { engineTerms } from "./searching.ts";
import { choosing, type MyAi } from "./serving.ts";
import { agreeing, cannotBegin } from "./stopped.ts";

export type Asking = {
  readonly beside: Beside;
  readonly turns: readonly Turn[];
  readonly keeper: Keeper | null;
  readonly speaking: Speaking;
  /** How many pieces of work were begun here: the field for the next begins blank. */
  readonly begun: number;
  readonly hasBegun: () => void;
  /** Whether a press lacked words, and what says so. */
  readonly lacks: Phrase | null;
  readonly lack: (what: Phrase | null) => void;
  readonly suggestions: boolean;
  /** Which accounts pay for the reader's work, and the AI they would rather have, `null` while that isn't known. */
  readonly serving: Pick<MyAi, "paying" | "prefers"> | null;
  readonly steps: Reading<StepsOpen>;
  /** Whether the reader is told now what a court can reach, once, before the first thing they ask. */
  readonly tellsOfCourt: boolean;
};

/** The steps of a question that may be handed over, the newest, and whether there are more. */
export type StepsOpen = { readonly items: readonly StepListed[]; readonly isMore: boolean };

/** The occasion on which a member is told what a court can reach, by the name of the act it is told before. */
export const ASKING: typeof OPS.startRun.name = OPS.startRun.name;

const ABOUT = {
  question: "screen.assistant.about-question",
  project: "screen.assistant.about-project",
  document: "screen.assistant.about-document",
  norm: "screen.assistant.about-rule",
  obligation: "screen.assistant.about-duty",
} as const satisfies Record<NonNullable<Beside["kind"]>, Phrase>;

/** What is asked of a rule or a duty is what it means, and never whether somebody followed it. */
const isExplained = (kind: Beside["kind"]): boolean => kind === "norm" || kind === "obligation";

type AskedFor = Asked["asked"];
const usual = (over: Beside["over"], asked: AskedFor): Asked => ({
  over,
  asked,
  bounds: null,
  remakes: null,
  agreed: [],
});

/** The question the interview is at, where the newest turn here is one of its questions. */
const interviewAt = ({ turns }: Asking): { readonly to: string; readonly words: string | null } | null => {
  const [newest] = turns;
  const result = newest?.came?.result;
  return newest?.asked?.is === "interview" && result?.is === "interview" ? result.next : null;
};

/** The field to ask by, always in view, with what may be asked for by one press where the panel stands. */
// canon:kq3awz — Where enabled, the assistant is one way in on every surface: a tag that expands into a dialog
// canon:3f1ekm — Every journey and screen is designed both ways, with and without the assistant
export function composer(at: Asking): View {
  const { beside, keeper, turns, lack, lacks, begun } = at;
  const name = `ask-${begun}`;
  const { over, about, kind } = beside;
  const { before, cut } = saidBefore(turns, over);
  const next = interviewAt(at);
  const quote = (asked: AskedFor, left = 0): void => {
    lack(null);
    void keeper?.quote(usual(over, asked), left);
  };
  const typing = (does: (words: string) => void) => (given: { readonly typed: (field: string) => string }) => {
    const words = given.typed(name).trim();
    if (words === "") return lack("screen.assistant.words-needed");
    if (words.length > MOST.words) return lack("screen.assistant.words-long");
    does(words);
  };
  const ask = typing((words) =>
    quote(
      isExplained(kind) && about !== null
        ? { is: "explain", what: about, words, before }
        : { is: "ask", words, before },
      cut,
    ),
  );
  const answer = typing((words) => {
    const run = turns[0]?.shown.run ?? "";
    // The answer goes along as what was said last, so the rest has that much less room.
    const earlier = saidBefore(turns, over, MOST.before - words.length);
    quote({ is: "interview", before: [...earlier.before, { by: "member", words, run }] }, earlier.cut);
  });
  return form(
    field({
      name,
      label:
        next === null
          ? kind === null
            ? "screen.assistant.about-record"
            : ABOUT[kind]
          : codeWord("project-journal", next.to as Parameters<typeof codeWord<"project-journal">>[1]),
      takes: "line",
      most: MOST.words,
      ownWords: true,
    }),
    lacks === null || lacks === STEP_NEEDED ? null : layout("small", withIcon("flagged", said(lacks))),
    layout(
      "acts",
      next === null
        ? press({ label: "screen.assistant.ask", means: "screen.assistant.ask-means", tone: "primary", does: ask })
        : press({
            label: "screen.assistant.answer",
            means: "screen.assistant.ask-means",
            tone: "primary",
            does: answer,
          }),
      next === null
        ? null
        : press({ label: "screen.assistant.ask-else", means: "screen.assistant.ask-means", tone: "quiet", does: ask }),
      workOf(beside, (asked) => quote(asked), name),
      about === null || isExplained(kind) || !at.suggestions
        ? null
        : press({
            label: "screen.assistant.suggest",
            means: "screen.assistant.suggest-means",
            does: () => quote({ is: "suggest", about }),
          }),
    ),
  );
}

/** The work begun by one press where the panel stands. */
function workOf({ kind, about }: Beside, quote: (asked: AskedFor) => void, name: string): View | null {
  if (about === null) return null;
  switch (kind) {
    case "question":
      return press({
        label: "screen.assistant.work",
        means: "screen.assistant.work-means",
        does: ({ typed }) => quote({ is: "pursue", words: typed(name).trim() || null }),
      });
    case "project":
      return press({
        label: "screen.assistant.lacks",
        means: "screen.assistant.lacks-means",
        does: () => quote({ is: "objective" }),
      });
    case "document":
      return press({
        label: "screen.assistant.read",
        means: "screen.assistant.read-means",
        does: () => quote({ is: "read", document: about }),
      });
    default:
      return null;
  }
}

/** What else may be asked for where the panel stands, folded to one line. */
export function moreAsked(at: Asking): View | null {
  const { beside, keeper, turns } = at;
  const { over, about, kind } = beside;
  const quote = (asked: AskedFor, cut = 0): void => void keeper?.quote(usual(over, asked), cut);
  const all = [
    kind === "question" || kind === "project"
      ? press({
          label: "screen.assistant.check",
          means: "screen.assistant.check-means",
          does: () => quote({ is: "check" }),
        })
      : null,
    kind === "project"
      ? press({
          label: "screen.assistant.interview",
          means: "screen.assistant.interview-means",
          // One that stopped on the way goes on from what was answered.
          does: () => {
            const { before, cut } = saidBefore(interviewed(turns), over);
            quote({ is: "interview", before }, cut);
          },
        })
      : null,
    kind === "document" && about !== null && over.kind === "question" && over.item !== null
      ? press({
          label: "screen.assistant.note",
          means: "screen.assistant.note-means",
          does: () => quote({ is: "note", document: about, question: over.item ?? "" }),
        })
      : null,
  ].filter((one) => one !== null);
  const handed = kind === "question" ? stepHanded(at, quote) : null;
  if (all.length === 0 && handed === null) return null;
  return fold(
    "more",
    "screen.assistant.more",
    layout("stack", all.length === 0 ? null : layout("acts", ...all), handed),
  );
}

const STEP_NEEDED: Phrase = "screen.assistant.step-needed";
/** Handing over one of the question's steps that nobody has started. */
// canon:qr7tsf — The system, the AI included, takes steps, explores where switched on, has its own hunches and leads, judges finds and offers them
function stepHanded({ steps, lacks, lack }: Asking, quote: (asked: AskedFor) => void): View | null {
  if (steps.is === "waiting") return null;
  if (steps.is !== "read")
    return layout(
      "stack",
      layout("small", said("screen.assistant.steps-unread")),
      state(steps, () => null),
    );
  const { items, isMore } = steps.value;
  const more = isMore ? layout("small", said("screen.assistant.steps-more")) : null;
  if (items.length === 0) return more;
  return form(
    field({
      name: "step",
      label: "screen.assistant.step",
      choices: "menu",
      takes: {
        one: items.map(({ step, work: { words } }) => ({
          value: step,
          words: words === null ? said("screen.assistant.step-unnamed") : written(words),
        })),
      },
    }),
    more,
    layout(
      "acts",
      press({
        label: "screen.assistant.step-hand",
        means: "screen.assistant.step-means",
        does: ({ chosen }) => {
          const step = chosen("step");
          lack(step === null ? STEP_NEEDED : null);
          if (step !== null) quote({ is: "step", step });
        },
      }),
    ),
    lacks === STEP_NEEDED ? layout("small", withIcon("flagged", said(STEP_NEEDED))) : null,
  );
}

// ---- what it would take ----

/** What a piece of work would take, before anything is sent, with what it is over; and beginning it, or not. */
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
// canon:agmh6r — One act may start several AI steps under one estimate, each within the limits
// canon:jyarfw — The assistant panel
export function quoteShown(quote: Quote, at: Asking): View {
  const { nth, asked, cut, came, run } = quote;
  const { ways } = at.speaking;
  const anew = (changed: Asked = asked, left = cut): void => void at.keeper?.quote(changed, left, run, nth);
  const asking = asked.asked as Parameters<typeof askedShown>[0];
  const cannot = came.is === "read" ? came.value.cannot : null;
  const detail = cannot?.detail ?? null;
  const next = cannot?.code === "payer_not_agreed" ? detail?.next : undefined;
  // What only waits for the reader to agree, or to be told, is no refusal.
  const isRefused = cannot !== null && next === undefined && cannot.code !== "recipient_not_told";
  return layout(
    "stack",
    message(askedShown(asking, at.speaking, isAskedAgain(asking, at.turns))),
    layout("small", said("screen.assistant.over"), space, overNamed(asked.over, at.speaking), called(".")),
    state(came, (quoted) => [
      paragraph(strong(said(isRefused ? "screen.assistant.cannot" : "screen.assistant.before"))),
      quoted.cannot !== null && isRefused ? cannotBegin(quoted.cannot, ways, quoted.part) : null,
      next === undefined || detail === null
        ? null
        : agreeing({ ...detail, next }, ways, () => anew({ ...asked, agreed: [...asked.agreed, next.payer] })),
      quoted.cannot?.code !== "no_ai_offered" || at.serving === null
        ? null
        : fold(
            "choose-ai",
            "screen.assistant.choose-ai",
            choosing(at.serving, at.speaking.known, () => anew()),
          ),
      whatItTakes(quoted, at),
      saidAlong(asked, quoted.leavesOut, cut, (changed) => anew(changed, 0)),
      quoted.recipientToTell === null ? null : toldOf(quoted.recipientToTell, at, anew),
      quoted.cannot === null && at.tellsOfCourt ? layout("note", said("screen.setup.court-says")) : null,
    ]),
    layout(
      "acts",
      came.is === "read" && came.value.cannot === null ? begin(quote, came.value.shown, at, anew) : null,
      press({
        label: cannot === null ? "screen.assistant.not-now" : "screen.assistant.without",
        means: "screen.assistant.not-now-means",
        tone: "quiet",
        does: () => at.keeper?.putAway(),
      }),
    ),
  );
}

/** That what was said here before goes along, how much of it and how much not; and asking without it, but in the
 *  interview, which can't go on without what was answered. */
// canon:fystn8 — A member is told before first use that their questions and the material read go to the provider and its host
function saidAlong(asked: Asked, leavesOut: number, cut: number, without: (changed: Asked) => void): View | null {
  const what = asked.asked;
  const before = "before" in what ? what.before.length : 0;
  const goes = Math.max(before - leavesOut, 0);
  const left = leavesOut + cut;
  if (goes === 0 && left === 0) return null;
  return layout(
    "stack",
    goes === 0 ? null : paragraph(said({ key: "screen.assistant.before-goes", values: { count: goes } })),
    left === 0 ? null : layout("small", said({ key: "screen.assistant.leaves-out", values: { count: left } })),
    goes === 0 || (what.is !== "ask" && what.is !== "explain")
      ? null
      : layout(
          "acts",
          press({
            label: "screen.assistant.before-without",
            means: "screen.assistant.before-without-means",
            does: () => without({ ...asked, asked: { ...what, before: [] } }),
          }),
        ),
  );
}

/** Whether the AI that would serve searches the web by itself, as its account is connected; `null` where the list doesn't
 *  settle it. */
function searchesItself(known: Known, { account, ai }: NonNullable<Quoted["serves"]>): boolean | null {
  const listed = entryOf(known, ai)?.ai;
  if (listed === undefined || isOwn(listed)) return null;
  const asked = listed.plans.find(({ plan }) => plan === account.plan)?.asked ?? [];
  const own = new Set(
    asked.map(({ adapter: { settings } }) => settings.search.known && settings.search.value !== "none"),
  );
  return own.size === 1 ? own.has(true) : null;
}
/** What searches the web for this work, and what that keeps of a search and does with it. */
// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
function searchesBy(serves: NonNullable<Quoted["serves"]>, { known, searching }: Speaking): View {
  const own = searchesItself(known, serves);
  return layout(
    "stack",
    own === false
      ? null
      : layout(
          "small",
          said(own === true ? "screen.assistant.searches-itself" : "screen.assistant.searches-maybe-itself"),
          space,
          link(screenAddress(AT.providers), said("screen.ai-providers.title")),
        ),
    own === true
      ? null
      : state(searching, ({ engines, serves: usual }) => {
          const engine = engines.find((one) => one.engine === usual);
          return engine === undefined
            ? null
            : [
                layout("small", said({ key: "screen.assistant.searches-by", values: { name: engine.name } })),
                engineTerms(engine),
              ];
        }),
  );
}

/** What it would take. Why it would not begin at all is said by itself, and not once more of its steps. */
// canon:7h7gk4 — When the AI can't go on
function whatItTakes({ uses, bounds, serves, takes, part, cannot }: Quoted, { speaking }: Asking): View {
  const { known, ways } = speaking;
  const notServed = takes.notServed.filter(({ code }) => code !== cannot?.code);
  return layout(
    "box",
    facts([
      ["screen.assistant.kind", said(codeWord("ai-gate", part))],
      ...(serves === null
        ? []
        : [
            [
              "screen.assistant.served-by",
              line(
                called(serves.account.name),
                ownerNamed(known, serves.account.owner),
                called(aiNamed(known, serves.ai)),
              ),
            ] as const,
          ]),
      ["screen.assistant.estimate", estimateShown(takes.estimate, known.language)],
    ]),
    takes.notEstimated.length === 0
      ? null
      : layout("small", said({ key: "screen.assistant.not-estimated", values: { count: takes.notEstimated.length } })),
    notServed.length === 0
      ? null
      : layout(
          "stack",
          paragraph(said("screen.assistant.not-served")),
          ...notServed.map(({ code, ruledOut }) =>
            cannotBegin({ code, detail: ruledOut === undefined ? null : { ruledOut } }, ways),
          ),
          // canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
          notServed.some(({ code }) => code === "provider_down")
            ? layout("small", said("screen.assistant.begins-waiting"))
            : null,
        ),
    serves === null ? null : layout("small", receiversOf(known, [serves.ai])),
    uses.includes("web") ? layout("small", said("screen.assistant.searches-confidential")) : null,
    uses.includes("web") && serves !== null ? searchesBy(serves, speaking) : null,
    fold(
      "may-do",
      "screen.assistant.may-do",
      layout(
        "stack",
        list(uses.map((use) => said(codeWord("run-kinds", use)))),
        // canon:d7c9f2 — The observation log records where a search went, and is never a transcript
        uses.includes("read") ? layout("small", said("screen.assistant.searches-kept")) : null,
        layout("small", strong(said("screen.assistant.at-most"))),
        facts(BOUNDS.map((bound) => [codeWord("agent", bound), figure(bounds[bound])] as const)),
      ),
    ),
  );
}

/** Who would receive what is sent, whom the reader was never told of; and agreeing to that. */
// canon:fystn8 — A member is told before first use that their questions and the material read go to the provider and its host
const toldOf = (to: NonNullable<Quoted["recipientToTell"]>, { speaking: { known } }: Asking, anew: () => void): View =>
  layout(
    "stack",
    paragraph(withIcon("noticed", strong(recipientSaid(known, to)))),
    layout("small", said("screen.your-ai.told-goes")),
    layout(
      "acts",
      act(OPS.agreeToRecipient, {
        key: recipientKey(to),
        label: "screen.your-ai.told-agree",
        reason: "none",
        args: () => ({ provider: to.provider, host: to.host }),
        then: () => anew(),
      }),
    ),
  );

/** Beginning it, as it was shown, by an act of this quote's own number, so that what came of the last stands beside no
 *  other; or, for work already handed over, going on with it. Where that is another now, it is
 *  shown anew. */
function begin(
  { nth, asked, run: waits }: Quote,
  shown: string,
  { keeper, hasBegun, tellsOfCourt }: Asking,
  anew: () => void,
): View {
  const begun = (run: string): void => {
    keeper?.putAway();
    void keeper?.follow(run);
  };
  const refused = ({ code }: { readonly code: string }): void => {
    if (code === "shown_changed") anew();
  };
  const told = tellsOfCourt && {
    next: async (_answer: unknown, _given: unknown, send: SendStep) => {
      await send(OPS.toldOfCourt, { occasion: ASKING });
    },
  };
  if (waits !== null)
    return act(OPS.answerRunWait, {
      key: `accept-${nth}`,
      tone: "primary",
      reason: "none",
      args: () => ({ run: waits, answer: { accept: shown } }),
      ...told,
      then: () => begun(waits),
      refused,
    });
  return act(OPS.startRun, {
    key: `start-${nth}`,
    tone: "primary",
    reason: "none",
    args: () => ({ ...asked, shown }),
    ...told,
    then: ({ written: { run } }) => {
      hasBegun();
      begun(run);
    },
    refused,
  });
}
