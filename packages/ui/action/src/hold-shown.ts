// Litigation hold: what holds and pressure are about, by their names; a hold as it stands; and the lines a hold is told in.

import { codeWord } from "@civicsmith/edge-words";
import {
  called,
  day,
  layout,
  type Phrase,
  paragraph,
  row,
  said,
  strong,
  tag,
  thing,
  together,
  type View,
  type ViewPart,
} from "@civicsmith/ui-shell";
import { type Hold, type HoldView, type More, type Pressure, placeOf } from "./hold-seen.ts";
import { heldSaid } from "./holding.ts";
import { byAndWhen, isUnread, line, small, space, valueOf, withheldSaid, wordsOf } from "./parts.ts";

type Names = { readonly readings: Pick<HoldView["readings"], "own" | "cases"> };
type Place = ReturnType<typeof placeOf>;

export const titleOfCase = ({ readings }: Names, id: string): string | null =>
  valueOf(readings.cases)?.cases.find((one) => String(one.case) === id)?.title ?? null;
/** What a hold is on, or may be put on, by its name alone, as a choice shows it: a case by its title once it is
 *  published, else that it is one, since no list gives the title of one prepared; and an action or a project by its name, or
 *  that it is one whose name isn't read. */
export function placeCalled(names: Names, { is, id }: Place, more: More): View {
  switch (is) {
    case "action": {
      const reading = more[`action:${id}`];
      const action = valueOf(reading)?.action;
      return action !== undefined
        ? wordsOf(action.name)
        : said(isUnread(reading) ? "screen.action.name-unread" : "screen.hold.an-action");
    }
    case "case": {
      const title = titleOfCase(names, id);
      return title === null ? said("screen.hold.a-case") : called(title);
    }
    case "project": {
      const name = valueOf(names.readings.own)?.find(({ project }) => String(project) === id)?.name;
      return name === undefined ? said("screen.project.title") : called(name);
    }
  }
}
const CARDS = {
  action: "screen.action.card",
  case: "screen.hold.case-card",
  project: "screen.projects.card",
} as const satisfies Readonly<Record<Place["is"], Phrase>>;
/** The same, leading to its page. */
export function placeNamed(names: Names, place: Place, more: More): View {
  const name = placeCalled(names, place, more);
  return thing({ kind: place.is, id: place.id, name, card: [name, said(CARDS[place.is])] });
}

/** Where pressure came, and with what: a reply to an action, something filed for a case, or outside any action. `calls` is
 *  how the action or the case is named there. */
// canon:756rbf — Pressure against the team or its supporters is recorded as evidence wherever it arrives
export const cameSaid = (names: Names, came: Pressure["came"], more: More, calls = placeNamed): View =>
  "entry" in came
    ? together(said("screen.hold.came-reply"), space, calls(names, { is: "action", id: String(came.action) }, more))
    : "filing" in came
      ? together(said("screen.hold.came-filing"), space, calls(names, { is: "case", id: String(came.case) }, more))
      : said("screen.hold.came-outside");

/** One hold: what it is on and why, by whom and when; what prompted it; each notice that a member said they sent; and once
 *  it is released, by whom, when and why. `acts` is what can be done with it. */
// canon:7vkb7r — Litigation hold
// canon:9sq2hv — A notice of what to keep outside Civicsmith is sent by a member's own hand, and nothing records who read it
export function holdShown(names: Names, one: Hold, more: More, acts: ViewPart): View {
  const { hold, on, why, from, noticesSent, released, withheld } = one;
  const document = (id: string) => more[`document:${id}`];
  return row({
    key: String(hold),
    words: together(
      tag(released === null ? "screen.hold.stands" : "screen.hold.is-released", {
        as: released === null ? "strong" : "plain",
      }),
      space,
      strong(placeNamed(names, placeOf(on), more)),
    ),
    beneath: byAndWhen(one),
    says: layout(
      "stack",
      "entry" in on ? small(said("screen.hold.on-reply")) : null,
      paragraph(said("screen.hold.why"), space, wordsOf(why)),
      from === null
        ? null
        : layout(
            "stack",
            small(said("screen.hold.prompted-by"), space, cameSaid(names, from, more)),
            "held" in from ? small(heldSaid(from.held, document)) : null,
          ),
      ...noticesSent.map(({ by, on: sent, held }) =>
        layout(
          "stack",
          small(said({ key: "screen.hold.notice-sent", values: { member: by } }), space, day(sent)),
          small(heldSaid(held, document)),
        ),
      ),
      released === null
        ? null
        : layout(
            "stack",
            small(line(said("screen.hold.is-released"), byAndWhen(released))),
            paragraph(said("screen.hold.why-released"), space, wordsOf(released.why)),
          ),
      withheld ? withheldSaid() : null,
      acts,
    ),
  });
}

/** What pressure is marked as: its kind, who marked it and when, the member's note, and what a hold has come to of it. */
// canon:2ch1t7 — Pressure is evidence
export const markSaid = ({ kind, note, by, at, hold, withheld }: Pressure): View =>
  layout(
    "stack",
    small(line(said(codeWord("docket.pressure-kind", kind)), byAndWhen({ by, at }))),
    paragraph(wordsOf(note)),
    hold === null ? null : small(said(codeWord("litigation-holds", hold))),
    withheld ? withheldSaid() : null,
  );
