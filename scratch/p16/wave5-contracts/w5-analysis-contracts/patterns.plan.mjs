import * as A from "./analysis.plan.mjs";
const names=["Pattern","PatternResult","PatternUnknown","NotAContributor","NotAnAdministrator","GateMalformed","patterns","recordPatternGate","switchPattern","patternResults","+patternNoticedBy"];
export const head = `// The contract of \`substrate/patterns\`: the machine's shipped patterns. A pattern is a computation shipped as data, a
// recipe in \`found/calc\`'s closed grammar with its denominator and its cited derivation, which the machine runs on its
// own over the held uses of powers. It holds the false-alarm rate each version was measured at, whether each is
// switched on for a project, and what a run found, apart from every fact; a result reaches members only as "Noticed",
// from a version whose rate is recorded and low enough. A member's own recipe over the same data is a calculation of
// \`substrate/analysis\`, of which this package takes one type alone. It offers
// no reader of what rests on a document about to be limited, since a result is made anew at each run and is shown only
// with all it rests on. Team-wide, in the meaning scope; the switches are
// rows keyed by project.
`;
export const sections=[
 ["ids",["PatternId"]],
 ["binding",["+PATTERNS_PACKAGE","+PATTERNS_READINGS","+Patterns","+PatternsStart","+RegistrationRefused","+startPatterns"]],
 ["the machine's patterns",names],
];
export const edits={ PatternUnknown:[["No shipped pattern has that id.","No shipped pattern has that id, or that version.","`patternNoticedBy` takes a version"]], PatternResult:[...A.edits.PatternResult,["in analysis's own pattern rows:","in this package's own rows:","the holder's name"]] };
export const added={
 patternNoticedBy:A.added.patternNoticedBy.replace("HANDLE","patterns: Patterns"),
 PATTERNS_PACKAGE:`/** What this package declares to the store and to ops: its name, the meaning scope, its tables and its dependencies. */
export declare const PATTERNS_PACKAGE: PackageDeclaration<MeaningScope>;`,
 PATTERNS_READINGS:`/** What this package's rows name, for an export, stated for each table that travels: no file, text or history. Each does
 *  in both kinds of a team's copy, since none holds what a source gave of itself, the results marked for administrators
 *  alone; when the patterns last ran never leaves, and has no reading. The composition root registers it with the package
 *  that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export declare const PATTERNS_READINGS: OwnerReadings;`,
 Patterns:`/** This package's handle: given by the composition root to the slice that reads what one pattern found. */
export type Patterns = Branded<object, "Patterns">;`,
 PatternsStart:`/** What this package is given at startup: its store handle; its holds on ops, the record and the scheduler; the handles
 *  of time and obligations, which hold the uses of powers; the contribute reader; the reader of a caller's position in
 *  a project, which alone says who has joined one; and the clock. */
// canon:tzr9r5 — A joined participant who holds contribute switches a detector, pattern or interest check off or on for a project
export type PatternsStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly time: Time;
  readonly obligations: Obligations;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly clock: Clock;
};`,
 RegistrationRefused:`/** A registration with a kernel package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";`,
 startPatterns:`/** Takes what this package is given; registers one consumer with \`kernel/scheduler\`, \`patterns\` (it runs the shipped
 *  patterns within its budget into their own results, idempotently); provides every op below; and returns the handle, or
 *  refuses. A result has no id anything can cite. Called once, at startup. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
// canon:rd9d8p — The system runs shipped patterns within a budget and holds them behind their gate
export declare const startPatterns: (
  start: PatternsStart,
) => Outcome<
  Patterns,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly kernel?: string; readonly kernelCode?: string }
>;`,
};
export const without=(a)=>{
  const {PatternResult:_,...rest}=a.edits; const {patternNoticedBy:__,...add}=a.added;
  const e={...rest,
   ANALYSIS_READINGS:[[a.edits.ANALYSIS_READINGS[0][0],"the captured files its workbooks were read from\n *  and its proposals of a table's structure name; and no text or history. None holds what a source gave of itself, so\n *  every table travels in both kinds of a team's copy.","tables' captures are named by datasets' readings; item 556 and `ncn421v2n`"]],
   AnalysisStart:[...a.edits.AnalysisStart,["the jurisdiction reader; the contribute reader; the reader","the jurisdiction reader; the reader","a pattern's switch alone asks it"],["  readonly contribute: ContributeReader;\n","","the same"],["// canon:tzr9r5 — A joined participant who holds contribute switches a detector, pattern or interest check off or on for a project\n","","the same"]],
   startAnalysis:[
     ["sites: only the evaluator's result is stored, a table's raw file is never changed, no input or threshold names a\n *  hypothesis, and a pattern's result has no id anything can cite. It registers three consumers with\n *  `kernel/scheduler`, `analysis-patterns` (it runs the shipped patterns within its budget into their own results,\n *  idempotently), `analysis-money-ingest` (it writes the rows of members' requested ingests within its budget, each row\n *  once) and `analysis-staleness` (it marks stale","sites: only the evaluator's result is stored, and no input or threshold names a hypothesis. It registers one consumer\n *  with `kernel/scheduler`, `analysis-staleness` (it marks stale","tables and the ingest are datasets', patterns another package's"],
     ["Called once, at startup. */","Called once, at startup, after\n *  `substrate/datasets`' `startDatasets`. */","the order of starting"],
     ["// canon:rd9d8p — The system runs shipped patterns within a budget and holds them behind their gate\n","","the same"]],
   analysesResting:[...a.edits.analysesResting,["tells; a proposal nobody\n *  has taken up; and a pattern's result, which the machine makes anew at each run.","tells; and a proposal\n *  nobody has taken up.","patterns are another package's"]],
  };
  // the last edit works on the text the earlier ones leave
  return {head:a.head.replace("PATTERNS","").replace(";SWITCHES",""),sections:a.sections.filter(([s])=>s!=="the machine's patterns").map(([s,l])=>[s,l.filter(n=>n!=="PatternId")]),edits:e,added:add};
};
