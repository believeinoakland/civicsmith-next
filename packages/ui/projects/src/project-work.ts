// Project: how far it has come and what each stage needs, the bar it holds its questions to, its objective in short, and
// the documents and other things it selected.

import { codeWord } from "@civicsmith/edge-words";
import type { BarDeclared } from "@civicsmith/slice-project-stances";
import type { Gap } from "@civicsmith/slice-projects";
import {
  act,
  called,
  fold,
  gap,
  layout,
  link,
  type Phrase,
  paragraph,
  type Reading,
  row,
  said,
  screenAddress,
  section,
  state,
  strong,
  thing,
  together,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { choosing } from "./looking.ts";
import { gapSaid, needStands, progressSaid } from "./objective-said.ts";
import { type Answer, OPS } from "./ops.ts";
import {
  AT,
  byAndWhen,
  documentAmong,
  joined,
  noneOf,
  sentences,
  space,
  subjectAmong,
  turning,
  untoldIn,
  wentFrom,
  wordsOf,
} from "./parts.ts";
import { waited } from "./project-dates.ts";
import {
  caseTitle,
  foundIn,
  from,
  isIn,
  openIt,
  type ProjectView,
  projectOf,
  publicCase,
  questionKnown,
} from "./project-seen.ts";
import { stageBars, stageTold } from "./stage.ts";

type Work = Answer<"readProject">;

// ---- the stage, and the bar beside it ----

/** A bar in words, an axis it leaves unset among them. */
// canon:5mhwtg — A project that declares no bar has none, stated as absent and never as zero
const barWhole = ({ bar }: Pick<BarDeclared, "bar">): View =>
  joined(
    (["capture", "connection"] as const).map((axis) =>
      together(
        said(codeWord("basis", axis)),
        space,
        bar[axis] === null ? said("screen.project.bar-unset") : strong(called(bar[axis])),
      ),
    ),
    " · ",
  );

function barLine({ readings: { bar: read } }: ProjectView): View {
  return state(read, ({ bar, teamDefault, history }) =>
    together(
      layout(
        "small",
        together(
          strong(said("screen.project.bar-of")),
          space,
          bar === null ? said("screen.project.bar-none") : barWhole(bar),
        ),
      ),
      bar === null && teamDefault !== null && teamDefault !== "undetermined"
        ? layout("small", sentences(said("screen.project.bar-usual"), barWhole({ bar: teamDefault })))
        : null,
      fold(
        "bars",
        "screen.project.bar-history",
        together(
          layout("small", said("screen.project.bar-is")),
          history.items.length === 0
            ? null
            : layout(
                "sheet",
                ...history.items.map((one) =>
                  row({
                    key: one.why.act,
                    words: one.bar === null ? said("screen.project.bar-withdrawn") : barWhole({ bar: one.bar }),
                    beneath: byAndWhen(one),
                    says: wordsOf(one.why),
                  }),
                ),
              ),
          history.next === null ? null : layout("small", said("screen.project.newest-alone")),
        ),
      ),
    ),
  );
}

/** What earned a stage, by its name here: a question of the project's, or its published case. */
const earning =
  (view: ProjectView) =>
  (id: string): View | null => {
    if (!id.startsWith("CASE-")) return questionKnown(view, id);
    const title = caseTitle(view, { draft: null, case: id });
    return link(publicCase(id), title === null ? said("screen.project.stage-by-case") : called(title));
  };

// canon:wy6bqk — See where a project stands: its stage and its cases' readiness
export const standing = (view: ProjectView): View =>
  state(view.readings.work, ({ stage, changedSinceClosed }) =>
    together(
      layout("beside", layout("stack", stageBars(stage)), layout("stack", barLine(view))),
      changedSinceClosed ? layout("note", said("screen.project.changed-since-closed")) : null,
      section("screen.project.stages", stageTold(stage, earning(view)), { means: "screen.project.stages-means" }),
    ),
  );

// ---- the objective, in short ----

/** Things that are missing, a line each; `labels` name whom or what a flow is about. */
export function gapRows(
  view: Parameters<typeof questionKnown>[0] & Parameters<typeof wentFrom>[0],
  gaps: readonly Gap[],
  labels: Answer<"labelsOf">,
): View {
  const named = (id: string): View => subjectAmong(labels, id);
  return layout(
    "sheet",
    ...gaps.map((one) =>
      row({
        key: one.gap,
        mark: withIcon("status"),
        words: gapSaid(one, named, (id) => questionKnown(view, id)),
        ...(one.lacks === "stage" && { beneath: wentFrom(view, one.stage.removed) }),
      }),
    ),
  );
}

const missing = (view: ProjectView): View =>
  state(view.readings.gaps, ({ given: { gaps, removed }, each: [names] }) =>
    together(
      wentFrom(view, untoldIn(view.readings.work, removed)),
      gaps.items.length === 0
        ? gaps.withheld
          ? layout("small", gap("withheld"))
          : layout("stack")
        : together(
            strong(said("screen.project.missing")),
            gapRows(view, gaps.items, names?.is === "read" ? names.value : []),
            gaps.next === null && !gaps.withheld ? null : layout("small", said("screen.project.missing-more")),
          ),
    ),
  );

const objectiveIn = (view: ProjectView, { objective, condition, progress }: Work): View =>
  together(
    objective === null
      ? layout("note", said("screen.project.no-objective"))
      : layout("stack", paragraph(wordsOf(objective.statement)), layout("small", byAndWhen(objective))),
    layout(
      "sheet",
      row({ key: "progress", mark: withIcon("status"), words: progressSaid(progress) }),
      ...(condition === null
        ? []
        : progress.needs.map((need) =>
            row({
              key: need.key,
              words: need.needs === "evidence" ? questionKnown(view, need.question) : said("screen.project.need-flow"),
              beneath: together(needStands(need), wentFrom(view, need.removed)),
            }),
          )),
    ),
    condition === null ? null : missing(view),
    layout("small", said("screen.project.from-what-you-see")),
    layout(
      "links",
      link(screenAddress(AT.objective, { subject: projectOf(view.address) }), said("screen.project.open-objective")),
    ),
  );

// canon:9543p5 — Progress toward the condition is computed from the record, never reported by a member
export const objective = (view: ProjectView): View =>
  section(
    "screen.objective.title",
    state(view.readings.work, (work) => objectiveIn(view, work)),
    { means: "screen.project.objective-means" },
  );

// ---- its documents, and what else it selected ----

/** Whatever else it selected that isn't in the registry, by the kind its id tells. */
const OTHERS: Readonly<Record<string, { readonly kind: string; readonly words: Phrase }>> = {
  INQ: { kind: "question", words: "screen.find.kind-question" },
  OBS: { kind: "observation", words: "screen.find.kind-observation" },
};

/** Something the record holds, by its name: a document and a subject by what was asked of them (`each`), a question by its
 *  words, a step by its work, and anything else by what it is. */
export function recordNamed(
  view: Parameters<typeof waited>[0],
  each: readonly Reading<Answer<"heldDocument"> | Answer<"labelsOf">>[],
  id: string,
): View {
  if (id.startsWith("INFO-"))
    return documentAmong(
      each.flatMap((one) => (one.is === "read" && "document" in one.value ? [{ is: "read", value: one.value }] : [])),
      id,
    );
  if (id.startsWith("INQ-")) return questionKnown(view, id);
  if (id.startsWith("STEP-")) return waited(view, { step: id });
  const labels = each.flatMap((one) => (one.is === "read" && !("document" in one.value) ? one.value : []));
  const label = labels.find((one) => one.id === id)?.label ?? null;
  if (label !== null)
    return thing({ kind: "entity", id, name: called(label), card: [called(label), said("screen.find.kind-subject")] });
  const { kind, words } = OTHERS[id.split("-")[0] ?? ""] ?? { kind: "other", words: "screen.find.kind-other" as const };
  return thing({ kind, id, name: said(words), card: [said(words)] });
}

type Selected = Answer<"selection">["items"][number]["selected"];
/** Where in the list a thing stands, and how an act names it again. */
export const keyOf = (one: Selected): string =>
  "piece" in one ? `${one.piece.document}-${one.piece.address}` : String(one.record);

function selectedRows(
  view: ProjectView,
  { given, each }: Extract<ProjectView["readings"]["selection"], { is: "read" }>["value"],
) {
  const project = projectOf(view.address);
  const named = (id: string): View => recordNamed(view, each, id);
  return given.items.map(({ selected, by, at, gone }) => {
    const id = String("piece" in selected ? selected.piece.document : selected.record);
    const key = keyOf(selected);
    return row({
      key,
      mark: withIcon(id.startsWith("INFO-") ? "document" : id.startsWith("INQ-") ? "question" : "subject"),
      words: sentences(strong(named(id)), "piece" in selected ? said("screen.project.a-passage") : null),
      beneath: gone ? said("screen.project.selected-gone") : byAndWhen({ by, at }),
      end: layout(
        "acts",
        id.startsWith("INFO-") && !gone ? openIt(from("document", project, id)) : null,
        isIn(view)
          ? act(OPS.changeSelection, {
              key: `out-${key}`,
              label: "screen.themes.take-out",
              tone: "quiet",
              reason: "none",
              args: () => ({ project, add: [], remove: [selected], why: null }),
            })
          : null,
      ),
    });
  });
}

/** What the project selected as bearing on its work, documents among it, each held by reference. */
// canon:emc1p6 — A project holds its selection of what bears on its objective by reference, never by copy
export function documents(view: ProjectView): View {
  const { address, memory, readings, remember } = view;
  const project = projectOf(address);
  return together(
    layout(
      "acts",
      link(from("find-in", project), withIcon("search", said("screen.project.find-in")), { as: "button" }),
      link(from("add", project), withIcon("add", said("screen.project.add-document"))),
    ),
    section(
      "screen.project.documents",
      together(
        state(readings.selection, (read) =>
          together(
            read.given.items.length === 0
              ? noneOf("screen.project.documents-none", read.given.withheld || read.given.sourceWithheld)
              : layout("sheet", ...selectedRows(view, read)),
            read.given.withheld || read.given.sourceWithheld
              ? layout("small", said("screen.projects.some-withheld"))
              : null,
            turning("selected", memory.selectedOn, read.given.next, (selectedOn) => remember({ selectedOn })),
          ),
        ),
        layout(
          "links",
          link(from("held", project), said("screen.project.documents-waiting")),
          link(from("find", project), said("screen.project.find-from-here")),
        ),
        isIn(view)
          ? fold(
              "select",
              "screen.project.select",
              together(
                layout("small", said("screen.project.select-says")),
                choosing({
                  of: "selected",
                  label: "screen.project.select-words",
                  looking: memory.looking,
                  found: foundIn(view),
                  already:
                    readings.selection.is === "read"
                      ? readings.selection.value.given.items.flatMap(({ selected }) =>
                          "record" in selected ? [String(selected.record)] : [],
                        )
                      : [],
                  look: (looking) => remember({ looking }),
                  take: (id) =>
                    act(OPS.changeSelection, {
                      key: `in-${id}`,
                      label: "screen.project.select-it",
                      reason: "none",
                      args: () => ({ project, add: [{ record: id }], remove: [], why: null }),
                    }),
                }),
              ),
            )
          : null,
      ),
      { means: "screen.project.documents-means" },
    ),
  );
}
