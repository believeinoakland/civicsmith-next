// What isn't moved as it stands: the heads, the order of the sections, the changed words with their reasons, the new items.
const NB = "`substrate/norm-binding`", N = "`substrate/norms`", KP = "`kernel/passages`";
export const ORDER = {
  "substrate/norms": ["ids", "binding", "what a layer registers", "codes", "a passage whose place could not be told",
    "a target, the one shape every layer's detail carries it in", "a norm", "portions", "force, per provision",
    "relations between norms", "overrides", "releasing a restricted norm", "what was in force on a date", "a measure",
    "withdrawing a fact", "reads", "what changed", "for the package that says whom a norm binds"],
  "substrate/norm-binding": ["ids", "binding", "the slot binding declares: commitments made under contracts",
    "whether a norm binds a body", "withdrawing a fact", "proposals", "reads", "what changed"],
};
const COMMIT = "the slot binding declares: commitments made under contracts";
export const HEADS = {
  "substrate/norms": {
    head: `// The contract of \`substrate/norms\`: the shape all four norms share, and its storage. A norm (a law, a standard, a
// policy or a judgment) is a record object of its own type, held as captured text with its citation, kind, issuer,
// copy and period, or entered as cited or not found. This core alone registers the norms' dimension and holds a norm's
// words, versions, portions, forces, relations and overrides: the shared shape in named columns, and each kind's own
// detail as one value that the layer registering the kind validates. The four layers register their kinds here and
// write through the core; the core imports none of them. It answers the kind-blind questions: what a norm says, what
// was in force on a date, a measure. Whom a norm binds, and what is proposed of norms, is \`substrate/norm-binding\`'s,
// which stands above and fills the one slot here. Everything the core holds is team-wide, in the meaning scope, except
// a policy captured from confidential material, whose bundle keeps that material's sight.`,
    imports: { "@civicsmith/kernel-store": ["Transaction"] },
  },
  "substrate/norm-binding": {
    head: `// The contract of \`substrate/norm-binding\`: whom a norm binds, and what is proposed of norms. It holds bodies'
// adoptions, held laws' impositions and members' benchmark declarations; answers whether a norm binds a body on a date,
// and everyone a norm binds, with the commitments made under contracts; reads a norm with all of that; and holds
// proposals of every kind, for a norm, a force or a relation too, until a member decides. The norm itself, its words,
// forces and relations, and when it was in force are \`substrate/norms\`', which this package reads through its contract
// and whose one slot it fills; \`substrate/obligations\`' read of commitments reaches it through the slot below.
// Everything it holds is team-wide, in the meaning scope, except what the rule below keeps from a call, and a proposal,
// which \`readProposal\` keeps from a viewer who may not fully see its project or may not see something it names.
//
// Rule: what the call may not see. An adoption, an imposition or a benchmark declaration names norms (the one it is
// of, the norm that adopts, the law that imposes), the first two a passage and events too, and an answer may rest on a
// relation. Where the call may not see one of them, a norm as \`NormUnknown\` of \`substrate/norms\` says and a relation as
// its \`Relation\` does, that adoption, imposition, declaration or relation is neither answered, named, counted nor
// applied, and each answer is worked out as if it were not held.`,
    imports: { "@civicsmith/kernel-record": ["RecordHold"] },
  },
};

