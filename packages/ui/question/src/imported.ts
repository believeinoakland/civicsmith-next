// Citing another team's finding: which case, which edition and which of its findings, of those the team has accepted.

import {
  type Choice,
  called,
  field,
  form,
  layout,
  type Phrase,
  quiet,
  said,
  section,
  state,
  type View,
} from "@civicsmith/ui-shell";
import { courtOver, mayDo, turnTo } from "./acting.ts";
import { afterCiting, citing } from "./citing.ts";
import { OPS } from "./ops.ts";
import { asked, turning, untold } from "./parts.ts";
import { onwardIn, type Question, type QuestionView } from "./seen.ts";
import { quoted } from "./targets.ts";

const text = (value: { readonly charAt: unknown }): string => value as unknown as string;
/** One of several, whose choice only shows what can be chosen next. */
const next = (
  name: string,
  label: Phrase,
  stands: string | null,
  all: readonly Choice[],
  choose: (value: string) => void,
) => field({ name, label, takes: { one: all }, choices: "menu", atOnce: { stands: stands ?? "", choose } });

/** The part of the page by which a finding of another team's case is cited; `null` where the team holds none. */
// canon:av8x9c — Accept
export function citeImported(view: QuestionView, question: Question): View | null {
  const { memory, readings, remember } = view;
  if (!mayDo(view, OPS.citeLeg)) return null;
  const { cases } = readings;
  if (cases === undefined || cases.is === "waiting") return null;
  const turned = onwardIn(memory, "cases");
  const pages = (more: string | null): View | null =>
    turning("cases-pages", turned, more, (to) => {
      remember({ imported: { case: null, edition: null } });
      turnTo(view, "cases", to);
    });
  if (cases.is !== "read")
    return layout(
      "stack",
      layout("small", said("screen.question.imported-cases"), called(" "), untold(cases)),
      pages(null),
    );
  const { items, next: more } = cases.value;
  if (items.length === 0 && turned.length === 0) return null;
  const { case: of, edition } = memory.imported;
  const finding = `imported-finding-${memory.done}`;
  return section(
    "screen.question.cite-imported",
    form(
      next(
        "imported-case",
        "screen.question.imported-case",
        of,
        items.map((one) => ({
          value: text(one.imported),
          words: called(
            [one.newest?.title, one.displayName].filter((name) => name != null).join(" · ") || text(one.case),
          ),
        })),
        (chosen) => remember({ imported: { case: chosen, edition: null } }),
      ),
      more === null || turned.length > 0 ? null : layout("small", said("screen.question.imported-more")),
      pages(more),
      of === null
        ? null
        : state(asked(readings.editions), (held) =>
            next(
              "imported-edition",
              "screen.question.imported-edition",
              edition === null ? null : String(edition),
              held.items.map((one) => ({
                value: String(one.edition),
                words: said({ key: "screen.question.edition-n", values: { edition: one.edition } }),
              })),
              (chosen) => remember({ imported: { case: of, edition: Number(chosen) } }),
            ),
          ),
      of === null || edition === null
        ? null
        : state(asked(readings.findings), (all) => {
            // canon:wv1dww — A leg on another published finding takes that finding's grade, names its edition, and is no stronger
            const taken = all.items.filter(({ acceptance }) => acceptance?.stands.is === "in_force");
            const rest = all.next === null ? null : layout("small", said("screen.question.more-than-shown"));
            if (taken.length === 0) return rest ?? layout("small", said("screen.question.imported-none"));
            return [
              rest,
              courtOver(view, OPS.citeLeg),
              field({
                name: finding,
                label: "screen.question.imported-finding",
                help: "screen.question.imported-finding-help",
                takes: { one: taken.map(({ ref, claim }) => ({ value: text(ref.finding), words: quoted(claim) })) },
                choices: "plain",
              }),
              citing(view, {
                name: "imported",
                question: question.question,
                label: "screen.question.cite-imported",
                rests: (given) => {
                  const ref = taken.find((one) => one.ref.finding === given.chosen(finding))?.ref;
                  return ref === undefined
                    ? { missing: "screen.question.imported-finding-needed" }
                    : {
                        target: {
                          kind: "imported_finding",
                          imported: text(ref.imported),
                          edition: ref.edition,
                          finding: text(ref.finding),
                        },
                      };
                },
                then: () => remember({ ...afterCiting(view), imported: { case: null, edition: null } }),
              }),
            ];
          }),
      layout("small", quiet(said("screen.question.imported-carries"))),
    ),
    { means: "screen.question.cite-imported-means" },
  );
}
