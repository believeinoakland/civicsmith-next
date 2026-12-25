// The states of one figure: what several sources state of one payment, in the order of the sources' own dates; and the
// act by which a member says that figures state one payment, or that each states its own.

import { codeWord, type WordKey } from "@civicsmith/edge-words";
import type { FactRead, FigureState } from "@civicsmith/substrate-money";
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
import type { Known } from "./money-graph.ts";
import { amountOf, type FactLabels } from "./money-page.ts";
import { standingBrief } from "./money-standing.ts";
import { OPS } from "./ops.ts";
import { dateShown, gapless, inLine, moneyAt, note } from "./parts.ts";

/** What is known of the other sources of a row's figure: read; or, in a list, not read yet, or not to be read now. */
export type Stands = Pick<FactRead, "states" | "mayBeOne" | "standings"> | "waiting" | "unread";
type WithStates = Known & { readonly stands?: Stands; readonly labels?: FactLabels };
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

/** In a list, beneath what a figure is: that other sources state it too, and whether this is the latest. */
export function stateBrief(given: WithStates): ViewPart {
  const all = statesOf(given);
  const own = all.find(({ fact }) => fact === given.fact.id);
  if (own !== undefined && all.length > 1) {
    const others = all.filter((one) => one !== own);
    return said({
      key: others.some((one) => one.laterThan.includes(own.fact))
        ? "screen.money.state-superseded"
        : others.every(({ fact }) => own.laterThan.includes(fact))
          ? "screen.money.state-latest"
          : "screen.money.state-untold",
      values: { count: all.length },
    });
  }
  return typeof given.stands === "object" && given.stands.mayBeOne.facts.length > 0
    ? said("screen.money.may-be-one-brief")
    : null;
}

/** Saying whether figures state one payment, or each its own, with the reason: `key` tells apart those of one place, and
 *  what governs already is left out. */
// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
export const oneOrTwo = (
  key: string,
  facts: readonly string[],
  offered: { readonly one?: boolean; readonly two?: boolean } = { one: true, two: true },
): readonly ViewPart[] =>
  ([true, false] as const).map((same) =>
    (same ? offered.one : offered.two)
      ? act(OPS.sayWhetherSame, {
          key: `${key}-${same ? "one" : "two"}`,
          label:
            facts.length > 2
              ? same
                ? "screen.money.say-one-all"
                : "screen.money.say-each"
              : same
                ? "screen.money.say-one"
                : "screen.money.say-two",
          args: ({ reason }) => ({ facts, same, reason }),
        })
      : null,
  );

/** What opens beneath a figure of its other sources: each state of it, the latest first; what was said to be another
 *  payment; what may be the same one, and nobody has said; and who said which. */
export function statesOn(given: WithStates): ViewPart {
  const { fact, stands, labels } = given;
  if (stands === undefined) return null;
  // canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
  if (typeof stands === "string")
    return note(stands === "waiting" ? "screen.money.states-waiting" : "screen.money.states-unread");
  const { states, others, said: acts } = stands.states;
  const own = states.find((one) => one.fact === fact.id);
  const other = (id: string): View => figureNamed(labels, id);
  const named = (id: string): View => {
    if (id === fact.id) return said("screen.money.this-one");
    const one = states.find((state) => state.fact === id);
    return one === undefined ? other(id) : link(moneyAt(id), called(amountOf(one)));
  };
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
                  standingBrief(one.standing) ?? said("screen.money.standing-none"),
                ],
                ...(canSay &&
                  one !== own && {
                    says: layout("acts", ...oneOrTwo("state", [fact.id, one.fact], { two: true })),
                  }),
              }),
            ),
          ),
          note("screen.money.states-says"),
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
                words: other(id),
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
                words: other(id),
                ...(canSay && {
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

/** A figure by its amount, how far it had gone, its period and how settled its source says it is; or as another figure,
 *  where what it is called could not be read. It leads to the figure's own page. */
export function figureNamed(labels: FactLabels | undefined, id: string): View {
  const label = labels?.find((one) => one.id === id)?.label ?? null;
  if (label === null) return link(moneyAt(id), said("screen.money.another-figure"));
  const { figure, kind, stage, phase, period, standing } = label;
  return inLine(
    link(moneyAt(id), called(figure)),
    said(codeWord("money", kind)),
    said(codeWord("money", stage ?? phase)),
    period.fiscal != null
      ? called(period.fiscal.label)
      : period.period === null
        ? null
        : dateShown(period.period.value),
    standing === "undetermined" ? null : said(codeWord("calc.standing", standing)),
  );
}
