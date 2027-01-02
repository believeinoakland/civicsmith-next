// The limits on accounts, set by whoever owns them, and what the accounts' use came to: by day, member, type and AI.

import { type CodeIn, codeWord } from "@civicsmith/edge-words";
import type { AccountLimit, AiAccount, Amount, LimitStanding, RemovedAccount } from "@civicsmith/slice-ai-accounts";
import type { UseLine } from "@civicsmith/slice-ai-use";
import {
  type Ask,
  act,
  called,
  day,
  each,
  field,
  form,
  type Given,
  layout,
  look,
  type Missing,
  meter,
  type Phrase,
  press,
  type Reading,
  said,
  state,
  strong,
  subsection,
  table,
  together,
  type View,
  type ViewPart,
} from "@civicsmith/ui-shell";
import { type Answer, OPS } from "./ops.ts";
import {
  aiNamed,
  amountOf,
  dayIn,
  daysAfter,
  type Known,
  limitNamed,
  limitUse,
  listing,
  memberNamed,
  moneyOf,
  planOf,
  sentences,
  sizeOf,
  space,
  totalsSaid,
  unstatedOf,
  useByDay,
} from "./parts.ts";

/** Which account is looked at, `null` for the first; how many times thirty days back; and whether every line is shown. */
export type Looked = { readonly account: string | null; readonly back: number; readonly all: boolean };
export const LOOKED: Looked = { account: null, back: 0, all: false };

type UsedRead = Answer<"aiUse"> | Answer<"aiLooksCost">;
/** Whose accounts were asked for, and the use of the one that is looked at, where there is one. */
export type Used = {
  readonly given: unknown;
  /** Its use in the days looked at, and then what looking through limited documents took of it in a month. */
  readonly each: readonly Reading<UsedRead>[];
};

type Listed = Pick<AiAccount, "account" | "name">;
/** The accounts whose use can be looked at: those whoever asks may set, in their order, and then those removed. */
// canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
export const lookable = ({
  accounts,
  order,
  removed,
}: Pick<Answer<"ownersAi">, "accounts" | "order" | "removed">): readonly Listed[] => [
  ...order.accounts.flatMap((id) => accounts.filter((one) => one.account === id && "connection" in one)),
  ...(removed ?? []),
];
const lookedAt = (all: readonly Listed[], { account }: Looked): Listed | null =>
  all.find((one) => one.account === account) ?? all[0] ?? null;

/** Whose AI a page is about: the team's, or a project's. */
export type PageOf = { readonly kind: "team" } | { readonly kind: "project"; readonly project: string };

/** How many days are shown at once. */
const SHOWN = 30;
/** The thirty days looked at and a day beyond on either side, since which day it is turns on the team's zone. */
export function spanOf(
  { back }: Pick<Looked, "back">,
  now: () => number,
): { readonly from: string; readonly to: string } {
  const today = dayIn(now(), "UTC");
  return { from: daysAfter(today, -SHOWN * (back + 1)), to: daysAfter(today, 1 - SHOWN * back) };
}
/** Asks for the use of the account looked at, among those that what is asked first holds. */
export const askUsedOf = <T>(
  first: Ask<T>,
  among: (answer: T) => readonly Listed[],
  looked: Looked,
  now: () => number,
): Ask<Used> =>
  each(first, (answer): readonly Ask<UsedRead>[] => {
    const one = lookedAt(among(answer), looked);
    return one === null
      ? []
      : [
          look(OPS.aiUse, { of: { kind: "account", account: one.account }, ...spanOf(looked, now) }),
          look(OPS.aiLooksCost, { account: one.account, back: looked.back }),
        ];
  });
export const askUsed = (of: PageOf, looked: Looked, now: () => number): Ask<Used> =>
  askUsedOf(look(OPS.ownersAi, { of }), lookable, looked, now);

// ---- limits ----

const bare = ({ covers, counts, per, amount, does }: AccountLimit): AccountLimit => ({
  covers,
  counts,
  per,
  amount,
  does,
});
const unitOf = (amount: Amount): string => (amount.in === "money" ? `money ${amount.most.currency}` : amount.in);
/** Whether two limits are of the same thing, so that one takes the other's place. */
const alike = (one: AccountLimit, other: AccountLimit): boolean =>
  one.covers === other.covers &&
  one.counts === other.counts &&
  one.per === other.per &&
  one.does === other.does &&
  unitOf(one.amount) === unitOf(other.amount);
