// What a draft has to disclose: each contradiction in the record that bears on one of its findings, both sides of it, the
// team's own words on it, and an owner saying that they know of it. The team may explain a workbook that wasn't
// recomputed the same way.

import { codeWord } from "@civicsmith/edge-words";
import type { EndToldOtherwise, RuleToldOtherwise } from "@civicsmith/slice-case-check-forms";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import type { CopyContradiction } from "@civicsmith/slice-review-copies";
import {
  act,
  called,
  day,
  field,
  form,
  gap,
  layout,
  paragraph,
  row,
  said,
  section,
  strong,
  tension,
  thing,
  together,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { eventNamed } from "./case-citing.ts";
import { checkingAgain } from "./case-mending.ts";
import { calculationNamed } from "./case-needs.ts";
import { undrawn } from "./case-record.ts";
import {
  type CaseView,
  candidatesRead,
  conflictsIn,
  type Draft,
  documentsHeld,
  draftOf,
  evidenceOf,
  findingHere,
  isChecked,
  isOpenTo,
  mayWrite,
  projectOf,
  questionByKey,
  workedQuestion,
} from "./case-seen.ts";
import { SENTENCE_MAX } from "./case-statements.ts";
import { opening, overtaken, saving, writtenBy } from "./case-writing.ts";
import { type Answer, OPS } from "./ops.ts";
import {
  asked,
  caseWhen,
  courtOver,
  credited,
  documentAmong,
  enteredSaid,
  formOf,
  joined,
  line,
  missing,
  orNull,
  sentences,
  sideSays,
  small,
  space,
  told,
  unreadSaid,
  valueIn,
  wentFrom,
  whoAndWhen,
} from "./parts.ts";

type Disclosure = NonNullable<Draft["parts"]["disclosures"]["words"]>[number];
type Conflict = ReturnType<typeof conflictsIn>[number];
type Of = { readonly contradiction: string } | { readonly calculation: string };
const back = (all: readonly Disclosure[]) =>
  all.map(({ key, of, says }) => ("unseen" in of ? { key, says } : { of, says }));
const isOf = ({ of }: Disclosure, what: Of): boolean =>
  "contradiction" in what
    ? "contradiction" in of && of.contradiction === what.contradiction
    : "calculation" in of && of.calculation === what.calculation;

/** What tells one thing disclosed from another, wherever it stands on the page. */
const keyOf = (what: Of): string => ("contradiction" in what ? what.contradiction : what.calculation);
const ofKey = (key: string): Of => (key.startsWith("CTD-") ? { contradiction: key } : { calculation: key });

/** The team's words on one thing it discloses, and writing them. They are one statement though the thing bears on several
 *  findings, so it is written where the thing stands first: `isFirst` is whether it does here. */
function explaining(view: CaseView, draft: Draft, what: Of, isFirst = true): View {
  const part = draft.parts.disclosures;
  const all = part.words ?? [];
  const at = all.findIndex((one) => isOf(one, what));
  const held = all[at];
  const { writing } = view.memory;
  const isOpen = writing?.part === "disclosures" && writing.key === keyOf(what);
  const may = mayWrite(view, draft) && isFirst;
  const was = isOpen ? ((writing.was as Disclosure | null)?.says ?? null) : null;
  const of = isOpen ? formOf(view, writing.form) : "";
  return layout(
    "stack",
    held === undefined
      ? small(said("screen.case.explain-none"))
      : paragraph(strong(said("screen.published.publisher-says")), called(": "), written(held.says)),
    !may
      ? null
      : layout(
          "acts",
          opening(
            view,
            { part: "disclosures", stamp: part.stamp, key: keyOf(what), was: held ?? null },
            held === undefined ? "screen.case.explain" : "screen.case.change",
            "screen.case.explain-means",
          ),
          held === undefined
            ? null
            : saving(view, {
                ...{ part: "disclosures", over: part.stamp, key: `out-${held.key}`, tone: "quiet" },
                label: "screen.case.take-out",
                words: () => (all.length === 1 ? null : back(all).filter((_, each) => each !== at)),
              }),
        ),
    may && isOpen
      ? form(
          overtaken(view, part),
          field({
            name: of,
            label: "screen.case.explain-words",
            help: "screen.case.explain-help",
            takes: "lines",
            ownWords: true,
            most: SENTENCE_MAX,
            ...(was !== null && { starts: was }),
          }),
          layout(
            "acts",
            saving(view, {
              ...{ part: "disclosures", over: writing.over, key: of, form: writing.form, tone: "primary" },
              words: ({ typed }) => {
                const says = orNull(typed(of));
                const made = { of: what, says };
                return says === null
                  ? missing("screen.case.explain-needed")
                  : held === undefined
                    ? [...back(all), made]
                    : back(all).map((one, each) => (each === at ? made : one));
              },
            }),
          ),
        )
      : null,
  );
}

/** The words being written on something that is no longer among what the case discloses, or can't be told to be, so that
 *  none of them is lost. */
function elsewhere(view: CaseView, draft: Draft, listed: readonly string[] | null): View | null {
  const { writing } = view.memory;
  if (writing?.part !== "disclosures" || writing.key === null || listed?.includes(writing.key)) return null;
  return layout(
    "box",
    listed === null ? null : layout("note", said("screen.case.explain-gone")),
    explaining(view, draft, ofKey(writing.key)),
  );
}

/** Both sides of a contradiction, each in the record's own words; of one whose other side the owner may not see, only
 *  that there is one. */
// canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
function sides(view: CaseView, { conflict, unseen, end }: Conflict): View {
  if (end !== undefined) return "rule" in end ? ruleSide(view, end, unseen) : dutySide(view, end, unseen);
  if (unseen) return layout("note", said("screen.case.side-unseen"));
  const all = candidatesRead(view);
  const read = all.find((one) => one.is === "read" && one.value.candidate === conflict);
  if (read?.is !== "read") return unreadSaid(all.find(({ is }) => is !== "read") ?? { is: "waiting" }) ?? small();
  const side = (one: Answer<"readCandidate">["a"]): View => {
    const entered = enteredSaid(one);
    return together(
      one.words === null ? gap("withheld") : written(one.words),
      one.document?.title == null ? null : [called(" ("), called(one.document.title), called(")")],
      entered === null ? null : [space, said(entered)],
      one.readInPart ? [space, said("screen.case.read-in-part")] : null,
    );
  };
  return layout(
    "stack",
    wentFrom(view, read.value.removed),
    paragraph(strong(said("screen.published.side-one")), called(": "), side(read.value.a)),
    paragraph(strong(said("screen.published.side-other")), called(": "), side(read.value.b)),
  );
}

/** Of a duty whose law's end something not open to all the project tells otherwise: the leg that cites it, and, to an owner
 *  who may see that alone, what it says and what shows it. */
// canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
// canon:xpbt1b — What would fall due after its source ended is no longer owed
function dutySide(view: CaseView, { leg, last }: EndToldOtherwise, unseen: boolean): View {
  const shownBy = last?.of ?? null;
  const rule = said("screen.question.a-rule");
  return layout(
    "stack",
    small(said({ key: "screen.published.leg-of", values: { n: leg + 1 } })),
    layout("note", said(unseen ? "screen.case.side-unseen" : "screen.case.duty-otherwise")),
    last === null
      ? null
      : small(
          line(
            sentences(said(last.exact ? "screen.publish.ended-last" : "screen.publish.ended-latest"), day(last.day)),
            shownBy === null
              ? null
              : sentences(
                  said("screen.publish.ended-shown"),
                  shownBy.startsWith("STD-")
                    ? thing({ kind: "norm", id: shownBy, name: rule, card: [rule] })
                    : documentAmong(documentsHeld(view), shownBy),
                ),
          ),
        ),
  );
}

/** Of a rule of which something not open to all the project tells otherwise whether it was in force or bound the office, or
 *  another law of its list was in force: the rule, and where the case speaks of it; or of the act itself, the determination;
 *  or of an event, the leg that tells of it, or the event on the timeline. An owner who may see that reads it on the page of
 *  the rule, the act or the event. */
// canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
function ruleSide(view: CaseView, { rule, at }: RuleToldOtherwise, unseen: boolean): View {
  const name = said("screen.question.a-rule");
  return layout(
    "stack",
    small(
      line(
        rule === null ? null : thing({ kind: "norm", id: String(rule), name, card: [name] }),
        "leg" in at
          ? said({ key: "screen.published.leg-of", values: { n: at.leg + 1 } })
          : "event" in at
            ? eventNamed(view, at.event)
            : said(codeWord("case-drafts", "determination")),
      ),
    ),
    layout(
      "note",
      said(
        unseen
          ? "screen.case.side-unseen"
          : rule !== null
            ? "screen.case.rule-otherwise"
            : "determination" in at
              ? "screen.case.act-otherwise"
              : "screen.case.event-otherwise",
      ),
    ),
  );
}

/** Whether it is of a rule by which an act is judged, which the owners may leave out while the finding stays. */
// canon:1vvs96 — A case may claim no broken rule: whether it sets an act beside a rule is its owners' choice, in every edition
const isOfAct = ({ end }: Conflict): boolean => end !== undefined && "rule" in end && "determination" in end.at;
/** Whether it is of an event of the timeline, which they may leave out of it. */
// canon:wg1gr8 — The timeline of the case's findings is fixed at signing, and keeps what they did apart from what we did
const isOfEvent = ({ end }: Conflict): boolean => end !== undefined && "rule" in end && "event" in end.at;

function conflictRow(view: CaseView, draft: Draft, one: Conflict, words: View | null): View {
  const { acknowledged, shown } = one;
  return row({
    key: `${one.finding}-${one.conflict}`,
    mark: withIcon("flagged"),
    words: together(tension(findingHere(view, one.finding)), space, strong(findingHere(view, one.finding))),
    beneath: said(codeWord("case-checks", one.stated)),
    says: layout(
      "stack",
      // canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
      one.stated === "record_not_shown"
        ? layout(
            "note",
            said(
              isOfAct(one)
                ? "screen.case.points-to-source-rule"
                : isOfEvent(one)
                  ? "screen.case.points-to-source-event"
                  : "screen.case.points-to-source",
            ),
          )
        : null,
      sides(view, one),
      words,
      acknowledged !== null
        ? small(said("screen.published.acknowledged-by"), space, whoAndWhen(acknowledged.by, acknowledged.at))
        : shown === null || !isOpenTo(view, draft)
          ? null
          : layout(
              "acts",
              act(OPS.acknowledgeForCase, {
                key: `${one.finding}-${one.conflict}`,
                label: "screen.case.acknowledge-conflict",
                reason: "none",
                args: () => ({
                  project: projectOf(view.address),
                  draft: draftOf(view.address) ?? "",
                  shown,
                  of: { conflict: one.conflict, finding: one.finding },
                }),
                ...told(view, OPS.acknowledgeForCase),
              }),
            ),
    ),
  });
}

/** Which contradiction of the record the draft's copy states, by the very words of its sides, which the copy gives as the
 *  record does; `null` where that can't be told, as of one whose other side isn't shown. */
function conflictOf(view: CaseView, { sides: [first, second] }: CopyContradiction): string | null {
  if (second === undefined) return null;
  const { items = [], next = null } = valueIn(view.readings.conflicts) ?? {};
  const found = items.filter(({ a, b }) => {
    const says = [a.words, b.words];
    return "says" in second
      ? says.includes(first.says) && says.includes(second.says) && (first.says !== second.says || a.words === b.words)
      : says.includes(first.says);
  });
  return found.length === 1 && next === null ? (found[0]?.candidate ?? null) : null;
}

/** What is shown where the case isn't checked for the reader, who is no owner or whose draft is written no more: the
 *  contradictions as the draft's copy states them. Whoever writes the draft writes the team's words on each. */
// canon:w2wh7f — Anyone with edit permission writes a draft; only the project's owner issues or revokes a grant
function asDrawn(view: CaseView, draft: Draft): View {
  const all = evidenceOf(view)?.contradictions ?? null;
  if (all === null) return undrawn(view);
  const named = all.map((one) => conflictOf(view, one));
  return layout(
    "stack",
    layout("note", said("screen.case.tensions-owners")),
    all.length === 0
      ? layout("note", said("screen.case.tensions-none"))
      : layout(
          "sheet",
          ...all.map((one, at) => {
            const [first, second] = one.sides;
            const conflict = named[at] ?? null;
            const about = joined(
              one.findings.map((key) => {
                const question = questionByKey(view, key);
                return question === null ? said("screen.case.a-finding") : findingHere(view, question);
              }),
            );
            return row({
              key: `tension-${at}`,
              mark: withIcon("flagged"),
              words: together(tension(about), space, strong(about)),
              beneath: said(codeWord("case-document", one.standing)),
              says: layout(
                "stack",
                paragraph(strong(said("screen.published.side-one")), called(": "), sideSays(first)),
                second === undefined
                  ? null
                  : paragraph(
                      strong(said("screen.published.side-other")),
                      called(": "),
                      "says" in second ? sideSays(second) : said("screen.published.side-not-carried"),
                    ),
                conflict !== null
                  ? explaining(view, draft, { contradiction: conflict }, named.indexOf(conflict) === at)
                  : one.publisherSays === null
                    ? null
                    : paragraph(
                        strong(said("screen.published.publisher-says")),
                        called(": "),
                        written(one.publisherSays),
                      ),
                small(
                  one.acknowledged === null
                    ? said("screen.case.not-acknowledged")
                    : sentences(
                        said("screen.published.acknowledged-by"),
                        line(credited(one.acknowledged.by), caseWhen(one.acknowledged.at)),
                      ),
                ),
              ),
            });
          }),
        ),
  );
}

// canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
// canon:kz6rn4 — The disclosure is stated and attributed
export function tensions(view: CaseView, draft: Draft): View {
  const read = asked(view.readings.check);
  const part = draft.parts.disclosures;
  const isTheirs = isChecked(view, draft);
  const checked = isTheirs && read.is === "read" ? read.value.given : null;
  const conflicts = checked === null ? [] : conflictsIn(checked);
  // Each workbook that wasn't recomputed, once, whichever findings rest on it. One that differs no words let through.
  // canon:kss8r6 — A workbook in a case is disclosed as recomputed by the instance's engine, or as not recomputed here
  const figures = !isTheirs
    ? []
    : (evidenceOf(view)?.calculations ?? []).flatMap(({ calculation, workbook }) =>
        workbook?.recompute.outcome === "not_recomputed_here" ? [String(calculation)] : [],
      );
  const unread = isTheirs ? unreadSaid(read) : null;
  const drawn = isTheirs ? null : (evidenceOf(view)?.contradictions ?? null);
  const stated = (drawn ?? []).flatMap((one) => conflictOf(view, one) ?? []);
  // What is written already of something else, such as a contradiction that was settled since.
  const others = (part.words ?? []).filter(
    (one) =>
      !stated.some((contradiction) => isOf(one, { contradiction })) &&
      !conflicts.some(({ conflict }) => isOf(one, { contradiction: conflict })) &&
      !figures.some((calculation) => isOf(one, { calculation })),
  );
  const wanting = checked?.wants.some((one) => one.want === "readable" && one.part === "contradictions") ?? false;
  return section(
    "screen.case.tensions",
    layout(
      "stack",
      layout("note", said("screen.case.tensions-say")),
      !isTheirs
        ? asDrawn(view, draft)
        : (unread ??
            (conflicts.length === 0
              ? layout("note", said(wanting ? "screen.case.tensions-unread" : "screen.case.tensions-none"))
              : layout(
                  "sheet",
                  ...conflicts.map((one, at) =>
                    conflictRow(
                      view,
                      draft,
                      one,
                      one.end !== undefined
                        ? null
                        : explaining(
                            view,
                            draft,
                            { contradiction: one.conflict },
                            conflicts.findIndex(({ conflict }) => conflict === one.conflict) === at,
                          ),
                    ),
                  ),
                ))),
      isOpenTo(view, draft) && isTheirs ? courtOver(view, OPS.acknowledgeForCase) : null,
      conflicts.some(({ shown }) => shown !== null) ? layout("acts", checkingAgain(view, "tensions")) : null,
      ...figures.map((calculation) =>
        layout(
          "box",
          paragraph(said("screen.case.not-recomputed")),
          small(calculationNamed(calculation, workedQuestion(view, calculation))),
          explaining(view, draft, { calculation }),
        ),
      ),
      mayWrite(view, draft)
        ? elsewhere(
            view,
            draft,
            checked !== null
              ? [...conflicts.map(({ conflict }) => conflict), ...figures]
              : drawn !== null && valueIn(view.readings.conflicts) !== null
                ? stated
                : null,
          )
        : null,
      others.length === 0
        ? null
        : layout(
            "sheet",
            ...others.map((one) =>
              row({
                key: one.key,
                mark: withIcon("document"),
                words: written(one.says),
                beneath:
                  "unseen" in one.of
                    ? gap("withheld")
                    : said(codeWord("case-drafts", "contradiction" in one.of ? "contradiction" : "calculation")),
                end: mayWrite(view, draft)
                  ? saving(view, {
                      ...{ part: "disclosures", over: part.stamp, key: `out-${one.key}`, tone: "quiet" },
                      label: "screen.case.take-out",
                      words: () => {
                        const kept = back((part.words ?? []).filter(({ key }) => key !== one.key));
                        return kept.length === 0 ? null : kept;
                      },
                    })
                  : null,
              }),
            ),
          ),
      writtenBy(part),
    ),
    { means: "screen.case.tensions-means" },
  );
}

const publisherSaid = (all: readonly string[]): View =>
  all.length === 0
    ? small(said("screen.case.explain-none"))
    : layout(
        "stack",
        ...all.map((one) => paragraph(strong(said("screen.published.publisher-says")), called(": "), written(one))),
      );
/** The words of the prepared text on one contradiction, which that text knows by the finding it bears on and by the words
 *  of its sides; `null` where the sides can't be read, which is said in their place. A side of which something is covered,
 *  or that has no words, stands in the text otherwise than in the record: then the words on whatever the text has on that
 *  finding, and that is known for no other contradiction, are given, so that none is said to be unexplained that isn't. */
function wordsStated(view: CaseView, { chain, contradictions }: CaseDocument, one: Conflict): View | null {
  const isHidden = one.stated === "record_not_shown";
  const read = candidatesRead(view).flatMap((each) => (each.is === "read" ? [each.value] : []));
  const its = read.find(({ candidate }) => candidate === one.conflict) ?? null;
  if (its === null && !isHidden) return null;
  const key = chain.find(({ inquiry }) => String(inquiry) === String(one.finding))?.key;
  const all = contradictions.filter(
    ({ findings, standing }) => key !== undefined && findings.includes(key) && (standing === "not_shown") === isHidden,
  );
  const isOf = ({ sides: both }: CaseDocument["contradictions"][number], { a, b }: Answer<"readCandidate">): boolean =>
    both.every((side) => !("says" in side) || side.says === a.words || side.says === b.words);
  const alike = its === null ? all : all.filter((each) => isOf(each, its));
  const stated = alike.length > 0 ? alike : all.filter((each) => !read.some((other) => isOf(each, other)));
  return publisherSaid([...new Set(stated.flatMap(({ publisherSays }) => publisherSays ?? []))]);
}
/** The same of a case that another owner prepared, for one who is asked to agree to it: what its check tells, with the
 *  team's words as that very text has them, and nothing to write. */
// canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
// canon:kz6rn4 — The disclosure is stated and attributed
// canon:kss8r6 — A workbook in a case is disclosed as recomputed by the instance's engine, or as not recomputed here
export function tensionsStated(view: CaseView, draft: Draft, facts: CaseDocument): View {
  const read = asked(view.readings.check);
  const conflicts = read.is === "read" ? conflictsIn(read.value.given) : [];
  return section(
    "screen.case.tensions",
    layout(
      "stack",
      layout("note", said("screen.case.tensions-say")),
      unreadSaid(read) ??
        (conflicts.length === 0
          ? layout("note", said("screen.case.tensions-none"))
          : layout(
              "sheet",
              ...conflicts.map((one) =>
                conflictRow(view, draft, one, one.end === undefined ? wordsStated(view, facts, one) : null),
              ),
            )),
      ...(facts.calculations ?? []).flatMap(({ calculation, question, workbook, disclosed }) => {
        const isUndone = workbook?.recompute.outcome === "not_recomputed_here";
        return !isUndone && disclosed === null
          ? []
          : [
              layout(
                "box",
                isUndone ? paragraph(said("screen.case.not-recomputed")) : null,
                small(calculationNamed(String(calculation), question ?? null)),
                publisherSaid(disclosed === null ? [] : [disclosed]),
              ),
            ];
      }),
    ),
    { means: "screen.case.tensions-means" },
  );
}
