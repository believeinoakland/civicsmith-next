// The AIs there are: the list held and the team's own, read afresh for each call as one catalog; and taking a list.
import type { GatewayProvider } from "@civicsmith/fleet-keyholder";
import { type AiPart, type Measure, type PassMarks, partResultsApart } from "@civicsmith/found-ai-gate";
import { NS_AI_LIST, verifySshsig } from "@civicsmith/found-signatures";
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { atGatewayOf, rowsAtGateway } from "./at-gateway.ts";
import { DAY_MS } from "./days.ts";
import { readAiList } from "./list.ts";
import { mark, setMark } from "./marks.ts";
import { utf8 } from "./platform.ts";
import { byName } from "./shapes.ts";
import { type AiState, json, jsonOrNull, MACHINE, textOrNull } from "./state.ts";
import { GONE_MODEL, LIST_HELD, OWN_AI } from "./tables.ts";
import { CHECKS, PARTS } from "./words.ts";

/** How long a list may go unfetched before it is said to be old. */
// canon:k2bt7h — A copy that cannot fetch the list keeps the last one, and says after two weeks that it is old
const OLD_AFTER = 14 * DAY_MS;
/** The longest list taken, which leaves room in its one row for the names in it and its warnings. */
const TEXT_MAX = 1_900_000;

// ---- one AI, listed or the team's own ----

/** An AI as it is asked through one adapter: whether this copy speaks through it, and what tests found of the AI so
 *  asked. */
// canon:251ejq — One adapter per provider, with plans, prices and models held as data
export type Form = NonNullable<C.AskedAi["form"]>;

