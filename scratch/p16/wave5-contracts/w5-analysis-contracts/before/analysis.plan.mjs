export const head = `// The contract of \`substrate/analysis\`: the analysis dimension, what is computed. It holds the numbers a finding can rest
// on: calculations, one kind of record object with two engines, a recipe in \`found/calc\`'s closed grammar or a member's
// workbook keyed by its captured file, with what a recompute, lint and members found of a workbook;PATTERNS and what the assistant proposes. The tables, frozen
// sets and draws a calculation is computed over are \`substrate/datasets\`': how one stands is asked there at each read,
// and nothing there asks what a calculation says. Only the evaluator computes: no stored number comes from a caller or a
// model. It fills one slot below it, obligations' measured evidence. It reads and writes file formats through
// \`found/formats\`; the spreadsheet engine and the captures reach it through ports the composition root binds. Team-wide,
// in the meaning scope, each record naming the project it was made in as its focus;SWITCHES.
`;
export const sections = [
 ["ids", ["CALCULATION_ID","CalculationId","PatternId"]],
 ["the ports the composition root binds", ["EngineIdentity","EngineCell","EngineAnswer","SheetEngine"]],
 ["binding", ["ANALYSIS_PACKAGE","ANALYSIS_READINGS","Analysis","AnalysisStart","RegistrationRefused","startAnalysis","ANALYSIS_WORK_KINDS"]],
 ["the slots analysis declares", ["registerHypothesisTest","SuggestionsReader","registerSuggestionsReader"]],
 ["what analysis offers the slots of lower packages", ["occurrenceEvidence"]],
 ["codes", ["PassageUnknown","PassagesUnreadable"]],
 ["calculations", ["Engine","CalculationKind","CALCULATION_KINDS","InputRef","Input","Threshold","Terms","Value","CountedApart","Results","TargetReading","InputGradeWhy","GradeFacts","RecomputeStatus","EvidenceOf","Calculation","CalculationUnknown","InputUnknown","RecipeRefused","ThresholdRefused","PopulationMissing","RankingRefused","EvidenceRefused","createCalculation","Trial","trialEvaluation","RecomputeDiffers","AlreadyAccepted","acceptCalculation","readCalculation","calculationsOf","ExportRefused","exportCalculation","gradeFactsOf","ComputedOver","ComputedRow","EvaluationSettings","WorkbookForCase","CalculationForCase","CalculationStale","calculationForCase","StalePosition","Staled","staleSince"]],
 ["the machine's patterns", ["Pattern","PatternResult","PatternUnknown","NotAContributor","NotAnAdministrator","GateMalformed","patterns","recordPatternGate","switchPattern","patternResults"]],
 ["workbooks", ["WorkbookBinding","BindingComparison","RecomputeOutcome","NotRecomputedWhy","Recompute","LintKind","LintFinding","MethodNote","SecondCheck","Workbook","WorkbookOver","WorkbookUnknown","RangeRefused","BindingWithdrawn","OwnCheckRefused","addWorkbook","bindWorkbookInput","unbindWorkbookInput","recomputeWorkbook","readWorkbook","FindingUnknown","noteLint","recordMethodNote","recordSecondCheck"]],
 ["what the assistant proposes", ["AnalysisProposal","SuggestionsOff","proposeToAnalysis","openAnalysisProposals","ProposalUnknown","acceptAnalysisProposal","setAsideAnalysisProposal"]],
 ["limiting a document afterward", ["analysesResting","calculationsOutside"]],
];
export const edits = {
 ANALYSIS_READINGS: [["the captured files its tables, workbooks and\n *  proposals were or would be read from; and no text or history.", "the captured files its workbooks were read from\n *  and its proposals of a table's structure name; and no text or history. None holds what a source gave of itself, so\n *  every table travels in both kinds of a team's copy, but two: when the patterns last ran, which never leaves, and\n *  their results, marked for administrators alone.", "tables' captures are named by datasets' readings; item 556 and `ncn421v2n`; `patterns_run` never leaves"]],
 Analysis: [["through which the slot\n *  below is filled", "through which the slots\n *  below are filled", "there are two"]],
 AnalysisStart: [["the handles of entities, time, money, organisations, obligations, the norms core and policies;", "the handles of datasets, time, money, obligations, the norms core, the package of whom a norm binds, and\n *  policies;", "datasets and `NormBindings` are read; entities and organisations are read by nothing here"],
   ["  readonly entities: Entities;\n  readonly time: Time;","  readonly datasets: Datasets;\n  readonly time: Time;","the same"],["  readonly organisations: Organisations;\n","","the same"],["  readonly norms: Norms;\n","  readonly norms: Norms;\n  readonly bindings: NormBindings;\n","`w4-norms-contracts`: `binds` takes it"]],
 startAnalysis: [["sites: only the evaluator's result is stored, a table's raw file is never changed, no input or threshold names a\n *  hypothesis,","sites: only the evaluator's result is stored, no input or threshold names a hypothesis,","a table is datasets'"],["It registers three consumers","It registers two consumers","the ingest is datasets'"],["\n *  idempotently), `analysis-money-ingest` (it writes the rows of members' requested ingests within its budget, each row\n *  once) and"," idempotently) and","the ingest is datasets'"],["Called once, at startup. */","Called once, at startup, after\n *  `substrate/datasets`' `startDatasets`. */","the order of starting"]],
 registerHypothesisTest: [["until the test is filled, every calculation, set or\n *  binding write is refused","until the test is filled, every calculation and every\n *  binding of a workbook's cells is refused","sets and money bindings are datasets'"]],
 RecomputeDiffers: [["Nothing is\n *  written. */","Nothing is\n *  written. Of a workbook: a cell for which the engine gives another value than the file cached, which\n *  `recomputeWorkbook` names. */","`n89fb96g0`"]],
 acceptCalculation: [["refused, nothing written. Results are recomputed","refused, nothing written. A workbook is worked out again by the pinned engine, as `recomputeWorkbook` does it, and\n *  agrees only where that finds it `agrees`, which volatile cells and stale caches don't hinder; checked in part,\n *  or not at all, it is `workbook_unchecked`. That recompute is kept with the acceptance, in one commit, or neither is; what was found of\n *  the workbook before decides nothing. Once the engine has answered, whether the calculation is seen and not yet\n *  accepted is asked again. Results are recomputed","`n89fb96g0`, `dd3db8`, `jcjy2y`"],["  ArgumentsMalformed | NotAMember | CalculationUnknown | RecomputeDiffers | AlreadyAccepted | TextMalformed,","  | ArgumentsMalformed\n  | NotAMember\n  | CalculationUnknown\n  | RecomputeDiffers\n  | WorkbookUnchecked\n  | PortRefused\n  | AlreadyAccepted\n  | TextMalformed,","the same"],["// canon:jcjy2y —","// canon:hh9c9q — The system recomputes a workbook's formulas with its own pinned engine, and compares each with the cached value\n// canon:jcjy2y —","the same"]],
 Recompute: [["the cells it could not compute, each with the engine's\n *  code;","the first 20 cells that differ, each with the value cached and\n *  the engine's; the cells it could not compute, each with the engine's code;","`dd3db8` has the differing result named, and an acceptance refused names it here"],["  readonly cannotCompute: readonly {","  readonly differing: readonly {\n    readonly sheet: string;\n    readonly cell: string;\n    readonly cached: string;\n    readonly computed: string;\n  }[];\n  readonly cannotCompute: readonly {","the same"]],
 LintKind: [["a number stored as text, an error value,","a constant number stored as text, an error value,","`nsj5sx3s1`, `w44jb0`"],["are not known. */","are not known. An identifier of digits alone is no number stored as text where a number would not keep it: one with\n *  a zero before its other digits (`00123`), or of more than the 15 digits a spreadsheet's number holds. */","the same"]],
 Workbook: [["its lint findings, and the kinds that were not looked for in it (a number stored as text, which can't be told\n *  yet), so that having no finding of one says nothing; its method notes;","its lint findings; its method notes;","every kind is looked for now"],["  readonly lintNotChecked: readonly LintKind[];\n","","the same"],["Nothing about it is a gate. */","Nothing held of it is a gate: what a recompute,\n *  lint or a second check found refuses, delays and warns of nothing, and only `acceptCalculation` judges it, by what it\n *  then finds itself. */","`n89fb96g0`: the comment would else deny what acceptance does"],["undetermined as `unread`)","undetermined as `formula_unread`)","the code's own name"]],
 PatternResult: [["its derivation; and the ids it rests on, a use of a power by its event and the power.","its derivation; the ids it rests on, a use of a power by its event and the power; and `found`,\n *  when a run first raised it as it stands: one over other rows, one that answers otherwise, and one that comes back\n *  after a run that did not raise it, is found anew.","`understanding.md`, \"Smaller\"; item 551"],["  readonly restsOn: readonly Id<string>[];\n","  readonly restsOn: readonly Id<string>[];\n  readonly found: Instant;\n","the same"]],
 acceptAnalysisProposal: [["`createCalculation`, a table's types or structure by `declareTable`, an explanation","`createCalculation`, a table's types or structure by `declareTable` of `substrate/datasets`, an explanation","the act is another package's"]],
 analysesResting: [["edge of the record. A table, a frozen set, a draw, a calculation (a workbook among them) or an ingest is seen only\n *  with everything it rests on, so one that rests on those documents alone goes with them, and counts only where\n *  something outside those projects cites it. Any other counts: one that rests on something besides that stays; one made\n *  in a project that is not among them, which is that project's work whatever it rests on; a draw whose visit's testimony\n *  or exhibit goes, since its spot check is then answered to nobody outside; a table a column of which is resolved\n *  through a crosswalk's table that goes, with what is computed over it or written from it, since whom its values name is\n *  then told by nothing; and a calculation given as the evidence of\n *  an occurrence of an obligation that stays.",
 "edge of the record. A calculation, a workbook among them, is seen only with everything it rests on, so one that rests\n *  on those documents alone goes with them, and counts only where something outside those projects cites it. Any other\n *  counts: one that rests on something besides that stays; one made in a project that is not among them, which is that\n *  project's work whatever it rests on; one computed over a table a column of which is resolved through a crosswalk's\n *  table that goes, since whom its values name is then told by nothing; and one given as the evidence of an occurrence\n *  of an obligation that stays. How a table, a set or a draw stands is asked of `datasetsOutside` of `substrate/datasets`.","datasets tells of its own (\"What a limited document leaves behind\" of the drawing)"],
 ["Not told: a declaration of a table whose bytes another shows still, for what is computed over it; an adopted binding,\n *  which is its table's; the money facts written from a table, which `substrate/money` tells of; a proposal nobody has\n *  taken up; and a pattern's result,","Not told: tables, sets, draws and ingests, of which `datasetsResting` of `substrate/datasets` tells; a proposal nobody\n *  has taken up; and a pattern's result,","the same"],["packages whose rows a set, a calculation or a table of uses may name,","packages whose rows a calculation may name,","the same"]],
};
export const added = Object.fromEntries(Object.entries({
CalculationGiven: `
/** What \`createCalculation\` and \`trialEvaluation\` take as \`unknown\`. As \`WorkbookGiven\`, it only names what is taken: the
 *  act still judges what it is given. */
export type CalculationGiven = Pick<Calculation, "terms" | "period" | "recipe" | "threshold" | "evidenceOf"> & {
  readonly inputs: readonly Pick<Input, "name" | "ref">[];
};`,
WorkbookUnchecked: `
/** A workbook was not worked out again whole, so nothing says that it agrees: it is not recomputed here
 *  (\`NotRecomputedWhy\`), or the engine checked it only in part (\`partial\`). Nothing is written; what the engine finds, and
 *  why, \`recomputeWorkbook\` answers and keeps. */
// canon:dd3db8 — Acceptance recomputes, and a recompute that differs refuses acceptance with nothing written
export type WorkbookUnchecked = "workbook_unchecked";`,
WorkbookGiven: `
/** What \`addWorkbook\` and \`bindWorkbookInput\` take as \`unknown\`: a period, and the source of a range. */
export type WorkbookGiven = Pick<Calculation, "period"> & Pick<WorkbookBinding, "source">;`,
patternNoticedBy: `
/** Takes the handle, the call's context, a project, one pattern at one version, a position and a limit (at most 500),
 *  and answers a page of that version's results, exactly those that \`patternResults\` answers the call for the project,
 *  the latest \`found\` first, and, of those found at one instant, in the order of their keys. The position tells nothing
 *  of those withheld; one naming a result not shown to the call, or no longer raised, is refused as one never made. Read
 *  by \`slice/understanding\`, for all that one finding gathers. */
// canon:8bpbsz — A pattern's results are answered only once an administrator records its false-alarm rate, on a gold set, at no more than 20%
// canon:m3nb22 — A count is a disclosure
export declare const patternNoticedBy: (
  HANDLE,
  ctx: CallContext,
  asked: {
    readonly project: Id<string>;
    readonly pattern: PatternId;
    readonly version: number;
    readonly after: string | null;
    readonly limit: number;
  },
) => Outcome<Page<PatternResult>, ArgumentsMalformed | PatternUnknown | PositionMalformed>;`,
}).map(([k,v])=>[k,v.trim()]));

for(const n of ['RecomputeDiffers','acceptCalculation','Recompute','LintKind','Workbook','PatternResult'])delete edits[n];