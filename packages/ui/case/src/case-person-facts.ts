// The facts about people that a draft calls material to its case, such as race or age, each with why and the findings it
// bears on; and an owner's word on what may give another.

import { codeWord } from "@civicsmith/edge-words";
import type { CaseWant } from "@civicsmith/slice-case-check-forms";
import {
  act,
  called,
  field,
  form,
  layout,
  list,
  row,
  said,
  section,
  strong,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { citesField, citesLine } from "./case-citing.ts";
import { calculationNamed } from "./case-needs.ts";
import { type CaseView, type Draft, draftOf, mayWrite, projectOf, workedQuestion } from "./case-seen.ts";
import { type Changed, changedIn, isAdding, opening, overtaken, saving, writtenBy } from "./case-writing.ts";
import { OPS } from "./ops.ts";
import { formOf, line, missing, note, orNull, small, told } from "./parts.ts";

type Fact = NonNullable<Draft["parts"]["person_facts"]["words"]>[number];
const which = ({ address }: Pick<CaseView, "address">) => ({
  project: projectOf(address),
  draft: draftOf(address) ?? "",
});
const LINE_MAX = 300;
const WHY_MAX = 2000;

const back = (all: readonly Fact[]) =>
  all.map(({ key, fact, why, cites }, at) => ({
    ...{ key, fact, why },
    cites: cites.map((cite, place) => ("unseen" in cite ? { keep: { in: at, cite: place } } : cite)),
  }));

/** Calling a fact material, or changing what was said of one: `writes` is which, as the member opened it. */
function calling(view: CaseView, draft: Draft, all: readonly Fact[], writes: Changed<Fact> | null): View {
  const part = draft.parts.person_facts;
  const {
    was: one,
    form: titled,
    at,
    over,
  } = writes ?? { was: undefined, form: "person_facts-new", at: null, over: part.stamp };
  const of = formOf(view, titled);
  const now = at === null ? undefined : all[at];
  const cites = citesField(view, draft, of, one?.cites ?? [], now !== undefined);
  return form(
    writes === null ? null : overtaken(view, part, at),
    field({
      name: `${of}-fact`,
      label: "screen.case.fact-which",
      help: "screen.case.fact-which-help",
      takes: "line",
      most: LINE_MAX,
      ...(one !== undefined && { starts: one.fact }),
    }),
    field({
      name: `${of}-why`,
      label: "screen.case.fact-why",
      help: "screen.case.fact-why-help",
      takes: "lines",
      most: WHY_MAX,
      ...(one !== undefined && { starts: one.why }),
    }),
    note("screen.case.fact-findings"),
    cites.shown,
    layout(
      "acts",
      saving(view, {
        ...{
          part: "person_facts",
          over,
          key: of,
          form: titled,
          label: one === undefined ? "screen.case.fact-add" : "screen.case.save",
        },
        words: (given) => {
          const [fact, why] = [orNull(given.typed(`${of}-fact`)), orNull(given.typed(`${of}-why`))];
          if (fact === null) return missing("screen.case.fact-which-needed");
          if (why === null) return missing("screen.case.fact-why-needed");
          const stands = at === null || now === undefined ? null : { at, cites: now.cites };
          const made = { key: now?.key ?? null, fact, why, cites: cites.chosen(given, stands) };
          return now === undefined
            ? [...back(all), made]
            : back(all).map((each, place) => (place === at ? made : each));
        },
      }),
    ),
  );
}

/** What the case tells of people's race, sex, age or the like, and why it may. */
// canon:ew2jnz — A published case gives a person's race, ethnicity, sex, age or the like only where that is material to the case
export function personFacts(view: CaseView, draft: Draft): View {
  const part = draft.parts.person_facts;
  const all = part.words ?? [];
  const may = mayWrite(view, draft);
  const writes = may ? changedIn(view, "person_facts", part, all, ({ key }) => key) : null;
  return section(
    codeWord("case-drafts", "person_facts"),
    layout(
      "stack",
      note("screen.case.facts-say"),
      all.length === 0 && part.removed === null ? note("screen.case.facts-none") : null,
      all.length === 0
        ? null
        : layout(
            "sheet",
            ...all.map((one, at) =>
              row({
                key: one.key,
                mark: withIcon("subject"),
                words: strong(called(one.fact)),
                beneath: line(written(one.why), citesLine(view, draft, one.cites, null, "screen.case.fact-matters-to")),
                says: writes?.at === at ? calling(view, draft, all, writes) : null,
                end: may
                  ? layout(
                      "acts",
                      opening(
                        view,
                        { part: "person_facts", stamp: part.stamp, key: one.key, was: one },
                        "screen.case.change",
                        "screen.case.change-means",
                      ),
                      saving(view, {
                        ...{ part: "person_facts", over: part.stamp, key: `out-${one.key}`, tone: "quiet" },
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
              { part: "person_facts", stamp: part.stamp },
              "screen.case.fact-new",
              "screen.case.fact-new-means",
            ),
          )
        : null,
      writes?.at === null ? calling(view, draft, all, writes) : null,
      may && isAdding(view, "person_facts") ? calling(view, draft, all, null) : null,
    ),
    { means: "screen.case.facts-means" },
  );
}

/** What was found that may give such a fact, with the ways to settle each; and, for an owner, the one word that none
 *  does. */
// canon:2d7jtz — A published case names a private person beside their race, ethnicity, sex, age or the like only where that is material to the case and its owners say why
export const factsFound = (
  view: CaseView,
  { found, shown }: Extract<CaseWant, { readonly want: "person_facts_said" }>,
  isOpen: boolean,
): View =>
  layout(
    "stack",
    list(
      found.map((one) =>
        "name" in one
          ? line(strong(called(one.name)), said("screen.case.found-person"))
          : line(
              calculationNamed(one.calculation, workedQuestion(view, one.calculation)),
              called(one.headings.join(", ")),
              said("screen.case.found-column"),
            ),
      ),
    ),
    isOpen ? small(said("screen.case.found-say")) : null,
    isOpen
      ? layout(
          "acts",
          act(OPS.acknowledgeForCase, {
            key: "person-facts",
            label: "screen.case.found-none",
            reason: "none",
            args: () => ({ ...which(view), shown, of: { personFacts: true as const } }),
            ...told(view, OPS.acknowledgeForCase),
          }),
        )
      : null,
  );
