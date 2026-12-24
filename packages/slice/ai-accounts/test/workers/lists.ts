// Lists of AIs the tests are given: two providers with keys and seats, one whose free tier trains on what it is sent,
// and the host's built-in AI. Every name is made up. A list is signed by a throwaway key, as `ssh-keygen` would.
import { providers } from "@civicsmith/fleet-keyholder";
import { type ProgramFacts, programCatalog } from "@civicsmith/fleet-provider-programs";
import { AI_PARTS as PARTS } from "@civicsmith/found-ai-gate";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type {
  AdapterSettings,
  AiId,
  AiList,
  AiPlanId,
  AiProviderId,
  AskedBy,
  CheckAnswer,
  ConnectWay,
  Day,
  Fact,
  ListedAi,
  ListedForm,
  ListedPlan,
  Money,
  PriceLine,
} from "../../contract.ts";
import { result } from "./gate.ts";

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
/** A subscription signed in to with the keyholder. */
export const PASS = from<AiPlanId>("north-pass");
export const FREE = from<AiPlanId>("south-free");
export const BUILT_IN = from<AiPlanId>("cloud-built-in");
export const LARGE = from<AiId>("north-large");
export const SMALL = from<AiId>("north-small");
export const SOUTH = from<AiId>("south-one");
export const MINI = from<AiId>("cloud-mini");

export const NORTH = { provider: from<AiProviderId>("north"), host: from<AiProviderId>("north") };
export const SOUTHERN = { provider: from<AiProviderId>("south"), host: from<AiProviderId>("west") };
export const CLOUD = { provider: from<AiProviderId>("cloud"), host: from<AiProviderId>("cloud") };

const stated = <T extends string | boolean | Money | CheckAnswer | readonly PriceLine[]>(value: T): Fact<T> => ({
  known: true,
  value,
  by: "provider",
  page: "https://north.example.com/terms",
  read: from("2026-12-01"),
  quote: "as the page says",
});
/** The ways a check is answered. */
export const MET: CheckAnswer = { met: "yes", exceptions: [] };
export const UNMET: CheckAnswer = { met: "no", exceptions: [] };
export const EXCEPTED: CheckAnswer = {
  met: "with_exceptions",
  exceptions: ["Staff may read what is reported as abuse."],
};

/** The first program of the catalog whose sign-in ends so. */
export function programEnding(ends: ProgramFacts["signInEnds"]): ProgramFacts {
  const found = programCatalog.find((one) => one.signInEnds === ends);
  if (found === undefined) throw new Error(`no program's sign-in ends by ${ends}`);
  return found;
}
const byProgram = (ends: ProgramFacts["signInEnds"]): ListedPlan["signIn"] => ({
  by: "program",
  program: programEnding(ends).program,
});
/** The first program of the catalog that can be given a key and signed in to as well. */
export const KEYED = (() => {
  const found = programCatalog.find((one) => one.takesKey && one.signInEnds !== null);
  if (found === undefined) throw new Error("no program can be both given a key and signed in to");
  return found.program;
})();
/** The first provider of the keyholder's a token may be entered for, which can be signed in to as well. */
export const HELD = (() => {
  const found = providers.find((row) => row.ways.includes("entered") && row.ways.includes("sign-in"));
  if (found === undefined) throw new Error("no provider of the keyholder's takes a token entered");
  return found.id;
})();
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

const words = (text: string) => [{ text, page: "https://north.example.com/terms", read: from<Day>("2026-12-01") }];
/** What a provider says that allows unattended work. */
export const ALLOWS = words("Scripts and scheduled jobs are welcome.");
/** What a plan says that allows unattended work by those ways, on no condition. */
export const allowedBy = (ways: readonly ConnectWay[]): ListedPlan["unattended"] => [
  { ways: [...ways], answer: "allowed", condition: null, words: ALLOWS },
];
/** What a provider says that rules unattended work out. */
export const BARS = words("Never while you are away.");
export const barredBy = (ways: readonly ConnectWay[]): ListedPlan["unattended"] => [
  { ways, answer: "ruled_out", words: BARS },
];

const KEY_WAYS = ["key", "key_at_gateway", "federated", "reference"] as const;
export function plan(given: Partial<ListedPlan> & Pick<ListedPlan, "plan">): ListedPlan {
  return {
    provider: NORTH.provider,
    name: { en: `The plan ${given.plan}` },
    kind: "pay_per_use",
    ways: [...KEY_WAYS],
    signIn: null,
    guide: [{ words: { en: "Open the page." }, page: "https://north.example.com/start" }],
    money: "priced",
    freeEachDay: null,
    trainsOnContent: null,
    terms: [],
    unattended: allowedBy(given.ways ?? KEY_WAYS),
    standing: listed,
    ...given,
  };
}

/** What the built-in AI does for nothing in a day: more than any case uses that does not say so. */
export const FREE_EACH_DAY = dollars("1000");

