// The readings these tests give the screens: a small list of AIs, and accounts of a team on it.

import type { AiAccount } from "@civicsmith/slice-ai-accounts";
import type { CatalogEntry, ListedAi, ListedPlan } from "@civicsmith/slice-ai-catalog";
import type { Answer } from "../src/ops.ts";

export const AT = "2026-10-04T16:12:00.000Z";
const DAY = "2026-10-01";
const PAGE = "https://north.example/terms";
/** What a test writes as plain text is an id, a day or an instant to the contracts. */
const as = <T>(value: unknown): T => value as T;

const PARTS = [
  "ask",
  "draft",
  "transcribe",
  "check",
  "interview",
  "case_account",
  "explain_rule",
  "investigate",
  "extract",
  "explore",
] as const;
export const byPart = <T>(value: T, over: Partial<Record<(typeof PARTS)[number], T>> = {}) =>
  ({ ...Object.fromEntries(PARTS.map((part) => [part, value])), ...over }) as Record<(typeof PARTS)[number], T>;

const passes = { verdict: "passes", limits: [], below: [], because: null };
const LISTED = { standing: "listed", from: AT, because: null };
const said = (value: unknown) => ({ known: true, value, by: "provider", page: PAGE, read: DAY, quote: null });
const met = said({ met: "yes", exceptions: [] });

export const plan = (over: object = {}): ListedPlan =>
  as({
    plan: "north-api",
    provider: "north",
    name: { en: "Pay as you go" },
    kind: "pay_per_use",
    ways: ["key"],
    signIn: null,
    guide: [],
    money: "priced",
    freeEachDay: null,
    trainsOnContent: null,
    terms: [{ document: "Terms of use", quote: "You own what you send.", page: PAGE, read: DAY, takesEffect: null }],
    unattended: [
      { ways: ["key"], answer: "not_clear", because: "silent", words: [{ text: null, page: PAGE, read: DAY }] },
    ],
    standing: LISTED,
    ...over,
  });
export const ai = (over: object = {}): ListedAi =>
  as({
    ai: "north-1",
    name: "North 1",
    provider: "north",
    host: "north",
    developer: { name: "North", place: said("Canada") },
    model: "north-1",
    moves: { known: false },
    answersAs: [],
    plans: [
      {
        plan: "north-api",
        asked: [{ ways: ["key"], adapter: { name: "plain", settings: { search: { known: false } } } }],
        prices: said([
          { metered: "input", units: 1000000, price: { amount: "2.5", currency: "USD" }, aboveInput: null },
        ]),
        checks: {
          no_training: met,
          no_human_reading: met,
          retention_stated: met,
          place_and_law_stated: met,
          no_onward_passing: { known: false },
          limits_and_notice_hold: met,
          developer_origin: said({ met: "with_exceptions", exceptions: ["One part is made elsewhere."] }),
        },
      },
    ],
    endsOn: { known: false },
    forms: [
      {
        adapter: "plain",
        parts: byPart<object>(passes, {
          transcribe: { verdict: "not_suitable", limits: [], below: ["picture_reading"], because: null },
          explore: { verdict: "not_tested", limits: [], below: [], because: null },
        }),
        typical: byPart<object | null>(null, {
          ask: {
            calls: { low: 1, high: 3 },
            tokens: { low: 900, high: 4000 },
            money: { low: { amount: "0.01", currency: "USD" }, high: { amount: "0.04", currency: "USD" } },
            over: 40,
          },
        }),
      },
    ],
    standing: LISTED,
    ...over,
  });
export const entry = (of: ListedAi, notOffered: object = {}): CatalogEntry =>
  as({ ai: of, notOffered: { ...byPart<readonly object[]>([]), ...notOffered } });

/** Two providers: one paid by use, one free that trains on what it is sent, whose AI another one hosts. */
export const catalog = (over: object = {}): Answer<"aiCatalog"> =>
  as({
    list: { number: 7, issued: AT, fetched: AT, old: false, newerUnread: false, unread: [] },
    providers: [
      { provider: "north", name: { en: "North" }, page: "https://north.example" },
      { provider: "south", name: { en: "South" }, page: "https://south.example" },
    ],
    plans: [
      plan(),
      plan({
        plan: "south-free",
        provider: "south",
        name: { en: "Free tier" },
        trainsOnContent: { version: "2", warning: { en: "South says that people may read what you send." } },
      }),
    ],
    doubtful: [],
    ownForms: [{ adapter: "plain", called: { en: "The plain form" } }],
    teamChecks: [],
    entries: [
      entry(ai()),
      entry(
        ai({
          ai: "south-1",
          name: "South 1",
          provider: "south",
          plans: ai().plans.map((one) => ({ ...one, plan: "south-free" })),
          standing: { standing: "watch", from: AT, because: "answers_changed" },
        }),
      ),
    ],
    ...over,
  });

