// The details of a draft: its title, whom it is addressed to and for what, its area of government, related work, and
// which addresses and telephone numbers in its words are an office's.

import { codeWord } from "@civicsmith/edge-words";
import {
  called,
  field,
  form,
  type Given,
  identifier,
  layout,
  type Phrase,
  row,
  said,
  section,
  strong,
  subsection,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { type CaseView, type Draft, mayWrite } from "./case-seen.ts";
import { isWriting, opening, overtaken, saving, writtenBy } from "./case-writing.ts";
import { OPS } from "./ops.ts";
import { courtOver, missing, orNull, sentences } from "./parts.ts";

/** The most characters of a line (`DRAFT_LIMITS` of `slice/case-drafts`). */
const LINE_MAX = 300;
type Detail = "title" | "addressed" | "area" | "offices";

const lineField = (name: string, label: Phrase, help: Phrase | null, starts: string | undefined): View =>
  field({
    name,
    label,
    ...(help !== null && { help }),
    takes: "line",
    most: LINE_MAX,
    ...(starts !== undefined && { starts }),
  });

/** A detail that is written whole: what it says now, or that it isn't stated; and writing it. */
function detail(
  view: CaseView,
  draft: Draft,
  part: Detail,
  given: {
    readonly title: Phrase;
    readonly shown: View | null;
    readonly fields: (of: string) => readonly View[];
    readonly words: (given: Given, of: string) => unknown;
  },
): View {
  const { stamp } = draft.parts[part];
  const may = mayWrite(view, draft);
  const isOpen = given.shown === null || isWriting(view, part, null);
  const of = `${part}-${view.memory.done}`;
  return subsection(
    given.title,
    layout(
      "stack",
      given.shown ?? layout("small", said("screen.case.not-stated")),
      writtenBy(draft.parts[part]),
      !may || given.shown === null
        ? null
        : layout(
            "acts",
            opening(view, { part, over: stamp, at: null }, "screen.case.change", "screen.case.change-means"),
          ),
      !may || !isOpen
        ? null
        : form(
            given.shown === null ? null : overtaken(view, draft),
            ...given.fields(of),
            layout(
              "acts",
              saving(view, {
                part,
                over: given.shown === null ? stamp : (view.memory.writing?.over ?? stamp),
                key: of,
                label: "screen.case.save-detail",
                words: (what) => given.words(what, of),
              }),
            ),
          ),
    ),
  );
}

/** Work that others or the team published and the case points a reader to. */
// canon:2cw2bn — Every published work product carries the standard metadata
function relatedWork(view: CaseView, draft: Draft): View {
  const part = draft.parts.related_work;
  const all = part.words ?? [];
  const may = mayWrite(view, draft);
  const of = `related-${view.memory.done}`;
  return subsection(
    codeWord("case-document", "related_work"),
    layout(
      "stack",
      all.length === 0
        ? layout("small", said("screen.case.not-stated"))
        : layout(
            "sheet",
            ...all.map((one, at) =>
              row({
                key: `related-${at}`,
                mark: withIcon("document"),
                words: strong(called(one.title)),
                beneath: [called(one.team), called(" · "), identifier(one.address)],
                end: may
                  ? saving(view, {
                      ...{ part: "related_work", over: part.stamp, key: `out-related-${at}`, tone: "quiet" },
                      label: "screen.case.take-out",
                      words: () => (all.length === 1 ? null : all.filter((_, place) => place !== at)),
                    })
                  : null,
              }),
            ),
          ),
      writtenBy(part),
      may
        ? form(
            lineField(`${of}-title`, codeWord("case-drafts", "work_title"), null, undefined),
            lineField(`${of}-team`, "screen.case.related-team", null, undefined),
            lineField(`${of}-address`, "screen.case.related-address", "screen.case.related-address-help", undefined),
            layout(
              "acts",
              saving(view, {
                ...{ part: "related_work", over: part.stamp, key: of, label: "screen.case.related-add" },
                words: ({ typed }) => {
                  const [title, team, address] = [
                    orNull(typed(`${of}-title`)),
                    orNull(typed(`${of}-team`)),
                    orNull(typed(`${of}-address`)),
                  ];
                  return title === null || team === null || address === null
                    ? missing("screen.case.related-needed")
                    : [...all, { title, team, address }];
                },
              }),
            ),
          )
        : null,
    ),
  );
}

export function details(view: CaseView, draft: Draft): View {
  const { title, addressed, area, offices } = draft.parts;
  return section(
    "screen.case.details",
    layout(
      "stack",
      layout("note", said("screen.case.details-say")),
      mayWrite(view, draft) ? courtOver(view, OPS.writeDraft) : null,
      detail(view, draft, "title", {
        title: codeWord("case-document", "title"),
        shown: title.words === null ? null : strong(called(title.words)),
        fields: (of) => [lineField(of, codeWord("case-document", "title"), null, title.words ?? undefined)],
        words: ({ typed }, of) => orNull(typed(of)) ?? missing("screen.case.detail-needed"),
      }),
      detail(view, draft, "addressed", {
        title: codeWord("case-document", "addressed"),
        shown:
          addressed.words === null
            ? null
            : sentences(strong(called(addressed.words.to)), called("·"), called(addressed.words.for)),
        fields: (of) => [
          lineField(`${of}-to`, codeWord("case-drafts", "to"), "screen.case.addressed-help", addressed.words?.to),
          lineField(`${of}-for`, codeWord("case-drafts", "for"), null, addressed.words?.for),
        ],
        words: ({ typed }, of) => {
          const [to, what] = [orNull(typed(`${of}-to`)), orNull(typed(`${of}-for`))];
          return to === null || what === null ? missing("screen.case.addressed-needed") : { to, for: what };
        },
      }),
      detail(view, draft, "area", {
        title: "screen.case.area",
        shown: area.words === null ? null : strong(called(area.words)),
        fields: (of) => [lineField(of, "screen.case.area", "screen.case.area-help", area.words ?? undefined)],
        words: ({ typed }, of) => orNull(typed(of)) ?? missing("screen.case.detail-needed"),
      }),
      relatedWork(view, draft),
      detail(view, draft, "offices", {
        title: codeWord("case-drafts", "offices"),
        shown: offices.words === null ? null : layout("stack", ...offices.words.map(called)),
        fields: (of) => [
          field({
            name: of,
            label: codeWord("case-drafts", "offices"),
            help: "screen.case.offices-help",
            takes: "lines",
            ...(offices.words !== null && { starts: offices.words.join("\n") }),
          }),
        ],
        words: ({ typed }, of) => {
          const all = typed(of)
            .split("\n")
            .flatMap((one) => orNull(one) ?? []);
          return all.length === 0 ? null : all;
        },
      }),
    ),
    { means: "screen.case.details-means" },
  );
}
