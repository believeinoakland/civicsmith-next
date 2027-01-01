// What was committed on a contract set against what was paid, and its other amounts compared: what each check shows, or
// what it waits for; and what the member chooses for the sums of one check, which holds for that answer alone.

import { codeWord, type WordKey } from "@civicsmith/edge-words";
import type { StatedFiscalYear } from "@civicsmith/kernel-instance";
import type { AmountCheck, SumChosenAsked, SumsCompared, WaitsOn } from "@civicsmith/substrate-money-sums";
import {
  called,
  facts,
  field,
  fold,
  identifier,
  layout,
  link,
  list,
  paragraph,
  press,
  type Reading,
  row,
  said,
  state,
  strong,
  subsection,
  together,
  undetermined,
  type View,
  type ViewPart,
  withIcon,
} from "@civicsmith/ui-shell";
import { overSaid } from "./calculation-figures.ts";
import {
  amountDoubt,
  amountOf,
  type Called,
  type ChecksAt,
  type ChecksRead,
  checkKey,
  countedDoubt,
  doubtsOf,
  type MoneyView,
} from "./money-page.ts";
import { STANDINGS, standingBrief } from "./money-standing.ts";
import { figureNamed, figureParts, oneOrTwo, orderSaid, periodBrief, sourceOf, TAKEN_MOST } from "./money-states.ts";
import { atTimes, dateShown, figureText, gapless, inLine, menuAtOnce, moneyAt, note, removedSaid } from "./parts.ts";

/** How far something was looked for. */
export const LEVELS = {
  meaning: "screen.money.level-meaning",
  content: "screen.money.level-content",
  documents: "screen.money.level-documents",
  internet: "screen.money.level-internet",
} as const satisfies Readonly<Record<string, WordKey>>;
const COUNT = {
  partial: "screen.money.count-partial",
  preliminary: "screen.money.count-preliminary",
  final: "screen.money.count-final",
  amended: "screen.money.count-amended",
} as const satisfies Readonly<Record<(typeof STANDINGS)[number], WordKey>>;
const NOTHING: SumChosenAsked = { states: null, facts: [], resolution: null };

/** What was chosen for a check, with how its figures were counted. */
// canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
function countedSo({ chosen: { states, facts: apart, resolution } }: AmountCheck): View {
  const which = [
    states === null
      ? null
      : states.by === "latest"
        ? said(codeWord("calc", "latest"))
        : said(codeWord("calc.standing", states.standing)),
    apart.length === 0 ? null : said({ key: "screen.money.counted-apart", values: { count: apart.length } }),
  ].filter((one) => one !== null);
  return facts([
    ["screen.money.counted-which", which.length === 0 ? said("screen.money.counted-unchosen") : inLine(...which)],
    [
      "screen.money.counted-over",
      resolution.by === "natural"
        ? said(codeWord("calc", "natural"))
        : inLine(overSaid(resolution.over), said(codeWord("calc", resolution.by))),
    ],
  ]);
}