/** An AI that a team added itself, told of by its address. */
export const OWN = {
  ai: "own-1",
  plan: "own-plan",
  name: "The library's AI",
  address: "https://ai.example.org/v1",
  takesKey: true,
  atGateway: { state: "told", gateway: "custom-one" },
  model: "one-7",
  adapter: "plain",
  host: "The library",
  recipient: { provider: "own-host", host: "own-host" },
  developer: "Labs",
  checks: ai().plans[0]?.checks,
  prices: {
    known: true,
    value: ["input", "output"].map((metered) => ({
      metered,
      units: 1000000,
      price: { amount: "1", currency: "USD" },
      aboveInput: null,
    })),
    by: "team",
    page: null,
    read: "2026-10-01",
    quote: null,
  },
  result: null,
};

const uses = {
  ...byPart(true),
  explore: undefined,
  standing: false,
  suggestion: true,
  reply: false,
  limited_look: true,
};
/** One of the team's accounts, on and well. */
export const account = (over: object = {}): AiAccount => {
  const { explore: _, ...paid } = uses;
  return as({
    account: "AIACCT-1",
    owner: { kind: "team" },
    name: "Our main account",
    plan: "north-api",
    ais: ["north-1"],
    on: true,
    way: "key",
    reference: null,
    federated: null,
    endsAt: null,
    place: "place-1",
    keyDue: null,
    connection: "held",
    connectedBy: "ana",
    connected: AT,
    uses: paid,
    exploring: "no",
    unattended: plan().unattended[0],
    openedTo: { projects: false, members: false },
    lentTo: [],
    limits: [limit()],
    free: null,
    warningAccepted: null,
    stopped: null,
    health: { state: "answering" },
    tested: null,
    opening: null,
    ...over,
  });
};
export const limit = (over: object = {}): AiAccount["limits"][number] =>
  as({
    covers: "all",
    counts: "everyone",
    per: "month",
    amount: { in: "money", most: { amount: "130", currency: "USD" } },
    does: "stop",
    used: { in: "money", most: { amount: "64.5", currency: "USD" } },
    unstated: null,
    byMember: null,
    measurable: true,
    begins: AT,
    ends: "2026-11-01T07:00:00.000Z",
    ...over,
  });

/** The team's AI, as its administrators have it, with these accounts in this order. */
export const teamsAi = (accounts: readonly object[], over: object = {}): Answer<"ownersAi"> =>
  as({
    decide: ["ana"],
    order: { owner: { kind: "team" }, accounts: accounts.map((one) => (one as AiAccount).account) },
    accounts,
    canAdd: [],
    removed: [],
    federated: [],
    allowed: null,
    checks: [],
    keptAway: { on: false, by: null, at: null, reason: null },
    sharesCounts: false,
    retests: true,
    assistantChosen: null,
    ...over,
  });

// ---- the assistant ----

/** What serves the reader and what is left to them of it. */
export const servedAi = (over: object = {}): Answer<"myAi"> => {
  const { account: id, owner, name, plan: of, ais, on } = account();
  const line = { account: id, owner, name, plan: of, ais, on };
  return as({
    serving: byPart({ served: true, account: line, ai: "north-1" }),
    paying: [line],
    ranking: null,
    budgets: [],
    accounts: [],
    removed: [],
    canAdd: [],
    prefers: null,
    suggestions: true,
    ...over,
  });
};
/** What is asked over a question, as the panel sends it. */
export const asked = (question: string) => ({
  over: { kind: "question", item: question },
  asked: { is: "ask", words: "What does closed mean?", before: [] },
  bounds: null,
  remakes: null,
  agreed: [],
});
/** What such a piece of work would take. */
export const quoted = (over: object = {}): Answer<"quoteRun"> =>
  as({
    part: "ask",
    uses: ["read"],
    bounds: {
      minutes: 9,
      passes: 2,
      calls: 9,
      tokens: 9,
      sent: 9,
      looks: 9,
      pages: 9,
      web: 0,
      captures: 0,
      proposals: 0,
    },
    serves: { account: account(), ai: "north-1" },
    takes: { estimate: { known: false }, notEstimated: [], notServed: [] },
    most: null,
    recipientToTell: null,
    leavesOut: 0,
    cannot: null,
    shown: "shown-1",
    ...over,
  });
const BOUNDS = Object.fromEntries(
  ["minutes", "passes", "calls", "tokens", "sent", "looks", "pages", "web", "captures", "proposals"].map((bound) => [
    bound,
    { allowed: 9, consumed: 1 },
  ]),
);
/** A piece of the reader's own work over a question. */
export const run = (question: string, state: object): Answer<"readRun"> =>
  as({
    run: "RUN-1",
    for: "ana",
    over: { kind: "question", item: question },
    conditions: { part: "ask" },
    state,
    did: { minutes: 1, passes: 1, looks: 3, pages: 2, web: 0, captures: 0, proposals: 0 },
    opened: AT,
    made: [],
    remade: null,
    own: { asked: asked(question).asked, state, bounds: BOUNDS, cost: [], moves: [], tried: [], forgottenAt: null },
  });
/** An answer the check let through. */
export const answered = (over: object = {}) => ({
  is: "answer",
  sentences: [
    {
      words: "It is closed when the work is complete.",
      says: "quote",
      rests: [{ on: "words", document: "INFO-1", address: "p5", quote: "when the work is complete" }],
    },
  ],
  asksBack: null,
  determinations: [],
  offers: [],
  legal: false,
  withheld: [],
  suggests: [],
  ...over,
});