/** Whether nobody but its owner uses an account, so that there is nobody else to count. */
const isOneMembers = ({ owner, lentTo }: AiAccount): boolean => owner.kind === "member" && lentTo.length === 0;
/** An account's limits but for one. */
const limitsWithout = ({ limits }: AiAccount, without: AccountLimit): readonly AccountLimit[] =>
  limits.filter((one) => !alike(one, without)).map(bare);
/** An account's limits with one that is set, in the place of what it has of that kind. Where its owner alone uses it, one
 *  set earlier for each member by themselves is of the same kind as one for all together. */
export const limitsWith = (account: AiAccount, limit: AccountLimit): readonly AccountLimit[] => [
  ...account.limits
    .filter((one) => !alike(isOneMembers(account) ? { ...one, counts: limit.counts } : one, limit))
    .map(bare),
  limit,
];

type Row = { readonly account: AiAccount; readonly limit: LimitStanding };
const keyOf = ({ covers, counts, per, amount, does }: AccountLimit): string =>
  [covers, counts, per, unitOf(amount), does].join(" ");

/** What is used of a limit, where the limit itself stands beside it: whose use that is, where each member's counts
 *  apart, and what it leaves out. */
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
function usedOf(limit: LimitStanding, language: string): View {
  const used = amountOf(limit.used, language);
  const unstated = unstatedOf(limit, language);
  return together(
    said(limit.counts === "each_member" ? { key: "screen.ai.used-most-of-one", values: { used } } : used),
    unstated === null ? null : [space, layout("small", unstated)],
  );
}

/** Every limit there is on these accounts, a row each, with what each member has used beneath it. */
// canon:59mdhw — Every account's owner can set usage limits on it, and they bind that account only
function limitTable(accounts: readonly AiAccount[], { language }: Known): View {
  const rows = accounts.flatMap((account): readonly Row[] => account.limits.map((limit) => ({ account, limit })));
  if (rows.length === 0) return layout("note", said("screen.ai.no-limits"));
  return table<Row>({
    name: "limits",
    rows,
    key: ({ account, limit }) => `${account.account} ${keyOf(limit)}`,
    columns: [
      { heading: "screen.ai.account", cell: ({ account }) => called(account.name) },
      { heading: "screen.ai.limit-on", cell: ({ limit }) => limitNamed(limit) },
      { heading: "screen.ai.limit-most", cell: ({ limit }) => said(amountOf(limit.amount, language)), figures: true },
      { heading: "screen.ai.limit-used", cell: ({ limit }) => usedOf(limit, language), figures: true },
    ],
    panel: ({ account, limit }) =>
      layout(
        "stack",
        limitUse(limit, language),
        ...(limit.byMember ?? []).map(({ member, used }) =>
          meter({
            says: [
              memberNamed(member),
              called(": "),
              strong(
                said({
                  key: "screen.ai.used-of",
                  values: { used: amountOf(used, language), limit: amountOf(limit.amount, language) },
                }),
              ),
            ],
            used: sizeOf(used),
            limit: sizeOf(limit.amount),
            small: true,
          }),
        ),
        layout(
          "acts",
          act(OPS.setLimits, {
            key: keyOf(limit),
            label: "screen.ai.limit-remove",
            reason: "none",
            args: () => ({ account: account.account, limits: limitsWithout(account, limit) }),
          }),
        ),
      ),
  });
}

