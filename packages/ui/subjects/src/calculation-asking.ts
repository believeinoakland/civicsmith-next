// Asking for the assistant's work in analysis: how to work something out, what a table's columns hold, where a table is in
// its file, and what a remark on a spreadsheet means. Each request comes to the member, who does the work or starts the
// assistant on it, and it names what they chose and nothing else.

import type { ProjectStanding } from "@civicsmith/kernel-authority";
import type { LintKind } from "@civicsmith/substrate-analysis";
import type { AnalysisAsked } from "@civicsmith/substrate-analysis-proposals";
import type { Table } from "@civicsmith/substrate-datasets";
import {
  act,
  type Choice,
  called,
  form,
  type Given,
  layout,
  link,
  type Phrase,
  said,
  screenAddress,
  subsection,
  type View,
  type ViewPart,
} from "@civicsmith/ui-shell";
import { at, line, sourceIn } from "./calculation-fields.ts";
import type { From } from "./calculation-forms.ts";
import { type CalculationView, cleared, isRead } from "./calculation-page.ts";
import { chooseTable } from "./calculation-tables.ts";
import { OPS } from "./ops.ts";
import { AT, atTimes, gapless, menu, note } from "./parts.ts";

const SEES: readonly ProjectStanding["position"][] = ["joined", "owner"];
/** The member's projects to choose from, each by its name. */
export const projectsOf = (all: readonly ProjectStanding[]): readonly Choice[] =>
  all
    .filter(({ position }) => SEES.includes(position))
    .map(({ project, name }) => ({ value: project as string, words: called(name) }));
/** The project that something made from what is of `focus` is made in, as the act is sent: none where the member was read
 *  to take no part in it, since only who does may name it. */
// canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
export const focusSent = <P extends string>(view: CalculationView, focus: P | null): P | null =>
  isOut(view, focus) ? null : focus;
/** Whether the member was read to take no part in that project. */
export function isOut({ readings }: CalculationView, focus: string | null): boolean {
  const own = isRead(atTimes(readings.projects));
  return focus !== null && own !== null && !projectsOf(own).some(({ value }) => value === focus);
}
/** Who will be able to read a calculation made in a project, said before it is made. */
// canon:x6e7zq — Calculation
export const whoReads = (sent: string | null): ViewPart =>
  sent === null ? null : note("screen.calculation.start-who-sees");
/** The project a request is for: what is limited to one is read in that one alone. None is chosen for the member. */
// canon:4d7cme — A run names its context: a question, a project, or the team's record alone
export function forWhichProject(view: CalculationView): ViewPart {
  const projects = atTimes(view.readings.projects);
  if (projects?.is === "refused" || projects?.is === "unreached") return note("screen.calculation.projects-unread");
  const mine = projects?.is === "read" ? projectsOf(projects.value) : [];
  if (mine.length === 0) return null;
  return menu(
    at(view, "project"),
    "screen.calculation.ask-project",
    [{ value: "", words: said("screen.calculation.ask-no-project") }, ...mine],
    "screen.calculation.ask-project-help",
  );
}

/** Where what comes of a request waits for the member, from any other page of these. */
export const whereItWaits = ({ address }: CalculationView): ViewPart =>
  address.subject === null
    ? null
    : layout("note", said("screen.calculation.ask-waits"), gapless, link(ALL, said("screen.calculation.title")));
const ALL = screenAddress(AT.calculation, { subject: null });

