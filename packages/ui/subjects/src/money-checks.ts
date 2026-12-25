// What was committed on a contract set against what was paid, and its other amounts compared: what each check shows, or
// what it waits for; and what the member chooses for the sums of one check, which holds for that answer alone.

import { codeWord, type WordKey } from "@civicsmith/edge-words";
import type { AmountCheck, SumChosenAsked, WaitsOn } from "@civicsmith/substrate-money-sums";
import {
  called,
  facts,
  field,
  fold,
  hint,
  layout,
  link,
  list,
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
import { amountOf, type Called, type ChecksAt, type ChecksRead, checkKey, type MoneyView } from "./money-page.ts";
import { STANDINGS, standingBrief } from "./money-standing.ts";
import { figureNamed, figureParts, oneOrTwo, orderSaid, sourceOf, TAKEN_MOST } from "./money-states.ts";
import { atTimes, dateShown, gapless, inLine, menuAtOnce, moneyAt, note } from "./parts.ts";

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

type Over = Exclude<AmountCheck["chosen"]["resolution"], { readonly by: "natural" }>["over"];
/** A period to add up over, by its length, or by its first and last day. */
const overSaid = (over: Over): View =>
  over.unit === "named"
    ? together(dateShown(over.start), called(" – "), dateShown(over.end))
    : said(codeWord("civil-time.period-unit", over.unit));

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
              beneath: [standingBrief(standing), sourceOf(known, fact), orderSaid(of, one.states)],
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
/** The periods a member may ask for by their length alone. A fiscal year is asked for by its two days, since the same words
 *  mean another year for another body. */
const UNITS = ["day", "week", "month", "quarter", "year"] as const;
const [NATURAL, NAMED] = ["natural", "named"] as const;
/** Asking for the period that the sums of a check are over: at once by its length, or by its first and last day. */
// canon:nszpfm — A member says over which period and in which way figures are combined, and the system may only suggest one
function overAsked(
  { memory, remember }: MoneyView,
  key: string,
  at: string,
  chosen: SumChosenAsked | undefined,
  choose: (chosen: SumChosenAsked) => void,
): View {
  const naming = memory.naming?.key === key ? memory.naming : null;
  const resolution = chosen?.resolution ?? null;
  const ask = (over: { readonly unit: string; readonly start?: string; readonly end?: string } | null): void =>
    choose({ ...(chosen ?? NOTHING), resolution: over === null ? null : { by: "asked", over } });
  const [from, to] = [`over-from-${key}`, `over-to-${key}`];
  return fold(
    `over-${at}`,
    "screen.money.over",
    together(
      menuAtOnce(
        `over-${key}`,
        "screen.money.over-which",
        [
          { value: NATURAL, words: said(codeWord("calc", NATURAL)) },
          ...[...UNITS, NAMED].map((unit) => ({ value: unit, words: said(codeWord("civil-time.period-unit", unit)) })),
        ],
        naming !== null ? NAMED : resolution?.by === "asked" ? (resolution.over?.unit ?? "") : "",
        (unit) =>
          unit === NAMED ? remember({ naming: { key, missing: false } }) : ask(unit === NATURAL ? null : { unit }),
        "screen.money.over-help",
      ),
      naming === null
        ? null
        : together(
            field({ name: from, label: "screen.money.period-from", takes: "day" }),
            field({ name: to, label: "screen.money.period-to", takes: "day" }),
            naming.missing ? note("screen.money.over-needed") : null,
            layout(
              "acts",
              press({
                key: `${at}-over`,
                label: "screen.money.suggested-accept",
                means: "screen.money.count-means",
                does: ({ typed }) => {
                  const [start, end] = [typed(from), typed(to)];
                  if (start === "" || end === "") remember({ naming: { key, missing: true } });
                  else ask({ unit: NAMED, start, end });
                },
              }),
            ),
          ),
    ),
  );
}

/** One check, and beneath it what it waits for, what was chosen for it and which figures it counted. */
function checkOn(
  one: AmountCheck,
  known: Called,
  at: string,
  chosen: SumChosenAsked | undefined,
  choose: (chosen: SumChosenAsked) => void,
  over: ViewPart,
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
          ? [undetermined(said(codeWord("money-sums", one.undetermined))), said(LEVELS.meaning)]
          : one.noticed === null
            ? [said("screen.money.check-nothing"), said(LEVELS.meaning)]
            : [
                hint(together(called(one.noticed.derivation), called(" · "), called(one.noticed.denominator))),
                together(called(one.noticed.derivation), gapless, called(one.noticed.denominator)),
                said(LEVELS[one.noticed.level]),
              ],
      }),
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
            checkOn(one, of, `${at}-${check}`, chosen, choose, overAsked(view, key, `${at}-${check}`, chosen, choose));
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
