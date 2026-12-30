// The persons a draft names, each with the reason that allows it and what bears that out.

import { codeWord } from "@civicsmith/edge-words";
import {
  called,
  field,
  form,
  layout,
  row,
  said,
  section,
  strong,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { citesField, citesLine } from "./case-citing.ts";
import { type CaseView, type Draft, mayWrite } from "./case-seen.ts";
import { type Changed, changedIn, isAdding, opening, overtaken, saving, writtenBy } from "./case-writing.ts";
import { formOf, isOwner, line, missing, orNull, sentences } from "./parts.ts";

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
const BESIDE_MAX = 2000;

const back = (all: readonly Person[]) =>
  all.map(({ key, name, basis, beside, cites }, at) => ({
    ...{ key, name, basis, beside },
    cites: cites.map((cite, place) => ("unseen" in cite ? { keep: { in: at, cite: place } } : cite)),
  }));

/** Naming somebody with the reason, or changing that: `writes` is who, as the member opened it. */
function naming(view: CaseView, draft: Draft, all: readonly Person[], writes: Changed<Person> | null): View {
  const part = draft.parts.people;
  const {
    was: one,
    form: titled,
    at,
    over,
  } = writes ?? { was: undefined, form: "people-new", at: null, over: part.stamp };
  const of = formOf(view, titled);
  const now = at === null ? undefined : all[at];
  const cites = citesField(view, draft, of, one?.cites ?? [], now !== undefined);
  // Only an owner says why somebody is named beside such a fact, and only in a case that gives one.
  const asksBeside = isOwner(view) && ((draft.parts.person_facts.words ?? []).length > 0 || one?.beside != null);
  return form(
    writes === null ? null : overtaken(view, part, at),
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
    asksBeside
      ? field({
          name: `${of}-beside`,
          label: "screen.case.person-beside",
          help: "screen.case.person-beside-help",
          takes: "lines",
          most: BESIDE_MAX,
          ...(one?.beside != null && { starts: one.beside }),
        })
      : null,
    layout(
      "acts",
      saving(view, {
        ...{
          part: "people",
          over,
          key: of,
          form: titled,
          label: one === undefined ? "screen.case.person-add" : "screen.case.save",
        },
        words: (given) => {
          const name = orNull(given.typed(`${of}-name`));
          const basis = given.chosen(`${of}-basis`) ?? one?.basis ?? null;
          if (name === null) return missing("screen.case.person-name-needed");
          if (basis === null) return missing("screen.case.person-basis-needed");
          const stands = at === null || now === undefined ? null : { at, cites: now.cites };
          const beside = asksBeside ? orNull(given.typed(`${of}-beside`)) : (one?.beside ?? null);
          const made = { key: now?.key ?? null, name, basis, beside, cites: cites.chosen(given, stands) };
          return now === undefined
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
  const writes = may ? changedIn(view, "people", part, all, ({ key }) => key) : null;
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
                  one.beside === null ? null : sentences(said("screen.case.person-beside-is"), written(one.beside)),
                ),
                says: writes?.at === at ? naming(view, draft, all, writes) : null,
                end: may
                  ? layout(
                      "acts",
                      opening(
                        view,
                        { part: "people", stamp: part.stamp, key: one.key, was: one },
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
      may
        ? layout(
            "acts",
            opening(
              view,
              { part: "people", stamp: part.stamp },
              "screen.case.person-new",
              "screen.case.person-new-means",
            ),
          )
        : null,
      writes?.at === null ? naming(view, draft, all, writes) : null,
      may && isAdding(view, "people") ? naming(view, draft, all, null) : null,
    ),
    { means: "screen.case.people-means" },
  );
}