/** An AI as choosing one needs it, whichever kind it is. */
export type AiView = {
  readonly ai: C.AiId;
  readonly entry: C.ListedAi | C.OwnAi;
  readonly name: string;
  readonly model: string;
  /** The other names the exact version answers under. */
  readonly answersAs: readonly string[];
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

const UNANSWERED: C.OwnAi["checks"] = byName(CHECKS, () => ({ known: false }));
/** What each part of an AI comes to with no test. */
const UNTESTED: C.ListedForm["parts"] = partResultsApart({}, { version: "", gate: {}, matters: {} });
const UNMEASURED: C.ListedForm["typical"] = byName(PARTS, () => null);

const pricesIn = (fact: C.Fact<readonly C.PriceLine[]>): readonly C.PriceLine[] | null =>
  fact.known && fact.value.length > 0 ? fact.value : null;

/** How a listed AI is asked by one adapter, with what the list found of it so asked. */
function listedForm(state: AiState, { forms }: C.ListedAi, { name, atLeast, settings }: C.AskedBy["adapter"]): Form {
  const served = state.given.adapters.find((adapter) => adapter.name === name);
  const found = forms.find(({ adapter }) => adapter === name);
  return {
    adapter: { name, settings },
    servable: served !== undefined && served.version >= atLeast,
    parts: found?.parts ?? UNTESTED,
    typical: found?.typical ?? UNMEASURED,
  };
}

function listedView(state: AiState, entry: C.ListedAi): AiView {
  const on = (plan: C.AiPlanId): readonly C.AskedBy[] => entry.plans.find((one) => one.plan === plan)?.asked ?? [];
  return {
    ai: entry.ai,
    entry,
    name: entry.name,
    model: entry.model,
    answersAs: entry.answersAs,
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
    servable: state.given.adapters.some((adapter) => adapter.name === entry.adapter),
    parts: entry.result?.parts ?? UNTESTED,
    typical: UNMEASURED,
  };
  return {
    ai: entry.ai,
    entry,
    name: entry.name,
    model: entry.model,
    answersAs: [],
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
export type OwnStated = Omit<C.OwnAi, "ai" | "plan" | "recipient" | "result" | "atGateway">;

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

/** The gateway's name for a team's own AI, `null` while it knows none. */
const knownAs = ({ atGateway }: C.OwnAi): GatewayProvider | null =>
  atGateway.state === "told" || atGateway.state === "typed" ? atGateway.gateway : null;

/** The ways of a team's own AI's plan: the gateway adds a key only for a provider it knows. */
// canon:x25wvn — When a team adds an AI that isn't listed and gives a key for it, Civicsmith itself tells the team's gateway of its address
const ownWays = (own: C.OwnAi): readonly C.ConnectWay[] =>
  knownAs(own) === null
    ? ["federated", "reference", "built_in"]
    : ["key", "key_at_gateway", "federated", "reference", "built_in"];

/** What is said of unattended work where nobody has read a provider's terms on it. */
const UNREAD_TERMS: C.Unattended = Object.freeze({ answer: "not_clear", because: "not_read", words: [] });

/** The plan of a team's own AI: paid by use, by the prices stated where any are. */
// canon:jg6v82 — Test an AI that isn't listed
// canon:k9bwdy — Every supported plan states whether its provider's terms allow unattended work, judged objectively
const ownPlan = (own: C.OwnAi, saved: Instant, gateway = knownAs(own)): C.ListedPlan => ({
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
  ...(gateway === null ? {} : { keyDoor: { gateway } }),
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
    const told = rowsAtGateway(state);
    this.own = state.rows(sql`SELECT * FROM ${OWN_AI} WHERE removed_at IS NULL ORDER BY saved_at, ai`).map((row) => {
      const measured = jsonOrNull<OwnMeasured>(row.result);
      const stated = json<OwnStated>(row.own);
      const ai: C.OwnAi = {
        ...stated,
        atGateway: atGatewayOf(stated.takesKey, textOrNull(row.typed), told.get(String(row.ai)) ?? null),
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
    this.#gone = new Set(
      state.rows(sql`SELECT plan, ai FROM ${GONE_MODEL}`).map((row) => JSON.stringify([row.plan, row.ai])),
    );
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
  unattendedOn({ plan, way }: C.OnPlan): C.Unattended {
    const said = this.plan(plan)?.unattended.find(({ ways }) => ways.includes(way));
    if (said === undefined) return UNREAD_TERMS;
    const { ways: _, ...unattended } = said;
    return unattended;
  }
  reachedBy(plan: C.AiPlanId): readonly AiView[] {
    return this.views.filter((view) => view.plans.includes(plan));
  }
  /** Whether the provider said it no longer serves the AI on the plan. */
  isGone(plan: C.AiPlanId, ai: C.AiId): boolean {
    return this.#gone.has(JSON.stringify([plan, ai]));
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
 *  all that one names. What it does to accounts lands with it. `source` says whether it was fetched now or came with
 *  the release, and `ctx` the call it is taken in, where that is one of the scheduler's. */
// canon:qwxs1r — The latest catalog is reachable at all times, whatever the software release schedule
// canon:37103q — One small service on Civicsmith's own account publishes the signed list and receives sealed test results it cannot open
export async function takeList(
  state: AiState,
  given: C.SignedList,
  source: "fetched" | "shipped",
  ctx: CallContext | null,
): Promise<void> {
  const { accounts } = state;
  if (accounts === null) return;
  const { text, signature } = given;
  if (typeof text !== "string" || typeof signature !== "string") return;
  const bytes = utf8(text);
  if (bytes.length > TEXT_MAX) return;
  const signed = await verifySshsig(signature, bytes, NS_AI_LIST, state.given.listKeys);
  if (!signed.ok) return;
  // Nothing is awaited from here on, so what is judged of the list held is judged of the one replaced.
  const list = readAiList(text);
  const before = new Catalog(state);
  // Judged by the row, since the one held may be one that this release cannot read.
  const row = state.row(sql`SELECT number, names FROM ${LIST_HELD}`);
  const held = row === null ? null : { number: Number(row.number), names: json<Named>(row.names) };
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
  if (held !== null && !namesAll(namedBy(next), held.names)) return;
  const fetched = source === "fetched" ? now : null;
  const warned = JSON.stringify(before.warnedIn(next, now));
  state.write(MACHINE, (put) => {
    put(
      sql`INSERT INTO ${LIST_HELD} (one, number, text, taken_at, fetched_at, newer_unread, warned, names) VALUES (1, ${next.number}, ${text}, ${now}, ${fetched}, 0, ${warned}, ${JSON.stringify(namedBy(next))})
        ON CONFLICT (one) DO UPDATE SET number = excluded.number, text = excluded.text, taken_at = excluded.taken_at, fetched_at = excluded.fetched_at, newer_unread = 0, warned = excluded.warned, names = excluded.names`,
    );
    put(sql`DELETE FROM ${GONE_MODEL}`);
    accounts.listTaken(put.tx, next.plans);
  });
  await accounts.settled(ctx);
}

/** The AIs and plans a list names, read or unread. */
type Named = { readonly plan: readonly string[]; readonly ai: readonly string[] };

function namedBy({ plans, ais, unread }: C.AiList): Named {
  const unreadOf = (of: "plan" | "ai") => unread.filter((entry) => entry.of === of).map(({ id }) => id);
  return {
    plan: [...plans.map(({ plan }) => plan), ...unreadOf("plan")],
    ai: [...ais.map(({ ai }) => ai), ...unreadOf("ai")],
  };
}

/** Whether all that one list names is still named by the next. */
const namesAll = (next: Named, held: Named): boolean =>
  (["plan", "ai"] as const).every((of) => {
    const has = new Set(next[of]);
    return held[of].every((name) => has.has(name));
  });

/** Judges the list the release ships with, once: at the first call after a start that rests on the list, and never
 *  again until a release ships another or accepts another key. */
export async function judgeShipped(state: AiState): Promise<void> {
  // No list is taken before the accounts are registered, and one that was not judged is judged still.
  if (state.accounts === null) return;
  const digest = state.shippedDigest;
  if (mark(state, "shipped_judged") === digest) return;
  await takeList(state, state.given.shippedList, "shipped", null);
  setMark(state, "shipped_judged", digest);
}

/** The catalog as it stands, the shipped list judged first. What is read of it is not kept past an await. */
export async function catalogNow(state: AiState): Promise<Catalog> {
  await judgeShipped(state);
  return new Catalog(state);
}
