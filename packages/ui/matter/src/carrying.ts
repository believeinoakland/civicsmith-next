// Carrying a success, a harm put right or a cure into the next edition of one of the project's published cases: what waits
// there already, with the way to take it back, and the form for it. Nothing is published by it.

import {
  act,
  called,
  changed,
  field,
  form,
  layout,
  type Phrase,
  press,
  type Reading,
  row,
  said,
  subsection,
  thing,
  together,
  type View,
} from "@civicsmith/ui-shell";
import { leavingForm } from "./laying.ts";
import { fieldOf, openForm, remakeOf } from "./laying-seen.ts";
import { type Judged, type Known, type MatterView, readOf, wording } from "./matter-seen.ts";
import { type Answer, OPS } from "./ops.ts";
import {
  asked,
  byWhom,
  choicesOf,
  choosingAtOnce,
  courtBefore,
  small,
  space,
  untold,
  valueIn,
  wentFrom,
  wordsOf,
} from "./parts.ts";
import type { Rule } from "./rule-seen.ts";
import type { CarryMade, Outcome } from "./telling-seen.ts";

type Case = Answer<"listCases">["cases"][number];
type Carried = Answer<"outcomesCarried">["carried"][number];
type Waits = { readonly in: Case; readonly it: Carried };

const keyOf = (what: Outcome | Carried["what"]): string => Object.entries(what).flat().map(String).join(" ");
const caseNamed = ({ case: id, title }: Case): View => {
  const name = called(title);
  return thing({ kind: "case", id: String(id), name, card: [name, said("screen.matter.published-case")] });
};
/** The project's published cases with what waits for each; whether that is all of them; and what of it wasn't read. */
function casesIn(view: MatterView): {
  readonly cases: readonly Case[];
  readonly waits: readonly Waits[];
  readonly reading: Reading<unknown>;
  readonly isMore: boolean;
} {
  const whole = readOf(view, "waiting");
  const reading = whole.is === "read" ? asked(whole.value.each[0]) : whole;
  if (reading.is !== "read") return { cases: [], waits: [], reading, isMore: false };
  const { given, each } = reading.value;
  return {
    cases: given.cases,
    waits: given.cases.flatMap((one, at) => (valueIn(each[at])?.carried ?? []).map((it): Waits => ({ in: one, it }))),
    reading: each.find(({ is }) => is !== "read") ?? reading,
    isMore: given.next !== null,
  };
}
/** Every outcome that waits for a case, as it is read. */
export const waitingIn = (view: MatterView): readonly Carried[] => casesIn(view).waits.map(({ it }) => it);

/** Whether a harm put right or a cure of this rule may go into a case: only while the determination stands and the rule
 *  reads that it wasn't followed, since a case tells of neither without that. */
// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
export const mayGo = ({ standing }: Pick<Judged, "standing">, { reads }: Pick<Rule, "reads">): boolean =>
  standing.is === "live" && reads === "not_followed";

/** Where it waits already: for which case, in which words, that no case can state it any more where so it is, and the way
 *  to take it back. */
const waitingRow = (view: MatterView, { in: one, it }: Waits, takesPart: boolean): View =>
  row({
    key: `waits-${String(it.carried)}`,
    words: together(said("screen.matter.waits-for"), space, caseNamed(one)),
    beneath: layout(
      "stack",
      wordsOf(it.says),
      it.holds ? null : changed("screen.matter.waits-no-more"),
      small(byWhom(String(it.by), it.at), it.withheld ? said("screen.projects.some-withheld") : null),
      wentFrom(view, it.removed),
    ),
    ...(takesPart && {
      end: act(OPS.withdrawCarried, {
        key: String(it.carried),
        tone: "quiet",
        args: () => ({ carried: String(it.carried) }),
      }),
    }),
  });

/** What of one outcome waits for a case, and carrying it. `may`, whether it can go into one as it stands now. */
// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
export function carrying(
  view: MatterView,
  { judged }: Known,
  what: Outcome,
  { may, takesPart }: { readonly may: boolean; readonly takesPart: boolean },
): View | null {
  const { cases, waits, reading, isMore } = casesIn(view);
  const own = waits.filter(({ it }) => keyOf(it.what) === keyOf(what));
  const place = `carry ${keyOf(what)}`;
  const { open } = view.memory;
  const isOpen = open?.does === "carry" && open.place === place;
  // The program takes the same once for each case, but again where what waits there holds no more.
  const free = cases.filter((one) => !own.some(({ in: of, it }) => it.holds && of.case === one.case));
  const isOffered = may && takesPart && (free.length > 0 || isMore || reading.is === "refused");
  const isUnread = reading.is === "refused" || reading.is === "unreached";
  if (own.length === 0 && !isOffered && !isOpen && !(may && isUnread)) return null;
  return layout(
    "stack",
    own.length === 0 ? null : layout("sheet", ...own.map((one) => waitingRow(view, one, takesPart))),
    may && isUnread ? small(said("screen.matter.waits-unread"), untold(reading)) : null,
    isOpen
      ? carryForm(view, open, free, [reading, isMore])
      : isOffered
        ? layout(
            "acts",
            press({
              key: place,
              label: "screen.matter.carry",
              means: "screen.matter.opens-form-means",
              does: () =>
                openForm(view, {
                  does: "carry",
                  place,
                  determination: String(judged.determination),
                  project: String(judged.project),
                  what,
                  into: null,
                }),
            }),
          )
        : null,
  );
}

const TELLS = {
  success: "screen.matter.carry-success-says",
  addressed: "screen.matter.carry-rule-says",
  cure: "screen.matter.carry-rule-says",
} as const satisfies Readonly<Record<string, Phrase>>;
/** The form for it: which case, and what its readers are told, in the member's words. */
// canon:yvg4gd — Published text names a harmed person only with consent or where naming people is allowed, and a whistleblower source stays protected
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
function carryForm(
  view: MatterView,
  made: CarryMade,
  cases: readonly Case[],
  read: readonly [Reading<unknown>, isPart: boolean],
): View {
  const court = courtBefore(view.readings.court, "carry_outcome");
  const { beside, instead } = choicesOf(read);
  const says = fieldOf(made, "carry-says");
  const kind = "success" in made.what ? "success" : "cure" in made.what ? "cure" : "addressed";
  return subsection(
    "screen.matter.carry",
    form(
      layout("note", said(TELLS[kind])),
      cases.length === 0
        ? (instead ?? small(said("screen.matter.no-case-to-carry")))
        : choosingAtOnce({
            name: fieldOf(made, "carry-into"),
            label: "screen.matter.carry-into",
            all: cases.map(({ case: id, title }) => ({ value: String(id), words: called(title) })),
            stands: made.into,
            choose: (into) => remakeOf(view, made)({ into }),
          }),
      cases.length === 0 ? null : beside,
      field({
        name: says,
        label: "screen.matter.carry-says",
        help: "screen.matter.carry-says-help",
        takes: "lines",
        ownWords: true,
        most: 2000,
      }),
      court.note,
      layout(
        "acts",
        act(OPS.carryOutcome, {
          key: fieldOf(made, "carry"),
          tone: "primary",
          ...court.after,
          args: (given) => {
            const words = wording(given, says);
            if (made.into === null) return { missing: "screen.matter.carry-into-needed" };
            if (words === null) return { missing: "screen.matter.carry-says-needed" };
            return { what: made.what, case: made.into, says: words };
          },
          then: () => view.remember({ open: null }),
        }),
        leavingForm(view),
      ),
    ),
  );
}