/** A choice for the sums of one check, where it is drawn (`at`, which tells its buttons from another's). */
type Choosing = {
  readonly at: string;
  readonly known: Called;
  readonly chosen: SumChosenAsked;
  readonly choose: (chosen: SumChosenAsked) => void;
};
/** What a member says or chooses before the sums can be told, all that is waited for shown and nothing leading. */
// canon:dk2vmd — Where sources differ and the member hasn't chosen, a list leads with the latest, and a calculation shows them all and waits
function waiting(waits: readonly WaitsOn[], { at, known, chosen, choose }: Choosing): readonly ViewPart[] {
  const states = waits.flatMap((one) => ("states" in one ? one.states : []));
  const standings = STANDINGS.filter((one) => states.some(({ standing }) => standing.standing === one));
  /** One rule for every figure that has several states: what was chosen for these by itself gives way to it. */
  const chooseAll = (by: NonNullable<SumChosenAsked["states"]>): void =>
    choose({ ...chosen, states: by, facts: chosen.facts.filter((id) => !states.some(({ fact }) => fact === id)) });
  return [
    ...waits.map((one): ViewPart => {
      if (one.why === "period_asked_unread") return undetermined(said(codeWord("money-sums", one.why)));
      if (one.why === "one_or_two_unsaid") {
        // More than one act takes are said of on their own pages, some at a time.
        const isMany = one.facts.length > TAKEN_MOST;
        return subsection(
          "screen.money.wait-one-or-two",
          layout(
            "sheet",
            ...one.facts.map((id) =>
              row({ key: `${at}-unsaid-${id}`, mark: withIcon("money"), ...figureParts(known, id) }),
            ),
          ),
          note(one.facts.length > 2 ? "screen.money.wait-some-only" : "screen.money.may-be-one-says"),
          isMany ? null : layout("acts", ...oneOrTwo(`${at}-waits`, one.facts)),
        );
      }
      return subsection(
        "screen.money.wait-choose",
        note(codeWord("calc", one.why)),
        layout(
          "sheet",
          ...one.states.map((of) => {
            const { fact, figure, standing } = of;
            return row({
              key: `${at}-${fact}`,
              mark: withIcon("money"),
              words: strong(link(moneyAt(fact), called(amountOf({ figure })))),
              beneath: [standingBrief(standing), sourceOf(known, fact), orderSaid(of, one.states), amountDoubt(of)],
              end: press({
                key: "count",
                label: "screen.money.count-this",
                means: "screen.money.count-means",
                does: () =>
                  choose({
                    ...chosen,
                    facts: [...chosen.facts.filter((id) => !one.states.some((other) => other.fact === id)), fact],
                  }),
              }),
            });
          }),
        ),
      );
    }),
    states.length === 0
      ? null
      : layout(
          "acts",
          press({
            key: `${at}-count-latest`,
            label: "screen.money.count-latest",
            means: "screen.money.count-latest-means",
            does: () => chooseAll({ by: "latest" }),
          }),
          ...standings.map((standing) =>
            press({
              key: `${at}-count-${standing}`,
              label: COUNT[standing],
              means: "screen.money.count-standing-means",
              does: () => chooseAll({ by: "standing", standing }),
            }),
          ),
        ),
  ];
}

const NOTHING_TO_ADD: ReadonlySet<Extract<AmountCheck, { readonly undetermined: string }>["undetermined"]> = new Set([
  "no_threshold_stated",
  "no_paid_held",
  "no_committed_held",
  "no_signed_held",
  "no_award_held",
  "no_change_order_held",
  "nothing_counts",
]);
const [NATURAL, FISCAL, NAMED] = ["natural", "fiscal_year", "named"] as const;
/** The periods a member may ask for: the first five by their length alone, a fiscal year by whose it is too, and any
 *  other by its first and last day. */
const UNITS = ["day", "week", "month", "quarter", "year", FISCAL, NAMED] as const;
type Asked = NonNullable<NonNullable<SumChosenAsked["resolution"]>["over"]>;
type Asking = {
  /** The check that the period is asked for (`checkKey`), and where it is drawn. */
  readonly key: string;
  readonly at: string;
  readonly isMissing: boolean;
  readonly ask: (over: Asked | null) => void;
};

/** Asking for the period that the sums of a check are over: at once by its length, or by what else tells which it is. */
// canon:nszpfm — A member says over which period and in which way figures are combined, and the system may only suggest one
function overAsked(
  view: MoneyView,
  key: string,
  at: string,
  chosen: SumChosenAsked | undefined,
  choose: (chosen: SumChosenAsked) => void,
): View {
  const { memory, remember } = view;
  const naming = memory.naming?.key === key ? memory.naming : null;
  const resolution = chosen?.resolution ?? null;
  const ask = (over: Asked | null): void =>
    choose({ ...(chosen ?? NOTHING), resolution: over === null ? null : { by: "asked", over } });
  // What was asked for keeps its form, so that a day or a body mistyped can be written again.
  const stands = naming?.unit ?? (resolution?.by === "asked" ? (resolution.over?.unit ?? "") : "");
  const asking = { key, at, isMissing: naming?.isMissing ?? false, ask };
  return fold(
    `over-${at}`,
    "screen.money.over",
    together(
      menuAtOnce(
        `over-${key}`,
        "screen.money.over-which",
        [
          { value: NATURAL, words: said(codeWord("calc", NATURAL)) },
          ...UNITS.map((unit) => ({ value: unit, words: said(codeWord("civil-time.period-unit", unit)) })),
        ],
        stands,
        (unit) =>
          unit === FISCAL || unit === NAMED
            ? remember({ naming: { key, unit, isMissing: false } })
            : ask(unit === NATURAL ? null : { unit }),
        "screen.money.over-help",
      ),
      stands === NAMED ? twoDays(view, asking) : stands === FISCAL ? fiscalYear(view, asking) : null,
    ),
  );
}

