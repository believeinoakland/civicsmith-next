// Lists of AIs the tests are given: two providers with keys and seats, one whose free tier trains on what it is sent,
// and the host's built-in AI. Every name is made up. A list is signed by a throwaway key, as `ssh-keygen` would.
import type {
  AiId,
  AiList,
  AiPart,
  AiPlanId,
  AiProviderId,
  Fact,
  ListedAi,
  ListedPlan,
  PriceLine,
} from "../../contract.ts";

export const PARTS: readonly AiPart[] = [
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
];
const CHECKS = [
  "no_training",
  "no_human_reading",
  "retention_stated",
  "place_and_law_stated",
  "no_onward_passing",
  "limits_and_notice_hold",
  "developer_origin",
] as const;

export const from = <T extends string>(id: string): T => id as T;
export const KEYS = from<AiPlanId>("north-keys");
export const SEAT = from<AiPlanId>("north-seat");
export const FREE = from<AiPlanId>("south-free");
export const BUILT_IN = from<AiPlanId>("cloud-built-in");
export const LARGE = from<AiId>("north-large");
export const SMALL = from<AiId>("north-small");
export const SOUTH = from<AiId>("south-one");
export const MINI = from<AiId>("cloud-mini");

export const NORTH = { provider: from<AiProviderId>("north"), host: from<AiProviderId>("north") };
export const SOUTHERN = { provider: from<AiProviderId>("south"), host: from<AiProviderId>("west") };
export const CLOUD = { provider: from<AiProviderId>("cloud"), host: from<AiProviderId>("cloud") };

const stated = <T extends string | boolean | readonly PriceLine[]>(value: T): Fact<T> => ({
  known: true,
  value,
  by: "provider",
  page: "https://north.example.com/terms",
  read: from("2026-12-01"),
  quote: "as the page says",
});
const each = <K extends string, T>(names: readonly K[], value: T) =>
  Object.fromEntries(names.map((name) => [name, value])) as { [N in K]: T };
const listed = {
  standing: "listed",
  from: from<ListedPlan["standing"]["from"]>("2026-11-01T00:00:00Z"),
  because: null,
} as const;

export const dollars = (amount: string) => ({ amount, currency: "USD" });
/** Two dollars a million sent, ten a million answered. */
export const PRICES: readonly PriceLine[] = [
  { metered: "input", units: 1_000_000, price: dollars("2"), aboveInput: null },
  { metered: "output", units: 1_000_000, price: dollars("10"), aboveInput: null },
];

export function plan(given: Partial<ListedPlan> & Pick<ListedPlan, "plan">): ListedPlan {
  return {
    provider: NORTH.provider,
    name: { en: `The plan ${given.plan}` },
    kind: "pay_per_use",
    ways: ["key", "key_at_gateway", "reference"],
    signInEnds: null,
    guide: [{ words: { en: "Open the page." }, page: "https://north.example.com/start" }],
    money: "priced",
    trainsOnContent: null,
    terms: [],
    standing: listed,
    ...given,
  };
}

export function ai(given: Partial<ListedAi> & Pick<ListedAi, "ai">): ListedAi {
  return {
    name: `The AI ${given.ai}`,
    provider: NORTH.provider,
    host: NORTH.host,
    developer: { name: "North Labs", place: stated("Canada") },
    model: `${given.ai}-2026-10-01`,
    answersAs: [],
    plans: [
      { plan: KEYS, prices: stated(PRICES) },
      { plan: SEAT, prices: { known: false } },
    ],
    endsOn: { known: false },
    adapter: { name: "north", atLeast: 1, settings: { effort: "low" } },
    checks: each(CHECKS, stated(true)),
    parts: each(PARTS, {
      verdict: "passes",
      limits: [],
      tested: { version: "gate-1", day: from("2026-11-15") },
    }),
    typical: each(PARTS, null),
    standing: listed,
    ...given,
  };
}

/** The whole list, with what a case changes. */
export function listOf(given: Partial<AiList> = {}): Omit<AiList, "unread"> {
  return {
    format: "civicsmith-ai-list/1",
    number: 1,
    issued: from("2026-12-20T12:00:00Z"),
    providers: ["north", "south", "west", "cloud"].map((provider) => ({
      provider: from(provider),
      name: { en: provider },
      page: `https://${provider}.example.com/`,
    })),
    plans: [
      plan({ plan: KEYS }),
      plan({
        plan: SEAT,
        kind: "subscription",
        ways: ["sign_in", "key"],
        signInEnds: "code_pasted",
        money: "none",
      }),
      plan({
        plan: FREE,
        provider: SOUTHERN.provider,
        money: "reported",
        trainsOnContent: { version: "warning-1", warning: { en: "It may read and train on what you send." } },
      }),
      plan({ plan: BUILT_IN, provider: CLOUD.provider, kind: "built_in", ways: ["built_in"] }),
    ],
    ais: [
      ai({ ai: LARGE }),
      ai({ ai: SMALL }),
      ai({
        ai: SOUTH,
        ...SOUTHERN,
        plans: [{ plan: FREE, prices: { known: false } }],
        adapter: { name: "south", atLeast: 1, settings: null },
      }),
      ai({
        ai: MINI,
        ...CLOUD,
        plans: [{ plan: BUILT_IN, prices: stated(PRICES) }],
        adapter: { name: "cloud", atLeast: 1, settings: null },
      }),
    ],
    results: [],
    ...given,
  };
}

/** The list with one AI changed. */
export const withAi = (id: AiId, change: Partial<ListedAi>, list = listOf()): Omit<AiList, "unread"> => ({
  ...list,
  ais: list.ais.map((held) => (held.ai === id ? { ...held, ...change } : held)),
});
/** The list with one plan changed. */
export const withPlan = (id: AiPlanId, change: Partial<ListedPlan>, list = listOf()): Omit<AiList, "unread"> => ({
  ...list,
  plans: list.plans.map((held) => (held.plan === id ? { ...held, ...change } : held)),
});
export { each, stated };
