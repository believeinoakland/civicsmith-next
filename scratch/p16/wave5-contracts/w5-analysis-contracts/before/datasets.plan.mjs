export const head = `// The contract of \`substrate/datasets\`: what is counted. It holds tables, each a captured dataset a member declared,
// held as canonical bytes and named by their fingerprint, with their rows and which version is valid on a date; the
// bindings of a table's columns to money that members adopted, and what was written by them, through money's own act
// and at a member's request alone; frozen sets of the record's ids; draws from a set or from a table's rows, members'
// visits to what was drawn, and the estimate over them; and frozen tables of the held uses of powers. What is computed
// over all this is \`substrate/analysis\`', which reads it through the promises under "for the package that computes";
// nothing here asks what a calculation says. It fills two slots below it: money's binding resolver and organisations'
// roster source. It reads file formats through \`found/formats\`; the captures reach it through a port the composition
// root binds. Team-wide, in the meaning scope, each record naming the project it was made in as its focus.
//
// Rule: what the call may not see. One table's bytes may be declared more than once, and one set's ids frozen more than
// once, inside a hidden project and outside it. Whatever is told of a table or a set (its grade, its project, what
// superseded it, who declared it) is told by a declaration or a freezing the call sees, the first where one answers for
// it, and never by another. The call sees one whose project, if it names one, the fence holds open to the caller, and
// which rests on what the caller sees: a table's document, or what \`TableUnknown\` says of a frozen table of uses; every
// id of a set. A draw is seen with what it was drawn from, by its own project, and with every visit's testimony and
// exhibits. What the call does not see so is answered as one not held, and is neither listed nor counted, nor told of
// by a position.
`;
export const sections = [
 ["ids", ["TableKey","BindingKey","SetKey","DrawKey"]],
 ["the ports the composition root binds", ["SourceExtent","CaptureRead","CaptureOver","CaptureReader"]],
 ["binding", ["+DATASETS_PACKAGE","+DATASETS_READINGS","+Datasets","+DatasetsStart","+RegistrationRefused","+startDatasets"]],
 ["the slot this package declares", ["SlotClosed","HypothesisTest","+registerHypothesisTest"]],
 ["what this package offers the slots of lower packages", ["bindingResolver","rosterSource"]],
 ["codes", ["ArgumentsMalformed","TextMalformed","VocabularyUnknown","DateMalformed","NotAMember","CaptureUnknown","DocumentNotInUse","EntityUnknown","HypothesisCited","HypothesesUnreadable","PortRefused","FocusRefused"]],
 ["tables", ["ColumnRole","COLUMN_ROLES","Resolves","FigureLocale","Column","Vintage","CellWhy","CellUndetermined","Table","TableOver","SchemaRefused","TableUnknown","declareTable","TableRow","readTable","ValidOn","tableValidOn"]],
 ["money from tables", ["MoneyBinding","BindingRolesRefused","BindingUnknown","adoptBinding","IngestKey","MoneyIngest","ReasonMissing","IngestUnknown","writeMoneyFromTable","readMoneyIngest"]],
 ["frozen sets, draws and visits", ["FrozenSet","IdsRefused","IdsOver","SetUnknown","freezeSet","RecordedDraw","DrawRefused","recordDraw","Finding","Visit","ItemNotDrawn","TestimonyRefused","DocumentUnknown","recordVisit","Estimate","NoneJudged","EstimateOver","spotCheck","FrozenUses","freezeUses"]],
 ["for the package that computes", ["+TableWhole","+tableWhole","+setWhole","+DrawStanding","+DrawWhole","+drawWhole","+CountedRef","+CountedGradeWhy","+CountedFacts","+countedOf","+SupersessionId","+supersessionsOf","+supersessionSeen","+TableTaking","+takeUpTable"]],
 ["limiting a document afterward", ["+datasetsResting","+CountedOutside","+datasetsOutside"]],
];
export const edits = {
 DrawKey: [["of its set, seed, size", "of the set or table it is drawn from, its seed, size", "a table's rows are drawn from too"]],
 CaptureRead: [["A capture as analysis reads it", "A capture as this package and `substrate/analysis` read it", "both take the reader"]],
 CaptureReader: [["What reads a capture for analysis:", "What reads a capture for this package and `substrate/analysis`:", "both take the reader"]],
 SlotClosed: [["A slot was filled after analysis served its first call", "A slot was filled after its package served its first call", "both packages refuse by it"]],
 HypothesisTest: [["which analysis holds no table of", "which no package here holds a table of", "both take the test"]],
 bindingResolver: [["(analysis: Analysis)", "(datasets: Datasets)", "the handle"],["by analysis's own keys", "by this package's own keys", "the holder's name"]],
 rosterSource: [["(analysis: Analysis)", "(datasets: Datasets)", "the handle"],["the name `analysis`", "the name `datasets`", "a source goes by its holder's name"]],
 writeMoneyFromTable: [["`analysis-money-ingest`", "`datasets-money-ingest`", "a consumer goes by its package's name"]],
 SetUnknown: [["/** No set or draw of that key is held, or the call's sight may not see it, or it was made in a project fenced from\n *  them. */", "/** No set or draw of that key is held, nor, where one is drawn from, a table; or the call may not see it (the head's\n *  rule). */", "a table's rows are drawn from; what a call sees of a draw is said once"]],
 RecordedDraw: [["A recorded draw: its key; the set it was drawn from, with the set's fingerprint and size; the seed the member gave;\n *  how many; the method; the keys drawn, in rank order;", "A recorded draw: its key; what it was drawn from (`set`: a frozen set, a frozen table of uses, or a declared table),\n *  with the fingerprint of all the names drawn from and how many; the seed the member gave; how many; the method; the\n *  names drawn, in rank order: an id of the set; the event of a use; or, for a row of a declared table, the table's key,\n *  a colon and the number its sheet gave the row (`<key>:17`), which is that row's name wherever it is spoken of;", "`h1g4tx`, `n72b7t8zg`: a row is named by its table and its row"],["readonly set: SetKey;","readonly set: SetKey | TableKey;","the same"]],
 DrawRefused: [["The sample is larger than the set,", "The sample is larger than what it is drawn from,", "a table's rows are drawn from too"]],
 recordDraw: [["/** Takes a frozen set (or a frozen table of uses), how many to draw,", "/** Takes a frozen set, a frozen table of uses or a declared table, whose every row can then be drawn, how many to draw,", "`h1g4tx`, `n72b7t8zg`"],["ranks every key on the SHA-256 of the seed and the key and reads no clock.", "ranks every key on the SHA-256 of the seed and the key and reads no clock. The same draw again answers the one held.", "what the act does, and its new reads rest on"]],
 Visit: [["(a captured document they authored)", "(a document of theirs that the record\n *  holds: one captured, or an observation of `slice/content`)", "`p14-subjects-3`: an observation is held as a document of its author's"],["one drawn item: the draw, the item,", "one drawn item: the draw, the item as the draw names it,", "a row is an item too"]],
 Estimate: [["over a draw's visits: the set's size and the draw's;", "over a draw's visits: the size of what was drawn from (called the set here, though it be a table's rows) and the\n *  draw's;", "a table's rows are drawn from too"],["the items whose visits disagree,", "the items whose visits disagree, as the draw names them,", "a row is an item too"]],
};
const L = (s)=>s.trim();
export const added = Object.fromEntries(Object.entries({
DATASETS_PACKAGE: `
/** What this package declares to the store and to ops: its name, the meaning scope, its tables and its dependencies. */
// canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
export declare const DATASETS_PACKAGE: PackageDeclaration<MeaningScope>;`,
DATASETS_READINGS: `
/** What this package's rows name, for an export, stated for each table: the captured file a declared table was read
 *  from; and no text or history. None holds what a source gave of itself, so every table travels in both kinds of a
 *  team's copy. The composition root registers it with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export declare const DATASETS_READINGS: OwnerReadings;`,
Datasets: `
/** This package's handle: given by the composition root to \`substrate/analysis\`, and through which the slot below is
 *  filled. */
export type Datasets = Branded<object, "Datasets">;`,
DatasetsStart: `
/** What this package is given at startup: its store handle; its holds on ops, the record and the scheduler; the handles
 *  of time and obligations, which hold the uses of powers; the jurisdiction reader; the reader of a caller's position
 *  in a project, which alone says who has joined one; the fence, which says whether what was made in a project may be
 *  shown to a caller; the capture reader; and the clock. What names a project as its focus is answered, listed, counted
 *  and used only for a caller to whom the fence holds that project open; to any other it is absent. */
// canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
export type DatasetsStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly time: Time;
  readonly obligations: Obligations;
  readonly jurisdiction: JurisdictionReader;
  readonly position: PositionReader;
  readonly fence: ProjectFence;
  readonly captures: CaptureReader;
  readonly clock: Clock;
};`,
RegistrationRefused: `
/** A registration with a kernel package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";`,
startDatasets: `
/** Takes what this package is given; registers one consumer with \`kernel/scheduler\`, \`datasets-money-ingest\` (it writes
 *  the rows of members' requested ingests within its budget, each row once); provides every op below; and returns the
 *  handle, or refuses. Its records are rows, which never pass the record's gate, so the gate's rules are kept at its
 *  own write sites: a table's raw file is never changed, and no set names a hypothesis. Called once, at startup, before
 *  \`substrate/analysis\`' \`startAnalysis\`. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
export declare const startDatasets: (
  start: DatasetsStart,
) => Outcome<
  Datasets,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly kernel?: string; readonly kernelCode?: string }
>;`,
registerHypothesisTest: `
/** Takes the handle and the test, and registers it; there is one. Filled once at startup by the composition root with
 *  \`slice/understanding\`'s test, which judges an id by its form alone and reads no row. Freezing a set that holds
 *  a hypothesis is refused \`hypothesis_cited\`; until the test is filled, declaring a table, freezing a set and adopting
 *  a binding are refused \`hypotheses_unreadable\`. */
// canon:ygbqxy — No input and no threshold of a calculation may name a hypothesis
export declare const registerHypothesisTest: (datasets: Datasets, test: HypothesisTest) => Outcome<true, SlotClosed>;`,
TableGiven: `
/** What \`declareTable\` takes as \`unknown\`. As \`MoneyRolesGiven\` and \`ObservedGiven\`, it only names what is taken: the
 *  act still judges what it is given. */
export type TableGiven = Pick<Table, "extent" | "columns" | "vintage">;`,
tablesHeld: `
/** Takes a position and a limit (at most 100), and answers a page of the tables held, frozen tables of uses among them,
 *  the last declared first, each once and as \`readTable\` answers it, and only those the call may see (the head's rule).
 *  A position is the key of a table the read answered; any other is refused, a hidden one's as one never made. */
// canon:m3nb22 — A count is a disclosure
export declare const tablesHeld: Op<
  { readonly after: string | null; readonly limit: number },
  Page<Table>,
  ArgumentsMalformed | PositionMalformed,
  "look"
>;`,
MoneyRolesGiven: `
/** What \`adoptBinding\` takes as \`unknown\`. */
export type MoneyRolesGiven = MoneyBinding["roles"];`,
ObservedGiven: `
/** What \`recordVisit\` takes as \`unknown\`: when the member observed it. */
export type ObservedGiven = Visit["observedAt"];`,
DrawMade: `
/** A draw without the names drawn, which \`readDraw\` answers a page at a time. */
export type DrawMade = Omit<RecordedDraw, "sample">;`,
DrawnThing: `
/** One thing drawn: its name, as the draw holds it; the row it names, for one of a declared table (\`null\` otherwise),
 *  its cells in the order of the table's header; and every visit to it, in the order recorded. */
export type DrawnThing = { readonly item: string; readonly row: TableRow | null; readonly visits: readonly Visit[] };`,
readDraw: `
/** Takes a draw, a position and a limit (at most 500), and answers the draw, with its seed and its question, and a page
 *  of the things drawn, in rank order, whether or not any was visited. A position is the name of a thing the draw
 *  drew. */
// canon:h1g4tx — Members spot-check a sample picked by a recorded random draw
// canon:77a2gt — A draw the viewer may not see, or with any visit's testimony or exhibit hidden, is answered as absent
export declare const readDraw: Op<
  { readonly draw: string; readonly after: string | null; readonly limit: number },
  { readonly draw: DrawMade; readonly things: Page<DrawnThing> },
  ArgumentsMalformed | SetUnknown | PositionMalformed,
  "look"
>;`,
drawsFrom: `
/** Takes a frozen set or a table, a position and a limit (at most 500), and answers a page of the draws from it that the
 *  call may see (the head's rule), in the order they were made. A position is the key of a draw the read answered; any
 *  other is refused, a hidden one's as one never made. */
// canon:77a2gt — A draw the viewer may not see, or with any visit's testimony or exhibit hidden, is answered as absent
// canon:m3nb22 — A count is a disclosure
export declare const drawsFrom: Op<
  { readonly set: string; readonly after: string | null; readonly limit: number },
  Page<DrawMade>,
  ArgumentsMalformed | SetUnknown | PositionMalformed,
  "look"
>;`,
TableWhole: `
/** A table as the call sees it, with \`rows\`, which reads all its rows in their order. They never change under a table's
 *  key, so whoever asks for the table alone reads none. */
// canon:9rdt90 — A source that cannot be read to its end is refused, and a short table is never made
export type TableWhole = { readonly table: Table; readonly rows: () => readonly TableRow[] };`,
tableWhole: `
/** Takes the handle, the call's context and a table's key, and answers the table as \`readTable\` does, whole; or
 *  refuses. */
export declare const tableWhole: (
  datasets: Datasets,
  ctx: CallContext,
  table: TableKey,
) => Outcome<TableWhole, TableUnknown>;`,
setWhole: `
/** Takes the handle, the call's context and a set's key, and answers the set with every id, as the call sees it; or
 *  refuses. */
export declare const setWhole: (
  datasets: Datasets,
  ctx: CallContext,
  set: SetKey,
) => Outcome<FrozenSet, SetUnknown>;`,
DrawStanding: `
/** How a thing drawn stands by its visits: yes or no where those that found either agree, \`disagree\` where they find
 *  both, \`could_not_tell\` where none finds either, and \`not_visited\` where there is none. */
// canon:1ptkjv — Where visits to one item disagree, both are kept and shown in tension, and neither is picked
export type DrawStanding = Finding | "disagree" | "not_visited";`,
DrawWhole: `
/** A draw as the call sees it, with how each thing drawn stands, in rank order; or \`null\` where the draw carries no
 *  question, so that no standing says of what, and a calculation takes the things alone. */
// canon:rg0c19 — A draw may carry the question each drawn item is judged by
export type DrawWhole = {
  readonly draw: RecordedDraw;
  readonly standings: readonly { readonly item: string; readonly standing: DrawStanding }[] | null;
};`,
drawWhole: `
/** Takes the handle, the call's context and a draw's key, and answers the draw whole, or refuses. */
// canon:77a2gt — A draw the viewer may not see, or with any visit's testimony or exhibit hidden, is answered as absent
export declare const drawWhole: (
  datasets: Datasets,
  ctx: CallContext,
  draw: DrawKey,
) => Outcome<DrawWhole, SetUnknown>;`,
CountedRef: `
/** What is held here that a number can be computed over. */
export type CountedRef = { readonly table: TableKey } | { readonly set: SetKey } | { readonly draw: DrawKey };`,
CountedGradeWhy: `
/** Why what is counted has its grade: its capture's; capped at C, a table's cells being a single machine reading; or a
 *  person's word: a visit's, or, for a frozen table of uses, its weakest act's. */
// canon:bqt7qs — Each input carries its capture grade, capped by derivation, and the calculation's grade is its weakest input's
export type CountedGradeWhy = "capture" | "derivation_cap" | "testimony";`,
CountedFacts: `
/** What is told of a table, a set or a draw without its rows, as it stands at this read. Its fingerprint: its key; or,
 *  for a draw that carries a question, the digest of how each thing drawn stands, which a visit can change. Its grade,
 *  with why: a set's, and a draw's with no question or no visit, undetermined; a visited draw's, testimony's, naming
 *  whoever recorded its first visit. And the document a table was read from: \`null\` for a frozen table of uses, a set
 *  and a draw, whatever rests on which is found through them. */
// canon:h3d8hy — Each input states the fingerprint of the bytes it was computed over
export type CountedFacts = {
  readonly fingerprint: Sha256Hex;
  readonly grade: Grade;
  readonly why: CountedGradeWhy;
  readonly document: DocumentId | null;
};`,
countedOf: `
/** Takes the handle, the call's context and what is counted, and answers what is told of it, or refuses what the call
 *  may not see (the head's rule): by it is told whether one is seen, whether a draw still reads as it was computed over,
 *  and what a number over it is graded. In one turn it says of a draw what \`drawWhole\` does. */
// canon:m3nb22 — A count is a disclosure
export declare const countedOf: (
  datasets: Datasets,
  ctx: CallContext,
  counted: CountedRef,
) => Outcome<CountedFacts, TableUnknown | SetUnknown>;`,
SupersessionId: `
/** That a later declaration, of another table with the same vintage and period, took the place of one: opaque, the same
 *  in a team's copy put back, and kept by the package that computes as what made a calculation stale. It is shown to
 *  nobody. */
export type SupersessionId = Branded<string, "SupersessionId">;`,
supersessionsOf: `
/** Takes the handle and a table's key, and returns every supersession of a declaration of it, the earliest superseding
 *  one first. Internal: it applies no sight, so each is asked of \`supersessionSeen\` before anything is told by it. */
// canon:r2pxqg — When an input changes, the calculation is marked stale and those registered are told once; nothing recomputes by itself
export declare const supersessionsOf: (datasets: Datasets, table: TableKey) => readonly SupersessionId[];`,
supersessionSeen: `
/** Takes the handle, the call's context and a supersession, and returns whether it holds for the call: only where the
 *  call may see both declarations. */
// canon:m3nb22 — A count is a disclosure
export declare const supersessionSeen: (datasets: Datasets, ctx: CallContext, supersession: SupersessionId) => boolean;`,
TableTaking: `
/** A proposal of a table being taken up. What it makes: a table from \`declareTable\`'s arguments; or, with other columns,
 *  the held table the call sees, from its capture and extent, with its header, its vintage and the project it names.
 *  \`open\`, which answers why the proposal can no longer be decided, or \`null\`. And \`mark\`, which marks it as taken up,
 *  given the transaction and the table's key. */
export type TableTaking<C extends string> = {
  readonly makes:
    | { readonly table: unknown }
    | { readonly types: { readonly table: TableKey; readonly columns: readonly unknown[] } };
  readonly open: () => C | null;
  readonly mark: (tx: Transaction, made: TableKey) => Outcome<true, C>;
};`,
takeUpTable: `
/** Takes the handle, the call's context and a proposal being taken up, and declares the table as the caller's own act,
 *  and marks the proposal, in one transaction, answering the table's key. It judges and refuses as \`declareTable\` does,
 *  and refuses whatever \`open\` and \`mark\` refuse.
 *
 *  \`open\` is asked before anything is judged, and first again after every wait: so a proposal decided meanwhile is
 *  refused as decided, never for what that decision changed. After the last wait, in the turn that writes, all that may
 *  have changed is asked again: whether the caller may name the project; whether they see the document, still in use,
 *  the table whose columns are changed and each crosswalk's; and whether the same declaration is held by now. One that
 *  is held is answered and marked, and nothing is declared twice.
 *
 *  \`mark\` is run last in that transaction, which its package joins with its own store handle. Where it refuses or
 *  throws, nothing stands: no declaration, no row, and nobody a roster's row was matched to; and what it refused with is
 *  the answer. */
// canon:fahg3b — The assistant may propose a recipe, a table's types or structure, and explain lint; each is a proposal a member adopts
// canon:fxd85v — Another package's handle may join a transaction open in the same scope
export declare const takeUpTable: <C extends string>(
  datasets: Datasets,
  ctx: CallContext,
  taking: TableTaking<C>,
) => Promise<
  Outcome<
    { readonly made: TableKey },
    | C
    | ArgumentsMalformed
    | NotAMember
    | TableUnknown
    | CaptureUnknown
    | DocumentNotInUse
    | VocabularyUnknown
    | SchemaRefused
    | DateMalformed
    | TableOver
    | PortRefused
    | FocusRefused
    | HypothesesUnreadable,
    OffendingItems
  >
>;`,
CountedOutside: `
/** Answers, of what is counted, how it stands with whoever sees none of the projects named once the documents asked are
 *  limited to them, or \`null\` where that can't be told. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export type CountedOutside = (asked: LimitAsked) => (counted: CountedRef) => StandsOutside | null;`,
}).map(([k,v])=>[k,L(v)]));
added.datasetsResting = L(`
/** Takes the handle, the reader of which projects are hidden and the reader of how whatever the record holds stands, and
 *  returns the reader by which is told what here rests on documents that are about to be limited to some projects, by no
 *  edge of the record. A table, a frozen set, a draw or an ingest is seen only with everything it rests on, so one that
 *  rests on those documents alone goes with them, and counts only where something outside those projects cites it. Any
 *  other counts: one that rests on something besides that stays; one made in a project that is not among them, which is
 *  that project's work whatever it rests on; a draw whose visit's testimony or exhibit goes, since it is then answered
 *  to nobody outside; and a table a column of which is resolved through a crosswalk's table that goes, with what is
 *  written from it, since whom its values name is then told by nothing. One made in a hidden project among them is seen
 *  by nobody outside, and counts for nothing.
 *
 *  Not told: a declaration of a table whose bytes another shows still, for what is computed over it; an adopted binding,
 *  which is its table's; the money facts written from a table, which \`substrate/money\` tells of; and what is computed
 *  over any of these, which \`analysesResting\` of \`substrate/analysis\` tells of. It answers \`null\` where how something it
 *  rests on stands can't be told. The composition root gives it \`kernel/authority\`'s \`hiddenReader\` and
 *  \`kernel/passages\`' \`standsOutside\` over the packages whose rows a set or a table of uses may name, gives the reader to
 *  \`intake/capture\`'s \`registerRestingReader\`, and names this package among \`CaptureStart.resting\`. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
// canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
export declare const datasetsResting: (datasets: Datasets, hidden: HiddenReader, stands: OutsideReader) => RestingReader;`);
added.datasetsOutside = L(`
/** Takes the same, and returns the reader of how a table, a set or a draw stands with whoever sees none of the projects
 *  named, by the rules of \`datasetsResting\`. One not held is \`hidden\`. A set may hold calculations, which it asks of the
 *  reader given, as anything else it names. For \`substrate/analysis\`, whose calculations rest on these. Internal: it
 *  applies no sight. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export declare const datasetsOutside: (
  datasets: Datasets,
  hidden: HiddenReader,
  stands: OutsideReader,
) => CountedOutside;`);

for(const n of ['RecordedDraw','recordDraw','Visit','Estimate','SetUnknown','DrawRefused','DrawKey'])delete edits[n];