const elsewhere = "names the package that now holds what it speaks of";
const passages = "what may be cited is said by `kernel/passages`";
const handle = "taken by this package's own handle";
const ids = "its id is of this package's own kind, since a kind has one owner";
export const EDITS = {
  // ---- norms ----
  ProposalId: { why: elsewhere, with: [["A proposal is a row, never a bundle.", `A proposal is a row of ${NB}, never a bundle.`]] },
  FactUnknown: { why: "answered by `withdrawBinding` too, of a fact that isn't the core's", with: [["No fact of the core's has that id,", "No fact the act takes has that id,"]] },
  FACT_ID: { why: "adoptions, impositions and benchmark declarations have a kind of their own", with: [["a relation, an adoption, an imposition, a benchmark declaration, a known-through record, an override)", "a relation, a known-through record, an override)"]] },
  NORMS_PACKAGE: { why: "binding's tables aren't its own; and it said three id kinds, and has two", with: [["every norm table, its three id kinds", "its tables, its two id kinds"]] },
  Norms: { why: elsewhere, with: [["(`substrate/obligations`, `substrate/analysis`, the slices)", `(${NB}, \`substrate/obligations\`, \`substrate/analysis\`, the slices)`]] },
  NormsStart: { why: "proposals, for which work was given, are norm-binding's", with: [
    ["the dimension registry and work (bound with `NORMS_WORK_KIND`); the handle", "and the dimension registry; the handle"],
    ["  readonly work: WorkHold;\n", ""]] },
  RegistrationRefused: { why: "norms registers with no other package", with: [["with a kernel package or with time was refused", "with a kernel package was refused"]] },
  startNorms: { why: "norm-binding starts after it; who fills calendar's slot is said on `inForceResolver`", with: [["Called once, at startup, before the layers start.", `Called once, at startup, before the layers and ${NB} start.`],
    ["once every layer has registered, and the in-force read (`inForceResolver`) with `substrate/calendar`, by the composition root.", "once every layer has registered."]] },
  ReferentialRole: { why: elsewhere, with: [["is read by `binds`;", `is read by \`binds\` of ${NB};`]] },
  NamedDetail: { why: elsewhere, with: [["(`readProposal`)", `(\`readProposal\` of ${NB})`]] },
  DetailValidators: { why: "said on `RelationEndJudged`", with: [["(a relation's with its two ends' kinds, details and held texts, each as the call may read it, so a detail that repeats an end's can be refused where it differs, and one resting on an end's text where it lies outside it)", "(a relation's with its two ends, `RelationEndJudged`)"]] },
  RelationEndJudged: { why: "takes in what `DetailValidators` said twice", with: [["so a detail resting on a passage of an end's text can be judged against that text,", "so a detail that repeats an end's can be refused where it differs, and one resting on a passage of an end's text judged against that text,"]] },
  openNorms: { why: "what binding holds reaches a search by the slot", with: [
    ["each body a standing adoption, imposition or benchmark declaration names;", "each body that a standing adoption, imposition or benchmark declaration names (`registerBesideNorms`);"],
    ["though `readNorm` answers it", "though `normOf` answers it"],
    ["those of its portions and standing facts, each as the norm, a fact whose detail names anything the call may not see being left out too, with who recorded that passage first;", `those of its portions and standing facts, ${NB}'s included, each as the norm, a fact whose detail names anything the call may not see being left out too, with who recorded that passage first, told by the instant, the core's own first within one;`]] },
  SlotClosed: { section: "for the package that says whom a norm binds", why: "stands beside the slot, and is said of both packages' slots", with: [["after the core served", "after its package served"]] },
  NormUnknown: { why: "names the package that now holds what it speaks of; the exceptions are told on `SupersessionRefused` and `ProposalAdopted`, the second being new in words alone", with: [
    ["every row of the core's that names it", `every row of the core's or of ${NB}'s that names it`],
    ["by any read or act here,", "by any read or act of either,"],
    ["with one exception, since a norm is superseded by at most one norm: a declaration superseding a norm that a successor the caller may not see already supersedes is refused `supersession_refused`.", "with two exceptions, `supersession_refused` and that package's `proposal_adopted`."]] },
  declareNorm: { why: "what is refused is said on `RestrictionRefused`", with: [["(refused where a passage it names lies in material of a hidden project the member sees and those projects do not name; where that material", "(`RestrictionRefused`; where that material"]] },
  isMeasure: { why: "said on `Measure`, by its citation", with: [[" Whatever judges an act against a norm asks this first.", ""]] },
  PassageOutsideDocument: { why: passages, with: [["as the record's passage reader judges it;", `as ${KP} judges it;`]] },
  CitationRefused: { why: "what may be cited is said by `kernel/passages`; and a proposal is received in norm-binding", with: [
    ["Every act and proposal here that takes a passage", `Every act, and every proposal to ${NB}, that takes a passage`],
    ["asks the record of each one it names,", `asks ${KP} of each one it names,`]] },
  PlaceUndetermined: { why: "one shape, used by both packages", with: [] },
  PassageStanding: { why: "names the one read that asks, in place of the four that don't", with: [
    ["where it was not read: in `normOf` and `normsOfKinds`, which are synchronous and cannot ask, and in `normsIn` and `versionsOf`, which do not, since one answer may hold thousands of passages and asking waits on the documents of each. `readNorm` asks.",
      `where it was not read. \`withNewerCaptures\` alone asks, and so \`readNorm\` of ${NB}: asking waits on each passage's document, and an answer of any other read may hold thousands.`]] },
  PortionNotInText: { why: elsewhere, with: [["or an imposition's not part", `or an imposition's (${NB}) not part`]] },
  writeRelation: { why: "a proposal taken up writes one too; and what may be cited is said by `kernel/passages`", with: [
    ["and last, with the record, each passage cited, which it waits for.", `and last, with ${KP}, each passage cited, which it waits for.`],
    ["A relation of a claimed role is written only so.", "A relation of a claimed role is written only so, or as a proposal of one is taken up (`takeUpInNorms`)."]] },
  Relation: { why: "says once what a call must see for a relation to be answered (`relationSeen` on main), which binding rests on", with: [["the instant, the reason, and its withdrawal or `null`.", "the instant, the reason, and its withdrawal or `null`. Where the call may not see one of its ends, the passage cited or the event it takes effect at, it is neither answered, counted nor applied."], ["// canon:gqk82v", "// canon:p80hn5 — A fact from a public document follows that document's visibility\n// canon:gqk82v"]] },
  relationsOf: { why: "which relations may be seen is said on `Relation`", with: [["the relations of that set the caller may see both ends of;", "the relations of that set the caller may see (`Relation`);"]] },
  relationsAt: { why: "which relations may be seen is said on `Relation`", with: [["that the context may see both ends of,", "that the call may see (`Relation`),"]] },
  writeOverride: { why: passages, with: [["It waits for the record's judgment of the passage.", `It waits for ${KP}' judgment of the passage.`]] },
  VersionInForce: { why: "binding asks it too, and its order is stated once", with: [] },
  versionInForce: { why: elsewhere, with: [["read alone as `binds` reads it:", `read alone as \`binds\` of ${NB} reads it:`]] },
  normsResting: { why: "tells of the core's own facts alone", with: [["or any standing fact recorded of it names", "or any standing fact the core holds of it names"]] },
  withdrawFact: { why: "an adoption, an imposition or a benchmark declaration is withdrawn in norm-binding", with: [["(a force, a relation, an override, an adoption, an imposition, a benchmark declaration or a known-through record)", "(a force, a relation, an override or a known-through record)"]] },
  forcesOf: { why: "says itself which forces are answered, in place of a read that now takes them from it", with: [["the context may see, as `readNorm` answers them (withdrawn ones included, each marked), whatever the call's class.", "whose passage the call may see, withdrawn ones included, each marked, whatever the call's class: none where the norm's text is kept from the caller."]] },
  // ---- norm-binding ----
  NORMS_WORK_KIND: { why: elsewhere, with: [["The one kind of work the core asks for,", "The one kind of work this package asks for,"], ["when it binds the core.", "when it binds this package."]] },
  Commitment: { section: COMMIT, why: "stands in this package's slot", with: [] },
  CommitmentsReader: { section: COMMIT, why: "stands in this package's slot", with: [] },
  registerCommitmentsReader: { section: COMMIT, why: handle, with: [["read (level 4); the core never imports", "read; this package never imports"], ["(norms: Norms, reader", "(bindings: NormBindings, reader"]] },
  Adoption: { why: ids, with: [["readonly id: FactId;", "readonly id: BindingFactId;"]] },
  Imposition: { why: ids, with: [["readonly id: FactId;", "readonly id: BindingFactId;"]] },
  BenchmarkDeclaration: { why: ids, with: [["readonly id: FactId;", "readonly id: BindingFactId;"]] },
  BindingBasis: { why: "`restsOn` says exactly what it holds (`nq7rqpe67`, `np67qm`), nothing withheld is named; and the ids", with: [
    ["an incorporating norm (with its own answer's basis, `restsOn`), an imposition,", "an incorporating norm, an imposition,"],
    ["the kind's default when nothing puts it in force.", "the kind's default when nothing puts it in force. An incorporating norm carries, as `restsOn`, what its own answer for the body on the date rests on: its issue, adoptions, impositions and incorporations; and never a benchmark or a kind's default, by which nothing incorporated comes to bind, so that it may be empty. It carries that where the answer, read from its beginning, first names it; named again, as where two ways or a circle lead to it, it carries `null`, and so does the norm asked about, whose basis is the answer's own. So an answer names no relation twice. Nothing the call may not see is named, at any depth (the head's rule)."],
    ["readonly restsOn: readonly BindingBasis[];", "readonly restsOn: readonly BindingBasis[] | null;"], ["readonly adoption: FactId", "readonly adoption: BindingFactId"], ["readonly imposition: FactId", "readonly imposition: BindingFactId"], ["readonly benchmark: FactId", "readonly benchmark: BindingFactId"]] },
  binds: { why: "says how incorporations are followed and what a norm not in force leaves to decide (the flaw notice on it); the head's rule for its one case; and the handle", with: [
    ["An adoption whose act is a norm the call may not see is neither read nor named (`NormUnknown`).", "Where the norm itself was not in force on the date, nothing puts it in force for the body, and nothing left undetermined beside that is needed to decide. Each norm that leads to this one by incorporations is worked out once in an answer, however many ways lead from it, and counts on each of them; and a circle of norms that incorporate one another puts none of them in force, and leaves none undetermined, by itself. What the call may not see is neither read nor named (the head's rule)."],
    ["norms: Norms,", "bindings: NormBindings,"]] },
  bindsAt: { why: "promises what `binds` does", with: [["whether the norm binds the body then.", "whether the norm binds the body then, as `binds` does."]] },
  ProposalAdopted: { why: "a proposal is adopted at most once (`dt3xpm`), so this is told even where what it made isn't", with: [["The proposal is already adopted.", "The proposal is already adopted, though the caller may not see what it was adopted as: `HeldProposal` then answers it as open."]] },
  WhomItBinds: { why: "the head's rule, an imposition's law included", with: [["An adoption whose act is a norm the call may not see is neither listed nor counted (`NormUnknown`).", "What the call may not see is neither listed nor counted (the head's rule)."]] },
  adoptionsOf: { why: handle, with: [["norms: Norms,", "bindings: NormBindings,"], ["(an adoption whose act or start the call may not see is neither listed nor counted)", "(the head's rule)"]] },
  proposeToNorms: { why: elsewhere, with: [["as `writeRelation` judges it", `as \`writeRelation\` of ${N} judges it`]] },
  acceptNormsProposal: { why: elsewhere, with: [
    ["after `kernel/work`'s `judgeUptake`: `declareNorm`, `recordForce`, `writeRelation` with the claiming layer's validator, `recordAdoption` or `recordImposition`,", `after \`kernel/work\`'s \`judgeUptake\`: \`declareNorm\`, \`recordForce\` or \`writeRelation\` of ${N}, the last with the claiming layer's validator, and \`recordAdoption\` or \`recordImposition\`,`],
    ["each refusing as that act does.", "each refusing as that act does, with the documents and the figures it names. One that another member decided meanwhile is refused as decided, before anything their act changed."]] },
  readNorm: { why: elsewhere, with: [["and answers it as `NormRead` says.", `and answers it as \`NormRead\` says, the norm by ${N}' \`withNewerCaptures\`.`]] },
};
for (const k of Object.keys(EDITS)) if (EDITS[k].with.length === 0 && !EDITS[k].section) delete EDITS[k];

