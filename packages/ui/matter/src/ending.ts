// How an escalation can end, or how it ended: each rule it pursues with what settled it, and whether what came of it was
// put right. The one ending that the evidence allows is offered, and there is no choice between two.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  called,
  gap,
  layout,
  list,
  moment,
  row,
  said,
  strong,
  subsection,
  together,
  type View,
} from "@civicsmith/ui-shell";
import { cureSaid } from "./cures.ts";
import type { Known, MatterView } from "./matter-seen.ts";
import { OPS } from "./ops.ts";
import { asText, byWhom, courtBefore, line, small, space, wordsOf } from "./parts.ts";
import type { Escalation } from "./pursued-seen.ts";
import { outcomeWord, ruleOf } from "./standing.ts";
import { documentNamed, type Things } from "./things.ts";

type Pursued = Escalation["exit"]["norms"][number];
type NoBreach = Extract<NonNullable<Pursued["settled"]>, { readonly noBreach: unknown }>["noBreach"];

/** That there was no breach of a rule: what the evidence shows now, on which part, since when; and which answers changed,
 *  by which documents. */
// canon:kx7enk — An escalation can end with "no breach", which says what the evidence now shows, by what, and since when
function noBreachShown(
  { judged }: Known,
  things: Things,
  norm: string,
  { reads, part, since, changes }: NoBreach,
): View {
  const asks = (question: string): string =>
    judged.norms
      .filter((one) => String(one.norm) === norm)
      .flatMap(({ answers }) => answers)
      .find((one) => one.question === question)?.asks ?? question;
  return layout(
    "stack",
    said("screen.matter.shows-no-breach"),
    outcomeWord(reads, part),
    small(said("screen.matter.since"), moment(since)),
    changes.length === 0
      ? null
      : list(
          changes.map(({ outcome, part: had, until, moved, by }) =>
            layout(
              "stack",
              outcome === null ? strong(said("screen.matter.none-stated")) : outcomeWord(outcome, had, true),
              small(
                together(said("screen.matter.until"), space, moment(until), called(".")),
                said(codeWord("norm-answers", moved)),
              ),
              ...by.map(({ question, documents }) =>
                small(line(called(asks(question)), ...documents.map((one) => documentNamed(things, String(one))))),
              ),
            ),
          ),
        ),
  );
}
/** What settled a rule, or that nothing has yet, with how it reads now. */
// canon:v2vz12 — Ending is a member's act, refused unless every breach pursued is shown put right and the consequences read addressed, or there was no breach
const settledShown = (known: Known, things: Things, { norm, now, part, settled }: Pursued): View =>
  settled === null
    ? layout(
        "stack",
        now === null ? strong(said("screen.matter.none-stated")) : outcomeWord(now, part),
        small(said("screen.matter.not-settled")),
      )
    : "cured" in settled
      ? cureSaid(things, settled.cured)
      : noBreachShown(known, things, String(norm), settled.noBreach);

/** The rules pursued, each with what settled it, and whether what came of them was put right. */
export const pursuedShown = (known: Known, { exit }: Escalation, things: Things): View =>
  layout(
    "sheet",
    ...exit.norms.map((one) =>
      row({
        key: `pursued ${String(one.norm)} ${String(one.portion)}`,
        words: ruleOf(things, one),
        says: settledShown(known, things, one),
      }),
    ),
    exit.consequences === null
      ? null
      : row({
          key: "consequences",
          words: said("screen.matter.effect"),
          says: said(codeWord("breach-effects", exit.consequences)),
        }),
  );

/** Which ending it was, by whom and why. Whoever isn't told how each rule reads is told that it ended, and that something
 *  is withheld. */
// canon:pra5kr — An escalation ends only when compliance is restored and the consequences are addressed, or when there was no breach after all
export const endedShown = ({ ended, endedBy }: Escalation): View =>
  layout(
    "note",
    ended === null
      ? together(said("screen.matter.ended-somehow"), space, gap("withheld"))
      : said(`screen.matter.ended-${ended}`),
    endedBy === null
      ? null
      : small(
          together(said("screen.matter.ended-by"), space, byWhom(String(endedBy.by), endedBy.at)),
          wordsOf(endedBy.why),
        ),
  );

/** How it can end: the ending that it may have, to be pressed with a reason; or what is still wanted. */
// canon:v2vz12 — Ending is a member's act, refused unless every breach pursued is shown put right and the consequences read addressed, or there was no breach
export function endingShown(
  view: MatterView,
  { escalation, exit, seen, breach }: Escalation,
  mayAct: boolean,
): View | null {
  // Nothing says which ending it may have, nor what is wanted, to whoever isn't told how each rule reads.
  if (breach === null) return null;
  const { mayEnd } = exit;
  if (mayEnd === null) {
    const isOpenYet = exit.norms.some(({ settled }) => settled === null);
    const isUnrighted = exit.consequences !== null && exit.consequences !== "addressed";
    const isAnyCured = exit.norms.some(({ settled }) => settled !== null && "cured" in settled);
    return subsection(
      "screen.matter.can-end",
      layout(
        "stack",
        small(said("screen.matter.can-end-not")),
        list(
          [
            isOpenYet ? said("screen.matter.wants-settled") : null,
            // Where nothing was put right yet the harm may still come to be asked for, or not at all.
            isUnrighted && (isOpenYet || isAnyCured) ? said("screen.matter.wants-righted") : null,
            !isOpenYet && !(isUnrighted && isAnyCured) ? said("screen.matter.wants-standing") : null,
          ].filter((one) => one !== null),
        ),
      ),
    );
  }
  const court = courtBefore(view.readings.court, "end_escalation");
  return subsection(
    "screen.matter.can-end",
    layout(
      "stack",
      said(`screen.matter.may-end-${mayEnd}`),
      !mayAct
        ? null
        : together(
            court.note,
            layout(
              "acts",
              act(OPS.endEscalation, {
                key: `end ${mayEnd}`,
                label: `screen.matter.end-${mayEnd}`,
                ...court.after,
                args: ({ reason }) => ({
                  escalation: String(escalation),
                  seen: asText(seen),
                  ending: mayEnd,
                  reason: { words: reason, drafted: null },
                }),
              }),
            ),
          ),
    ),
  );
}
