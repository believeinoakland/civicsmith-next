// What a draft has to disclose: each contradiction in the record that bears on one of its findings, both sides of it, the
// team's own words on it, and an owner saying that they know of it. A figure that has to be explained is disclosed the
// same way.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  called,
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
  together,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { undrawn } from "./case-record.ts";
import {
  type CaseView,
  candidatesRead,
  conflictsIn,
  type Draft,
  draftOf,
  evidenceOf,
  findingHere,
  isOpenTo,
  mayWrite,
  projectOf,
  questionByKey,
} from "./case-seen.ts";
import { SENTENCE_MAX } from "./case-statements.ts";
import { isWriting, opening, overtaken, saving, writtenBy } from "./case-writing.ts";
import { type Answer, OPS } from "./ops.ts";
import {
  asked,
  caseWhen,
  courtOver,
  credited,
  isOwner,
  joined,
  line,
  missing,
  orNull,
  sentences,
  small,
  space,
  told,
  unreadSaid,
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

/** The team's words on one thing it discloses, and writing them; `place` tells its form from the others'. */
function explaining(view: CaseView, draft: Draft, what: Of, place: number): View {
  const { stamp, words } = draft.parts.disclosures;
  const all = words ?? [];
  const at = all.findIndex((one) => isOf(one, what));
  const held = all[at];
  const isOpen = isWriting(view, "disclosures", place);
  const of = `disclosure-${place}-${view.memory.done}`;
  const may = mayWrite(view, draft);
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
            { part: "disclosures", over: stamp, at: place },
            held === undefined ? "screen.case.explain" : "screen.case.change",
            "screen.case.explain-means",
          ),
          held === undefined
            ? null
            : saving(view, {
                ...{ part: "disclosures", over: stamp, key: `out-${held.key}`, tone: "quiet" },
                label: "screen.case.take-out",
                words: () => (all.length === 1 ? null : back(all).filter((_, each) => each !== at)),
              }),
        ),
    may && isOpen
      ? form(
          overtaken(view, draft),
          field({
            name: of,
            label: "screen.case.explain-words",
            help: "screen.case.explain-help",
            takes: "lines",
            ownWords: true,
            most: SENTENCE_MAX,
            ...(held !== undefined && { starts: held.says }),
          }),
          layout(
            "acts",
            saving(view, {
              ...{ part: "disclosures", over: view.memory.writing?.over ?? stamp, key: of, tone: "primary" },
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

/** Both sides of a contradiction, each in the record's own words; of one whose other side the owner may not see, only
 *  that there is one. */
// canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
function sides(view: CaseView, { conflict, unseen }: Conflict): View {
  if (unseen) return layout("note", said("screen.case.side-unseen"));
  const all = candidatesRead(view);
  const read = all.find((one) => one.is === "read" && one.value.candidate === conflict);
  if (read?.is !== "read") return unreadSaid(all.find(({ is }) => is !== "read") ?? { is: "waiting" }) ?? small();
  const side = (one: Answer<"readCandidate">["a"]): View =>
    together(
      one.words === null ? gap("withheld") : written(one.words),
      one.document?.title == null ? null : [called(" ("), called(one.document.title), called(")")],
      one.readInPart ? [space, said("screen.case.read-in-part")] : null,
    );
  return layout(
    "stack",
    paragraph(strong(said("screen.published.side-one")), called(": "), side(read.value.a)),
    paragraph(strong(said("screen.published.side-other")), called(": "), side(read.value.b)),
  );
}

function conflictRow(view: CaseView, draft: Draft, one: Conflict, place: number): View {
  const { acknowledged, shown } = one;
  return row({
    key: `${one.finding}-${one.conflict}`,
    mark: withIcon("flagged"),
    words: together(tension(findingHere(view, one.finding)), space, strong(findingHere(view, one.finding))),
    beneath: said(codeWord("case-checks", one.stated)),
    says: layout(
      "stack",
      sides(view, one),
      explaining(view, draft, { contradiction: one.conflict }, place),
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

/** What a member who is no owner is shown: the contradictions as the draft's copy states them. */
function asDrawn(view: CaseView): View {
  const all = evidenceOf(view)?.contradictions ?? null;
  if (all === null) return undrawn(view);
  return layout(
    "stack",
    layout("note", said("screen.case.tensions-owners")),
    all.length === 0
      ? layout("note", said("screen.case.tensions-none"))
      : layout(
          "sheet",
          ...all.map((one, at) => {
            const [first, second] = one.sides;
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
                paragraph(strong(said("screen.published.side-one")), called(": "), written(first.says)),
                second === undefined
                  ? null
                  : paragraph(
                      strong(said("screen.published.side-other")),
                      called(": "),
                      "says" in second ? written(second.says) : said("screen.published.side-not-carried"),
                    ),
                one.publisherSays === null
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
  const checked = isOwner(view) && read.is === "read" ? read.value.given : null;
  const conflicts = checked === null ? [] : conflictsIn(checked);
  const figures =
    checked === null
      ? []
      : checked.faults.flatMap((one) =>
          one.check === "calculation_undisclosed" && one.calculation !== null ? [String(one.calculation)] : [],
        );
  // What is written already of something else, such as a contradiction that was settled since.
  const others = (part.words ?? []).filter(
    (one) =>
      !conflicts.some(({ conflict }) => isOf(one, { contradiction: conflict })) &&
      !figures.some((calculation) => isOf(one, { calculation })),
  );
  const unread = !isOwner(view) ? null : unreadSaid(read);
  const wanting = checked?.wants.some((one) => one.want === "readable" && one.part === "contradictions") ?? false;
  return section(
    "screen.case.tensions",
    layout(
      "stack",
      layout("note", said("screen.case.tensions-say")),
      !isOwner(view)
        ? asDrawn(view)
        : (unread ??
            (conflicts.length === 0
              ? layout("note", said(wanting ? "screen.case.tensions-unread" : "screen.case.tensions-none"))
              : layout("sheet", ...conflicts.map((one, at) => conflictRow(view, draft, one, at))))),
      isOpenTo(view, draft) && isOwner(view) ? courtOver(view, OPS.acknowledgeForCase) : null,
      ...figures.map((calculation, at) =>
        layout(
          "box",
          paragraph(said(codeWord("case-judging", "calculation_undisclosed"))),
          explaining(view, draft, { calculation }, conflicts.length + at),
        ),
      ),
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
