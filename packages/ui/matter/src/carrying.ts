// Carrying a success, a harm put right or a cure into the next edition of one of the project's published cases: what waits
// there already, with the way to take it back, and the form for it. Nothing is published by it.

import { codeWord } from "@civicsmith/edge-words";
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
  wentFrom,
  wordsOf,
} from "./parts.ts";
import type { Rule } from "./rule-seen.ts";
import type { OfCases } from "./successes-seen.ts";
import type { CarryMade, Outcome } from "./telling-seen.ts";
import { documentNamed, type Things } from "./things.ts";

type Case = Answer<"listCases">["cases"][number];
type Carried = Answer<"outcomesCarried">["carried"][number];
type Waits = { readonly in: Case; readonly it: Carried };

const keyOf = (what: Outcome | Carried["what"]): string => Object.entries(what).flat().map(String).join(" ");
const caseNamed = ({ case: id, title }: Case): View => {
  const name = called(title);
  return thing({ kind: "case", id: String(id), name, card: [name, said("screen.matter.published-case")] });
};
type Past = Answer<"outcomesCarried">["past"][number];
/** The project's published cases with what waits for each and what waited; and what of it wasn't read. */
type InCases = {
  readonly cases: readonly Case[];
  readonly waits: readonly Waits[];
  readonly past: readonly Past[];
  readonly reading: Reading<unknown>;
};
function pagesIn(reading: Reading<OfCases>): InCases {
  if (reading.is !== "read") return { cases: [], waits: [], past: [], reading };
  const { given, each } = reading.value;
  const [own, rest] = [each.slice(0, given.cases.length), each.slice(given.cases.length)];
  const of = own.map((one) => (one.is === "read" && "carried" in one.value ? one.value : null));
  const later = rest.map((one) =>
    pagesIn(one.is !== "read" ? one : "given" in one.value ? { is: "read", value: one.value } : { is: "waiting" }),
  );
  const unread = [...own, ...later.map((one) => one.reading)].find(({ is }) => is !== "read");
  return {
    cases: [...given.cases, ...later.flatMap(({ cases }) => cases)],
    waits: [
      ...given.cases.flatMap((one, at) => (of[at]?.carried ?? []).map((it): Waits => ({ in: one, it }))),
      ...later.flatMap(({ waits }) => waits),
    ],
    past: [...of.flatMap((one) => one?.past ?? []), ...later.flatMap(({ past }) => past)],
    reading: unread ?? reading,
  };
}
function casesIn(view: MatterView): InCases {
  const whole = readOf(view, "waiting");
  return pagesIn(whole.is === "read" ? asked(whole.value.each[0]) : whole);
}
/** What members wrote of every outcome that they carried to a case, also of one that waits no more; and what of it wasn't
 *  read. */
export function carriedIn(view: MatterView): Pick<InCases, "reading"> & {
  readonly carried: readonly Pick<Past, "what" | "says">[];
} {
  const { waits, past, reading } = casesIn(view);
  return { carried: [...waits.map(({ it }) => it), ...past], reading };
}

/** Why no case could state a cure that was carried to one, as far as the record tells that before a case is made; `null`
 *  where nothing tells so, as of one that nobody carried yet. */
export const outOf = (view: MatterView, cure: string): Carried["out"] =>
  casesIn(view).waits.find(({ it }) => keyOf(it.what) === keyOf({ cure }) && it.out !== null)?.it.out ?? null;

/** Whether a harm put right or a cure of this rule may go into a case: only while the determination stands and the rule
 *  reads that it wasn't followed, since a case tells of neither without that. */
// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
export const mayGo = ({ standing }: Pick<Judged, "standing">, { reads }: Pick<Rule, "reads">): boolean =>
  standing.is === "live" && reads === "not_followed";