/** Asking for one of them, for the project chosen beside it. What else stands typed on the page stays. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
// canon:3f1ekm — Every journey and screen is designed both ways, with and without the assistant
const asking = (
  view: CalculationView,
  label: Phrase,
  asked: (given: Given) => AnalysisAsked | { readonly missing: Phrase },
  then?: () => void,
): View =>
  act(OPS.askForAnalysis, {
    label,
    reason: "none",
    args: (given) => {
      const ask = asked(given);
      return "missing" in ask ? ask : ({ project: given.chosen(at(view, "project")) || null, ask } as never);
    },
    // What was asked is told here by something it names, once it stands.
    next: async (_answer, given) => {
      const ask = asked(given);
      if (!("missing" in ask)) view.remember({ askedOn: aboutOf(view, ask) });
    },
    ...(then !== undefined && { then }),
  });
/** Something that a request names, by which it is found. */
function aboutOf({ memory: { source } }: CalculationView, ask: AnalysisAsked): CalculationView["memory"]["askedOn"] {
  if ("lint" in ask) return { kind: "calculation", id: String(ask.lint.calculation) };
  if ("types" in ask) return { kind: "table", id: String(ask.types.table) };
  // Of a table's place its file is sent, and the request names a document that holds it.
  const from = source.table.chosen?.passage.document;
  if ("structure" in ask) return from === undefined ? null : { kind: "document", id: String(from) };
  const { tables, documents, facts, calculations } = ask.recipe;
  const named = (kind: string, ids: readonly unknown[]) => ids.slice(0, 1).map((id) => ({ kind, id: String(id) }));
  const [first = null] = [
    ...named("table", tables),
    ...named("document", documents),
    ...named("money", facts),
    ...named("calculation", calculations),
  ];
  return first;
}

/** What a question is asked from where the page is of something: a table, a trail's figures or a calculation. */
const chosenIn = (from: From | null) => ({
  tables: from !== null && "table" in from ? [from.table.key as string] : [],
  facts: from !== null && "money" in from ? from.money : [],
  calculations: from !== null && "again" in from ? [from.again.id as string] : [],
});

/** Asking how to work something out: the member's question, and what it is to be worked out from, which they choose. */
// canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
// canon:fahg3b — The assistant may propose a recipe, a table's types or structure, and explain lint; each is a proposal a member adopts
export function askHow(view: CalculationView, from: From | null): View {
  const { table, source } = view.memory;
  const own = chosenIn(from);
  return form(
    note("screen.calculation.ask-says"),
    whereItWaits(view),
    line(view, "ask", "screen.calculation.question", "screen.calculation.question-help", true),
    from === null ? null : note("screen.calculation.ask-from-this"),
    chooseTable(view, from === null ? "screen.calculation.ask-table" : "screen.calculation.ask-other-table"),
    sourceIn(view, "table", "screen.calculation.ask-document"),
    forWhichProject(view),
    layout(
      "acts",
      asking(
        view,
        "screen.calculation.ask-how",
        ({ typed }) => {
          const question = typed(at(view, "ask")).trim();
          if (question === "") return { missing: "screen.calculation.question-needed" };
          const document = source.table.chosen?.passage.document;
          const chosen = {
            tables: [...new Set([...own.tables, ...(table === null ? [] : [table.key as string])])],
            documents: document === undefined ? [] : [document as string],
            facts: own.facts,
            calculations: own.calculations,
          };
          return Object.values(chosen).every((some) => some.length === 0)
            ? { missing: "screen.calculation.ask-from-needed" }
            : ({ recipe: { question, ...chosen } } as unknown as AnalysisAsked);
        },
        () => view.remember(cleared(view.memory)),
      ),
    ),
  );
}

/** Asking what the columns of a table hold, for the project chosen in the form above it. */
export const askWhatColumnsHold = (view: CalculationView, { key }: Table): View =>
  subsection(
    "screen.calculation.ask-columns",
    note("screen.calculation.ask-columns-says"),
    layout(
      "acts",
      asking(view, "screen.calculation.ask-columns-go", () => ({ types: { table: key } })),
    ),
  );

/** Asking where the table is in the file chosen, and what its columns are called. */
export const askWhereItIs = (
  view: CalculationView,
  file: () => { readonly capture: string } | { readonly missing: Phrase },
): View =>
  subsection(
    "screen.calculation.ask-where",
    note("screen.calculation.ask-where-says"),
    whereItWaits(view),
    forWhichProject(view),
    layout(
      "acts",
      asking(view, "screen.calculation.ask-where-go", () => {
        const found = file();
        return "missing" in found ? found : ({ structure: { capture: found.capture } } as unknown as AnalysisAsked);
      }),
    ),
  );

/** Asking what one remark on a spreadsheet means, for the project chosen above the list. */
export const askAboutRemark = (
  view: CalculationView,
  remark: { readonly calculation: string; readonly kind: LintKind; readonly sheet: string; readonly cell: string },
): View => asking(view, "screen.calculation.ask-remark", () => ({ lint: remark }) as unknown as AnalysisAsked);