/** The currencies an account's use is told in: those of its limits, of its free amount and of its plan's prices. */
function currenciesOf({ limits, free, plan }: AiAccount, known: Known): readonly string[] {
  const priced = (known.catalog?.entries ?? []).flatMap(({ ai }) => {
    const prices =
      "address" in ai ? (ai.plan === plan ? ai.prices : null) : ai.plans.find((one) => one.plan === plan)?.prices;
    return prices?.known ? prices.value.map(({ price }) => price.currency) : [];
  });
  const freeEachDay = planOf(known, plan)?.freeEachDay;
  return [
    ...new Set([
      ...limits.flatMap(({ amount }) => (amount.in === "money" ? [amount.most.currency] : [])),
      ...(free === null ? [] : [free.most.currency]),
      ...(freeEachDay?.known ? [freeEachDay.value.currency] : []),
      ...priced,
    ]),
  ];
}
const currencyNamed = (currency: string, language: string): string =>
  new Intl.DisplayNames(language, { type: "currency", fallback: "code" }).of(currency) ?? currency;

const missing = (what: Phrase): Missing => ({ missing: what });
/** A plain decimal above nothing, as an amount of money is given. */
const DECIMAL = /^(?=.*[1-9])\d+(\.\d+)?$/;
const WHOLE = /^[1-9]\d*$/;

/** The fields in which an amount of an account's use is given, for a day or a month, and what they come to. `at` names
 *  each field. */
export function amountAsked(at: (part: string) => string, account: AiAccount, known: Known) {
  return {
    unit: field({
      name: at("unit"),
      label: "screen.ai.limit-unit",
      takes: {
        one: [
          ...currenciesOf(account, known).map((currency) => ({
            value: `money ${currency}`,
            words: called(currencyNamed(currency, known.language)),
          })),
          ...(["tokens", "calls"] as const).map((value) => ({ value, words: said(codeWord("ai-accounts", value)) })),
        ],
      },
      choices: "menu",
    }),
    per: field({
      name: at("per"),
      label: "screen.ai.limit-per",
      takes: {
        one: (["day", "month"] as const).map((value) => ({
          value,
          words: said(codeWord("ai-accounts.account-limit.per", value)),
        })),
      },
      choices: "plain",
    }),
    most: field({ name: at("amount"), label: "screen.ai.limit-most", takes: "line", most: 20 }),
    perGiven: (given: Given) => given.chosen(at("per")) as AccountLimit["per"] | null,
    given(given: Given): Amount | Missing {
      const [unit, typed] = [given.chosen(at("unit")), given.typed(at("amount")).trim()];
      if (unit === null) return missing("screen.ai.limit-unit-needed");
      if (unit === "tokens" || unit === "calls")
        return WHOLE.test(typed) ? { in: unit, most: Number(typed) } : missing("screen.ai.limit-whole-needed");
      return DECIMAL.test(typed)
        ? { in: "money", most: { amount: typed, currency: unit.slice("money ".length) } }
        : missing("screen.ai.limit-amount-needed");
    },
  };
}

/** One more limit on an account, or another amount for one it has. */
// canon:59mdhw — Every account's owner can set usage limits on it, and they bind that account only
function limitForm(account: AiAccount, known: Known): View {
  const at = (part: string): string => `limit-${part}-${account.account}`;
  const asked = amountAsked(at, account, known);
  const covers = ["all", ...Object.keys(account.uses), "explore"] as AccountLimit["covers"][];
  const words = (value: CodeIn<"ai-accounts">, means?: Phrase) => ({
    value,
    words: said(codeWord("ai-accounts", value)),
    ...(means === undefined ? {} : { means }),
  });
  const isAlone = isOneMembers(account);
  const args = (given: Given) => {
    const counted = isAlone ? "everyone" : given.chosen(at("counts"));
    const [on, counts, does] = [given.chosen(at("covers")), counted, given.chosen(at("does"))] as [
      AccountLimit["covers"] | null,
      AccountLimit["counts"] | null,
      AccountLimit["does"] | null,
    ];
    const per = asked.perGiven(given);
    if (on === null) return missing("screen.ai.limit-covers-needed");
    if (counts === null) return missing("screen.ai.limit-counts-needed");
    if (per === null) return missing("screen.ai.limit-per-needed");
    if (does === null) return missing("screen.ai.limit-does-needed");
    if (on === "limited_look" && counts === "each_member") return missing("screen.ai.limit-looks-everyone");
    const amount = asked.given(given);
    if ("missing" in amount) return amount;
    const limit = { covers: on, counts, per, amount, does };
    return { account: account.account, limits: limitsWith(account, limit) };
  };
  return form(
    layout(
      "columns",
      layout(
        "stack",
        field({
          name: at("covers"),
          label: "screen.ai.limit-covers",
          takes: { one: covers.map((value) => words(value)) },
          choices: "menu",
        }),
        isAlone
          ? null
          : field({
              name: at("counts"),
              label: "screen.ai.limit-counts",
              takes: { one: [words("everyone"), words("each_member")] },
              choices: "plain",
            }),
      ),
      layout("stack", asked.unit, asked.per),
    ),
    asked.most,
    field({
      name: at("does"),
      label: "screen.ai.limit-does",
      takes: { one: [words("stop", "screen.ai.limit-stops"), words("alert", "screen.ai.limit-alerts")] },
      choices: "plain",
    }),
    layout("small", said("screen.ai.limit-same")),
    layout("acts", act(OPS.setLimits, { label: "screen.ai.limit-set", tone: "primary", reason: "none", args })),
  );
}