const FOR = "for the package that says whom a norm binds";
export const NEW = [
  // ---- norms ----
  { pkg: "substrate/norms", section: "codes", after: "EntityUnknown", text: `
/** The kinds of entity that can issue, adopt or be bound by a norm: those that act. */
export declare const BODY_KINDS: readonly EntityKind[];` },
  { pkg: "substrate/norms", section: "a norm", after: "InquiryUnseen", text: `
/** What \`declareNorm\` takes as \`unknown\`: each part as a norm's read answers it, but that a cited entry always names its passage. A bound's date has its precision and zone; every other date an act here takes is a day (\`YYYY-MM-DD\`), and a passage taken as \`unknown\` is a \`CitedPassage\`. This only names what an act takes: each still judges what it is given. */
export type DeclarationGiven = {
  readonly issuer: Issuer;
  readonly held: Exclude<Held, { readonly state: "cited" }> | { readonly state: "cited"; readonly citedBy: CitedPassage };
  readonly copy: Copy;
  readonly period: Period;
  readonly basis: VersionBasis | null;
};` },
  { pkg: "substrate/norms", section: "what was in force on a date", after: "recordKnownThrough", text: `
/** Takes the handle, the call's context and a norm, and answers every day through which it was recorded as known in force: the latest day first, withdrawn records included, each marked; one whose source the call may not see, or lies in a text kept from it, is left out. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:zpzwpr — A member may record that a held version is known to be in force through a date
export declare const knownThroughOf: (norms: Norms, ctx: CallContext, norm: NormId) => Outcome<readonly KnownThrough[], NormUnknown>;` },
  { pkg: "substrate/norms", section: "reads", after: "normOf", text: `
/** Takes the handle, the call's context and a norm, and answers it as \`normOf\` does, with \`kernel/passages\` asked of each passage of its text whether a newer capture is held and holds it (\`PassageStanding\`); it waits for that. */
// canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
export declare const withNewerCaptures: (norms: Norms, ctx: CallContext, norm: NormId) => Promise<Outcome<Norm, NormUnknown>>;` },
  { pkg: "substrate/norms", section: "reads", after: "portionOf", text: `
/** Takes the handle, the call's context and a norm, and answers its portions the call may see, oldest first: none where the norm's text is kept from the caller. */
export declare const portionsOf: (norms: Norms, ctx: CallContext, norm: NormId) => Outcome<readonly HeldPortion[], NormUnknown>;` },
  { pkg: "substrate/norms", section: "reads", text: `
/** What a short name of a norm is made of: its kind, its citation as written, and whether a norm the call may see supersedes it. It is data and never a sentence: the words of a name are the interface's. */
export type NormName = { readonly kind: NormKind; readonly citation: string; readonly superseded: boolean };` },
  { pkg: "substrate/norms", section: "reads", text: `
/** Takes up to 500 ids of any kind, more being malformed, and answers for each, in the order given and as often as it is given, what a short name of the norm is made of; or \`null\` for an id that names no norm the call may see, one hidden and one that is none told alike. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export declare const namesOfNorms: Op<{ readonly ids: readonly string[] }, readonly { readonly id: string; readonly name: NormName | null }[], ArgumentsMalformed, "look">;` },
  { pkg: "substrate/norms", section: "what changed", text: `
/** A position in the feed of what was done to norms. Positions only increase, and follow the clock, so that a team's copy put back goes on past every one read before. None is shown, since they count what a call may not see. */
export type NormsPosition = Branded<number, "NormsPosition">;` },
  { pkg: "substrate/norms", section: "what changed", text: `
/** What was done, and when. To a norm: declared; superseded, told of the older norm in the turn that declares its successor; or released to the team. To a fact beside norms: recorded, or withdrawn, with what it is and every norm it names, the one it is about first. */
export type NormChanged = { readonly position: NormsPosition; readonly at: Instant } & (
  | { readonly norm: NormId; readonly did: "declared" | "superseded" | "released" }
  | {
      readonly fact: FactId;
      readonly is: "portion" | "force" | "relation" | "override" | "known_through";
      readonly norms: readonly NormId[];
      readonly did: "recorded" | "withdrawn";
    }
);` },
  { pkg: "substrate/norms", section: "what changed", text: `
/** Takes the handle, a position to read after (\`null\` for the start) and a limit, of which at most 500 count, and returns in order what was done to norms and the facts beside them, and \`next\`, the position to read after: the one given where nothing followed. An adoption, an imposition or a benchmark declaration is told by \`bindingsChangedAfter\` of \`substrate/norm-binding\`.

Internal: it applies no sight, and tells of a restricted norm as of any other, by ids alone. How a norm or a fact stands is answered by the reads alone, so whoever is told asks them, under a call's sight, before anything is shown or counted. That a stated end has come, or an event's date has moved, is told by nobody's act and not here: \`inForce\` is asked on the day. That a document was expunged or limited is told by the record and \`intake/capture\`. No norm is removed but by a purge of the whole store. */
export declare const normsChangedAfter: (norms: Norms, after: NormsPosition | null, limit: number) => { readonly changes: readonly NormChanged[]; readonly next: NormsPosition | null };` },
  // ---- the slot, and what binding asks ----
  { pkg: "substrate/norms", section: FOR, after: null, text: `
/** What stands beside norms in \`substrate/norm-binding\`, as a search asks it: the bodies that a norm's standing adoptions, impositions and benchmark declarations name; and each standing adoption or imposition that cites a document, oldest first, with the norm it is of, who recorded it, when, and its passages. Either leaves out one that names a norm, a passage or an event the call may not see. */
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
export type BesideNorms = {
  readonly bodiesOf: (ctx: CallContext, norm: NormId) => readonly EntityId[];
  readonly recordedOf: (ctx: CallContext, document: Id<string>) => readonly {
    readonly norm: NormId;
    readonly by: Actor;
    readonly at: Instant;
    readonly passages: readonly CitedPassage[];
  }[];
};` },
  { pkg: "substrate/norms", section: FOR, after: "BesideNorms", text: `
/** The hold of the package beside norms, by which alone a proposal is taken up here. Held by that package alone. */
export type BesideHold = Branded<object, "BesideHold">;` },
  { pkg: "substrate/norms", section: FOR, after: "SlotClosed", text: `
/** Takes the handle and what stands beside norms, registers it, and answers the hold; there is one. Filled once at startup by \`substrate/norm-binding\`'s own start. Until it is filled, a search finds no such body and nothing so recorded. */
export declare const registerBesideNorms: (norms: Norms, beside: BesideNorms) => Outcome<BesideHold, SlotClosed>;` },
  { pkg: "substrate/norms", section: FOR, text: `
/** A proposal being taken up here: its id, which the row made keeps; the project it was made for, or \`null\`, which a norm made keeps too, so that the id is withheld as \`Norm\` says; the arguments of the act that makes what it proposes (\`declareNorm\`, \`recordForce\`, or \`writeRelation\` as the layer that claimed the kind), the member's own reason among them; \`open\`, which answers why the proposal can no longer be decided, or \`null\`; and \`mark\`, which marks it as taken up, given the transaction and the id made. */
export type NormTaking<C extends string> = {
  readonly proposal: ProposalId;
  readonly project: Id<string> | null;
  readonly makes: { readonly norm: unknown } | { readonly force: unknown } | { readonly relation: Omit<RelationWrite, "proposal"> };
  readonly open: () => C | null;
  readonly mark: (tx: Transaction, made: NormId | FactId) => Outcome<true, C>;
};` },
  { pkg: "substrate/norms", section: FOR, text: `
/** Takes the hold, the call's context and a proposal being taken up, and makes what it proposes as the caller's own act and the marking of the proposal in one transaction, answering the id made. It refuses whatever the act that makes it refuses, with what that act names (\`OffendingItems\`), and whatever \`open\` and \`mark\` refuse.

It runs as \`actCiting\` runs an act, \`open\` being asked before each judging of the whole, the first and every one after a wait: so a proposal decided meanwhile is refused as decided, never for what that decision changed. \`mark\` is run last in the transaction that writes the act, which its package joins with its own store handle. Where it refuses or throws, nothing of the act stands, and what it refused with is the answer. */
// canon:dt3xpm — A proposal becomes a norm only by a member's adopting act, and at most once
// canon:fxd85v — Another package's handle may join a transaction open in the same scope
export declare const takeUpInNorms: <C extends string>(hold: BesideHold, ctx: CallContext, taking: NormTaking<C>) => Promise<Outcome<
  { readonly made: NormId | FactId },
  | C | ArgumentsMalformed | TextMalformed | DateMalformed | NotAMember | KindUnregistered | EntityUnknown | EventUnknown
  | NormUnknown | PassageUnknown | CitationRefused | HeldMalformed | PeriodInverted | SupersessionRefused | InquiryUnseen
  | RestrictionRefused | TextNotHeld | PortionUnknown | PortionNotInText | ForceUnknown | ForceHeld
  | RelationKindUnregistered | RelationEndsRefused | RelationSelf | RelationUncited | EffectiveMissing | DetailRefused | DetailNotTaken,
  OffendingItems
>>;` },
  { pkg: "substrate/norms", section: FOR, text: `
/** Judges an act that cites, and answers every passage it cites and its write, which is given those whose place could not be told. */
export type CitingAct<T, C extends string> = () => Outcome<{ readonly cites: readonly CitedPassage[]; readonly write: (undetermined: PlaceUndetermined) => Outcome<T, C, OffendingItems> }, C, OffendingItems>;` },
  { pkg: "substrate/norms", section: FOR, text: `
/** Takes the handle, the call's context and an act of the caller's own, and runs it as every act here that cites is run. The act is judged whole; \`kernel/passages\` is asked of each passage it cites (\`CitationRefused\`), which is waited for; and after each wait the act is judged whole again, before any refusal of a passage is told. A document revised meanwhile is asked of again. Once every passage stands judged on its document's live version, in use, the act is written with nothing between. It refuses an unseen document by a code of its own before it answers its passages; one it lets through is its defect, and throws. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
export declare const actCiting: <T, C extends string>(norms: Norms, ctx: CallContext, act: CitingAct<T, C>) => Promise<Outcome<T, C | CitationRefused, OffendingItems>>;` },
  { pkg: "substrate/norms", section: FOR, text: `
/** Takes the handle and a kind's name, and answers how a norm of the kind reads unbound and whether it may impose, or \`null\` where no layer has registered the kind. */
export declare const kindHeld: (norms: Norms, kind: string) => Pick<KindRegistration, "unbound" | "imposes"> | null;` },
  { pkg: "substrate/norms", section: FOR, text: `
/** Takes the handle, the call's context and a relation to be proposed, and answers the parts of its detail that name passages or events, as the claiming layer's validator answers them; or refuses: a kind no layer registered, an end or a passage the call may not see (the one cited, or one the detail names), or the layer's own refusal of the detail. Whether the relation may be written is judged when it is. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export declare const relationToPropose: (norms: Norms, ctx: CallContext, relation: Pick<RelationWrite, "kind" | "from" | "to" | "cites" | "detail">) => Outcome<readonly DetailPart[], RelationKindUnregistered | NormUnknown | PassageUnknown | DetailRefused | DetailNotTaken>;` },
  { pkg: "substrate/norms", section: FOR, text: `
/** Takes the handle, the call's context, the norm adopted, the adopting act and the detail given, and answers the detail to hold, as the layer that registered the norm's kind judges it (\`AdoptionJudged\`), or refuses. */
export declare const judgeAdoptionDetail: (norms: Norms, ctx: CallContext, adoption: Pick<AdoptionJudged, "act" | "detail"> & { readonly norm: NormId }) => Outcome<JsonValue, NormUnknown | DetailRefused | DetailNotTaken>;` },
  // ---- norm-binding ----
  { pkg: "substrate/norm-binding", section: "ids", text: `
/** The id kind of a fact held here as a row (an adoption, an imposition, a benchmark declaration): prefix \`NBF\`, opaque. */
export declare const BINDING_FACT_ID: IdKind<"NBF">;` },
  { pkg: "substrate/norm-binding", section: "ids", text: `
/** The id of an adoption, an imposition or a benchmark declaration. */
export type BindingFactId = Id<"NBF">;` },
  { pkg: "substrate/norm-binding", section: "binding", after: null, text: `
/** What this package declares to the store and to ops: its name, the meaning scope, its tables, its one id kind and its dependencies. */
export declare const NORM_BINDING_PACKAGE: PackageDeclaration<MeaningScope>;` },
  { pkg: "substrate/norm-binding", section: "binding", after: "NORM_BINDING_PACKAGE", text: `
/** What this package's rows name, for an export: no file, text or history, stated for each table, since a passage names a document by its id and never by its bytes. The composition root registers it with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export declare const NORM_BINDING_READINGS: OwnerReadings;` },
  { pkg: "substrate/norm-binding", section: "binding", text: `
/** This package's handle: given by the composition root to the packages that ask whom a norm binds, and through which the slot below is filled. */
export type NormBindings = Branded<object, "NormBindings">;` },
  { pkg: "substrate/norm-binding", section: "binding", text: `
/** What this package is given at startup: its store handle; its holds on ops, the record and work (bound with \`NORMS_WORK_KIND\`); the handles of norms, entities and time; and the clock. */
export type NormBindingStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly work: WorkHold;
  readonly norms: Norms;
  readonly entities: Entities;
  readonly time: Time;
  readonly clock: Clock;
};` },
  { pkg: "substrate/norm-binding", section: "binding", text: `
/** A registration with a kernel package, or in \`substrate/norms\`' slot, was refused; the detail names which package (\`kernel\`) and carries its code (\`kernelCode\`). */
export type RegistrationRefused = "registration_refused";` },
  { pkg: "substrate/norm-binding", section: "binding", text: `
/** Takes what this package is given; registers \`BINDING_FACT_ID\` as a row kind with the record (an adoption, an imposition or a benchmark declaration is held to a call only as the head's rule says) and fills \`substrate/norms\`' slot \`registerBesideNorms\`; provides every op below; and returns the handle, or refuses. Called once, at startup, after \`startNorms\` and before the first call is served. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export declare const startNormBinding: (start: NormBindingStart) => Outcome<NormBindings, RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch, { readonly kernel?: string; readonly kernelCode?: string }>;` },
  { pkg: "substrate/norm-binding", section: "whether a norm binds a body", after: "AdoptingActRefused", text: `
/** What \`recordAdoption\` takes in its fields of type \`unknown\`: the adopting act, its passage and the start, a date being a plain day (\`YYYY-MM-DD\`). As the type after it, it only names what is taken: each act still judges what it is given. */
export type AdoptionGiven = Pick<Adoption, "act" | "cites" | "from">;` },
  { pkg: "substrate/norm-binding", section: "whether a norm binds a body", after: "NotAnImposer", text: `
/** What \`recordImposition\` takes in its fields of type \`unknown\`: the imposing law with the portion, or \`null\`, and the passage. */
export type ImpositionGiven = Pick<Imposition, "by" | "cites">;` },
  { pkg: "substrate/norm-binding", section: "whether a norm binds a body", text: `
/** Takes the handle, and returns the reader by which is told what here rests on documents that are about to be limited to some projects, by no edge of the record: each norm of which a standing adoption or imposition, seen outside those projects with every norm it names, names a passage of one of them, or an event that goes with them. What was withdrawn, and what was only proposed, rests on nothing. The composition root gives the reader to \`intake/capture\`'s \`registerRestingReader\`, and names this package among \`CaptureStart.resting\`. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export declare const bindingResting: (bindings: NormBindings) => RestingReader;` },
  { pkg: "substrate/norm-binding", section: "withdrawing a fact", text: `
/** Takes the id of an adoption, an imposition or a benchmark declaration and a reason, and withdraws it, kept with who, when and why, as the caller's act. Nothing here is edited or removed. */
// canon:vnn0g9 — The records about norms are append-only, and a wrong one is withdrawn with a reason
export declare const withdrawBinding: Op<{ readonly fact: string; readonly reason: string }, { readonly fact: BindingFactId; readonly withdrawn: Withdrawal }, ArgumentsMalformed | TextMalformed | NotAMember | FactUnknown | FactWithdrawn, "authored">;` },
  { pkg: "substrate/norm-binding", section: "what changed", text: `
/** A position in the feed below. Positions only increase, and follow the clock, so that a team's copy put back goes on past every position read before; none is shown to anybody. */
export type BindingPosition = Branded<number, "BindingPosition">;` },
  { pkg: "substrate/norm-binding", section: "what changed", text: `
/** What was done to an adoption, an imposition or a benchmark declaration, and when, with every norm it names, the one it is of first. */
export type BindingChanged = {
  readonly position: BindingPosition;
  readonly at: Instant;
  readonly fact: BindingFactId;
  readonly is: "adoption" | "imposition" | "benchmark";
  readonly norms: readonly NormId[];
  readonly did: "recorded" | "withdrawn";
};` },
  { pkg: "substrate/norm-binding", section: "what changed", text: `
/** Takes the handle, a position to read after (\`null\` for the start) and a limit, of which at most 500 count, and returns in order each adoption, imposition and benchmark declaration recorded or withdrawn, and \`next\`, the position to read after: the one given where nothing followed. What was proposed is not told until it is taken up. What was done to a norm itself is told by \`normsChangedAfter\` of \`substrate/norms\`, whose rules hold here too: it is internal and applies no sight, so whoever reads it asks \`binds\` or \`whomItBinds\` before anything is shown or counted. */
export declare const bindingsChangedAfter: (bindings: NormBindings, after: BindingPosition | null, limit: number) => { readonly changes: readonly BindingChanged[]; readonly next: BindingPosition | null };` },
];
