// The persons a draft names, each with the reason that allows it and what bears that out.

import { codeWord } from "@civicsmith/edge-words";
import { called, field, form, layout, row, said, section, strong, type View, withIcon } from "@civicsmith/ui-shell";
import { citesField, citesLine } from "./case-citing.ts";
import { type CaseView, type Draft, mayWrite } from "./case-seen.ts";
import { isWriting, opening, overtaken, saving, writtenBy } from "./case-writing.ts";
import { OPS } from "./ops.ts";
import { courtOver, line, missing, orNull } from "./parts.ts";

type Person = NonNullable<Draft["parts"]["people"]["words"]>[number];
/** Why a case may name somebody, in the order they are offered. */
// canon:277yj4 — Every person a case names has a recorded basis, checked before publication
const BASES = [
  "act",
  "position",
  "tie",
  "interest",
  "consent",
  "already_public",
  "private_party",
] as const satisfies readonly Person["basis"][];
const LINE_MAX = 300;

const back = (all: readonly Person[]) =>
  all.map(({ key, name, basis, cites }, at) => ({
    ...{ key, name, basis },
    cites: cites.map((cite, place) => ("unseen" in cite ? { keep: { in: at, cite: place } } : cite)),
  }));

/** Naming somebody with the reason, or changing that. */
function naming(view: CaseView, draft: Draft, all: readonly Person[], at: number | null): View {
  const one = at === null ? undefined : all[at];
  const of = `person-${at}-${view.memory.done}`;
  const { stamp } = draft.parts.people;
  const over = view.memory.writing?.over ?? stamp;
  const cites = citesField(view, draft, of, one?.cites ?? [], at);
  return form(
    overtaken(view, draft),
    field({
      name: `${of}-name`,
      label: "screen.case.person-name",
      help: "screen.case.person-name-help",
      takes: "line",
      most: LINE_MAX,
      ...(one !== undefined && { starts: one.name }),
    }),
    field({
      name: `${of}-basis`,
      label: "screen.case.person-basis",
      help: one === undefined ? "screen.case.person-basis-help" : "screen.case.person-basis-stays",
      takes: { one: BASES.map((basis) => ({ value: basis, words: said(codeWord("case-document", basis)) })) },
      choices: "plain",
    }),
    cites.shown,
    layout(
      "acts",
      saving(view, {
        ...{ part: "people", over, key: of, label: one === undefined ? "screen.case.person-add" : "screen.case.save" },
        words: (given) => {
          const name = orNull(given.typed(`${of}-name`));
          const basis = given.chosen(`${of}-basis`) ?? one?.basis ?? null;
          if (name === null) return missing("screen.case.person-name-needed");
          if (basis === null) return missing("screen.case.person-basis-needed");
          const made = { key: one?.key ?? null, name, basis, cites: cites.chosen(given) };
          return one === undefined
            ? [...back(all), made]
            : back(all).map((each, place) => (place === at ? made : each));
        },
      }),
    ),
  );
}

export function people(view: CaseView, draft: Draft): View {
  const part = draft.parts.people;
  const all = part.words ?? [];
  const may = mayWrite(view, draft);
  const adding = { part: "people", over: part.stamp, at: null } as const;
  return section(
    codeWord("case-document", "people"),
    layout(
      "stack",
      layout("note", said("screen.case.people-say")),
      all.length === 0 && part.removed === null ? layout("note", said("screen.case.people-none")) : null,
      all.length === 0
        ? null
        : layout(
            "sheet",
            ...all.map((one, at) =>
              row({
                key: one.key,
                mark: withIcon("subject"),
                words: strong(called(one.name)),
                beneath: line(
                  said(codeWord("case-document", one.basis)),
                  citesLine(view, draft, one.cites, "screen.case.person-unshown"),
                ),
                says: may && isWriting(view, "people", at) ? naming(view, draft, all, at) : null,
                end: may
                  ? layout(
                      "acts",
                      opening(
                        view,
                        { part: "people", over: part.stamp, at },
                        "screen.case.change",
                        "screen.case.change-means",
                      ),
                      saving(view, {
                        ...{ part: "people", over: part.stamp, key: `out-${one.key}`, tone: "quiet" },
                        label: "screen.case.take-out",
                        words: () => (all.length === 1 ? null : back(all).filter((_, place) => place !== at)),
                      }),
                    )
                  : null,
              }),
            ),
          ),
      writtenBy(part),
      may ? courtOver(view, OPS.writeDraft) : null,
      may ? layout("acts", opening(view, adding, "screen.case.person-new", "screen.case.person-new-means")) : null,
      may && isWriting(view, "people", null) ? naming(view, draft, all, null) : null,
    ),
    { means: "screen.case.people-means" },
  );
}
