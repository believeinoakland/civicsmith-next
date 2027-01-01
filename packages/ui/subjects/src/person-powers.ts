// The powers of an office or a body, on its own page: what a law or a policy lets it decide, each with the way to the
// acts that used it; and entering one.

import type { Page, Removed } from "@civicsmith/substrate-entities";
import type { Obligation } from "@civicsmith/substrate-obligations";
import {
  type Ask,
  act,
  called,
  fold,
  form,
  layout,
  link,
  look,
  row,
  said,
  section,
  state,
  strong,
  together,
  type View,
  type ViewPart,
  withIcon,
} from "@civicsmith/ui-shell";
import { displacedBy } from "./due-working.ts";
import { OPS } from "./ops.ts";
import {
  after,
  atTimes,
  bundled,
  inLine,
  note,
  pager,
  powerAt,
  removedSaid,
  type Turned,
  utcDay,
  wentIn,
} from "./parts.ts";
import { type More, type Part, type PersonView, turning } from "./person-page.ts";
import { byRule, inForceSaid } from "./person-rule.ts";
import { citations, normIn, otherRule, provision } from "./standard-page.ts";

const POWERS = 25;
export type PowersRead = Page<Obligation> & Removed;

// Asked by whom it is of, whatever that is: `powers_of` answers of an office alone, and a commission grants most waivers.
export const askPowers = (
  entity: string,
  turned: Turned,
  now: () => number,
  limit = POWERS,
): Ask<NonNullable<More["powers"]>> =>
  bundled(
    look(OPS.obligationsOf, {
      ...{ entity, as: "obligor", modalities: ["power"], at: utcDay(now()), withdrawn: false },
      ...{ after: after(turned), limit },
    }),
    ({ items }) =>
      citations(
        items.flatMap(({ fields: { source }, inForce }) => [
          ...("norm" in source ? [source.norm] : []),
          ...displacedBy(inForce),
        ]),
      ) as Readonly<Record<string, Ask<unknown>>>,
  );

// canon:s45pxs — Discretion is followed through the powers an office holds and the events that use them, and patterns across those events are calculations
// canon:7x50zn — Members see "obligation" for a duty or a prohibition, and "power" for what an office may do
export function powersOn({ entity, more, view }: Part): ViewPart {
  const { powers } = more;
  if (powers === undefined) return null;
  const { memory, liking } = view;
  return section(
    "screen.person.powers",
    together(
      wentIn(powers, ({ given }) => given.removed, liking.language),
      state(powers, (read) => {
        const { items, next } = read.given;
        return together(
          items.length === 0 && memory.turned.powers.length === 0
            ? note("screen.person.powers-none")
            : layout(
                "sheet",
                ...items.map(({ id, fields: { performance, source }, inForce, uses, usesRemoved }) =>
                  row({
                    key: id,
                    mark: withIcon("standard"),
                    words: strong(link(powerAt(id), called(performance.act))),
                    beneath: [
                      "norm" in source
                        ? inLine(normIn({ is: "read", value: read }, source.norm), provision(source.path))
                        : null,
                      inForceSaid(inForce, (norm) => otherRule({ is: "read", value: read }, norm)),
                      uses === null ? null : said({ key: "screen.person.power-used", values: { count: String(uses) } }),
                    ],
                    says: removedSaid(usesRemoved, liking.language),
                  }),
                ),
              ),
          pager("powers", memory.turned.powers, next, turning(view, "powers")),
        );
      }),
      fold("enter-power", "screen.person.enter-power", entering(view, entity.id)),
    ),
    { means: "screen.person.powers-means" },
  );
}

/** Entering a power: by which rule, in which words of it, and what it lets them decide. */
// canon:jv1xs8 — An obligation is held only by a member's act, adopting it from its source and naming the clause
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
function entering(view: PersonView, office: string): View {
  const { memory, remember, readings, go } = view;
  const { fields, taken } = byRule({
    key: "power",
    stands: memory.powerLaw,
    change: (powerLaw) => remember({ powerLaw }),
    found: atTimes(readings.powerLaw),
    whole: atTimes(readings.powerRule),
    words: {
      rule: "screen.person.power-rule",
      part: "screen.person.power-part",
      partHelp: "screen.person.power-part-help",
      clause: "screen.person.power-clause",
      clauseNeeded: "screen.person.power-clause-needed",
      what: "screen.person.power-what",
      whatHelp: "screen.person.power-what-help",
      whatNeeded: "screen.person.power-what-needed",
    },
  });
  return form(
    ...fields,
    layout(
      "acts",
      act(OPS.declareObligation, {
        key: "power",
        label: "screen.person.enter-power",
        tone: "primary",
        args: (given) => {
          const is = taken(given);
          if ("missing" in is) return is;
          return {
            clause: is.clause,
            fields: {
              modality: "power",
              obligor: office,
              obligee: null,
              actingFor: null,
              performance: { act: is.act, moneyFacts: [], reaches: [] },
              source: is.source,
              commitsTo: null,
              // Every obligation has these two, and by a power's nothing ever falls due.
              trigger: { kind: "event", eventKind: "discretion", entity: office },
              due: { basis: "window", date: null },
              exceptions: [],
              enforcer: null,
              observers: [],
              matter: null,
              reported: [],
              delegation: null,
              reviews: null,
              focus: null,
            },
          };
        },
        then: ({ written: { obligation } }) => go(powerAt(obligation)),
      }),
    ),
  );
}
