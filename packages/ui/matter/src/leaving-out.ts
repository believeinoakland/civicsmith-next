// Leaving something out of a question: what was brought to it, or a document that nobody brought. The member says which of
// three reasons it is and why, in their own words, with what shows it. That it is wrong is none of them: which of two
// documents counts, the list says.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  called,
  field,
  form,
  layout,
  type Phrase,
  press,
  row,
  said,
  strong,
  subsection,
  together,
  type View,
} from "@civicsmith/ui-shell";
import { naming, type Of, valueRead } from "./answer-shown.ts";
import { pickedRows, withPicked } from "./cause.ts";
import { choosingPiece } from "./choosing.ts";
import { readFirst } from "./edition-says.ts";
import { leavingForm } from "./laying.ts";
import { fieldOf, type LeavingMade, mayLay, openForm, questionPlace, remakeOf, settled } from "./laying-seen.ts";
import { wording } from "./matter-seen.ts";
import { OPS } from "./ops.ts";
import { choosingAtOnce, courtBefore, joined, small } from "./parts.ts";
import { isWithheld, type Laid } from "./rule-seen.ts";
import { documentNamed } from "./things.ts";

const WHY = ["another_act", "other_kind", "says_nothing"] as const satisfies readonly NonNullable<LeavingMade["why"]>[];
/** The most characters of what a member writes on it. */
const MOST = 2000;

function leavingPress(
  of: Of,
  key: string,
  begun: Pick<LeavingMade, "what" | "shown" | "documents">,
  from: Laid | null = null,
): View | null {
  const pair = mayLay(of);
  return pair === null
    ? null
    : press({
        key: `leave ${key}`,
        label: "screen.matter.leave-out",
        means: "screen.matter.opens-form-means",
        tone: "quiet",
        does: () =>
          openForm(
            of.view,
            {
              ...begun,
              of: pair,
              place: questionPlace(of.rule, of.question),
              does: "leave",
              question: of.question.question,
              why: null,
              shownBy: [],
            },
            { from },
          ),
      });
}
/** Leaving out a document that nobody has looked at for the question. */
export const leavingDocument = (of: Of, document: string): View | null =>
  leavingPress(of, document, {
    what: { document },
    shown: documentNamed(of.known.things, document),
    documents: [document],
  });
/** Leaving out something that was brought, while it stands. */
export function leavingLaid(of: Of, laid: Laid): View | null {
  if (laid.is !== "stands") return null;
  const documents = [
    ...new Set(laid.documents.flatMap(({ document }) => (document === null ? [] : [String(document)]))),
  ];
  const { things } = of.known;
  const begun = {
    what: { laid: String(laid.laid) },
    shown:
      laid.lays === "look"
        ? said(codeWord("norm-answers", laid.lays))
        : joined(documents.map((one) => documentNamed(things, one))),
    documents: laid.lays === "look" ? [] : documents,
  };
  // A refusal may name any paper of a search.
  return leavingPress(of, String(laid.laid), begun, laid);
}

/** What Civicsmith looks for in what is left out before it takes the reason, and what of that the page was told already.
 *  Where the document says otherwise the act is refused, and the refusal tells what was found. */
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
function lookedFor({ known: { judged }, rule, question }: Of, { what, why, documents }: LeavingMade): View | null {
  if (why === null) return null;
  const laid = "laid" in what ? question.laid.find((one) => String(one.laid) === what.laid) : undefined;
  const { kinds, lookedFor: answers, record } = question.form;
  if (why === "another_act") {
    const shownBy = judged.act.shownBy.map(({ document }) => String(document));
    return documents.some((one) => shownBy.includes(one)) ? small(said("screen.matter.leave-shows-act")) : null;
  }
  const isLook = laid?.lays === "look";
  const looks = small(said(isLook ? "screen.matter.leave-looks-each" : "screen.matter.leave-looks"));
  if (why === "other_kind") {
    const ofRecord = [record?.listed, record?.each, record?.keeper].flatMap((one) => one ?? []);
    const as = laid?.documents.map((one) => one.as);
    const all = [...kinds, ...(laid === undefined ? [] : ofRecord)].filter(
      ({ document, holds }) => holds.length > 0 && as?.includes(document) !== false,
    );
    const each = [...new Map(all.map((one) => [one.document, one])).values()];
    return each.length === 0
      ? null
      : layout(
          "stack",
          looks,
          ...each.map(({ calls, holds }) =>
            small(
              together(strong(called(calls)), called(".")),
              said({ key: "screen.matter.must-hold", values: { words: holds.join("; ") } }),
            ),
          ),
        );
  }
  // Of a search it is what the search itself found.
  if (isLook) return small(said("screen.matter.leave-looks-search"));
  const read = isWithheld(rule) || laid === undefined ? null : laid.reads;
  const found = [
    answers.length === 0 ? null : said({ key: "screen.matter.answered-by", values: { words: answers.join("; ") } }),
    read !== null && "value" in read ? naming("screen.matter.read-there", valueRead(read.value)) : null,
  ].filter((one) => one !== null);
  return found.length === 0 ? null : layout("stack", looks, ...found.map((one) => small(one)));
}

/** The form for it. */
// canon:1c4vfe — Where two documents disagree and neither ranks first, an outcome is stated only if both lead to it
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
export function leavingOutForm(of: Of, made: LeavingMade): View {
  const {
    view,
    known: { things },
  } = of;
  const remake = remakeOf(view, made);
  const court = courtBefore(view.readings.court, "leave_out");
  const words = fieldOf(made, "leave-why");
  const near = made.documents.map((document): { document: string; words: Phrase; name: View } => ({
    document,
    words: "screen.matter.in-this-document",
    name: documentNamed(things, document),
  }));
  return subsection(
    "screen.matter.leave-out",
    form(
      layout("note", said("screen.matter.leave-out-says")),
      layout("sheet", row({ key: "left", words: made.shown })),
      choosingAtOnce({
        name: fieldOf(made, "leave-as"),
        label: "screen.matter.leave-as",
        all: WHY.map((value) => ({ value, words: said(codeWord("norm-answers", value)) })),
        stands: made.why,
        choose: (value) => remake({ why: WHY.find((one) => one === value) ?? null }),
      }),
      lookedFor(of, made),
      field({
        name: words,
        label: "screen.matter.leave-why",
        help: "screen.matter.own-words-help",
        takes: "lines",
        ownWords: true,
        most: MOST,
      }),
      strong(said("screen.matter.what-shows-it")),
      pickedRows("left-by", made.shownBy, (shownBy) => remake({ shownBy })),
      choosingPiece(view, made, remake, {
        slot: "left-by",
        label: "screen.matter.look-left-by",
        near,
        take: (piece) => ({ shownBy: withPicked(made.shownBy, piece) }),
      }),
      court.note,
      readFirst(view, of.rule),
      layout(
        "acts",
        act(OPS.leaveOut, {
          key: fieldOf(made, "leave-out"),
          names: (item) => documentNamed(things, item),
          reason: "own",
          tone: "primary",
          ...court.after,
          args: (given) => {
            if (made.why === null) return { missing: "screen.matter.leave-as-needed" };
            const says = wording(given, words);
            if (says === null) return { missing: "screen.matter.leave-why-needed" };
            return {
              ...made.of,
              question: made.question,
              what: made.what,
              why: made.why,
              says,
              shownBy: made.shownBy.map(({ document, address }) => ({ document, address })),
            };
          },
          then: settled(view),
        }),
        leavingForm(view),
      ),
    ),
  );
}
