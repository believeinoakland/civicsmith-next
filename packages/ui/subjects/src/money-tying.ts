// Tying a figure held already to the event in which its money moved, or that it comes from, as where that was recorded
// after the figure was read in; and taking that back. It is the member's word, and told as theirs.

import type { MoneyFact, Party } from "@civicsmith/substrate-money";
import {
  act,
  form,
  layout,
  link,
  moment,
  press,
  said,
  subsection,
  together,
  undetermined,
  type View,
  type ViewPart,
} from "@civicsmith/ui-shell";
import { itsEvent, whomIn } from "./money-forms.ts";
import { cleared, type FactAsked, hasMoved, isEvent, type Known, type Memory, type MoneyView } from "./money-page.ts";
import { OPS } from "./ops.ts";
import { gapless, inLine, note, timelineOf } from "./parts.ts";
import { eventSaid } from "./timeline-page.ts";

type Ties = FactAsked["given"]["ties"];

/** Whose events a figure may be tied to: of what it is about, of who paid, and of who was paid, as it names them. */
const namedBy = ({ concerns, payer, payee }: MoneyFact): readonly string[] => {
  const of = (party: Party) => (party.stated ? [party.entity, party.fund] : []);
  const all = [...concerns.filter((id) => id.startsWith("ENT-")), ...of(payer), ...of(payee)];
  return [...new Set(all.filter((id) => id !== null))];
};
/** Whose events are asked for while a figure is being tied: of whom it names, or, where it names nobody, of whom the member
 *  chose. */
export const tiedTo = ({ tying, whom }: Pick<Memory, "tying" | "whom">): readonly string[] =>
  tying === null ? [] : tying.of.length > 0 ? tying.of : whom.event.chosen === null ? [] : [whom.event.chosen.id];

/** An event that the figure names, or was parted from, as far as it is known. */
function named({ names }: Known, id: string): View {
  const event = names.event(id);
  return typeof event === "string"
    ? event === "waiting"
      ? said("screen.subject.name-waiting")
      : undetermined(said("screen.money.unread"))
    : link(timelineOf([id]), eventSaid({ event, names: null }));
}

/** The events of a figure, each with who tied it and with the act that takes it back, those it was parted from; and the act
 *  by which it is tied to another. Of a withdrawn figure, or where the act isn't offered, its events alone. */
// canon:ctghwy — Money trail
// canon:w1n2k5 — The period is the accounting period only; the date a payment happened is the event's
// canon:j63jg6 — Who does what in money: the member, the system and the assistant
export function tying(view: MoneyView, known: Known, ties: Ties = []): ViewPart {
  const { memory, remember, offers } = view;
  const { fact } = known;
  const mayTie = fact.withdrawn === null && offers(OPS.tieToEvent);
  const events = fact.concerns.filter(isEvent);
  const isOpen = memory.tying?.fact === fact.id;
  const parted = ties.filter(({ tied }) => !tied);
  if (!mayTie && events.length + parted.length === 0) return null;
  const close = () => remember({ ...cleared(memory), form: "" });
  return together(
    events.length + parted.length === 0
      ? null
      : subsection(
          "screen.money.tie-events",
          ...events.map((id) => {
            const tie = ties.find(({ event, tied }) => tied && event === id);
            return layout(
              "stack",
              inLine(
                named(known, id),
                tie === undefined
                  ? null
                  : together(
                      said({ key: "screen.money.tied-by", values: { member: tie.by } }),
                      gapless,
                      moment(tie.at),
                    ),
              ),
              mayTie
                ? layout(
                    "acts",
                    act(OPS.tieToEvent, {
                      key: id,
                      label: "screen.money.tie-back",
                      tone: "quiet",
                      args: () => ({ fact: fact.id, event: id, tied: false }),
                    }),
                  )
                : null,
            );
          }),
          ...parted.map(({ event, by, at }) =>
            layout(
              "small",
              inLine(
                named(known, event),
                together(said({ key: "screen.money.parted-by", values: { member: by } }), gapless, moment(at)),
              ),
            ),
          ),
          events.length === 0 || !mayTie ? null : note("screen.money.tie-back-says"),
        ),
    // Told only to whoever could see the event that was withdrawn (`dayWithdrawn`), who may bring it back as well.
    mayTie && fact.dayWithdrawn === true ? note("screen.money.tie-withdrawn") : null,
    !mayTie
      ? null
      : layout(
          "acts",
          press({
            key: "tie",
            label: isOpen ? "screen.timeline.close-form" : "screen.money.tie-say",
            means: isOpen ? "screen.timeline.closes-form" : "screen.timeline.opens-form",
            does: () =>
              isOpen
                ? close()
                : remember({ ...cleared(memory), form: "", tying: { fact: fact.id, of: namedBy(fact) } }),
          }),
        ),
    mayTie && isOpen ? tie(view, fact, events, close) : null,
  );
}

/** Choosing the event, among those of whom the figure names, and tying it. The one that dates the figure already isn't
 *  offered, since to tie it again is refused; where the day was withdrawn none does. */
function tie(view: MoneyView, fact: MoneyFact, events: readonly string[], then: () => void): View {
  const { memory } = view;
  const of = tiedTo(memory);
  const isNobodys = memory.tying?.of.length === 0;
  const moved = hasMoved(fact.stage);
  const name = `tie-${memory.made}-${of.join("-")}`;
  return form(
    isNobodys ? whomIn(view, "event", "screen.money.tie-whose", "screen.money.tie-whose-help") : null,
    of.length === 0
      ? null
      : itsEvent(view, name, moved, {
          of,
          help: moved ? "screen.money.tie-help" : "screen.money.tie-from-help",
          none: "screen.money.tie-none",
          but: fact.dayWithdrawn === true ? null : (events[0] ?? null),
        }),
    layout(
      "acts",
      act(OPS.tieToEvent, {
        key: "tie",
        label: "screen.money.tie",
        tone: "primary",
        args: ({ chosen }) => {
          const event = of.length === 0 ? null : chosen(name);
          return event === null || event === ""
            ? { missing: "screen.money.tie-needed" }
            : { fact: fact.id, event, tied: true };
        },
        then,
      }),
    ),
  );
}
