// The AIs there are: the list held and the team's own, read afresh for each call as one catalog; taking a list; and
// giving the team the built-in AI's account.
import {
  type AiPart,
  type Measure,
  type PartResult,
  type PassMarks,
  partResultsApart,
} from "@civicsmith/found-ai-gate";
import { NS_AI_LIST, verifySshsig } from "@civicsmith/found-signatures";
import type { Instant } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { wake } from "./access.ts";
import { type Account, accountsOnPlan, putAccount } from "./account.ts";
import { DAY_MS } from "./days.ts";
import { readAiList } from "./list.ts";
import { endLoansBy } from "./loans.ts";
import { mark, putMark, setMark } from "./marks.ts";
import { TEAM } from "./owners.ts";
import { utf8 } from "./platform.ts";
import { putChange, setting } from "./settings.ts";
import { byName } from "./shapes.ts";
import { type AiState, json, jsonOrNull, MACHINE, textOrNull } from "./state.ts";
import { GONE_MODEL, LIST_HELD, OWN_AI } from "./tables.ts";
import { CHECKS } from "./words.ts";

/** How long a list may go unfetched before it is said to be old. */
// canon:k2bt7h — A copy that cannot fetch the list keeps the last one, and says after two weeks that it is old
const OLD_AFTER = 14 * DAY_MS;
/** The longest list taken, within what one row may hold. */
const TEXT_MAX = 1_900_000;
/** The longest name an account has, which a plan's name is cut to. */
export const ACCOUNT_NAME_MAX = 80;

// ---- one AI, listed or the team's own ----

/** An AI as it is asked through one adapter: whether this copy speaks through it, and what tests found of the AI so
 *  asked. */
// canon:251ejq — One adapter per provider, with plans, prices and models held as data
export type Form = {
  readonly adapter: { readonly name: string; readonly settings: C.AdapterSettings };
  readonly isServable: boolean;
  readonly part: (part: AiPart) => PartResult;
  readonly typical: (part: AiPart) => C.TypicalUse | null;
};

/** An AI as choosing one needs it, whichever kind it is. */
export type AiView = {
  readonly ai: C.AiId;
  readonly entry: C.ListedAi | C.OwnAi;
  readonly name: string;
  readonly model: string;
  /** Every name the exact version answers under. */
  readonly names: readonly string[];
  readonly recipient: C.Recipient;
  readonly address: string | null;
  readonly standing: C.ListedStanding["standing"];
  readonly plans: readonly C.AiPlanId[];
  readonly prices: (plan: C.AiPlanId) => readonly C.PriceLine[] | null;
  /** What is answered of the seven checks where the plan reaches the AI. */
  readonly checks: (plan: C.AiPlanId) => C.OwnAi["checks"];
  /** The ways of a plan by which it is said how the AI is asked. */
  readonly waysOn: (plan: C.AiPlanId) => readonly C.ConnectWay[];
  /** How the AI is asked on a plan by one of its ways, or `null` where nobody says. */
  readonly formOn: (plan: C.AiPlanId, way: C.ConnectWay) => Form | null;
};
/** An AI as one account asks it, and as one that can be asked by it. */
export type AskedView = AiView & { readonly form: Form | null };
export type ServingView = AiView & { readonly form: Form };
export const isAsked = (view: AskedView): view is ServingView => view.form !== null;

const UNANSWERED: C.OwnAi["checks"] = byName(CHECKS, () => ({ known: false }));
/** What each part of an AI comes to with no test. */
const UNTESTED = partResultsApart({}, { version: "", gate: {}, matters: {} });

const pricesIn = (fact: C.Fact<readonly C.PriceLine[]>): readonly C.PriceLine[] | null =>
  fact.known && fact.value.length > 0 ? fact.value : null;

