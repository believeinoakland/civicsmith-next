// Asking for work in analysis: what a member chose for it, judged as they see it and as a run that does it would, and
// handed to the member's route. Nothing is written here, and nothing is looked for that the member didn't choose.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode, OffendingItems } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { askForWork } from "@civicsmith/kernel-work";
import { gradeFactsOf, sheetHeldAs } from "@civicsmith/substrate-analysis";
import { countedOf, type TableKey } from "@civicsmith/substrate-datasets";
import type * as C from "../contract.ts";
import { documentOf, heldOutOfUse } from "./captures.ts";
import { ANALYSIS_WORK_KINDS, parseAskForAnalysis } from "./declare.ts";
import { accept, refuse } from "./outcome.ts";
import { contactRefused, textRefused } from "./refusals.ts";
import { memberReason } from "./shapes.ts";
import { isMember, type ProposalsState } from "./state.ts";

/** The most things that a recipe is asked for from. */
export const CHOSEN_MAX = 200;

type ChosenCode =
  | "arguments_malformed"
  | "table_unknown"
  | "input_unknown"
  | "capture_unknown"
  | "document_not_in_use"
  | "workbook_unknown"
  | "finding_unknown";
type Chosen = Outcome<C.AnalysisWork, ChosenCode, OffendingItems>;
const refused = (code: ChosenCode, detail?: OffendingItems): Chosen => refuse<ChosenCode, OffendingItems>(code, detail);

/** What holds each kind of thing that is chosen by its id: a document is a bundle, the others rows of their owners. */
const OWNERS = {
  documents: null,
  facts: "@civicsmith/substrate-money",
  calculations: "@civicsmith/substrate-analysis",
} as const;

/** Why something chosen for a recipe can't be worked from, as the call sees it, or `null`. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
function chosenRefused(state: ProposalsState, ctx: CallContext, recipe: C.RecipeAsked): Chosen | null {
  for (const table of recipe.tables)
    if (!countedOf(state.datasets, ctx, { table: table as TableKey }).ok) return refused("table_unknown");
  for (const kind of ["documents", "facts", "calculations"] as const)
    for (const id of recipe[kind] as readonly Id<string>[]) {
      const read = heldAndVisible(state.record, ctx, id);
      const owner = OWNERS[kind];
      const isOne =
        read.ok &&
        (owner === null ? read.value.held === "bundle" : read.value.held === "row" && read.value.owner === owner);
      if (!isOne) return refused("input_unknown", { items: [id] });
      const waits = owner === null ? heldOutOfUse(state, ctx, id) : null;
      if (waits !== null) return waits;
    }
  return null;
}

/** What is asked, as the request states it: all that was chosen, where the call sees it and it may be read, with the
 *  document of a table, a file or a workbook, which whoever does the work couldn't find by itself. */
async function workOf(state: ProposalsState, ctx: CallContext, ask: C.AnalysisAsked): Promise<Chosen> {
  if ("recipe" in ask) return chosenRefused(state, ctx, ask.recipe) ?? accept({ recipe: ask.recipe });
  if ("types" in ask) {
    const { table } = ask.types;
    const held = countedOf(state.datasets, ctx, { table });
    if (!held.ok) return refused("table_unknown");
    const { document } = held.value;
    // Nothing could be made of what is proposed: its file is read again as it is taken up.
    return (document === null ? null : heldOutOfUse(state, ctx, document)) ?? accept({ types: { table, document } });
  }
  if ("structure" in ask) {
    const { capture } = ask.structure;
    const document = await documentOf(state, ctx, capture);
    return document.ok ? accept({ structure: { capture, document: document.value as Id<string> } }) : document;
  }
  const { lint } = ask;
  const sheet = await sheetHeldAs(state.analysis, ctx, lint);
  if (!sheet.ok) return refused(sheet.code);
  if (sheet.value === null) return refused("finding_unknown");
  const facts = gradeFactsOf(state.analysis, ctx, lint.calculation);
  const files = facts.ok ? facts.value.restsOn().find(({ name }) => name === "workbook") : undefined;
  return accept({ lint: { ...lint, sheet: sheet.value, document: files?.documents[0] ?? null } });
}

