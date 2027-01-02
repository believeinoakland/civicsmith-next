// What these screens share: their addresses, how what the list of AIs carries is said, whom a thing belongs to, amounts,
// and how much of a limit is used.

import { type CodeIn, codeWord, type Said } from "@civicsmith/edge-words";
import type { GiveForm, KeyholderLimit } from "@civicsmith/fleet-keyholder";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { AccountLimit, AccountOwner, Amount, LimitStanding, LimitUsed, Loan } from "@civicsmith/slice-ai-accounts";
import type {
  AiId,
  AiPlanId,
  AiTest,
  ConnectWay,
  Estimate,
  Fact,
  ListedPlan,
  ListedWords,
  Money,
  Recipient,
  Span,
  UseTotals,
} from "@civicsmith/slice-ai-catalog";
import type { UseLine } from "@civicsmith/slice-ai-use";
import type { IconName } from "@civicsmith/ui-assets";
import {
  called,
  type DaysShown,
  day,
  days,
  handOver,
  layout,
  link,
  list,
  meter,
  moment,
  type Phrase,
  type Reading,
  row,
  said,
  screenAddress,
  strong,
  thing,
  together,
  undetermined,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import type { Answer } from "./ops.ts";

/** The address parts of each screen. */
export const AT = {
  providers: ["app", "ai-providers"],
  connect: ["app", "connect-ai", ":subject", ":within"],
  back: ["app", "ai-connected"],
  yours: ["app", "your-ai"],
  project: ["app", "project-ai", ":subject"],
  test: ["app", "test-ai", ":subject"],
  results: ["app", "ai-results"],
} as const satisfies Readonly<Record<string, readonly string[]>>;

/** Whose an account is, as an address says it: the team's, the member's own, or a project's by its id. */
export type Whose = "team" | "mine" | (string & {});
export const whoseOf = (owner: AccountOwner): Whose =>
  owner.kind === "project" ? owner.project : owner.kind === "member" ? "mine" : "team";
/** Where a plan is connected; or, given an account's id in the plan's place, where that account is connected again. */
export const connectAt = (planOrAccount: string, whose: Whose): string =>
  screenAddress(AT.connect, { subject: planOrAccount, within: whose });
/** The page where the accounts of whoever an account belongs to are set. */
export const setAt = (whose: Whose): string =>
  whose === "team"
    ? screenAddress(AT.providers)
    : whose === "mine"
      ? screenAddress(AT.yours)
      : screenAddress(AT.project, { subject: whose });
/** Whether an address names an account to connect again, and not a plan. */
export const isAccount = (id: string): boolean => id.startsWith("AIACCT-");

export const space: View = called(" ");
/** Several facts in one line, a dot between them. */
export const line = (...parts: readonly ViewPart[]): View => between(" · ", parts);
/** Sentences one after another. */
export const sentences = (...parts: readonly ViewPart[]): View => between(" ", parts);
/** Several of a kind, one after another. */
export const listing = (...parts: readonly ViewPart[]): View => between(", ", parts);
function between(by: string, parts: readonly ViewPart[]): View {
  const shown = parts.filter((part) => part !== null);
  return together(...shown.map((part, index) => (index === 0 ? part : [called(by), part])));
}

/** That something is done: the first words in bold, then what follows from it. */
export const done = (is: Phrase, ...then: readonly View[]): View =>
  layout(
    "sheet",
    row({ mark: withIcon("accepted"), words: [strong(said(is)), ...then.flatMap((one) => [space, one])] }),
  );
/** A thing to look at, beside its icon, on a surface of its own. */
export const told = (icon: IconName, ...words: readonly ViewPart[]): View =>
  layout("sheet", row({ mark: withIcon(icon), words }));

// ---- what the list carries ----

export type Catalog = Answer<"aiCatalog">;
type Entry = Catalog["entries"][number];
export type AnyAi = Entry["ai"];
/** An AI the team brought itself, and not one of the list. */
export const isOwn = (ai: AnyAi): ai is Extract<AnyAi, { readonly address: string }> => "address" in ai;

/** What a screen needs to name what an account reaches: the list, `null` while it can't be read; the member's language;
 *  and what is known of the projects named. */
export type Known = {
  readonly catalog: Catalog | null;
  readonly language: string;
  readonly projects: Standings;
};

/** Words the list carries, in the member's language, or in English where it has none in that. */
export const inLanguage = (words: ListedWords, language: string): string =>
  words[language] ?? words[language.split("-")[0] ?? ""] ?? words.en ?? Object.values(words)[0] ?? "";

export const planOf = ({ catalog }: Known, id: AiPlanId) => catalog?.plans.find(({ plan }) => plan === id) ?? null;
export const entryOf = ({ catalog }: Known, id: AiId) => catalog?.entries.find(({ ai }) => ai.ai === id) ?? null;

// An AI, plan or provider the list can't be asked about is called by its id, which says which one it is.
export const aiNamed = (known: Known, id: AiId): string => entryOf(known, id)?.ai.name ?? id;
export function providerNamed({ catalog, language }: Known, id: string): string {
  const held = catalog?.providers.find(({ provider }) => provider === id);
  return held === undefined ? id : inLanguage(held.name, language);
}
/** A plan's name after its provider's. */
export function planNamed(known: Known, id: AiPlanId): string {
  const plan = planOf(known, id);
  return plan === null ? id : `${providerNamed(known, plan.provider)} · ${inLanguage(plan.name, known.language)}`;
}

/** A way of connecting, by its name. `built_in` is the way of any AI that asks for no key, one of the team's own at an
 *  address outside among them, so only the built-in AI's plan is called built in. */
export const wayNamed = (way: ConnectWay, plan: ListedPlan | null): View =>
  said(
    way === "built_in" && plan?.kind !== "built_in"
      ? codeWord("ai-accounts", "not_needed")
      : codeWord("ai-catalog", way),
  );

/** Whether a test of an AI still goes on. */
export const isUnderWay = ({ state }: AiTest): boolean => state === "running" || state === "stopping";

/** Something stated of a provider, a plan or an AI, or that it isn't known: never as nothing, none or no. */
// canon:8ghvb1 — Undetermined is a first-class answer
export const factShown = <T extends JsonValue>(fact: Fact<T>, draw: (value: T) => ViewPart): ViewPart =>
  fact.known ? draw(fact.value) : undetermined(said("screen.ai.not-known"));
/** Who states it, where, and when that was read. */
export const sourceOf = (fact: Fact<JsonValue>): ViewPart =>
  fact.known
    ? line(
        said(codeWord("ai-catalog.fact.by", fact.by)),
        fact.page === null ? null : link(fact.page, said("screen.ai.page")),
        together(said("screen.ai.read-on"), space, day(fact.read)),
      )
    : null;

/** What a provider's page says, as a quotation with its page and the day it was read; or that it says nothing of it. */
export const quoted = ({
  text,
  page,
  read,
}: {
  readonly text: string | null;
  readonly page: string;
  readonly read: string;
}) =>
  layout(
    "small",
    text === null ? said("screen.ai.page-silent") : written(text),
    space,
    line(link(page, said("screen.ai.page")), together(said("screen.ai.read-on"), space, day(read))),
  );

/** The words of a plan's provider that leave a doubt whether the plan may be used so, as quotations; nothing where none
 *  are known. */
// canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
export function doubtShown(plan: string, { catalog }: Known): View | null {
  const words = (catalog?.doubtful ?? []).filter((one) => one.plan === plan).flatMap((one) => one.words);
  return words.length === 0
    ? null
    : layout("stack", layout("note", said("screen.ai-accounts.doubtful-words")), ...words.map(quoted));
}

/** Who receives what is sent to an AI: its provider, and the host that serves it where that is another. */
// canon:fystn8 — A member is told before first use that their questions and the material read go to the provider and its host
export function receiversOf(known: Known, ais: readonly AiId[]): View {
  const all = ais.map((id): readonly [key: string, View] => {
    const ai = entryOf(known, id)?.ai;
    if (ai === undefined)
      return ["unread", undetermined(said(known.catalog === null ? "screen.ai.list-unread" : "screen.ai.not-in-list"))];
    const to = recipientOf(ai);
    return [recipientKey(to), recipientSaid(known, to)];
  });
  return sentences(...new Map(all).values());
}

const recipientOf = (ai: AnyAi): Recipient => (isOwn(ai) ? ai.recipient : { provider: ai.provider, host: ai.host });
/** The recipients of what is sent to these AIs, each once. */
// canon:fystn8 — A member is told before first use that their questions and the material read go to the provider and its host
export const recipientsIn = (ais: readonly AnyAi[]): readonly Recipient[] => [
  ...new Map(ais.map(recipientOf).map((one) => [recipientKey(one), one])).values(),
];
/** What tells one recipient from another. */
export const recipientKey = ({ provider, host }: Recipient): string => `${provider} ${host}`;
/** That what is sent goes to a recipient: the provider, and the host where that is another. */
// canon:fystn8 — A member is told before first use that their questions and the material read go to the provider and its host
export function recipientSaid(known: Known, one: Recipient): View {
  const own = known.catalog?.entries.find(
    ({ ai }) => isOwn(ai) && recipientKey(ai.recipient) === recipientKey(one),
  )?.ai;
  const [provider, host] =
    own !== undefined && isOwn(own)
      ? [own.host, own.host]
      : [providerNamed(known, one.provider), providerNamed(known, one.host)];
  return one.provider === one.host || provider === host
    ? said({ key: "screen.ai.goes-to", values: { provider } })
    : said({ key: "screen.ai.goes-to-both", values: { provider, host } });
}

// ---- members and projects ----

/** A member by their handle, which leads to what they are in the team. */
// canon:zyv5at — Other members are named by their handle, as the record shows them
export const memberNamed = (handle: string): View =>
  thing({ kind: "member", id: handle, name: called(handle), card: [called(handle)] });

/** Where the member stands in each project that something names: it gives the name of one they see, and refuses any other
 *  as though there were none. */
export type Standings = readonly Reading<Answer<"projectStanding">>[];
/** A project by its name, which leads to its page; one whose name the member isn't given is "a project". */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function projectNamed(id: string, standings: Standings): View {
  const name = projectWords(id, standings);
  return name === null ? said("screen.ties.a-project") : thing({ kind: "project", id, name, card: [name] });
}
function projectWords(id: string, standings: Standings): View | null {
  const held = standings.find((one) => one.is === "read" && String(one.value.project) === id);
  return held?.is === "read" ? called(held.value.name) : null;
}
/** Whose an account is. */
export const ownerNamed = ({ projects }: Known, owner: AccountOwner): View =>
  owner.kind === "project"
    ? projectNamed(owner.project, projects)
    : owner.kind === "member"
      ? memberNamed(owner.member)
      : said(codeWord("ai-accounts.account-owner.kind", "team"));
/** The same in words alone, for a choice of a menu, which leads nowhere. */
export const ownerWords = ({ projects }: Known, owner: AccountOwner): View =>
  owner.kind === "project"
    ? (projectWords(owner.project, projects) ?? said("screen.ties.a-project"))
    : owner.kind === "member"
      ? called(owner.member)
      : said(codeWord("ai-accounts.account-owner.kind", "team"));

/** That something was done, by whom and when. */
export const byAndWhen = (by: string | null, at: string): View =>
  by === null ? moment(at) : together(memberNamed(by), called(", "), moment(at));

// ---- amounts ----

/** The most digits after the point that a price is shown with. */
const FINEST = 12;
/** Money as the member's language writes it, to the last digit it was given with. */
export function moneyOf({ amount, currency }: Money, language: string): string {
  try {
    return new Intl.NumberFormat(language, { style: "currency", currency, maximumFractionDigits: FINEST }).format(
      amount as `${number}`,
    );
  } catch {
    return `${amount} ${currency}`;
  }
}
/** Money that nobody spent, as the member's language writes it: to the cent, or, below one unit, to two digits that count. */
function aboutOf({ amount, currency }: Money, language: string): string {
  const size = Number(amount);
  const finer = size > 0 && size < 1 ? { maximumFractionDigits: 1 - Math.floor(Math.log10(size)) } : {};
  try {
    return new Intl.NumberFormat(language, { style: "currency", currency, ...finer }).format(amount as `${number}`);
  } catch {
    return `${amount} ${currency}`;
  }
}
/** A range of money that was estimated, or is typical. */
export function moneySpan({ low, high }: { readonly low: Money; readonly high: Money }, language: string): string {
  const [from, to] = [aboutOf(low, language), aboutOf(high, language)];
  return from === to ? from : `${from}–${to}`;
}

const AMOUNTS = {
  money: "screen.ai.amount-money",
  tokens: "screen.ai.amount-tokens",
  calls: "screen.ai.amount-calls",
} as const satisfies Record<Amount["in"], Phrase>;
/** An amount as a sentence's value. */
export const amountOf = (amount: Amount, language: string): Said => ({
  key: AMOUNTS[amount.in],
  values: { amount: amount.in === "money" ? moneyOf(amount.most, language) : amount.most },
});
/** An amount as a number of its own unit, for a bar and never to be said. */
export const sizeOf = (amount: Amount): number => (amount.in === "money" ? Number(amount.most.amount) : amount.most);

/** What is left out of an amount because the provider hasn't said it, and the room kept for it meanwhile. */
export const unstatedOf = ({ unstated }: LimitUsed, language: string): View | null =>
  unstated === null
    ? null
    : said({
        key: "screen.ai.used-unstated",
        values: { calls: unstated.calls, counted: amountOf(unstated.counted, language) },
      });

/** What a limit is on: which use, counted how, for how long, and what reaching it does. */
export const limitNamed = ({ covers, counts, per }: AccountLimit): View =>
  line(
    said(codeWord("ai-accounts", covers)),
    said(codeWord("ai-accounts", counts)),
    said(codeWord("ai-accounts.account-limit.per", per)),
  );

/** How much of a limit is used in its period now, and what reaching it does. */
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
export function limitUse(limit: LimitStanding, language: string): View {
  const values = { used: amountOf(limit.used, language), limit: amountOf(limit.amount, language) };
  const each = limit.counts === "each_member";
  return layout(
    "stack",
    meter({
      says: [
        limitNamed(limit),
        called(": "),
        strong(said({ key: each ? "screen.ai.used-most" : "screen.ai.used-of", values })),
      ],
      used: sizeOf(limit.used),
      limit: sizeOf(limit.amount),
      small: true,
    }),
    layout(
      "small",
      sentences(
        said(limit.does === "stop" ? "screen.ai.limit-stops" : "screen.ai.limit-alerts"),
        unstatedOf(limit, language),
        limit.measurable ? null : said("screen.ai.limit-unmeasurable"),
        together(said("screen.ai.begins-again"), space, moment(limit.ends), called(".")),
      ),
    ),
  );
}

/** An account lent to a project: since when, and how much of what its lender allows is used. */
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
export const loanUse = (loan: Loan, known: Known): View =>
  layout(
    "stack",
    meter({
      says: [
        projectNamed(loan.project, known.projects),
        called(": "),
        strong(
          said({
            key: "screen.ai.used-of",
            values: { used: amountOf(loan.used, known.language), limit: amountOf(loan.limit.amount, known.language) },
          }),
        ),
        space,
        said(codeWord("ai-accounts.account-limit.per", loan.limit.per)),
      ],
      used: sizeOf(loan.used),
      limit: sizeOf(loan.limit.amount),
      small: true,
    }),
    layout(
      "small",
      sentences(
        together(said("screen.ai.lent-since"), space, moment(loan.since), called(".")),
        unstatedOf(loan, known.language),
        loan.measurable ? null : said("screen.ai.limit-unmeasurable"),
        together(said("screen.ai.begins-again"), space, moment(loan.ends), called(".")),
      ),
    ),
  );

/** What use came to: its calls, and what money is known; where some of it stated none, that, and never zero. */
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
export const totalsSaid = ({ calls, money, callsWithoutMoney }: UseTotals, language: string): View =>
  line(
    said({ key: "screen.ai.amount-calls", values: { amount: calls } }),
    ...money.map((one) => called(moneyOf(one, language))),
    callsWithoutMoney === 0
      ? null
      : money.length === 0
        ? said("screen.ai.no-money")
        : said({ key: "screen.ai.part-no-money", values: { count: callsWithoutMoney } }),
  );

/** Use as bars, one for each of the days given, the oldest first. A bar's height is by the money of its day where all of
 *  the use stated its money in one currency, and by its calls otherwise, which `label` says; what a bar says of itself is
 *  each line of that day as it was answered, with nothing added up. */
// canon:rv0aqz — What reads at a glance on a dashboard
export function useByDay(
  label: Readonly<Record<"money" | "calls", Phrase>>,
  lines: readonly UseLine[],
  over: readonly string[],
  known: Known,
): View | null {
  const [from, until] = [over[0], over.at(-1)];
  if (from === undefined || until === undefined) return null;
  const currencies = new Set(lines.flatMap(({ totals }) => totals.money.map(({ currency }) => currency)));
  const by = currencies.size === 1 && lines.every(({ totals }) => totals.callsWithoutMoney === 0) ? "money" : "calls";
  const heightOf = ({ totals }: UseLine): number =>
    by === "money" ? Number(totals.money[0]?.amount ?? 0) : totals.calls;
  const bars: DaysShown["bars"] = over.map((date) => {
    const that = lines.filter((one) => one.day === date);
    return {
      value: that.reduce((height, one) => height + heightOf(one), 0),
      says: [
        day(date),
        ...(that.length === 0
          ? [called(": "), said("screen.ai.no-use")]
          : that.map(({ use, totals }, index) => [
              called(index === 0 ? ": " : "; "),
              said(codeWord("ai-accounts", use satisfies CodeIn<"ai-accounts">)),
              space,
              totalsSaid(totals, known.language),
            ])),
      ],
    };
  });
  return days({ label: label[by], bars, from: day(from), until: day(until) });
}

/** What work would take, before it is begun: its money where that can be told, and its calls; or that there is no
 *  estimate yet. */
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
export const estimateShown = (estimate: Estimate, language: string): View =>
  estimate.known
    ? line(
        ...estimate.money.map((span) => called(moneySpan(span, language))),
        estimate.callsWithoutMoney.high === 0
          ? null
          : said(estimate.money.length === 0 ? "screen.ai.no-money" : "screen.ai.estimate-part-no-money"),
        callsBetween(estimate.calls),
        said(codeWord("ai-catalog", estimate.from)),
      )
    : undetermined(said("screen.ai.no-estimate"));
/** A range of calls. */
export const callsBetween = ({ low, high }: Span): View =>
  said(
    low === high
      ? { key: "screen.ai.amount-calls", values: { amount: low } }
      : { key: "screen.ai.calls-between", values: { low, high } },
  );

// ---- fields that begin with what is recorded ----

/** How often each form of a page was saved, each by a name of its own in the page's memory: two acts may be under way at
 *  once, and what one remembers as it is answered would else take away what the other did. */
export type Saved = { readonly [form: `saved-${string}`]: number };
/** Names the fields of a form by what is recorded and by how often its reader saved it there. */
export type Fields = {
  /** What to add to a field's name, so that it begins anew once what it begins with was changed, by anybody, or its
   *  words were taken. A field keeps what it began with for as long as its name stands. */
  readonly mark: (form: string, held?: JsonValue) => string;
  /** That a form was saved. */
  readonly saved: (form: string) => void;
};
export const fieldsOf = ({
  memory,
  remember,
}: {
  readonly memory: Saved;
  readonly remember: (some: Saved) => void;
}): Fields => {
  const times = (form: string): number => memory[`saved-${form}`] ?? 0;
  return {
    // A field's name is part of an element's id, in which no space may stand.
    mark: (form, held = null) => `${times(form)}-${JSON.stringify(held).replaceAll(" ", "\\u0020")}`,
    saved: (form) => remember({ [`saved-${form}`]: times(form) + 1 }),
  };
};

// ---- days ----

const DAY = 86_400_000;
/** The calendar day an instant falls on in a zone. */
export const dayIn = (instant: number, zone: string): string => {
  const { year, month, day } = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" })
      .formatToParts(instant)
      .map(({ type, value }) => [type, value]),
  );
  return `${year}-${month}-${day}`;
};
/** The day so many days after a day, or before it. */
export const daysAfter = (date: string, by: number): string =>
  new Date(Date.parse(`${date}T00:00:00Z`) + by * DAY).toISOString().slice(0, 10);

// ---- a key, given to the program that keeps it ----

/** What is told before a key is given to the keyholder, in its own order, each by its code. */
export const KEYHOLDER_LIMITS = [
  "written-by-civicsmith",
  "replaceable-by-hosting-account",
] as const satisfies readonly KeyholderLimit[];
type Untold = Exclude<KeyholderLimit, (typeof KEYHOLDER_LIMITS)[number]>;
/** Those limits in words. A limit left out of the list above doesn't compile here. */
export const limitsTold = (told: readonly (KeyholderLimit & ([Untold] extends [never] ? unknown : never))[]): View =>
  list(told.map((limit) => said(codeWord("keyholder", limit))));

/** The field in which a key is typed, which the browser sends straight to where the form says, and until when it can. */
// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
export const keyGiven = ({ form, lapses }: { readonly form: GiveForm; readonly lapses: string }, label: Phrase): View =>
  layout(
    "stack",
    handOver({ to: form, label, help: "screen.ai.key-goes", sends: "screen.ai.key-send" }),
    layout("small", said("screen.ai.key-until"), space, moment(lapses)),
  );