/** Takes the period that was written, for this answer alone. */
const accept = (key: string, does: (given: { readonly typed: (name: string) => string }) => void): View =>
  layout("acts", press({ key, label: "screen.money.suggested-accept", means: "screen.money.count-means", does }));

/** A period by its first and last day. */
function twoDays({ remember }: MoneyView, { key, at, isMissing, ask }: Asking): View {
  const [from, to] = [`over-from-${key}`, `over-to-${key}`];
  return together(
    field({ name: from, label: "screen.money.period-from", takes: "day" }),
    field({ name: to, label: "screen.money.period-to", takes: "day" }),
    isMissing ? note("screen.money.over-needed") : null,
    accept(`${at}-over`, ({ typed }) => {
      const [start, end] = [typed(from), typed(to)];
      if (start === "" || end === "") remember({ naming: { key, unit: NAMED, isMissing: true } });
      else ask({ unit: NAMED, start, end });
    }),
  );
}

/** A fiscal year: that of a body, or the one every body there has; or, where the team stated one of its own, which no
 *  body's name asks for, one year of that by its two days. */
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
function fiscalYear({ readings, remember }: MoneyView, { key, at, isMissing, ask }: Asking): View {
  const [body, year] = [`over-body-${key}`, `over-year-${key}`];
  return together(
    field({
      name: body,
      label: "screen.calculation.over-body",
      help: "screen.calculation.over-body-help",
      takes: "line",
    }),
    accept(`${at}-over`, ({ typed }) => ask({ unit: FISCAL, body: typed(body).trim() || "*" })),
    state(atTimes(readings["team-year"]) ?? { is: "waiting" }, ({ fiscalYear: stated }) =>
      stated === null
        ? null
        : subsection(
            "screen.money.over-own",
            paragraph(identifier(stated.start), called(" · "), said(codeWord("instance", stated.namedBy))),
            field({ name: year, label: "screen.money.over-own-year", takes: "line", most: 4 }),
            isMissing ? note("screen.money.over-own-needed") : null,
            accept(`${at}-over-own`, ({ typed }) => {
              const which = typed(year).trim();
              if (/^[12]\d{3}$/.test(which)) ask({ unit: NAMED, ...yearOf(stated, Number(which)) });
              else remember({ naming: { key, unit: FISCAL, isMissing: true } });
            }),
          ),
    ),
  );
}

const DAY = 86_400_000;
/** The first and last day of the team's fiscal year of that name. One that begins on February 29 begins on the 28th in a
 *  year without it. */
// canon:xsghym — A team's fiscal year is read from its jurisdiction profile, and a team's own statement of it is kept beside its time zone
function yearOf({ start, namedBy }: StatedFiscalYear, year: number): { readonly start: string; readonly end: string } {
  const lastOfFebruary = (of: number): number => new Date(Date.UTC(of, 2, 0)).getUTCDate();
  const begins = (of: number): string => `${of}-${start === "02-29" ? `02-${lastOfFebruary(of)}` : start}`;
  // A year that begins on January 1 ends in the calendar year it begins in.
  const first = namedBy === "start" || start === "01-01" ? year : year - 1;
  return { start: begins(first), end: new Date(Date.parse(begins(first + 1)) - DAY).toISOString().slice(0, 10) };
}