// ---- use ----

/** The thirty days looked at, the last of them today, or the day after where the team's own day has begun already. */
function daysOf(lines: readonly UseLine[], { back }: Looked, zone: string | null, now: number): readonly string[] {
  const today = dayIn(now, zone ?? "UTC");
  const last = back === 0 ? lines.reduce((latest, one) => (one.day > latest ? one.day : latest), today) : today;
  return Array.from({ length: SHOWN }, (_, at) => daysAfter(last, at + 1 - SHOWN * (back + 1)));
}

/** How many lines of use are shown at first. */
const LINES = 8;
/** What use came to in the days looked at, each line as it was answered: one account's, or, where `accountNamed` is given,
 *  one member's on every account. */
// canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
function lineTable(
  lines: readonly UseLine[],
  looked: Looked,
  look: (some: Partial<Looked>) => void,
  known: Known,
  accountNamed: UseSaid["accountNamed"],
): View {
  const newest = [...lines].sort((one, other) => other.day.localeCompare(one.day));
  return layout(
    "stack",
    newest.length === 0
      ? layout("note", said(accountNamed === undefined ? "screen.ai.use-none" : "screen.ai.use-none-yours"))
      : table<UseLine>({
          name: accountNamed === undefined ? "use" : "use-yours",
          rows: looked.all ? newest : newest.slice(0, LINES),
          key: (one) => [one.day, one.account, one.member, one.use, one.ai].join(" "),
          columns: [
            { heading: "screen.ai.use-day", cell: (one) => day(one.day), sortedBy: (one) => one.day },
            accountNamed === undefined
              ? {
                  heading: "screen.ai.use-member",
                  cell: ({ member }) => (member === null ? said("screen.ai.use-nobody") : memberNamed(member)),
                  sortedBy: ({ member }) => member ?? "",
                }
              : {
                  heading: "screen.ai.account",
                  cell: ({ account }) => accountNamed(account),
                  sortedBy: ({ account }) => account,
                },
            {
              heading: "screen.ai.use-type",
              cell: ({ use }) => said(codeWord("ai-accounts", use)),
              sortedBy: ({ use }) => use,
            },
            { heading: "screen.ai.use-ai", cell: ({ ai }) => called(aiNamed(known, ai)), sortedBy: ({ ai }) => ai },
            { heading: "screen.ai.use-came-to", cell: ({ totals }) => totalsSaid(totals, known.language) },
          ],
        }),
    looked.all || newest.length <= LINES
      ? null
      : layout(
          "acts",
          press({
            label: "screen.ai.use-all",
            means: "screen.ai.use-all-means",
            tone: "quiet",
            does: () => look({ all: true }),
          }),
        ),
  );
}

/** What is said of use beside its lines. */
type UseSaid = {
  /** What tells its buttons from another part's. */
  readonly key: string;
  /** The limits shown beside it. */
  readonly limits: readonly LimitStanding[];
  /** Names an account, where the lines are one member's own on every account; left out where they are one account's. */
  readonly accountNamed?: (account: string) => View;
};
type UseShown = {
  readonly used: Reading<Used>;
  readonly zone: Reading<Answer<"teamZone">>;
  readonly looked: Looked;
  readonly look: (some: Partial<Looked>) => void;
  readonly now: () => number;
};
const BARS = { money: "screen.ai.use-bars-money", calls: "screen.ai.use-bars-calls" } as const;

