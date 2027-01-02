// How a paper that the record's keeper wrote reached the team, where the list takes it only as had from the body itself: from
// whom and when, by whose word, and who looked at it and agrees; and the form and the acts for these words.

import {
  act,
  changed,
  field,
  form,
  layout,
  paragraph,
  press,
  said,
  strong,
  subsection,
  together,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { naming, type Of } from "./answer-shown.ts";
import { dateShown } from "./dates.ts";
import { isBeingRead, readFirst } from "./edition-says.ts";
import { leavingForm } from "./laying.ts";
import { fieldOf, type HandedMade, mayLay, openForm, questionPlace, settled } from "./laying-seen.ts";
import { OPS } from "./ops.ts";
import { byWhom, courtBefore, line, small, space, wordsOf } from "./parts.ts";
import type { Laid } from "./rule-seen.ts";
import { documentNamed } from "./things.ts";

/** Why their words count for nothing now, where the day said can't be, with the paper's own day where the reader is told it. */
// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
const whyNotSo = ({ why, day }: NonNullable<NonNullable<Laid["handed"]>["cannotBe"]>): View =>
  together(
    changed(why === "before_its_day" ? "screen.matter.handed-before" : "screen.matter.handed-after"),
    day === null ? null : small(naming("screen.matter.handed-own-day", dateShown(day))),
  );
/** Whether this reader may agree to what another member said of who gave a paper. */
// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
export const mayAgreeTo = (of: Of, { documents, handed }: Pick<Laid, "documents" | "handed">): boolean =>
  handed !== null && handed.said !== null && handed.mayAgree && documents[0]?.document != null && mayLay(of) !== null;
/** What two members say of it, or what is wanted still, with what this reader may do; nothing of a paper that Civicsmith
 *  fetched or of which nobody's word is asked. */
// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
export function handedShown(of: Of, laid: Laid): View | null {
  const { handed } = laid;
  const document = laid.documents[0]?.document;
  if (handed === null || document == null) return null;
  const { view, rule, question } = of;
  const { said: word, agreed, closed } = handed;
  const pair = mayLay(of);
  const at = pair === null ? null : { ...pair, document: String(document) };
  const canAgree = mayAgreeTo(of, laid);
  const mayTakeBack = at !== null && handed.mayTakeBack.length > 0;
  const takeBack = (key: string, one: string): View | null =>
    at === null || !handed.mayTakeBack.some((its) => String(its) === one) || isBeingRead(view, rule)
      ? null
      : act(OPS.takeBackHanded, {
          key: `${key} ${laid.laid}`,
          tone: "quiet",
          args: () => ({ ...at, word: one }),
          then: settled(view),
        });
  return layout(
    "stack",
    strong(said("screen.matter.handed")),
    word === null
      ? closed === null
        ? together(
            small(said("screen.matter.handed-unsaid")),
            handed.known === null ? null : paragraph(said("screen.matter.handed-known"), space, written(handed.known)),
          )
        : null
      : paragraph(
          line(
            naming("screen.matter.handed-by", wordsOf(word.from)),
            naming("screen.matter.handed-on", dateShown(word.on)),
          ),
        ),
    handed.cannotBe === null ? null : whyNotSo(handed.cannotBe),
    word === null ? null : small(said("screen.matter.handed-said"), byWhom(String(word.by), word.at)),
    agreed === null ? null : small(said("screen.matter.handed-agreed"), byWhom(String(agreed.by), agreed.at)),
    agreed !== null || closed === null
      ? null
      : small(said(closed === "team_of_one" ? "screen.matter.handed-alone" : "screen.matter.handed-unnamed")),
    canAgree ? paragraph(strong(said("screen.matter.handed-wanted")), space, said("screen.matter.handed-look")) : null,
    canAgree && at !== null && word !== null
      ? act(OPS.agreeHanded, {
          key: `agree ${laid.laid}`,
          args: () => ({ ...at, word: String(word.act) }),
          then: settled(view),
        })
      : null,
    at === null || pair === null || !handed.maySay
      ? null
      : press({
          key: `handed ${laid.laid}`,
          label: word === null ? "screen.matter.say-handed" : "screen.matter.say-handed-again",
          means: "screen.matter.opens-form-means",
          does: () =>
            openForm(view, {
              of: pair,
              place: questionPlace(rule, question),
              does: "handed",
              question: question.question,
              document: at.document,
            }),
        }),
    mayTakeBack ? readFirst(view, rule) : null,
    agreed === null ? null : takeBack("agreed", String(agreed.act)),
    word === null ? null : takeBack("said", String(word.act)),
  );
}

/** The office that is said to have given a paper laid already, `null` for none. */
const officeKnown = (question: Of["question"], document: string): string | null =>
  question.laid.find(({ documents, handed }) => handed?.known != null && String(documents[0]?.document) === document)
    ?.handed?.known ?? null;

/** Whether a member's word on a paper stands, which one said anew takes the place of, with who agreed to it. */
const hasWord = (question: Of["question"], document: string): boolean =>
  question.laid.some(({ documents, handed }) => handed?.said != null && String(documents[0]?.document) === document);
/** The form for it: from whom, and the day; the day alone where an office is said to have given it. What was written as the file came in stands in no field. */
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
export function handedForm({ view, rule, question, known: { things } }: Of, made: HandedMade): View {
  const office = officeKnown(question, made.document);
  const court = courtBefore(view.readings.court, "say_handed");
  const [whom, day] = [fieldOf(made, "handed-from"), fieldOf(made, "handed-day")];
  return subsection(
    "screen.matter.say-handed",
    form(
      layout("note", said("screen.matter.say-handed-says")),
      small(documentNamed(things, made.document)),
      office === null
        ? field({
            name: whom,
            label: "screen.matter.handed-from",
            help: "screen.matter.handed-from-help",
            takes: "line",
            ownWords: true,
            most: 200,
          })
        : paragraph(said("screen.matter.handed-known"), space, written(office)),
      small(said(office === null ? "screen.matter.handed-kept" : "screen.matter.handed-known-says")),
      field({ name: day, label: "screen.matter.handed-day", takes: "day" }),
      court.note,
      hasWord(question, made.document) ? readFirst(view, rule) : null,
      layout(
        "acts",
        act(OPS.sayHanded, {
          key: fieldOf(made, "say-handed"),
          tone: "primary",
          ...court.after,
          args: ({ typed }) => {
            const [from, on] = [office ?? typed(whom).trim(), typed(day).trim()];
            if (from === "") return { missing: "screen.matter.handed-from-needed" };
            if (on === "") return { missing: "screen.matter.handed-day-needed" };
            return { ...made.of, document: made.document, from, on };
          },
          then: settled(view),
        }),
        leavingForm(view),
      ),
    ),
  );
}
