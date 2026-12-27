// What a form under a determination chooses from the record: passages and answered questions that show something, one of
// the registry's subjects, and a figure that the record holds. Nothing is typed that the record can give.

import type { EvidenceAsked } from "@civicsmith/slice-determinations";
import type { EntityKind } from "@civicsmith/substrate-entities";
import {
  type Arguments,
  called,
  field,
  type Given,
  layout,
  type Phrase,
  press,
  said,
  state,
  strong,
  together,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { codeWord } from "@civicsmith/edge-words";
import { choosingPiece, chosenRow, lookingFor, offeredRows, pieces, type Remake } from "./choosing.ts";
import type { Chosen } from "./making-seen.ts";
import type { MatterView } from "./matter-seen.ts";
import { asked, choicesOf, choosingAtOnce, small, valueIn } from "./parts.ts";
import { type FigureOn, namedByMoney, type Telling } from "./telling-seen.ts";
import { factSaid, thingsOf } from "./things.ts";

export type Retell = Remake<Telling>;
export const retelling =
  (view: MatterView, telling: Telling): Retell =>
  (change) =>
    view.remember({ telling: { ...telling, ...change } });
/** Closes the form and records nothing. */
export const leaving = (view: MatterView): View =>
  press({
    key: "leave-telling",
    label: "screen.matter.leave-form",
    means: "screen.matter.leave-form-means",
    tone: "quiet",
    does: () => view.remember({ telling: null }),
  });

/** The questions the project draws on that have an answer. */
const answeredOf = ({ readings }: MatterView) =>
  (valueIn(readings.questions)?.items ?? []).filter(({ state: is }) => is === "concluded");
/** That there may be more questions than are listed, or why none is. */
const besideQuestions = ({ readings }: MatterView) =>
  choicesOf([asked(readings.questions), (valueIn(readings.questions)?.next ?? null) !== null]);

/** Choosing what shows something: passages, and questions of the project that have an answer. */
export function evidenceToChoose(
  view: MatterView,
  telling: Telling,
  given: { readonly list: "shownBy" | "causeBy"; readonly label: Phrase; readonly questions: Phrase },
): View {
  const { list, label, questions } = given;
  const retell = retelling(view, telling);
  const answered = answeredOf(view);
  const { beside, instead } = besideQuestions(view);
  return layout(
    "stack",
    pieces(list, telling[list], (all) => retell({ [list]: all })),
    choosingPiece(view, telling, retell, {
      slot: list,
      label,
      take: (piece) => ({ [list]: [...telling[list], piece] }),
    }),
    answered.length === 0
      ? instead
      : together(
          field({
            name: `${list}-questions`,
            label: questions,
            takes: { any: answered.map(({ question, words }) => ({ value: String(question), words: written(words) })) },
          }),
          beside,
        ),
  );
}
export const evidenceGiven = (
  telling: Telling,
  list: "shownBy" | "causeBy",
  { ticked }: Given,
): readonly Arguments<EvidenceAsked>[] => [
  ...telling[list].map(({ document, address }) => ({ piece: { document, address } })),
  ...ticked(`${list}-questions`).map((question) => ({ question })),
];

/** Looking for one of the registry's subjects, of these kinds. */
export function subjectToChoose(
  view: MatterView,
  telling: Telling,
  given: {
    readonly slot: "who" | "money";
    readonly label: Phrase;
    readonly fits: (kind: EntityKind) => boolean;
    readonly chosen: Chosen | null;
    readonly take: (chosen: Chosen | null) => Partial<Telling>;
  },
): View {
  const { slot, label, fits, chosen, take } = given;
  const retell = retelling(view, telling);
  return chosen !== null
    ? chosenRow(slot, chosen.shown, () => retell(take(null)))
    : lookingFor({
        slot,
        label,
        looking: telling.looking,
        look: (looking) => retell({ looking }),
        found: view.readings.bodies,
        all: ({ items, next }) => ({
          offered: items
            .filter(({ kind }) => fits(kind))
            .map(({ id, label: name, kind }) => ({
              key: String(id),
              shown: strong(called(name)),
              says: said(codeWord("entities", kind)),
              take: () => retell({ looking: null, ...take({ id: String(id), shown: called(name) }) }),
            })),
          isWhole: next === null,
        }),
      });
}

/** Choosing a figure: a calculation of the project, or a fact about money of the office or of another the member looks
 *  for. It is taken as the record has it, and nobody types it. */
// canon:5f7ksw — A consequence is computed from the record where it holds the figures, and otherwise assessed by a member
export function figureToChoose(view: MatterView, telling: Telling, most: number): View {
  const { figures, figureBy, moneyOf, next } = telling;
  const retell = retelling(view, telling);
  const take = (from: FigureOn["from"], shown: View): void =>
    retell({ figures: [...figures, { key: `f${next}`, from, shown }], figureBy: null, next: next + 1 });
  if (figures.length >= most) return layout("stack");
  return layout(
    "stack",
    choosingAtOnce({
      name: "figure-by",
      label: "screen.matter.figure-from",
      all: [
        { value: "calculation", words: said("screen.matter.figure-calculation") },
        { value: "fact", words: said("screen.matter.figure-fact") },
      ],
      stands: figureBy,
      choose: (value) => retell({ figureBy: value === "fact" ? "fact" : "calculation" }),
    }),
    figureBy === "calculation"
      ? state(asked(view.readings.calculations), ({ items, next: more }) =>
          items.length === 0
            ? small(said("screen.matter.no-calculation"))
            : together(
                offeredRows(
                  "calculation",
                  items.map(({ id, question }) => ({
                    key: String(id),
                    shown: called(question),
                    take: () => take({ calculation: String(id) }, called(question)),
                  })),
                ),
                more === null ? null : small(said("screen.find.look-more")),
              ),
        )
      : null,
    figureBy === "fact"
      ? together(
          subjectToChoose(view, telling, {
            slot: "money",
            label: "screen.matter.look-money-of",
            fits: () => true,
            chosen: moneyOf,
            take: (chosen) => ({ moneyOf: chosen }),
          }),
          state(asked(view.readings.money), (money) => {
            const things = thingsOf(money, namedByMoney);
            const labels = valueIn(things.read("facts")) ?? [];
            const { items, next: more } = money.given;
            return items.length === 0
              ? small(said("screen.matter.no-money"))
              : together(
                  offeredRows(
                    "fact",
                    items.map((fact) => {
                      const label = labels.find(({ id }) => id === String(fact.id))?.label ?? null;
                      const shown = label === null ? said("screen.matter.a-fact") : factSaid(label);
                      return { key: String(fact.id), shown, take: () => take({ fact: String(fact.id) }, shown) };
                    }),
                  ),
                  more === null ? null : small(said("screen.find.look-more")),
                );
          }),
        )
      : null,
  );
}
/** The figures chosen, each to be taken out again, and with `beneath` what goes with it. */
export const figuresChosen = (view: MatterView, telling: Telling, beneath: (key: string) => View | null): View =>
  layout(
    "stack",
    ...telling.figures.flatMap(({ key, shown }) => [
      chosenRow(key, shown, () =>
        retelling(view, telling)({ figures: telling.figures.filter((one) => one.key !== key) }),
      ),
      beneath(key),
    ]),
  );