/** How a listed AI is asked by one adapter, with what the list found of it so asked. */
function listedForm(state: AiState, { forms }: C.ListedAi, { name, atLeast, settings }: C.AskedBy["adapter"]): Form {
  const served = state.given.adapters.find((adapter) => adapter.name === name);
  const found = forms.find(({ adapter }) => adapter === name);
  return {
    adapter: { name, settings },
    isServable: served !== undefined && served.version >= atLeast,
    part: (part) => (found?.parts ?? UNTESTED)[part],
    typical: (part) => found?.typical[part] ?? null,
  };
}

function listedView(state: AiState, entry: C.ListedAi): AiView {
  const on = (plan: C.AiPlanId): readonly C.AskedBy[] => entry.plans.find((one) => one.plan === plan)?.asked ?? [];
  return {
    ai: entry.ai,
    entry,
    name: entry.name,
    model: entry.model,
    names: [entry.model, ...entry.answersAs],
    recipient: { provider: entry.provider, host: entry.host },
    address: null,
    standing: entry.standing.standing,
    plans: entry.plans.map((held) => held.plan),
    prices: (plan) => {
      const held = entry.plans.find((one) => one.plan === plan);
      return held === undefined ? null : pricesIn(held.prices);
    },
    checks: (plan) => entry.plans.find((one) => one.plan === plan)?.checks ?? UNANSWERED,
    waysOn: (plan) => on(plan).flatMap(({ ways }) => ways),
    formOn: (plan, way) => {
      const asked = on(plan).find(({ ways }) => ways.includes(way));
      return asked === undefined ? null : listedForm(state, entry, asked.adapter);
    },
  };
}

/** What the adapter of a team's own AI is handed: nobody states that it searches by itself. */
const OWN_SETTINGS: C.AdapterSettings = Object.freeze({ search: Object.freeze({ known: false }) });

function ownView(state: AiState, entry: C.OwnAi): AiView {
  const form: Form = {
    adapter: { name: entry.adapter, settings: OWN_SETTINGS },
    isServable: state.given.adapters.some((adapter) => adapter.name === entry.adapter),
    part: (part) => (entry.result?.parts ?? UNTESTED)[part],
    typical: () => null,
  };
  return {
    ai: entry.ai,
    entry,
    name: entry.name,
    model: entry.model,
    names: [entry.model],
    recipient: entry.recipient,
    address: entry.address,
    standing: "listed",
    plans: [entry.plan],
    prices: () => pricesIn(entry.prices),
    checks: () => entry.checks,
    waysOn: () => ownWays(entry),
    formOn: (_, way) => (ownWays(entry).includes(way) ? form : null),
  };
}

/** What an administrator stated of an AI, as its row keeps it. */
export type OwnStated = Omit<C.OwnAi, "ai" | "plan" | "recipient" | "result">;

/** What tests measured of a team's own AI: the newest of them and its day, and of each part the newest that could rate
 *  it, by whatever marks, or else the newest there is. */
export type OwnMeasured = {
  readonly test: C.AiTestId;
  readonly day: C.Day;
  readonly tried: { readonly [P in AiPart]?: { readonly measure: Measure; readonly day: C.Day } };
};

/** Judges what was measured by the marks in force, so that new marks need no new test. */
// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
export const partsOf = (tried: OwnMeasured["tried"], marks: PassMarks): NonNullable<C.OwnAi["result"]>["parts"] =>
  partResultsApart(
    Object.fromEntries(Object.entries(tried).map(([part, test]) => [part, { ...test, matters: null }])),
    marks,
  );

/** The ways of a team's own AI's plan: the gateway adds a key only for a provider it was told of. */
// canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
const ownWays = ({ gateway }: C.OwnAi): readonly C.ConnectWay[] =>
  gateway === null ? ["reference", "built_in"] : ["key", "key_at_gateway", "reference", "built_in"];

/** What is said of unattended work where nobody has read a provider's terms on it. */
const UNREAD_TERMS: C.Unattended = Object.freeze({ answer: "not_clear", because: "not_read", words: [] });