/** An adapter as a list names it, saying nothing of whether the AI searches by itself unless a case does. */
export const adapter = (
  name: string,
  atLeast = 1,
  settings: { readonly [setting: string]: JsonValue } & Partial<AdapterSettings> = {},
): AskedBy["adapter"] => ({ name, atLeast, settings: { search: { known: false }, ...settings } });
const NORTHS = adapter("north", 1, { effort: "low" });

type Reached = ListedAi["plans"][number];
/** A plan that reaches an AI, every check met but what a case says. */
export const reached = (
  plan: AiPlanId,
  prices: Reached["prices"] = { known: false },
  checks: Partial<Reached["checks"]> = {},
): Reached => ({
  plan,
  asked: [{ ways: [], adapter: NORTHS }],
  prices,
  checks: { ...each(CHECKS, stated(MET)), ...checks },
});

/** What a case changes of an AI: its fields, or, of an AI asked in one form, the adapter it is asked by on every plan
 *  and what was found of it so asked. */
export type AiChange = Partial<ListedAi> &
  Partial<Omit<ListedForm, "adapter">> & { readonly adapter?: AskedBy["adapter"] };

function changed(held: ListedAi, { adapter: by, parts, typical, ...change }: AiChange): ListedAi {
  const next = { ...held, ...change };
  const plans = next.plans.map((plan) =>
    by === undefined ? plan : { ...plan, asked: plan.asked.map((one) => ({ ...one, adapter: by })) },
  );
  const names = [...new Set(plans.flatMap(({ asked }) => asked.map((one) => one.adapter.name)))];
  const [found] = held.forms as [ListedForm];
  const forms = names.map((name) => ({
    adapter: name,
    parts: parts ?? found.parts,
    typical: typical ?? found.typical,
  }));
  return { ...next, plans, forms: change.forms ?? forms };
}

export const ai = (given: AiChange & Pick<ListedAi, "ai">): ListedAi =>
  changed(
    {
      ai: given.ai,
      name: `The AI ${given.ai}`,
      provider: NORTH.provider,
      host: NORTH.host,
      developer: { name: "North Labs", place: stated("Canada") },
      model: `${given.ai}-2026-10-01`,
      moves: { known: false },
      answersAs: [],
      plans: [reached(KEYS, stated(PRICES)), reached(SEAT), reached(PASS)],
      endsOn: { known: false },
      forms: [{ adapter: "north", parts: each(PARTS, result("passes")), typical: each(PARTS, null) }],
      standing: listed,
    },
    given,
  );

type Made = Omit<AiList, "unread">;
/** A list whose AIs, where each is asked in one form, are asked so by every way of each plan. */
const fitted = (list: Made): Made => ({
  ...list,
  ais: list.ais.map((held) => ({
    ...held,
    plans: held.plans.map((one) => {
      const ways = list.plans.find(({ plan }) => plan === one.plan)?.ways ?? ["key" as const];
      return one.asked.length === 1 ? { ...one, asked: one.asked.map((asked) => ({ ...asked, ways })) } : one;
    }),
  })),
});

/** The whole list, with what a case changes. */
export function listOf(given: Partial<AiList> = {}): Made {
  return fitted({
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
        ways: ["program", "key"],
        signIn: byProgram("code-pasted"),
        money: "none",
      }),
      plan({
        plan: PASS,
        kind: "subscription",
        ways: ["keyholder", "keyholder_token"],
        signIn: { by: "keyholder", provider: HELD },
        money: "none",
      }),
      plan({
        plan: FREE,
        provider: SOUTHERN.provider,
        money: "reported",
        trainsOnContent: { version: "warning-1", warning: { en: "It may read and train on what you send." } },
      }),
      plan({
        plan: BUILT_IN,
        provider: CLOUD.provider,
        kind: "built_in",
        ways: ["built_in"],
        freeEachDay: stated(FREE_EACH_DAY),
      }),
    ],
    ais: [
      ai({ ai: LARGE }),
      ai({ ai: SMALL }),
      ai({
        ai: SOUTH,
        ...SOUTHERN,
        plans: [reached(FREE)],
        adapter: adapter("south"),
      }),
      ai({
        ai: MINI,
        ...CLOUD,
        plans: [reached(BUILT_IN, stated(PRICES))],
        adapter: adapter("cloud"),
      }),
    ],
    results: [],
    ...given,
  });
}

/** The list with one AI changed. */
export const withAi = (id: AiId, change: AiChange, list = listOf()): Made =>
  fitted({ ...list, ais: list.ais.map((held) => (held.ai === id ? changed(held, change) : held)) });
/** The list with one plan changed, whose ways, where a case changes them alone, all allow unattended work. */
export function withPlan(id: AiPlanId, change: Partial<ListedPlan>, list = listOf()): Made {
  const next = change.ways === undefined ? change : { unattended: allowedBy(change.ways), ...change };
  return fitted({ ...list, plans: list.plans.map((held) => (held.plan === id ? { ...held, ...next } : held)) });
}
export { byProgram, each, PARTS, stated };
