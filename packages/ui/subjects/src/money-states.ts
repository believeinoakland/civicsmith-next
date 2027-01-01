// The states of one figure: what several sources state of one payment, in the order of the sources' own dates; and the
// act by which a member says that figures state one payment, or that each states its own.

import { codeWord, type WordKey } from "@civicsmith/edge-words";
import type { AccountingPeriod, FactLabel, FactRead, FigureState, MoneyFact } from "@civicsmith/substrate-money";
import {
  act,
  called,
  layout,
  link,
  moment,
  paragraph,
  row,
  said,
  strong,
  subsection,
  tag,
  together,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { amountDoubt, amountOf, type Called, doubtsOf, type Known, sourceSaid } from "./money-page.ts";
import { standingBrief } from "./money-standing.ts";
import { OPS } from "./ops.ts";
import { dateShown, gapless, inLine, moneyAt, note } from "./parts.ts";

/** What is known of the other sources of a row's figure: read; or, in a list, not read yet, or not to be read now. */
export type Stands = Pick<FactRead, "states" | "mayBeOne" | "standings" | "ties" | "removed"> | "waiting" | "unread";
type WithStates = Known & Called & { readonly stands?: Stands };
const statesOf = ({ stands }: WithStates): readonly FigureState[] =>
  typeof stands === "object" ? stands.states.states : [];

/** The rows, with the states of one figure next to each other where its first one stands: the latest by the sources' own
 *  dates leads, and the others are behind it. Nothing is said to be right by it. */
// canon:dk2vmd — Where sources differ and the member hasn't chosen, a list leads with the latest, and a calculation shows them all and waits
export function statesTogether<R extends WithStates>(all: readonly R[]): readonly R[] {
  const [byId, placed] = [new Map(all.map((one) => [one.fact.id as string, one])), new Set<string>()];
  return all.flatMap((one) => {
    const ids: readonly string[] = statesOf(one).map(({ fact }) => fact);
    const own = ids.includes(one.fact.id) ? ids : [one.fact.id as string];
    return own.flatMap((id) => {
      const other = byId.get(id);
      if (other === undefined || placed.has(id)) return [];
      placed.add(id);
      return [other];
    });
  });
}

/** How a state stands to one other by their sources' own dates; which of the two is right is not said. */
// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
const beside = (one: FigureState, other: FigureState): WordKey =>
  one.laterThan.includes(other.fact)
    ? "screen.money.state-is-later"
    : other.laterThan.includes(one.fact)
      ? "screen.money.state-is-earlier"
      : "screen.money.state-order-untold";

/** How a state stands among all of its figure by their sources' own dates: the latest, or that a later one is held, or
 *  that this can't be told. */
export const orderSaid = (own: FigureState, all: readonly FigureState[]): View => {
  const others = all.filter((one) => one !== own);
  return said({
    key: others.some((one) => one.laterThan.includes(own.fact))
      ? "screen.money.state-superseded"
      : isLatest(own, all)
        ? "screen.money.state-latest"
        : "screen.money.state-untold",
    values: { count: all.length },
  });
};
const isLatest = (own: FigureState, all: readonly FigureState[]): boolean =>
  all.every((one) => one === own || own.laterThan.includes(one.fact));

/** In a list, beneath what a figure is: that other sources state it too, and whether this is the latest. */
export function stateBrief(given: WithStates): ViewPart {
  const all = statesOf(given);
  const own = all.find(({ fact }) => fact === given.fact.id);
  if (own !== undefined && all.length > 1) return orderSaid(own, all);
  return typeof given.stands === "object" && given.stands.mayBeOne.facts.length > 0
    ? said("screen.money.may-be-one-brief")
    : null;
}

/** What an act on several figures is known by: the place and the figures, so that what was written for some, and what came
 *  of it, never stands under others. */
// canon:ne7r9a — The receipt says what was written, by whom and when; a preview writes nothing
// canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
export const actKey = (place: string, facts: readonly string[]): string => [place, ...facts.toSorted()].join("-");
/** Saying whether figures state one payment, or each its own, with the reason, at a place of the screen; what governs
 *  already is left out. */
// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
export const oneOrTwo = (
  place: string,
  facts: readonly string[],
  offered: { readonly one?: boolean; readonly two?: boolean } = { one: true, two: true },
): readonly ViewPart[] =>
  ([true, false] as const).map((same) =>
    (same ? offered.one : offered.two)
      ? act(OPS.sayWhetherSame, {
          key: actKey(`${place}-${same ? "one" : "two"}`, facts),
          label:
            facts.length > 2
              ? same
                ? "screen.money.say-one-all"
                : "screen.money.say-each"
              : same
                ? "screen.money.say-one"
                : "screen.money.say-two",
          reason: "asked",
          args: ({ reason }) => ({ facts, same, reason }),
        })
      : null,
  );

type Stated = Pick<FactLabel, "kind" | "phase" | "stage" | "period"> &
  Partial<Pick<MoneyFact, "basis">> & { readonly currency: string | undefined };
const statedBy = (fact: MoneyFact): Stated => ({ ...fact, currency: fact.figure.currency });
const isOtherDay = ({ period: one }: AccountingPeriod, { period: other }: AccountingPeriod): boolean =>
  one?.precision === "day" && other?.precision === "day" && one.zone === other.zone && one.value !== other.value;
const isOtherWay = (one: Stated["basis"] = "undetermined", other: Stated["basis"] = "undetermined"): boolean =>
  one !== "undetermined" && other !== "undetermined" && one !== other;
/** Whether what two figures state alone tells that they can never be recorded as one amount (`substrate/money`): another
 *  kind, phase, stage or currency, another day of one zone, or another stated way of counting, which a label doesn't
 *  tell. */
// canon:08rvry — Reconciling answers "consistent" or names each dimension that differs, never "contradiction"
const neverAlike = (one: Stated, other: Stated): boolean =>
  (["kind", "phase", "stage", "currency"] as const).some((what) => one[what] !== other[what]) ||
  isOtherDay(one.period, other.period) ||
  isOtherWay(one.basis, other.basis);
/** Whether some figures may be one amount, as far as what they state tells. */
export const mayAllBeOne = (facts: readonly MoneyFact[]): boolean => {
  const stated = facts.map(statedBy);
  return !stated.some((one, at) => stated.slice(at + 1).some((other) => neverAlike(one, other)));
};

/** Whether a figure said to be another payment may still be one amount with this one. One whose name isn't known here may
 *  be. */
function mayBeOneWith({ fact, labels, sources }: WithStates, id: string): boolean {
  const read = sources?.[id];
  const other = read?.is === "read" ? statedBy(read.value.fact) : labels?.find((one) => one.id === id)?.label;
  return other == null || !neverAlike(statedBy(fact), other);
}

/** What opens beneath a figure of its other sources: each state of it, the latest first; what was said to be another
 *  payment; what may be the same one, and nobody has said; and who said which. */
export function statesOn(given: WithStates): ViewPart {
  const { fact, stands } = given;
  if (stands === undefined) return null;
  // canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
  if (typeof stands === "string")
    return note(stands === "waiting" ? "screen.money.states-waiting" : "screen.money.states-unread");
  const { states, others, said: acts } = stands.states;
  const own = states.find((one) => one.fact === fact.id);
  const named = (id: string): View => (id === fact.id ? said("screen.money.this-one") : figureNamed(given, id));
  const canSay = fact.withdrawn === null;
  const open = stands.mayBeOne.facts;
  const isAlone = states.every((one) => one === own);
  if (isAlone && others.length === 0 && open.length === 0 && acts.length === 0) return null;
  return together(
    isAlone
      ? null
      : subsection(
          "screen.money.states",
          layout(
            "sheet",
            ...states.map((one) =>
              row({
                key: `state-${one.fact}`,
                mark: withIcon("money"),
                words: strong(link(moneyAt(one.fact), called(amountOf(one)))),
                beneath: [
                  one === own ? tag("screen.money.this-one") : own === undefined ? null : said(beside(one, own)),
                  standingBrief(one.standing),
                  one === own ? sourceSaid(given) : sourceOf(given, one.fact),
                  amountDoubt(one),
                ],
                ...(canSay &&
                  one !== own && {
                    says: layout("acts", ...oneOrTwo("state", [fact.id, one.fact], { two: true })),
                  }),
              }),
            ),
          ),
          note(states.some((one) => isLatest(one, states)) ? "screen.money.states-says" : "screen.money.states-untold"),
        ),
    open.length === 0
      ? null
      : subsection(
          "screen.money.may-be-one",
          note("screen.money.may-be-one-says"),
          layout(
            "sheet",
            ...open.map((id) =>
              row({
                key: `open-${id}`,
                ...figureParts(given, id),
                ...(canSay && { says: layout("acts", ...oneOrTwo("open", [fact.id, id])) }),
              }),
            ),
          ),
          stands.mayBeOne.more ? note("screen.money.may-be-one-more") : null,
          // One act takes as many as the 100 that `substrate/money` names at most, this figure among them.
          !canSay || open.length < 2
            ? null
            : layout("acts", ...oneOrTwo("open-all", [fact.id, ...open.slice(0, TAKEN_MOST - 1)])),
        ),
    others.length === 0
      ? null
      : subsection(
          "screen.money.others",
          layout(
            "sheet",
            ...others.map((id) =>
              row({
                key: `other-${id}`,
                ...figureParts(given, id),
                ...(canSay &&
                  mayBeOneWith(given, id) && {
                    says: layout("acts", ...oneOrTwo("other", [fact.id, id], { one: true })),
                  }),
              }),
            ),
          ),
        ),
    acts.length === 0
      ? null
      : subsection(
          "screen.money.said-of-them",
          ...acts.map(({ facts, same, reason, by, at }) =>
            layout(
              "stack",
              paragraph(
                inLine(
                  together(said({ key: "screen.money.said-by", values: { member: by } }), gapless, moment(at)),
                  said(
                    same
                      ? codeWord("money-sums", "one")
                      : facts.length > 2
                        ? "screen.money.each-its-own"
                        : codeWord("money-sums", "two"),
                  ),
                  ...facts.map(named),
                ),
              ),
              written(reason),
            ),
          ),
        ),
  );
}
/** The most figures that one act says it of (`sayWhetherSame` of `substrate/money`). */
export const TAKEN_MOST = 100;

/** A period by its source's own name for it, or by its dates, where whose year it is isn't told. */
export const periodBrief = (period: FactLabel["period"]): View | null =>
  period.fiscal != null ? called(period.fiscal.label) : period.period === null ? null : dateShown(period.period.value);
/** A figure as a row or a line has it: by its amount, how far it had gone and its period, which lead to its own page, or as
 *  another figure where what it is called could not be read; and, beneath, how settled its source says it is, and that
 *  source. */
// canon:n8e337 — Two readings that disagree are answered with why
export function figureParts(
  known: Called,
  id: string,
): { readonly words: View; readonly beneath: readonly ViewPart[] } {
  const { labels, sources } = known;
  const one = sources?.[id];
  const fact = one?.is === "read" ? one.value.fact : null;
  const label = labels?.find((other) => other.id === id)?.label ?? null;
  const source = sourceOf(known, id);
  const shown =
    fact !== null
      ? { ...fact, figure: amountOf(fact), withdrawn: fact.withdrawn !== null }
      : label === null
        ? null
        : { ...label, standing: null };
  if (shown === null) return { words: link(moneyAt(id), said("screen.money.another-figure")), beneath: [source] };
  const { figure, kind, stage, phase, period } = shown;
  return {
    words: inLine(
      link(moneyAt(id), called(figure)),
      said(codeWord("money", kind)),
      said(codeWord("money", stage ?? phase)),
      periodBrief(period),
      shown.withdrawn ? tag("screen.money.withdrawn", { as: "attention" }) : null,
    ),
    beneath: [
      shown.standing !== null
        ? standingBrief(shown.standing)
        : label === null || label.standing === "undetermined"
          ? said("screen.money.standing-none")
          : said(codeWord("calc.standing", label.standing)),
      source,
      ...doubtsOf(shown),
    ],
  };
}
/** The same in one line. */
export function figureNamed(known: Called, id: string): View {
  const { words, beneath } = figureParts(known, id);
  return inLine(words, ...beneath);
}
/** The source of a figure that is named by its id: `null` where none was asked for, else where it was read, or that its own
 *  page tells it, or why it can't be shown now. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export function sourceOf({ sources }: Pick<Called, "sources">, id: string): ViewPart {
  if (sources === undefined) return null;
  const one = sources[id];
  if (one === undefined) return said("screen.money.source-on-page");
  if (one.is === "read") return sourceSaid(one.value);
  return said(one.is === "waiting" ? "screen.money.source-waiting" : "screen.money.source-unread");
}
