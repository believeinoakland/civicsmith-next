// Another team's case under another lens; doing its work again in a project of this team's; and resting one of this team's
// questions on a finding of it, which goes on at that question.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  type Choice,
  called,
  field,
  form,
  layout,
  link,
  list,
  type Reading,
  row,
  said,
  section,
  state,
  strength,
  strong,
  undetermined,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { againstSaid } from "./imported-findings.ts";
import { atOf, type Edition, findingsIn, type ImportedView, partOf, type Weighed, workedIn } from "./imported-seen.ts";
import { OPS } from "./ops.ts";
import {
  asked,
  badgesOf,
  barSaid,
  byAndWhen,
  choicesOf,
  contributes,
  formDone,
  formOf,
  line,
  missing,
  note,
  projectNamed,
  sentences,
  small,
  space,
  told,
  unreadSaid,
  valueIn,
  way,
} from "./parts.ts";

type Finding = Weighed["reweighing"]["findings"][number];
type Statement = Finding["made"][number]["alone"][number];

// ---- under another lens ----

/** Whose bar and lens the case is set against, chosen among the team's and those of the projects the member works in. */
// canon:962bct — An imported finding is shown against the importing team's own bar
export function whoseBar(view: ImportedView): View {
  const { memory, readings, remember } = view;
  const read = choicesOf([readings.own, false]);
  const weighed = valueIn(partOf(view, "against"));
  return layout(
    "stack",
    field({
      name: "under",
      label: "screen.imported-case.under",
      help: "screen.imported-case.under-help",
      takes: {
        one: [
          { value: "team", words: said("screen.imported-case.under-team") },
          ...workedIn(view).map(({ project, name }): Choice => ({ value: String(project), words: called(name) })),
        ],
      },
      choices: "menu",
      atOnce: {
        stands: memory.under ?? "team",
        choose: (value) => remember({ under: value === "team" ? null : value }),
      },
    }),
    read.beside,
    weighed === null
      ? null
      : small(
          weighed.ownBar.bar === "undetermined"
            ? undetermined(said("screen.imported-case.bar-untold"))
            : weighed.ownBar.bar === null
              ? said("screen.imported-case.bar-none")
              : barSaid(weighed.ownBar.bar, "screen.imported-case.your-bar"),
        ),
  );
}

/** A statement of bias by its text: one the case prints, or one of this side's own. */
function statementSaid(weighed: Weighed, one: Edition, { of, statement }: Statement): View {
  const found = [
    ...(of === "case" ? one.sourceLens.statements : []),
    ...(of === "reader" ? (weighed.own?.statements ?? []) : []),
  ].find(({ id }) => id === statement);
  return found === undefined
    ? called(statement)
    : line(
        sentences(
          said(of === "case" ? "screen.imported-case.statement-theirs" : "screen.imported-case.statement-ours"),
          said(codeWord("case-document", found.kind)),
        ),
        sentences(said("screen.published.lens-about"), called(found.subject)),
        written(found.text),
      );
}

/** Whether a finding moved, by which statements, and down which way they reach it. */
// canon:jkcfra — How regrade and rerun work
// canon:hdsv5x — Regrade a case under another lens, or rerun another team's work
function movedSaid(view: ImportedView, weighed: Weighed, one: Edition, its: Finding): ViewPart {
  const claimOf = (key: string): string | null => {
    const claim = findingsIn(view)?.find((other) => other.key === key)?.claim;
    return claim ?? null;
  };
  const { made, differences, notWeighed } = its;
  return [
    differences.length === 0
      ? small(said("screen.imported-case.lens-untouched"))
      : made.length === 0
        ? small(said("screen.imported-case.lens-same"))
        : null,
    ...made.map(({ axis, alone, together: jointly, untold }) =>
      layout(
        "stack",
        small(
          strong(said("screen.imported-case.lens-moved")),
          space,
          said(codeWord("basis", axis)),
          space,
          said(
            untold
              ? "screen.imported-case.made-untold"
              : alone.length > 0
                ? "screen.imported-case.made-alone"
                : "screen.imported-case.made-together",
          ),
        ),
        alone.length + jointly.length === 0
          ? null
          : list([...alone, ...jointly].map((by) => statementSaid(weighed, one, by))),
      ),
    ),
    differences.length === 0
      ? null
      : list(
          differences.map(({ by, change, effect, path }) => {
            const last = path.at(-1);
            const claim = last === undefined ? null : claimOf(last.finding);
            return line(
              sentences(
                said(
                  change === "reversed" ? "screen.imported-case.lens-reversed" : "screen.imported-case.lens-applied",
                ),
                statementSaid(weighed, one, by),
              ),
              said(codeWord("basis", effect.did)),
              last === undefined
                ? null
                : sentences(
                    said({ key: "screen.imported-case.lens-at", values: { leg: last.leg + 1 } }),
                    claim === null ? null : written(claim),
                  ),
            );
          }),
        ),
    notWeighed.legs.length + notWeighed.claims.length === 0
      ? null
      : small(said("screen.imported-case.lens-not-weighed")),
  ];
}

