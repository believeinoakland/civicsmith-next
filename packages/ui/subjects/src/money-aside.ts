// What members set aside of the figures proposed for a trail: each with why it was proposed, who set it aside, and the
// act that takes it up all the same.

import { codeWord } from "@civicsmith/edge-words";
import type { MoneyFact, SetAct } from "@civicsmith/substrate-money";
import {
  type Ask,
  act,
  called,
  explained,
  layout,
  link,
  look,
  moment,
  origin,
  type Reading,
  said,
  setAside,
  state,
  strong,
  together,
  type View,
  type ViewPart,
  written,
} from "@civicsmith/ui-shell";
import {
  type AsideRead,
  amountDoubt,
  amountOf,
  askKnown,
  type HeldProposal,
  isReadOnly,
  type Known,
  latest,
  type MoneyView,
  sourceSaid,
  unread,
} from "./money-page.ts";
import { OPS } from "./ops.ts";
import { after, atTimes, bundled, gapless, inLine, moneyAt, pager, type Turned } from "./parts.ts";

const PROPOSALS = 10;
/** The figure that one proposes for the trail. A proposed figure itself is of no trail, and none is answered of one. */
const inclusionIn = ({ proposal }: HeldProposal) => ("inclusion" in proposal ? proposal.inclusion : null);
/** A page of what was proposed for a trail and set aside, the oldest first, with each figure. */
export const askAside = (set: string, turned: Turned): Ask<AsideRead> =>
  bundled(
    look(OPS.openMoneyProposals, { request: null, aside: true, of: set, after: after(turned), limit: PROPOSALS }),
    ({ items }) =>
      Object.fromEntries(
        items.flatMap((held) => {
          const fact = inclusionIn(held)?.fact;
          return fact === undefined ? [] : [[fact, askKnown(fact)]];
        }),
      ),
  );

/** That a figure was withdrawn, by whom and why. */
export const withdrawnSaid = ({ withdrawn }: Pick<MoneyFact, "withdrawn">): ViewPart =>
  withdrawn === null
    ? null
    : together(
        said({ key: "screen.money.withdrawn-by", values: { member: withdrawn.by } }),
        gapless,
        written(withdrawn.reason),
      );

/** What a member said of a figure in the trail by an act of their own. */
const actSaid = ({ act: is, reason, by, at }: SetAct): View =>
  layout(
    "stack",
    inLine(said(codeWord("money", is)), written(reason)),
    layout("small", inLine(called(by), moment(at))),
  );

/** Those set aside, folded beneath the trail's table; `null` for none. A figure that a member put in the trail since by
 *  their own act is told as that, and can't be put in again. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export function asideOn(view: MoneyView, acts: readonly SetAct[]): View | null {
  const { readings, memory, remember } = view;
  const readOnly = isReadOnly(view);
  const read: Reading<AsideRead> = atTimes(readings.proposedAside) ?? { is: "waiting" };
  const { given, more } = read.is === "read" ? read.value : { given: { items: [], next: null }, more: {} };
  const ways = pager("proposed-aside", memory.turnedAside, given.next, (turnedAside) => remember({ turnedAside }));
  return setAside(
    "proposed",
    given.items.flatMap((held) => {
      const inclusion = inclusionIn(held);
      if (inclusion === null) return [];
      const { id, by, machine, at, aside, taken } = held;
      const figure: Reading<Known> | undefined = more[inclusion.fact];
      const known = figure?.is === "read" ? figure.value : null;
      const stands = latest(acts, inclusion.fact);
      const isIn = stands?.act === "include";
      return [
        {
          key: id,
          ...(machine && { mark: origin({ by: "machine" }) }),
          words: known === null ? unread(figure) : strong(link(moneyAt(inclusion.fact), called(amountOf(known.fact)))),
          by: aside === undefined ? null : { who: called(aside.by), at: aside.at },
          reason: aside?.reason ?? null,
          says: layout(
            "stack",
            known === null ? null : layout("small", sourceSaid(known)),
            known === null ? null : amountDoubt(known.fact),
            known === null ? null : withdrawnSaid(known.fact),
            explained(inclusion.reason),
            layout(
              "small",
              inLine(together(said("screen.power.proposed-on"), gapless, moment(at)), machine ? null : called(by)),
            ),
            isIn && taken === undefined ? actSaid(stands) : null,
          ),
          ...(taken !== undefined && { taken: { by: called(taken.by), at: taken.at } }),
          ...(!isIn &&
            !readOnly && {
              act: layout(
                "acts",
                act(OPS.acceptMoneyProposal, {
                  key: id,
                  label: "screen.money.include",
                  args: ({ reason }) => ({ proposal: id, taken: { uptake: "as_proposed" }, reason }) as never,
                  then: () => remember({ beside: memory.beside.filter((one) => one !== inclusion.fact) }),
                }),
              ),
            }),
        },
      ];
    }),
    {
      rest:
        read.is === "refused" || read.is === "unreached"
          ? state(read, () => null)
          : ways === null
            ? null
            : layout("stack", layout("small", said("screen.shell.aside-more")), ways),
    },
  );
}
