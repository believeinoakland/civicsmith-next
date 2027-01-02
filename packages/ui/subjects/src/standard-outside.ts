// Which offices relied on a rule for a decision of their own, and which are outside it, on the rule's page; and what the
// record that an office is outside is told and made of, on the office's page too. Neither says that a rule binds an
// office, or that it doesn't.

import type { CitedPassage } from "@civicsmith/substrate-entities";
import type { NormRead, Outside } from "@civicsmith/substrate-norm-binding";
import type { Norm, NormKind } from "@civicsmith/substrate-norms";
import {
  act,
  field,
  fold,
  form,
  type Given,
  layout,
  type Missing,
  type Reading,
  row,
  said,
  section,
  state,
  strong,
  together,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import {
  atTimes,
  DATE,
  dateShown,
  entityNamed,
  fromUntil,
  gapless,
  inLine,
  menu,
  type Named,
  type Names,
  note,
  pager,
  passageNamed,
  placed,
  removedSaid,
} from "./parts.ts";
import {
  asWithdrawal,
  type Bundled,
  eventNamed,
  KINDS,
  normIn,
  recordedBy,
  type StandardView,
  sent,
} from "./standard-page.ts";
import { sourceIn, whomIn } from "./standard-parts.ts";
import { eventSaid } from "./timeline-page.ts";

/** The kinds of rule that an office can be outside of: a court's or an agency's decision holds for no parts. */
// canon:3va9ag — An office outside a body's policies, laws or adopted standards is recorded once, with the passage that shows it
export const OUTSIDE_KINDS: readonly NormKind[] = (Object.keys(KINDS) as readonly NormKind[]).filter(
  (kind) => kind !== "court" && kind !== "agency",
);
/** The kinds that an office can rely on. */
// canon:eznhp2 — An office that relied on a policy for one decision is held to it in its others
const RELIED: readonly NormKind[] = ["policy", "commitment"];

/** The days on which an office is recorded as outside, as far as the passage states them. */
const daysOf = ({ from, to }: Outside): View =>
  from === null && to === null
    ? said("screen.standard.outside-no-days")
    : fromUntil(from === null ? null : dateShown(from), to === null ? null : dateShown(to));
/** That an office is outside, as a row: of the rule that the page is about, or, on the office's own page, of what. */
export function outsideRow(
  is: Outside,
  names: Names,
  at: { readonly page: "rule" } | { readonly page: "office"; readonly cited: Reading<Bundled> },
): View {
  const { of } = is;
  const all =
    "norm" in of ? null : together(said("screen.standard.outside-all"), gapless, entityNamed(names, of.allOf));
  return row({
    key: is.id,
    mark: withIcon("standard"),
    words:
      at.page === "rule"
        ? together(said("screen.standard.outside"), gapless, entityNamed(names, is.body))
        : "norm" in of
          ? strong(normIn(at.cited, of.norm))
          : all,
    end: act(OPS.withdrawBinding, asWithdrawal(is.id)),
    beneath: [
      at.page === "rule" ? all : null,
      "norm" in of
        ? null
        : of.kinds === null
          ? said("screen.standard.outside-every")
          : inLine(said("screen.standard.outside-only"), ...of.kinds.map((kind) => said(KINDS[kind]))),
      inLine(daysOf(is), passageNamed(names, placed(is.cites, is.placeUndetermined))),
      recordedBy(is.by, is.at),
      written(is.reason),
    ],
  });
}

/** The days a member may give with it, each as a day, a month or a year: neither is asked for, since a passage may state
 *  none. */
// canon:84kats — An imprecise date is held as a band, graded, and never guessed
export const outsideDays = (at: (name: string) => string): ViewPart =>
  together(
    field({
      name: at("first"),
      label: "screen.standard.outside-first",
      help: "screen.standard.outside-first-help",
      takes: "line",
    }),
    field({
      name: at("last"),
      label: "screen.standard.outside-last",
      help: "screen.standard.outside-last-help",
      takes: "line",
    }),
  );
/** What the act takes. */
export type OutsideAsked = {
  readonly of: unknown;
  readonly body: string;
  readonly cites: CitedPassage;
  readonly from: string | null;
  readonly to: string | null;
  readonly reason: string;
};
/** The same from a form, once it is known of what an office is outside, which office, and by which passage. */
export const outsideGiven = (
  { typed, reason }: Given,
  at: (name: string) => string,
  known: Pick<OutsideAsked, "of" | "body" | "cites">,
): OutsideAsked | Missing => {
  const [from, to] = [typed(at("first")).trim(), typed(at("last")).trim()];
  if ([from, to].some((day) => day !== "" && !DATE.test(day))) return { missing: "screen.subject.date-form" };
  return { ...known, from: from || null, to: to || null, reason };
};

/** Both lists, each with the passage that shows it, who recorded it and when, and the forms to add to them. */
// canon:t780te — Every norm's read lists whom it binds: each adoption, imposition, reliance and benchmark declaration, and each office outside it
export function apartFrom(view: StandardView, { given: { norm, whom }, names }: Named<NormRead>): View {
  const { made } = view.memory;
  const { reliances, outside } = whom;
  return section(
    "screen.standard.apart",
    together(
      note("screen.standard.apart-says"),
      removedSaid([...whom.reliancesRemoved, ...whom.outsideRemoved], view.liking.language),
      reliances.length + outside.length === 0
        ? note("screen.standard.apart-none")
        : layout(
            "sheet",
            ...reliances.map((is) =>
              row({
                key: is.id,
                mark: withIcon("standard"),
                words: together(said("screen.standard.relied"), gapless, entityNamed(names, is.body)),
                end: act(OPS.withdrawBinding, asWithdrawal(is.id)),
                beneath: [
                  is.decision === null
                    ? null
                    : together(said("screen.standard.relied-for"), gapless, eventNamed(names, is.decision)),
                  passageNamed(names, placed(is.cites, is.placeUndetermined)),
                  recordedBy(is.by, is.at),
                  written(is.reason),
                ],
              }),
            ),
            ...outside.map((is) => outsideRow(is, names, { page: "rule" })),
          ),
      RELIED.includes(norm.kind)
        ? fold(`rely-${made.rely}`, "screen.standard.record-reliance", relied(view, norm.id))
        : null,
      OUTSIDE_KINDS.includes(norm.kind)
        ? fold(`outside-${made.outside}`, "screen.standard.record-outside", outsideIt(view, norm.id))
        : null,
    ),
  );
}

function relied(view: StandardView, norm: Norm["id"]): View {
  const { memory, remember, readings } = view;
  const office = memory.whom.rely.chosen;
  const turned = memory.turnedDecisions[office?.id ?? ""] ?? [];
  // By the office and the page of its events: what one decided is never taken for another's, nor one out of sight sent.
  const decision = `rely-decision-${office?.id ?? ""}-${turned.length}-${memory.made.rely}`;
  return form(
    whomIn(view, "rely", "screen.standard.rely-office", "screen.standard.rely-office-help"),
    office === null
      ? null
      : state(atTimes(readings.decisions) ?? { is: "waiting" }, ({ given: { items, next }, names }) =>
          items.length === 0
            ? note("screen.standard.rely-no-decision")
            : together(
                menu(
                  decision,
                  "screen.standard.rely-decision",
                  items.map((event) => ({ value: event.id, words: eventSaid({ event, names }) })),
                  "screen.standard.rely-decision-help",
                ),
                pager("decisions", turned, next, (pages) =>
                  remember({ turnedDecisions: { ...memory.turnedDecisions, [office.id]: pages } }),
                ),
              ),
        ),
    sourceIn(view, "rely", "screen.standard.rely-source"),
    layout(
      "acts",
      act(OPS.recordReliance, {
        label: "screen.standard.record-reliance",
        tone: "primary",
        args: ({ chosen, reason }) => {
          const [event, source] = [chosen(decision), memory.source.rely.chosen];
          if (office === null) return { missing: "screen.person.office-needed" };
          if (!event) return { missing: "screen.standard.decision-needed" };
          if (source === null) return { missing: "screen.subject.source-needed" };
          return { norm, body: office.id, decision: event, cites: source.passage, reason };
        },
        then: () => remember(sent(memory, "rely")),
      }),
    ),
  );
}

function outsideIt(view: StandardView, norm: Norm["id"]): View {
  const { memory, remember } = view;
  const at = (name: string): string => `outside-${name}-${memory.made.outside}`;
  return form(
    whomIn(view, "outside", "screen.person.office", "screen.standard.outside-office-help"),
    outsideDays(at),
    sourceIn(view, "outside", "screen.standard.outside-source"),
    layout(
      "acts",
      act(OPS.recordOutside, {
        label: "screen.standard.record-outside",
        tone: "primary",
        args: (given): Missing | OutsideAsked => {
          const [office, source] = [memory.whom.outside.chosen, memory.source.outside.chosen];
          if (office === null) return { missing: "screen.person.office-needed" };
          if (source === null) return { missing: "screen.subject.source-needed" };
          return outsideGiven(given, at, { of: { norm }, body: office.id, cites: source.passage });
        },
        then: () => remember(sent(memory, "outside")),
      }),
    ),
  );
}