/** Why no case could state it, as far as the record tells that before a case is made: the one cause. */
// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
export const causeOut = ({ why, cannotGo }: NonNullable<Carried["out"]>): View =>
  small(
    said("screen.case.outcome-no-case"),
    said(codeWord("case-checks", why)),
    cannotGo === null ? null : said(codeWord("case-checks", cannotGo)),
  );
/** The same with its document. */
const whyInNoCase = (things: Things, out: NonNullable<Carried["out"]>): View =>
  layout("stack", causeOut(out), out.paper === null ? null : small(documentNamed(things, String(out.paper))));
/** Where it waits already: for which case, in which words, that no case can state it where so it is, and why, and the way
 *  to take it back. */
const waitingRow = (view: MatterView, things: Things, { in: one, it }: Waits, takesPart: boolean): View =>
  row({
    key: `waits-${String(it.carried)}`,
    words: together(said("screen.matter.waits-for"), space, caseNamed(one)),
    beneath: layout(
      "stack",
      wordsOf(it.says),
      it.out !== null ? whyInNoCase(things, it.out) : it.holds ? null : changed("screen.matter.waits-no-more"),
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
  { judged, things }: Known,
  what: Outcome,
  {
    may,
    takesPart,
    statement = null,
  }: { readonly may: boolean; readonly takesPart: boolean; readonly statement?: string | null },
): View | null {
  const { cases, waits, reading } = casesIn(view);
  const own = waits.filter(({ it }) => keyOf(it.what) === keyOf(what));
  const place = `carry ${keyOf(what)}`;
  const { open } = view.memory;
  const isOpen = open?.does === "carry" && open.place === place;
  // The program takes the same once for each case, but again where what waits there holds no more.
  const free = cases.filter((one) => !own.some(({ in: of, it }) => it.holds && of.case === one.case));
  const isOffered = may && takesPart && (free.length > 0 || reading.is === "refused");
  const isUnread = reading.is === "refused" || reading.is === "unreached";
  if (own.length === 0 && !isOffered && !isOpen && !(may && isUnread)) return null;
  return layout(
    "stack",
    own.length === 0 ? null : layout("sheet", ...own.map((one) => waitingRow(view, things, one, takesPart))),
    may && isUnread ? small(said("screen.matter.waits-unread"), untold(reading)) : null,
    isOpen
      ? carryForm(view, open, free, reading, isUndone(judged, what))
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
                  statement,
                  into: null,
                }),
            }),
          )
        : null,
  );
}

/** Whether an outcome is an act that the office undid, which a case never tells as the rule followed. */
// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
const isUndone = ({ curedBy }: Known["judged"], what: Outcome): boolean =>
  "cure" in what && curedBy.some(({ cure, by }) => String(cure) === String(what.cure) && "undone" in by);
const TELLS = {
  success: "screen.matter.carry-success-says",
  addressed: "screen.matter.carry-rule-says",
  cure: "screen.matter.carry-rule-says",
  undone: "screen.matter.carry-undone-says",
} as const satisfies Readonly<Record<string, Phrase>>;
/** The form for it: which case, and what its readers are told, in the member's words. */
// canon:yvg4gd — Published text names a harmed person only with consent or where naming people is allowed, and a whistleblower source stays protected
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
function carryForm(
  view: MatterView,
  made: CarryMade,
  cases: readonly Case[],
  reading: Reading<unknown>,
  undone: boolean,
): View {
  const court = courtBefore(view.readings.court, "carry_outcome");
  const { beside, instead } = choicesOf([reading, false]);
  const says = fieldOf(made, "carry-says");
  const kind = "success" in made.what ? "success" : "cure" in made.what ? "cure" : "addressed";
  return subsection(
    "screen.matter.carry",
    form(
      layout("note", said(TELLS[undone ? "undone" : kind])),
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
            const { what: carries, statement } = made;
            const what = "addressed" in carries && statement !== null ? { ...carries, statement } : carries;
            return { what, case: made.into, says: words };
          },
          then: () => view.remember({ open: null }),
        }),
        leavingForm(view),
      ),
    ),
  );
}