/** The call with the sight of a run over that project, or over the team's record alone, and never more than its own. */
// canon:4d7cme — A run names its context: a question, a project, or the team's record alone
const asRun = (ctx: CallContext, project: string | null): CallContext => {
  const { keptAway } = ctx.sight;
  const projects = project !== null && seesProject(ctx, project) ? [project] : [];
  const sight = { projects, skeleton: [], administers: false, ...(keptAway !== undefined && { keptAway }) };
  return { ...ctx, sight } as unknown as CallContext;
};
const seesProject = ({ sight }: CallContext, project: string): boolean =>
  sight.projects === "all" || (sight.projects as readonly string[]).includes(project);

const kindOf = (ask: C.AnalysisAsked) =>
  "recipe" in ask ? ANALYSIS_WORK_KINDS[0] : "lint" in ask ? ANALYSIS_WORK_KINDS[2] : ANALYSIS_WORK_KINDS[1];

/** Whether the words a recipe is asked for in may be repeated as a calculation's question; `null` where they may. */
function wordsRefused(state: ProposalsState, { question, tables, documents, facts, calculations }: C.RecipeAsked) {
  if (memberReason(question) === null) return textRefused("question", question);
  const contact = contactRefused(state, question, "question");
  if (contact !== null) return contact;
  const chosen = [...tables, ...documents, ...facts, ...calculations].length;
  if (chosen === 0) return refuse("nothing_chosen");
  if (chosen <= CHOSEN_MAX) return null;
  const facts_ = [
    { name: "size", value: chosen },
    { name: "bound", value: CHOSEN_MAX },
  ];
  return refuse<"too_many", OffendingItems>("too_many", { facts: facts_ });
}

/** Whether the member has let the assistant suggest things isn't asked here: the request is theirs to do, and it is asked
 *  before the request is given to the assistant (`SuggestionsReader`). */
// canon:fahg3b — The assistant may propose a recipe, a table's types or structure, and explain lint; each is a proposal a member adopts
// canon:3f1ekm — Every journey and screen is designed both ways, with and without the assistant
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export async function askForAnalysisRun(state: ProposalsState, ctx: CallContext, given: unknown) {
  const args = parseAskForAnalysis(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const { project, ask } = args.value;
  if (project !== null && !seesProject(ctx, project)) return refuse("project_unknown");
  const words = "recipe" in ask ? wordsRefused(state, ask.recipe) : null;
  if (words !== null) return words;
  const seen = await workOf(state, ctx, ask);
  if (!seen.ok) return seen;
  // Else its AI would be paid for work on what it never sees.
  const work = await workOf(state, asRun(ctx, project), ask);
  if (!work.ok) return refuse("out_of_reach");
  const asked = await askForWork(state.work, ctx, kindOf(ask), work.value, project);
  if (asked.ok) return accept({ request: asked.value.request });
  if (asked.code === "kind_not_asked") throw new TypeError("analysis-proposals: its own kinds of work aren't bound");
  return refuse(asked.code as ForeignCode);
}

export async function analysisWorkStands(
  state: ProposalsState,
  ctx: CallContext,
  project: Id<string> | null,
  ask: unknown,
): Promise<boolean> {
  const args = parseAskForAnalysis({ project, ask: asAsked(ask) });
  return args.ok && (await workOf(state, asRun(ctx, project), args.value.ask)).ok;
}

/** What was asked, from the request made of it: without the document found for it, which is found again. */
function asAsked(work: unknown): unknown {
  if (typeof work !== "object" || work === null) return work;
  return Object.fromEntries(
    Object.entries(work).map(([is, of]) => {
      if (typeof of !== "object" || of === null || is === "recipe") return [is, of];
      const { document: _, ...asked } = of as { readonly document?: unknown };
      return [is, asked];
    }),
  );
}