function weighedShown(view: ImportedView, one: Edition, weighed: Weighed): ViewPart {
  const { reweighing, own, against } = weighed;
  return [
    // canon:8ghvb1 — Undetermined is a first-class answer
    own !== null && own.fingerprint === null ? note("screen.imported-case.lens-own-none") : null,
    layout(
      "sheet",
      ...reweighing.findings.map((its) => {
        const claim = findingsIn(view)?.find(({ key }) => key === its.finding)?.claim;
        return row({
          key: its.finding,
          mark: withIcon("finding"),
          words: claim === undefined ? said("screen.published.a-finding-beneath") : written(claim),
          says: layout(
            "stack",
            strength({
              grades: badgesOf(its.published),
              phrase: said("screen.imported-case.as-published"),
              weakest: null,
            }),
            strength({
              grades: badgesOf(its.under),
              phrase: line(
                said("screen.imported-case.as-weighed"),
                againstSaid(against.find(({ key }) => key === its.finding)?.under, weighed),
              ),
              weakest: null,
            }),
            movedSaid(view, weighed, one, its),
          ),
        });
      }),
    ),
    small(said("screen.project.rerun-limit")),
  ];
}

/** Reading the case with its declared bias taken out, or under this side's own; nothing is kept of it. */
// canon:zp4ajy — Regrade is done by the open checker, and rerun in a project of the team's own
export function underLens(view: ImportedView, one: Edition): View {
  const { memory, remember } = view;
  return section(
    "screen.imported-case.lens",
    layout(
      "stack",
      small(said("screen.imported-case.lens-says")),
      whoseBar(view),
      field({
        name: "lens",
        label: "screen.imported-case.lens-read",
        takes: {
          one: [
            { value: "as_published", words: said("screen.imported-case.lens-as-published") },
            { value: "removed", words: said("screen.imported-case.lens-removed") },
            { value: "own", words: said("screen.imported-case.lens-own") },
          ],
        },
        choices: "plain",
        atOnce: {
          stands: memory.lens ?? "as_published",
          choose: (value) => remember({ lens: value === "removed" || value === "own" ? value : null }),
        },
      }),
      memory.lens === null
        ? null
        : state(partOf(view, "weighed") as Reading<Weighed>, (weighed) => weighedShown(view, one, weighed)),
    ),
    { means: "screen.published.lens-means" },
  );
}

// ---- in a project of one's own ----