/** The plan of a team's own AI: paid by use, by the prices stated where any are. */
// canon:jg6v82 — Test an AI that isn't listed
// canon:k9bwdy — Every supported plan states whether its provider's terms allow unattended work, judged objectively
const ownPlan = (own: C.OwnAi, saved: Instant): C.ListedPlan => ({
  plan: own.plan,
  provider: own.recipient.provider,
  name: { und: own.name },
  kind: "pay_per_use",
  ways: ownWays(own),
  signIn: null,
  guide: [],
  money: pricesIn(own.prices) === null ? "none" : "priced",
  freeEachDay: null,
  trainsOnContent: null,
  terms: [],
  ...(own.gateway === null ? {} : { keyDoor: { gateway: own.gateway } }),
  unattended: [{ ...UNREAD_TERMS, ways: ownWays(own) }],
  standing: { standing: "listed", from: saved, because: null },
});

// ---- the catalog ----

/** Each listed plan's warning, by its version and when the first list that held it so was taken. */
type Warned = { readonly [plan: string]: { readonly version: string; readonly since: Instant } };

export class Catalog {
  readonly list: C.AiList | null;
  readonly fetched: Instant | null;
  readonly newerUnread: boolean;
  readonly own: readonly { readonly ai: C.OwnAi; readonly plan: C.ListedPlan }[];
  readonly views: readonly AiView[];
  readonly #now: number;
  readonly #warned: Warned;
  readonly #gone: ReadonlySet<string>;

  constructor(state: AiState) {
    const held = state.row(sql`SELECT text, fetched_at, newer_unread, warned FROM ${LIST_HELD}`);
    // A list was read whole before it was taken; one an older release took and this one cannot read serves nothing.
    const read = held === null ? null : readAiList(String(held.text));
    this.list = read?.ok === true ? read.value : null;
    this.#warned = held === null ? {} : json(held.warned);
    this.fetched = held === null ? null : textOrNull<Instant>(held.fetched_at);
    this.newerUnread = held !== null && Number(held.newer_unread) === 1;
    this.own = state.rows(sql`SELECT * FROM ${OWN_AI} WHERE removed_at IS NULL ORDER BY saved_at, ai`).map((row) => {
      const measured = jsonOrNull<OwnMeasured>(row.result);
      const ai: C.OwnAi = {
        // One saved before the gateway's name for its provider was asked for has none.
        ...{ gateway: null, ...json<Omit<OwnStated, "gateway"> & Partial<Pick<OwnStated, "gateway">>>(row.own) },
        ai: row.ai as C.AiId,
        plan: row.plan as C.AiPlanId,
        recipient: json(row.recipient),
        result:
          measured === null
            ? null
            : { test: measured.test, day: measured.day, parts: partsOf(measured.tried, state.given.marks) },
      };
      return { ai, plan: ownPlan(ai, row.saved_at as Instant) };
    });
    this.views = [
      ...(this.list?.ais ?? []).map((entry) => listedView(state, entry)),
      ...this.own.map((held) => ownView(state, held.ai)),
    ];
    this.#now = state.nowMs();
    this.#gone = new Set(state.rows(sql`SELECT plan, ai FROM ${GONE_MODEL}`).map((row) => `${row.plan} ${row.ai}`));
  }

