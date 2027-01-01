// A figure of the record: where it comes from, as it is shown; and choosing one, by a calculation of the project or by a
// fact about money. None is typed.

import { codeWord } from "@civicsmith/edge-words";
import {
  called,
  changed,
  gap,
  grade,
  layout,
  press,
  said,
  searchBox,
  state,
  strong,
  thing,
  together,
  undetermined,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { chosenRow, lookingFor, offeredRows } from "./choosing.ts";
import type { Seeking } from "./choosing-seen.ts";
import { figureText } from "./figures.ts";
import { fieldOf } from "./laying-seen.ts";
import type { MatterView } from "./matter-seen.ts";
import type { Answer } from "./ops.ts";
import { asked, choicesOf, choosingAtOnce, line, lineApart, small, space, valueIn, wentFrom, whenOf } from "./parts.ts";
import { calculationUnfound, valueShown } from "./rule.ts";
import { type FigureMade, type FigureSeeking, isListed, MONEY_OF, NO_FIGURE, namedByFacts } from "./telling-seen.ts";
import { documentNamed, entityNamed, type Things, thingsOf } from "./things.ts";
import { besideChosen, besideFound } from "./told-apart.ts";

// ---- where one comes from ----

type FigureRead = Answer<"readSuccess">["success"]["figures"][number];
type From = NonNullable<FigureRead["from"]>;
/** The calculation or the fact, by its kind and its own page. */
export function fromNamed(from: From): View {
  const isCalculation = "calculation" in from;
  const words = said(isCalculation ? "screen.matter.a-calculation" : "screen.matter.a-money-fact");
  return thing({
    kind: isCalculation ? "calculation" : "money",
    id: String(isCalculation ? from.calculation : from.fact),
    name: words,
    card: [words],
  });
}
type InText = Pick<Extract<From, { readonly fact: unknown }>, "inText" | "beneath">;
/** That an amount wasn't found in the words cited for it, or for the figure that it was read from: then it is a member's, and never told as the source's. */
// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
const amountUnfound = ({ inText, beneath }: InText): View | null =>
  inText?.amount === false
    ? said("screen.money.amount-not-found")
    : beneath?.amount === false
      ? said("screen.money.amount-not-found-beneath")
      : null;
/** The same of a figure of the record, worked out from others or not. */
const figureUnfound = (from: From): View | null =>
  "calculation" in from ? calculationUnfound(from) : amountUnfound(from);
/** Where a figure of the record comes from, with its grade and what is to be known of it. */
// canon:5f7ksw — A consequence is computed from the record where it holds the figures, and otherwise assessed by a member
// canon:m0pr7j — A success record may carry figures computed from cited sources
export function figureShown(
  view: MatterView,
  { from, grade: earned, removed }: Pick<FigureRead, "from" | "grade" | "removed">,
): View {
  if (from === null) return gap("withheld");
  const graded =
    earned === null
      ? null
      : earned.letter === null
        ? undetermined(said("screen.subject.grade-untold"))
        : grade({
            scale: earned.scale,
            letter: earned.letter,
            ...("author" in earned && { because: called(earned.author) }),
          });
  const unfound = figureUnfound(from);
  return layout(
    "stack",
    lineApart(fromNamed(from), graded),
    "calculation" in from
      ? small(
          from.stale === true
            ? changed(codeWord("breach-effects", "stale"))
            : from.stale === null
              ? undetermined(said("screen.matter.stale-untold"))
              : null,
          from.chosen === null ? null : said("screen.matter.figures-chosen"),
        )
      : small(
          from.why === null ? null : undetermined(said(codeWord("money", from.why))),
          from.otherStates === "none_said" ? null : said(`screen.matter.other-states-${from.otherStates}`),
        ),
    unfound === null ? null : small(unfound),
    wentFrom(view, removed),
  );
}

// ---- choosing one ----

/** A figure of an earlier record, as a form begins with it, `null` where it is withheld. */
export const figureAsItWas = ({ from, value }: Pick<FigureRead, "from" | "value">): FigureMade | null =>
  from === null
    ? null
    : {
        from: "fact" in from ? { fact: String(from.fact) } : { calculation: String(from.calculation) },
        shown: line(value === null ? null : strong(valueShown(value)), fromNamed(from), figureUnfound(from)),
      };

type Fact = Answer<"moneyOf">["items"][number];
/** One side of a payment, `null` where its source doesn't state it. */
const sideShown = (things: Things, side: Fact["payer"]): View | null => {
  if (!side.stated) return null;
  const id = side.entity ?? side.fund ?? side.account;
  if (id !== null) return entityNamed(things, String(id));
  return side.asWritten !== null
    ? written(side.asWritten)
    : side.identifier !== null
      ? called(side.identifier.value)
      : gap("withheld");
};
const periodOf = ({ period }: Fact): View =>
  line(
    period.fiscal === null ? null : called(period.fiscal.label),
    period.period === null ? null : whenOf(period.period),
    "undetermined" in period ? undetermined(said(codeWord("money", period.undetermined.why))) : null,
  );
/** What tells one fact from another: what kind of money and how far it has gone, for when, between whom, how settled its
 *  source says that it is, and where it was read. */
// canon:dpybr6 — Read just the figures you need, each with its stage and period
function factSaid(things: Things, fact: Fact): View {
  const { kind, phase, stage, payer, payee, standing, otherStates, source } = fact;
  const [by, to] = [sideShown(things, payer), sideShown(things, payee)];
  return line(
    said(codeWord("money", kind)),
    said(codeWord("money", stage ?? phase)),
    periodOf(fact),
    by === null ? null : together(said("screen.matter.money-from"), space, by),
    to === null ? null : together(said("screen.matter.money-to"), space, to),
    standing.standing === "undetermined"
      ? undetermined(said(codeWord("money", standing.why)))
      : said(codeWord("calc.standing", standing.standing)),
    otherStates.length === 0 ? null : said("screen.matter.other-states-held"),
    "passage" in source ? documentNamed(things, String(source.passage.document)) : null,
    amountUnfound(fact),
    fact.inText?.period === false
      ? said("screen.money.year-not-found")
      : fact.beneath?.period === false
        ? said("screen.money.year-not-found-beneath")
        : null,
  );
}

type Choosing = Seeking & FigureSeeking & { readonly nth: number };
type Remake = (change: Partial<Seeking & FigureSeeking>) => void;

const factPage = (view: MatterView, made: Choosing, remake: Remake, take: (figure: FigureMade) => void): View =>
  state(asked(view.readings.facts), (read) => {
    const { items, next, removed } = read.given;
    const things = thingsOf(read, namedByFacts);
    const isFirst = made.factsAfter === null;
    return layout(
      "stack",
      wentFrom(view, removed),
      items.length === 0
        ? small(
            said(
              !isFirst
                ? "screen.matter.no-more-facts"
                : made.factsFrom === null || made.factsFrom.words === ""
                  ? "screen.matter.no-money-fact"
                  : { key: "screen.matter.no-money-fact-from", values: { year: made.factsFrom.words } },
            ),
          )
        : offeredRows(
            "fact",
            items.map((fact) => {
              const amount = called(figureText(fact.figure));
              return {
                key: String(fact.id),
                shown: strong(amount),
                says: factSaid(things, fact),
                take: () =>
                  take({ from: { fact: String(fact.id) }, shown: line(strong(amount), factSaid(things, fact)) }),
              };
            }),
          ),
      isFirst && next === null
        ? null
        : layout(
            "acts",
            next === null
              ? null
              : press({
                  key: "facts-on",
                  label: "screen.matter.facts-on",
                  means: "screen.matter.facts-on-means",
                  does: () => remake({ factsAfter: next }),
                }),
            isFirst
              ? null
              : press({
                  key: "facts-first",
                  label: "screen.matter.facts-first",
                  means: "screen.matter.facts-first-means",
                  tone: "quiet",
                  does: () => remake({ factsAfter: null }),
                }),
          ),
    );
  });
/** From which year on the facts are listed: the list begins with the oldest, so the latest of a big body's are found by
 *  this; a press with nothing written lists them all, and says what to write. A year begins in the team's zone, and in UTC
 *  where the team stated none. */
// canon:exh7c2 — Every world date-time is held with its precision and its zone
function yearToChoose(view: MatterView, made: Choosing, remake: Remake): View {
  const { factsFrom } = made;
  const name = fieldOf(made, "facts-from");
  return layout(
    "stack",
    strong(said("screen.matter.facts-from")),
    searchBox(
      { name, label: "screen.matter.facts-from", most: 4 },
      press({
        key: "facts-from",
        label: "screen.matter.facts-from-go",
        means: "screen.matter.facts-from-means",
        tone: "primary",
        does: ({ typed }) => {
          const words = typed(name).trim();
          const zone = valueIn(view.readings.zone)?.zone ?? "UTC";
          const period = /^\d{4}$/.test(words) ? { period: { value: `${words}/..`, precision: "edtf", zone } } : null;
          remake({ factsFrom: { words, period }, factsAfter: null });
        },
      }),
    ),
    factsFrom === null
      ? null
      : small(
          said(
            factsFrom.period === null
              ? "screen.matter.facts-from-needed"
              : { key: "screen.matter.facts-from-now", values: { year: factsFrom.words } },
          ),
        ),
  );
}
/** Whose money, and then which fact about it. */
// canon:b2hfhj — There is one entity per person across every role and every source
function factToChoose(view: MatterView, made: Choosing, remake: Remake, take: (figure: FigureMade) => void): View {
  const { looking, moneyOf } = made;
  if (moneyOf === null)
    return lookingFor({
      slot: MONEY_OF,
      label: "screen.matter.look-money-of",
      looking,
      look: (to) => remake({ looking: to }),
      found: view.readings.subjects,
      all: (found) => {
        const beside = besideFound(found);
        return {
          offered: found.items.map((one) => ({
            key: String(one.id),
            shown: strong(called(one.label)),
            says: beside(one),
            take: () =>
              remake({
                looking: null,
                moneyOf: { id: String(one.id), shown: called(one.label) },
                factsAfter: null,
              }),
          })),
          isWhole: found.next === null,
        };
      },
    });
  return layout(
    "stack",
    chosenRow(
      MONEY_OF,
      moneyOf.shown,
      () => remake({ moneyOf: null, factsAfter: null }),
      besideChosen(view.readings.moneyApart),
    ),
    yearToChoose(view, made, remake),
    strong(said("screen.matter.which-fact")),
    isListed(made) ? factPage(view, made, remake, take) : null,
  );
}
function calculationToChoose(view: MatterView, made: Choosing, take: (figure: FigureMade) => void): View {
  const reading = asked(view.readings.calculations);
  const { items = [], next = null } = valueIn(reading) ?? {};
  const { beside, instead } = choicesOf([reading, next !== null]);
  if (items.length === 0) return instead ?? small(said("screen.matter.no-calculation"));
  return layout(
    "stack",
    choosingAtOnce({
      name: fieldOf(made, "figure-calculation"),
      label: "screen.matter.which-calculation",
      all: items.map(({ id, question }) => ({ value: String(id), words: called(question) })),
      stands: null,
      choose: (calculation) => {
        const one = items.find(({ id }) => String(id) === calculation);
        if (one !== undefined) take({ from: { calculation }, shown: called(one.question) });
      },
      menu: true,
    }),
    beside,
  );
}

/** Choosing a figure of the record: by which of the two it comes, and then which one. What is taken is `take`'s to keep,
 *  and the choice begins anew with it. */
// canon:5f7ksw — A consequence is computed from the record where it holds the figures, and otherwise assessed by a member
export function figureToChoose(
  view: MatterView,
  made: Choosing,
  remake: Remake,
  take: (figure: FigureMade, begunAnew: FigureSeeking & Seeking) => void,
): View {
  const taking = (figure: FigureMade): void => take(figure, { ...NO_FIGURE, looking: null });
  return layout(
    "stack",
    choosingAtOnce({
      name: fieldOf(made, "figure-by"),
      label: "screen.matter.figure-by",
      all: [
        { value: "calculation", words: said("screen.matter.a-calculation-of-project") },
        { value: "fact", words: said("screen.matter.a-money-fact") },
      ],
      stands: made.figureBy,
      choose: (value) => remake({ ...NO_FIGURE, looking: null, figureBy: value === "fact" ? "fact" : "calculation" }),
    }),
    made.figureBy === "calculation" ? calculationToChoose(view, made, taking) : null,
    made.figureBy === "fact" ? factToChoose(view, made, remake, taking) : null,
  );
}