/** The use of the account looked at, and what looking through limited documents took of it. */
const useOf = (one: Listed, limits: readonly LimitStanding[], shown: UseShown, known: Known): ViewPart =>
  state(shown.used, ({ each }) => {
    const [read, looks] = each as readonly [Reading<Answer<"aiUse">>?, Reading<Answer<"aiLooksCost">>?];
    return together(
      read === undefined ? null : useLooked(read, { key: one.account, limits }, shown, known),
      looks === undefined ? null : state(looks, (cost) => looksCost(cost, known.language)),
    );
  });
/** What an AI's looking by itself through documents limited to some projects took in a month, the one that runs as it
 *  stands: one sum, with nobody's name. */
// canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
function looksCost({ month, money, tokens, whole }: Answer<"aiLooksCost">, language: string): View {
  const took = [
    ...money.map((one) => called(moneyOf(one, language))),
    ...(tokens === null ? [] : [said(amountOf({ in: "tokens", most: tokens }, language))]),
  ];
  return subsection(
    "screen.ai.looks",
    sentences(
      together(
        said("screen.ai.looks-came-to"),
        space,
        day(month),
        called(": "),
        strong(took.length === 0 ? said("screen.ai.looks-nothing") : listing(...took)),
        called("."),
      ),
      whole ? null : said("screen.ai.looks-part"),
    ),
    layout("small", said("screen.ai.looks-one-sum")),
  );
}
/** Use in the thirty days looked at: every line of it, beside its days as bars and limits as meters. */
// canon:rv0aqz — What reads at a glance on a dashboard
export function useLooked(
  read: Reading<Answer<"aiUse">>,
  { key, limits, accountNamed }: UseSaid,
  { zone, looked, look, now }: Omit<UseShown, "used">,
  known: Known,
): View {
  return state(read, (all) => {
    const over = daysOf(all, looked, zone.is === "read" ? zone.value.zone : null, now());
    const lines = all.filter((line) => over.includes(line.day));
    return layout(
      "stack",
      layout(
        "usage",
        lineTable(lines, looked, look, known, accountNamed),
        layout(
          "stack",
          useByDay(BARS, lines, over, known),
          ...(looked.back === 0 ? limits.map((limit) => limitUse(limit, known.language)) : []),
        ),
      ),
      layout(
        "acts",
        press({
          label: "screen.ai.use-before",
          means: "screen.ai.use-before-means",
          tone: "quiet",
          key,
          does: () => look({ back: looked.back + 1, all: false }),
        }),
        looked.back === 0
          ? null
          : press({
              label: "screen.ai.use-after",
              means: "screen.ai.use-after-means",
              tone: "quiet",
              key,
              does: () => look({ back: looked.back - 1, all: false }),
            }),
      ),
    );
  });
}

// ---- the part ----

/** The limits on the accounts that whoever reads may set, setting one, and what one of the accounts was used for. */
// canon:59mdhw — Every account's owner can set usage limits on it, and they bind that account only
// canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
export function limitsPart(
  accounts: readonly AiAccount[],
  removed: readonly RemovedAccount[],
  shown: UseShown,
  known: Known,
): View {
  const all: readonly Listed[] = [...accounts, ...removed];
  const one = lookedAt(all, shown.looked);
  const held = accounts.find(({ account }) => account === one?.account) ?? null;
  return layout(
    "stack",
    limitTable(accounts, known),
    one === null || all.length === 1
      ? null
      : field({
          name: "looked-at",
          label: "screen.ai.look-at",
          takes: { one: all.map(({ account, name }) => ({ value: account, words: called(name) })) },
          choices: "menu",
          atOnce: { stands: one.account, choose: (account) => shown.look({ ...LOOKED, account }) },
        }),
    held === null
      ? null
      : subsection({ key: "screen.ai.limit-for", values: { name: held.name } }, limitForm(held, known)),
    one === null
      ? null
      : subsection(
          { key: "screen.ai.use-of", values: { name: one.name } },
          useOf(one, held?.limits ?? [], shown, known),
        ),
  );
}