  get plans(): readonly C.ListedPlan[] {
    return [...(this.list?.plans ?? []), ...this.own.map((held) => held.plan)];
  }
  plan(id: string): C.ListedPlan | null {
    return this.plans.find((plan) => plan.plan === id) ?? null;
  }
  ai(id: string): AiView | null {
    return this.views.find((view) => view.ai === id) ?? null;
  }
  /** What a plan says of unattended work on an account connected in a way. Nothing is known of a plan or a way that the
   *  list held names no more. */
  // canon:k9bwdy — Every supported plan states whether its provider's terms allow unattended work, judged objectively
  unattendedOn({ plan, way }: Pick<Account, "plan" | "way">): C.Unattended {
    const said = this.plan(plan)?.unattended.find(({ ways }) => ways.includes(way));
    if (said === undefined) return UNREAD_TERMS;
    const { ways: _, ...unattended } = said;
    return unattended;
  }
  /** The provider's words that rule unattended work out on an account as it is connected, or `null` where none do. */
  ruledOutOn(held: Pick<Account, "plan" | "way">): readonly C.TermsRead[] | null {
    const said = this.unattendedOn(held);
    return said.answer === "ruled_out" ? said.words : null;
  }
  reachedBy(plan: C.AiPlanId): readonly AiView[] {
    return this.views.filter((view) => view.plans.includes(plan));
  }
  /** Whether the provider said it no longer serves the AI on the plan. */
  isGone(plan: C.AiPlanId, ai: C.AiId): boolean {
    return this.#gone.has(`${plan} ${ai}`);
  }
  /** Since when a plan's warning has stood as it does, by the lists this copy took; `null` where it has none. */
  warnedSince(plan: C.AiPlanId): Instant | null {
    return this.#warned[plan]?.since ?? null;
  }
  /** Whether a member can be told of the recipient: some AI there is has it. */
  knows(recipient: C.Recipient): boolean {
    return this.views.some(({ recipient: one }) => one.provider === recipient.provider && one.host === recipient.host);
  }

  /** The warnings of a list taken now: one that stands as it did keeps the instant it had. */
  warnedIn(next: C.AiList, now: Instant): Warned {
    return Object.fromEntries(
      next.plans.flatMap(({ plan, trainsOnContent }) => {
        if (trainsOnContent === null) return [];
        const { version } = trainsOnContent;
        const held = this.#warned[plan];
        return [[plan, held?.version === version ? held : { version, since: now }]];
      }),
    );
  }

  // canon:k2bt7h — A copy that cannot fetch the list keeps the last one, and says after two weeks that it is old
  get listState(): C.ListState | null {
    if (this.list === null) return null;
    const { number, issued, unread } = this.list;
    return {
      number,
      issued,
      fetched: this.fetched,
      old: this.#now - Date.parse(this.fetched ?? issued) >= OLD_AFTER,
      newerUnread: this.newerUnread,
      unread,
    };
  }
}

export const hasEnded = (standing: C.ListedStanding["standing"]): boolean =>
  standing === "lapsed" || standing === "retired";

// ---- taking a list ----

/** Judges a list and takes it if it may be: signed by one of the keys, read, newer than the one held, and still naming
 *  all that one names. `source` says whether it was fetched now or came with the release. */
// canon:qwxs1r — The latest catalog is reachable at all times, whatever the software release schedule
// canon:37103q — One small service on Civicsmith's own account publishes the signed list and receives sealed test results it cannot open
export async function takeList(state: AiState, given: C.SignedList, source: "fetched" | "shipped"): Promise<void> {
  const { text, signature } = given;
  if (typeof text !== "string" || typeof signature !== "string") return;
  const bytes = utf8(text);
  if (bytes.length > TEXT_MAX) return;
  const signed = await verifySshsig(signature, bytes, NS_AI_LIST, state.given.listKeys);
  if (!signed.ok) return;
  // Nothing is awaited from here on, so what is judged of the list held is judged of the one replaced.
  const list = readAiList(text);
  const before = new Catalog(state);
  const held = before.list;
  const now = state.now();
  if (!list.ok) {
    // canon:k2bt7h — A copy that cannot fetch the list keeps the last one, and says after two weeks that it is old
    if (list.code === "list_format_unknown" && source === "fetched")
      state.write(MACHINE, (put) => put(sql`UPDATE ${LIST_HELD} SET newer_unread = 1`));
    return;
  }
  const next = list.value;
  if (held !== null && next.number <= held.number) {
    // The newest list there is, fetched again: it is the one held, and not old.
    if (source === "fetched" && next.number === held.number)
      state.write(MACHINE, (put) => put(sql`UPDATE ${LIST_HELD} SET fetched_at = ${now}, newer_unread = 0`));
    return;
  }
  if (held !== null && !namesAll(next, held)) return;
  const fetched = source === "fetched" ? now : null;
  const warned = JSON.stringify(before.warnedIn(next, now));
  state.write(MACHINE, (put) => {
    put(
      sql`INSERT INTO ${LIST_HELD} (one, number, text, taken_at, fetched_at, newer_unread, warned) VALUES (1, ${next.number}, ${text}, ${now}, ${fetched}, 0, ${warned})
        ON CONFLICT (one) DO UPDATE SET number = excluded.number, text = excluded.text, taken_at = excluded.taken_at, fetched_at = excluded.fetched_at, newer_unread = 0, warned = excluded.warned`,
    );
    put(sql`DELETE FROM ${GONE_MODEL}`);
    endLoansBy(state, put, next.plans, MACHINE);
  });
  giveBuiltIn(state);
}

