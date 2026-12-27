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
  paragraph,
  press,
  row,
  said,
  section,
  strong,
  subsection,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { type CaseView, type Draft, mayWrite } from "./case-seen.ts";
import { movedSince, opening, overtaken, saving, writtenBy } from "./case-writing.ts";
import { formDone, formOf, line, missing, orNull } from "./parts.ts";

/** The most characters of a line (`DRAFT_LIMITS` of `slice/case-drafts`). */
const LINE_MAX = 300;
type Detail = "title" | "addressed" | "area" | "offices";
/** The fields of a detail's form: what they are named by, what stands in them to begin with, and what is told once the
 *  member pauses in one. */
type Fields<Words> = {
  readonly of: string;
  readonly starts?: Words;
  readonly paused?: (typed: string) => void;
};

const lineField = (
  name: string,
  label: Phrase,
  help: Phrase | null,
  {
    starts,
    paused,
  }: { readonly starts?: string | undefined; readonly paused?: Fields<never>["paused"] | undefined } = {},
): View =>
  field({
    name,
    label,
    ...(help !== null && { help }),
    takes: "line",
    most: LINE_MAX,
    ...(starts !== undefined && { starts }),
    ...(paused !== undefined && { paused }),
  });

/** A detail that is written whole: what it says now, or that it isn't stated; and writing it. One that nobody has written
 *  has its form open by itself, and from the first words typed there it is known over which stamp they were: where
 *  somebody else writes it meanwhile, the form stays with what was typed, and says so. */
// canon:343836 — A write over a stale base is never silently applied
function detail<Words>(
  view: CaseView,
  draft: Draft,
  part: Detail,
  now: Words | null,
  given: {
    readonly title: Phrase;
    readonly shown: (now: Words) => View;
    readonly fields: (form: Fields<Words>) => readonly View[];
    readonly words: (given: Given, of: string) => unknown;
  },
): View {
  const { memory, remember } = view;
  const { stamp } = draft.parts[part];
  const first = `${part}-first`;
  const kept = memory[`begun_${part}`];
  const begun = kept?.form === formOf(view, first) ? kept : null;
  const writing = memory.writing?.part === part && begun === null ? memory.writing : null;
  const name = writing?.form ?? first;
  const of = formOf(view, name);
  const isOpen = now === null || begun !== null || writing !== null;
  const begins = (over: string): void => remember({ [`begun_${part}`]: { over, form: of } });
  return subsection(
    given.title,
    layout(
      "stack",
      now === null ? layout("small", said("screen.case.not-stated")) : given.shown(now),
      writtenBy(draft.parts[part]),
      !mayWrite(view, draft) || (now === null && begun === null && writing === null)
        ? null
        : layout(
            "acts",
            begun === null
              ? opening(view, { part, stamp, key: "whole", was: now }, "screen.case.change", "screen.case.change-means")
              : press({
                  key: `leave-${part}`,
                  label: "screen.case.leave-it",
                  means: "screen.case.leave-it-means",
                  tone: "quiet",
                  does: () => remember(formDone(view, first)),
                }),
          ),
      !mayWrite(view, draft) || !isOpen
        ? null
        : form(
            writing !== null
              ? overtaken(view, draft.parts[part])
              : begun === null || begun.over === stamp
                ? null
                : movedSince(() => begins(stamp)),
            ...given.fields({
              of,
              ...(writing !== null && { starts: writing.was as Words }),
              ...(now === null &&
                begun === null &&
                writing === null && {
                  paused: (typed: string) => {
                    if (typed.trim() !== "") begins(stamp);
                  },
                }),
            }),
            layout(
              "acts",
              saving(view, {
                ...{ part, over: begun?.over ?? writing?.over ?? stamp, key: of, form: name },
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
  const of = formOf(view, "related");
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
                beneath: line(called(one.team), identifier(one.address)),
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
            lineField(`${of}-title`, codeWord("case-drafts", "work_title"), null),
            lineField(`${of}-team`, "screen.case.related-team", null),
            lineField(`${of}-address`, "screen.case.related-address", "screen.case.related-address-help"),
            layout(
              "acts",
              saving(view, {
                ...{
                  part: "related_work",
                  over: part.stamp,
                  key: of,
                  form: "related",
                  label: "screen.case.related-add",
                },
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
      detail(view, draft, "title", title.words, {
        title: codeWord("case-document", "title"),
        shown: (now) => paragraph(strong(called(now))),
        fields: ({ of, ...more }) => [lineField(of, codeWord("case-document", "title"), null, more)],
        words: ({ typed }, of) => orNull(typed(of)) ?? missing("screen.case.detail-needed"),
      }),
      detail(view, draft, "addressed", addressed.words, {
        title: codeWord("case-document", "addressed"),
        shown: (now) => paragraph(strong(called(now.to)), called(" · "), called(now.for)),
        fields: ({ of, starts, paused }) => [
          lineField(`${of}-to`, codeWord("case-drafts", "to"), "screen.case.addressed-help", {
            starts: starts?.to,
            paused,
          }),
          lineField(`${of}-for`, codeWord("case-drafts", "for"), null, { starts: starts?.for, paused }),
        ],
        words: ({ typed }, of) => {
          const [to, what] = [orNull(typed(`${of}-to`)), orNull(typed(`${of}-for`))];
          return to === null || what === null ? missing("screen.case.addressed-needed") : { to, for: what };
        },
      }),
      detail(view, draft, "area", area.words, {
        title: "screen.case.area",
        shown: (now) => paragraph(strong(called(now))),
        fields: ({ of, ...more }) => [lineField(of, "screen.case.area", "screen.case.area-help", more)],
        words: ({ typed }, of) => orNull(typed(of)) ?? missing("screen.case.detail-needed"),
      }),
      relatedWork(view, draft),
      detail(view, draft, "offices", offices.words, {
        title: codeWord("case-drafts", "offices"),
        shown: (now) => layout("stack", ...now.map(called)),
        fields: ({ of, starts, paused }) => [
          field({
            name: of,
            label: codeWord("case-drafts", "offices"),
            help: "screen.case.offices-help",
            takes: "lines",
            ...(starts !== undefined && { starts: starts.join("\n") }),
            ...(paused !== undefined && { paused }),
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