/** What each check sets side by side, and what is said where the one is more or less than the other. */
const SUMS = {
  committed_against_paid: {
    first: "screen.money.check-paid",
    against: "screen.money.check-committed",
    higher: "screen.money.check-paid-more",
  },
  signed_against_award: {
    first: "screen.money.check-signed",
    against: "screen.money.check-awarded",
    higher: "screen.money.check-signed-more",
    lower: "screen.money.check-signed-less",
  },
  change_orders_against_award: {
    first: "screen.money.check-changes",
    against: "screen.money.check-share",
    higher: "screen.money.check-changes-more",
  },
} as const satisfies Readonly<Record<string, SumsSaid>>;
type SumsSaid = { readonly first: WordKey; readonly against: WordKey } & {
  readonly [R in SumsCompared["relation"]]?: WordKey;
};
const SAID: Readonly<Record<AmountCheck["check"], SumsSaid>> = {
  ...SUMS,
  flow_signed_against_award: SUMS.signed_against_award,
  flow_amendments_against_award: SUMS.change_orders_against_award,
};
/** The two sums of a check, each by what it is of, and how they stand to one another, as far as the team's record goes. */
// canon:183v1s — Committed against paid states what was found and at what level, and concludes nothing
// canon:9dbf4x — Setting a flow against a rule or commitment raises a question, never a violation, and never "overpaid"
function comparedSaid(
  check: AmountCheck["check"],
  { first, against, relation }: SumsCompared,
): readonly [View, ViewPart] {
  const words = SAID[check];
  const sum = (name: WordKey, figure: SumsCompared["first"]): View =>
    together(
      said(name),
      gapless,
      ("low" in figure ? figure.approximate === true : figure.precision === "approximate")
        ? together(said("screen.subject.date-about"), gapless)
        : null,
      called(figureText(figure)),
    );
  const stands = words[relation];
  return [inLine(sum(words.first, first), sum(words.against, against)), stands === undefined ? null : said(stands)];
}

/** The figures committed on the contract that go with no award of it, each by itself: two of them may be one amount, so
 *  they are never added up. */
// canon:g2kmmr — What was committed on a contract is the encumbered actual money facts concerning its award, and its change orders
function untiedSaid({ labels }: Called, untied: readonly string[]): ViewPart {
  if (untied.length === 0) return null;
  return layout(
    "stack",
    note(untied.length === 1 ? "screen.money.untied-one" : "screen.money.untied"),
    list(
      untied.map((id) => {
        const label = labels?.find((one) => one.id === id)?.label ?? null;
        return inLine(
          link(moneyAt(id), label === null ? said("screen.money.another-figure") : called(label.figure)),
          said(codeWord("money", "encumbered")),
          ...(label === null ? [] : [periodBrief(label.period), ...doubtsOf(label)]),
        );
      }),
    ),
    note("screen.money.untied-to-count"),
  );
}

