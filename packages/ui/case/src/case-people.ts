// The persons a draft names, each with the reason that allows it and what bears that out.

import { codeWord } from "@civicsmith/edge-words";
import {
  called,
  field,
  form,
  type Given,
  layout,
  type Missing,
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

/** How a case may tell of somebody, in the order they are offered. */
const TOLD = ["by_name", "by_title", "by_both"] as const satisfies readonly Person["told"]["is"][];
const TOLD_AS = {
  by_name: "screen.case.person-by-name",
  by_title: "screen.case.person-by-title",
  by_both: "screen.case.person-by-both",
} as const satisfies Record<Person["told"]["is"], string>;
/** How the case tells of somebody listed, beneath their name; nothing of one told by name. */
// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
export const toldSaid = (told: Person["told"]): View | null =>
  told.is === "by_name"
    ? null
    : sentences(
        said(told.is === "by_title" ? "screen.case.person-told-title" : "screen.case.person-told-both"),
        written(told.title),
      );

/** How the case is to tell of somebody, as the form gives it, or what is missing: `of` names the form, and `was` is how it
 *  tells of them now, `null` for somebody new. A title written with nothing chosen would be dropped, and the name told in
 *  its place, so the member is asked. */
// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
export function toldIn(given: Given, of: string, was: Person["told"] | null): Person["told"] | Missing {
  const chosen = TOLD.find((is) => is === given.chosen(`${of}-told`)) ?? null;
  const is = chosen ?? was?.is ?? "by_name";
  const title = orNull(given.typed(`${of}-title`));
  if (is !== "by_name") return title === null ? missing("screen.case.person-title-needed") : { is, title };
  return chosen === null && title !== null ? missing("screen.case.person-told-needed") : { is };
}

const back = (all: readonly Person[]) =>
  all.map(({ key, name, told, basis, beside, cites }, at) => ({
    ...{ key, name, told, basis, beside },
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
      name: `${of}-told`,
      label: "screen.case.person-told",
      help: "screen.case.person-told-help",
      takes: { one: TOLD.map((is) => ({ value: is, words: said(TOLD_AS[is]) })) },
      choices: "plain",
    }),
    field({
      name: `${of}-title`,
      label: "screen.case.person-title",
      help: "screen.case.person-title-help",
      takes: "line",
      most: LINE_MAX,
      ...(one !== undefined && one.told.is !== "by_name" && { starts: one.told.title }),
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
          const told = toldIn(given, of, one?.told ?? null);
          if ("missing" in told) return told;
          const stands = at === null || now === undefined ? null : { at, cites: now.cites };
          const beside = asksBeside ? orNull(given.typed(`${of}-beside`)) : (one?.beside ?? null);
          const made = { key: now?.key ?? null, name, told, basis, beside, cites: cites.chosen(given, stands) };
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
                  toldSaid(one.told),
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