/** Whether a list still names, read or unread, every AI and plan another names. */
function namesAll(next: C.AiList, held: C.AiList): boolean {
  const names = (list: C.AiList, of: "plan" | "ai"): readonly string[] => [
    ...(of === "plan" ? list.plans.map((plan) => plan.plan) : list.ais.map((ai) => ai.ai)),
    ...list.unread.filter((entry) => entry.of === of).map((entry) => entry.id),
  ];
  return (["plan", "ai"] as const).every((of) => {
    const has = new Set(names(next, of));
    return names(held, of).every((name) => has.has(name));
  });
}

/** Judges the list the release ships with, once: at the first call after a start that rests on the list, and never
 *  again until a release ships another or accepts another key. */
export async function judgeShipped(state: AiState): Promise<void> {
  const digest = state.shippedDigest;
  if (mark(state, "shipped_judged") === digest) return;
  await takeList(state, state.given.shippedList, "shipped");
  // One taken may have ended loans, and left what was sealed for them.
  await wake(state);
  setMark(state, "shipped_judged", digest);
}

/** The catalog as it stands, the shipped list judged first. What is read of it is not kept past an await. */
export async function catalogNow(state: AiState): Promise<Catalog> {
  await judgeShipped(state);
  return new Catalog(state);
}

// ---- the built-in AI's account ----

/** Gives the team an account on the built-in AI, on, once, where the founder chose that the team's account serves
 *  members and the list has such a plan. One an administrator connected to it and turned on stands in its place. */
// canon:6j100t — A team connects an AI by a pasted key, the provider's own sign-in, or the built-in Cloudflare AI, always guided
// canon:er5np5 — The founder chooses how members reach the assistant
export function giveBuiltIn(state: AiState): void {
  const reach = setting(state, TEAM, "assistant")?.value;
  if ((reach !== "team" && reach !== "team_and_members") || mark(state, "built_in_given") !== null) return;
  const plan = new Catalog(state).list?.plans.find(
    (held) => held.kind === "built_in" && held.ways.includes("built_in") && !hasEnded(held.standing.standing),
  );
  if (plan === undefined) return;
  const own = accountsOnPlan(state, plan.plan).find((held) => held.owner.kind === "team" && held.wasEverOn);
  if (own !== undefined) return setMark(state, "built_in_given", own.account);
  const name = plan.name.en ?? Object.values(plan.name)[0] ?? plan.plan;
  state.write(MACHINE, (put) => {
    const account = putAccount(state, put, {
      owner: TEAM,
      name: [...name].slice(0, ACCOUNT_NAME_MAX).join(""),
      plan: plan.plan,
      presents: { way: "built_in" },
      by: null,
      isOn: true,
    });
    putMark(put, "built_in_given", account);
    putChange(state, put, TEAM, MACHINE, "connected", account, { plan: plan.plan, way: "built_in" });
  });
}