/** One check, its share told as lost where the source of it is no longer held, and beneath it what it waits for, what was chosen for it and which figures it counted. */
function checkOn(
  one: AmountCheck,
  known: Called,
  at: string,
  chosen: SumChosenAsked | undefined,
  choose: (chosen: SumChosenAsked) => void,
  over: ViewPart,
  language: string,
): View {
  const isOpen = "undetermined" in one;
  const suggested = isOpen ? one.suggested : null;
  return together(
    layout(
      "sheet",
      row({
        mark: withIcon("money"),
        words: strong(said(codeWord("money-sums", one.check))),
        beneath: isOpen
          ? [
              undetermined(
                said(one.shareSourceGone ? "screen.money.share-source-gone" : codeWord("money-sums", one.undetermined)),
              ),
              said(LEVELS.meaning),
            ]
          : one.noticed === null
            ? [said("screen.money.check-nothing"), said(LEVELS.meaning)]
            : [...comparedSaid(one.check, one.compared), said(LEVELS[one.noticed.level])],
      }),
    ),
    // No sum is told of one that is open.
    isOpen ? null : countedDoubt(one.counted, known.labels),
    untiedSaid(known, one.untied ?? []),
    removedSaid(
      [
        ...one.shareRemoved,
        ...one.removed,
        ...(isOpen ? one.waitsOn : []).flatMap((waits) =>
          "states" in waits ? waits.states.flatMap(({ standingRemoved }) => standingRemoved) : [],
        ),
      ],
      language,
    ),
    ...(isOpen ? waiting(one.waitsOn, { at, known, chosen: chosen ?? NOTHING, choose }) : []),
    // canon:fg7emm — A resolution the system suggests is shown, and takes effect only when the member accepts it
    suggested === null
      ? null
      : subsection(
          "screen.money.suggested",
          note("screen.money.suggested-says"),
          layout(
            "acts",
            inLine(
              ...(suggested.over.unit === "named" ? [] : [overSaid(suggested.over)]),
              together(dateShown(suggested.start), called(" – "), dateShown(suggested.end)),
            ),
            press({
              key: `${at}-accept`,
              label: "screen.money.suggested-accept",
              means: "screen.money.count-means",
              does: () => choose({ ...(chosen ?? NOTHING), resolution: { by: "accepted", over: suggested.over } }),
            }),
          ),
        ),
    // A check that holds nothing of a side, or no share, is told no more by a period.
    isOpen && NOTHING_TO_ADD.has(one.undetermined) ? null : over,
    chosen === undefined && one.counted.length === 0 ? null : countedSo(one),
    one.leftOut.length === 0
      ? null
      : subsection(
          "screen.money.left-out",
          list(one.leftOut.map(({ fact, why }) => inLine(figureNamed(known, fact), said(codeWord("money-sums", why))))),
        ),
    one.counted.length === 0
      ? null
      : fold(
          `counted-${at}`,
          "screen.money.counted",
          list(one.counted.map((id) => figureNamed(known.labels === undefined ? {} : { labels: known.labels }, id))),
        ),
  );
}

/** What the amounts on one contract show when they are set beside each other, and how far they were looked for. What the
 *  member chose for one check is asked for by itself, and the others stay as they were. */
// canon:183v1s — Committed against paid states what was found and at what level, and concludes nothing
// canon:9dbf4x — Setting a flow against a rule or commitment raises a question, never a violation, and never "overpaid"
export const checksOn = (
  view: MoneyView,
  { contract, at }: { readonly contract: string; readonly at: ChecksAt },
  checks: Reading<ChecksRead> | undefined,
): View => {
  const { memory, remember, readings } = view;
  return state(
    checks ?? { is: "waiting" },
    ({ given, ...known }) =>
      together(
        ...given.map((plain) => {
          const { check } = plain;
          const key = checkKey(at, contract, check);
          const chosen = memory.counts[key];
          const choose = (next: SumChosenAsked): void =>
            remember({ counts: { ...memory.counts, [key]: next }, naming: null });
          const drawn = (one: AmountCheck, of: Called): View =>
            checkOn(
              one,
              of,
              `${at}-${check}`,
              chosen,
              choose,
              overAsked(view, key, `${at}-${check}`, chosen, choose),
              view.liking.language,
            );
          if (chosen === undefined) return drawn(plain, known);
          return together(
            state(atTimes(readings[`counts-${key}`]) ?? { is: "waiting" }, (came) => {
              const one = came.given.find((other) => other.check === check);
              return one === undefined ? null : drawn(one, came);
            }),
            layout(
              "acts",
              press({
                key: `${at}-${check}-uncount`,
                label: "screen.money.count-undo",
                means: "screen.money.count-undo-means",
                tone: "quiet",
                does: () =>
                  remember({
                    counts: Object.fromEntries(Object.entries(memory.counts).filter(([is]) => is !== key)),
                    naming: null,
                  }),
              }),
            ),
          );
        }),
        note("screen.money.checks-ask"),
      ),
    { none: ({ given }) => given.length === 0, empty: note("screen.money.checks-none") },
  );
};