/** The projects that do this work again, and declaring one that is to. The work goes on at that project. */
// canon:zp4ajy — Regrade is done by the open checker, and rerun in a project of the team's own
export function redoing(view: ImportedView, one: Edition): View {
  const { memory, readings, remember } = view;
  const name = formOf(view, "redo");
  const mine = workedIn(view);
  const nameOf = (id: string): string | null => mine.find(({ project }) => project === id)?.name ?? null;
  const read = partOf(view, "reruns");
  const taken = valueIn(read)?.items.filter(({ ended }) => ended === null) ?? [];
  // canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
  const owned = mine.filter(
    ({ position, project, active }) =>
      position === "owner" && active !== false && !taken.some((its) => its.project === project),
  );
  const choices = choicesOf([readings.own, false]);
  return section(
    "screen.imported-case.redo",
    layout(
      "stack",
      small(said("screen.imported-case.redo-says")),
      state(read, ({ items, next }) => [
        items.length === 0
          ? null
          : layout(
              "sheet",
              ...items.map(({ rerun, project, ended, by, at }) => {
                const known = nameOf(String(project));
                return row({
                  key: String(rerun),
                  mark: withIcon("project"),
                  words:
                    known === null
                      ? link(
                          `/app/project/${encodeURIComponent(String(project))}`,
                          said("screen.imported-case.redo-open"),
                        )
                      : projectNamed(String(project), known),
                  beneath: line(byAndWhen(String(by), at), ended === null ? null : said("screen.project.rerun-ended")),
                });
              }),
            ),
        next === null ? null : small(said("screen.docket.more")),
      ]),
      !contributes(view)
        ? null
        : owned.length === 0
          ? (choices.instead ?? small(said("screen.imported-case.redo-owners")))
          : form(
              field({
                name,
                label: "screen.imported-case.redo-which",
                takes: { one: owned.map((its) => ({ value: String(its.project), words: called(its.name) })) },
                choices: "menu",
              }),
              choices.beside,
              layout(
                "acts",
                act(OPS.startRerun, {
                  ...told(view, OPS.startRerun),
                  args: ({ chosen }) => {
                    const project = chosen(name);
                    return project === null ? missing("screen.imported-case.redo-needed") : { project, at: atOf(one) };
                  },
                  then: ({ written: { project } }) => {
                    remember(formDone(view, "redo"));
                    view.go(`/app/project/${encodeURIComponent(String(project))}`);
                  },
                }),
              ),
            ),
      contributes(view) ? layout("links", way("/app/projects", "screen.imported-case.redo-start")) : null,
    ),
    { means: "screen.imported-case.redo-means" },
  );
}

// ---- a question that rests on it ----

/** The way to a question that is to rest on a finding accepted here: which, of which project; it is cited there. */
// canon:fbgt6k — An accepted finding becomes read-only evidence marked as another team's, never stronger than the edition it came from
export function resting(view: ImportedView): View {
  const { memory, readings, remember } = view;
  const standing = (findingsIn(view) ?? []).filter(({ acceptance }) => acceptance?.stands.is === "in_force");
  const read = partOf(view, "findings");
  const own = choicesOf([readings.own, false]);
  const { project, question } = memory;
  return section(
    "screen.imported-case.rest",
    layout(
      "stack",
      small(said("screen.question.imported-carries")),
      read.is !== "read"
        ? unreadSaid(read)
        : standing.length === 0
          ? note(
              read.value.next === null && (memory.turned.findings ?? []).length === 0
                ? "screen.imported-case.rest-none"
                : "screen.imported-case.accepted-none-here",
            )
          : layout(
              "stack",
              workedIn(view).length === 0
                ? (own.instead ?? small(said("screen.imported-case.rest-no-project")))
                : field({
                    name: "rest-project",
                    label: "screen.imported-case.rest-project",
                    takes: {
                      one: workedIn(view).map((its) => ({ value: String(its.project), words: called(its.name) })),
                    },
                    choices: "menu",
                    atOnce: { stands: project ?? "", choose: (value) => remember({ project: value, question: null }) },
                  }),
              own.beside,
              project === null
                ? null
                : state(asked(readings.questions), ({ items, next }) => [
                    items.length === 0
                      ? small(said("screen.imported-case.rest-no-question"))
                      : field({
                          name: "rest-question",
                          label: "screen.imported-case.rest-question",
                          takes: {
                            one: items.map((its) => ({
                              value: String(its.question),
                              words:
                                its.words == null ? said("screen.document.a-question") : written(String(its.words)),
                            })),
                          },
                          choices: "menu",
                          atOnce: { stands: question ?? "", choose: (value) => remember({ question: value }) },
                        }),
                    next === null ? null : small(said("screen.project.choices-part")),
                  ]),
              question === null || project === null
                ? null
                : layout(
                    "stack",
                    layout(
                      "links",
                      way(
                        `/app/question/${encodeURIComponent(question)}/${encodeURIComponent(project)}`,
                        "screen.imported-case.rest-go",
                      ),
                    ),
                    small(said("screen.imported-case.rest-go-says")),
                  ),
            ),
    ),
    { means: "screen.imported-case.rest-means" },
  );
}
