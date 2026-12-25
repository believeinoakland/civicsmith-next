export const head = `// The contract of \`slice/registers\`: the public registers a team can bring in, and the rows held of them. It says what
// each register is, how big and how its files are read, those the profiles list and those a member names; and it keeps
// the rows, to be searched, set against what a later file says, cited as evidence and removed. It alone says which row
// is which, how each stands in its register, and what may not come in again.
// It brings in nothing by itself: imports, plans, watching and alerts are \`slice/register-imports\`', which has the rows
// compared, marked and kept here. Of an import nothing is known here but what that package answers for a call
// (\`registerImportsSeen\`).
// Everything here is done by fixed steps: no AI is ever asked. A row is what a register says, never a finding, a fact
// or a connection, until a member makes it one elsewhere.
// It lives in the corpus. Rows are evidence and the whole team's, whoever brought them in, and so are the files that
// keep them; for which project, and by what filter, is told by nothing here but \`Searched.by\`, to those who see it.
// What the evidence shows by itself stays: that these rows are held, and which are kept in one file.
//
// Rule: what a refusal tells. Where a code below says that a fact is told, the refusal carries it by that name
// (\`RefusalFact\` of \`kernel/ops\`), and what a package beneath told of its own refusal is passed on with it. No fact is
// told of a thing hidden from the caller.`;
export const sections = [
  ["binding", ["REGISTERS_PACKAGE", "NAMED_REGISTER_ID", "RegisterId", "REGISTERS_BUNDLES", "Registers", "ListedRegister", "ListedLimit", "ListedReader", "RegistersStart", "RegistrationRefused", "RegisterRowsConsumer", "startRegisters", "REGISTERS_READINGS", "registersRebuild"]],
  ["what waits", ["REGISTERS_WAIT", "OfficersWait", "AssistedWaits"]],
  ["the registers there are", ["Figure", "RegisterKind", "RegisterAccess", "NamePart", "DayOrder", "ColumnRole", "ColumnLeftOut", "RegisterColumn", "RegisterPart", "P:UseLimit", "RegisterFrom", "RegisterHeld", "Register", "REGISTERS_PAGE_MAX", "ROWS_ANSWER_MAX", "RegistersPage", "RegisterUnknown", "registers", "SourceUnread", "ActRequired", "measureRegister"]],
  ["a register a member names", ["P:RegisterForm", "RegisterFound", "lookAtRegister", "RegisterFile", "RegisterStated", "REGISTER_LIMITS", "StatementMalformed", "ColumnIsContact", "RegisterListed", "nameRegister", "RegisterKnown", "RegisterInUse", "correctRegister"]],
  ["which rows", ["RowFilter", "FILTER_LIMITS", "FilterMalformed", "FilterUnanswerable"]],
  ["why a register or a document can't be read", ["PartUnknown", "ColumnsUnsaid", "NoLongerListed", "DocumentLimited", "NotThatRegister"]],
  ["rows", ["FileOrigin", "SourceFile", "ReadingId", "KEPT_FILE_MAX", "RowId", "CellRead", "Cell", "RegisterThen", "RowVersion", "RowMatch", "RowStanding", "RegisterRow", "Searched", "searchRegisters", "RowUnknown", "RowRemovedAlready", "readRow"]],
  ["a row as evidence", ["RowHeld", "citeRow", "RowExtract", "NotARow", "extractOf", "NameAlone", "NotAnIdentifier", "matchRow", "RowRemoved", "RowBeingKept", "removeRow", "RowRemovalPosition", "rowsRemovedUnderHold", "RowMovePosition", "RowMoved", "rowsMovedAfter"]],
  ["for `slice/register-imports`: a register as it is read, and its rows as they arrive", ["RegisterStamp", "RegisterRead", "registerRead", "filterFor", "FileReadFrom", "sourceFileOf", "RegisterFileOpened", "openRegisterFile", "RowKnown", "RowKept", "RowArrived", "RowNotTaken", "arrivingRow"]],
  ["for `slice/register-imports`: comparing, marking and keeping rows", ["PartHeld", "partStands", "RowCovered", "STRETCH_ROWS_MAX", "rowsMeeting", "SpeaksFor", "RowsAgainst", "RowToKeep", "StretchCompared", "setAgainstHeld", "ComparedStale", "markRows", "RowsKeep", "RowsKeptNow", "RegisterMoved", "keepRows"]],
  ["for `slice/register-imports`: what a reading came to, and what it says of itself", ["KeptState", "KeptOf", "keptOf", "rowsOfReading", "noteRead", "forgetNamedWords"]],
  ["the slot", ["ImportsSeen", "registerImportsSeen"]],
  ["for the packages below and above", ["keptFileOf", "rowPlaces", "rowsNamed", "registersResting"]],
];
export const passed = {
  "P:UseLimit": `/** A limit on how a register's rows are used, as \`slice/content\` declares it, which shows it beside a row it cites.
 *
 *  **A limit the profiles give cannot be escaped by another name.** The profiles say by which hosts and which headings
 *  a register under one is known (\`ListedLimit\`). A register a member names whose address or file is at such a host, or
 *  whose headings are those, has that limit whatever was said of it, from the moment either is known, by the address
 *  given or any a redirect led to, letters' case aside. A document has the limit of any register whose rows are in it
 *  or came from it, the profiles' first. */
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
// canon:qcvbre — Never deception, fake accounts or automated collection against a platform's terms; the law's limits on using a source are kept
export type { UseLimit } from "@civicsmith/slice-content";`,
  "P:RegisterForm": `/** How a register's file is written; and what stands in a kept file in place of a telephone number or a street address,
 *  with what is kept of the address: declared in \`found/register-files\`, which reads the files and leaves them out. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
export type { AddressKept, RegisterForm } from "@civicsmith/found-register-files";
export { ADDRESS_LEFT_OUT, PHONE_LEFT_OUT } from "@civicsmith/found-register-files";`,
};
export const files = ["new-registers.ts", "new-registers2.ts"]; export const handle = null;
const M3 = "// canon:m3nb22 — A count is a disclosure";
export const edits = {
  RegisterHeld: [["from the moment a file of it is kept:", "from the moment a file of it is kept or is being kept (`KeptState`):", "so that `register_in_use` tells no more than this does"]],
  Figure: [["With none, why:", "One that a reading\n *  came to is told as `RegisterHeld.lastRead` is: only where that reading changed what is held, or the call may see it.\n *  With none, why:", "F2"], ["\nexport type Figure", "\n" + M3 + "\nexport type Figure", "the same"]],
  Register: [
    ["and what the team holds of it, `null` for nothing. */", "what the team holds of it, `null` for nothing; and, of one a member named, what they said\n *  of its limit and of how its rows are read, whole, as `correctRegister` takes it, else `null`. */", "OWED.md: what was said of how a named register is read, whole"],
    ["  readonly held: RegisterHeld | null;\n", "  readonly held: RegisterHeld | null;\n  readonly stated: Pick<RegisterStated, \"useLimit\" | \"read\"> | null;\n", "the same"],
  ],
  SourceUnread: [["the detail carries `intake/fetch`'s code, or\n *  `no_rows` where what came holds no rows.", "told as the fact `reason`: the code of\n *  `intake/fetch`, or that of what came (`FileUnread` of `found/register-files`), such as `no_rows`.", "ndq3mkvfv"]],
  measureRegister: [
    ["It takes in no row.", "It takes in no row, and is the\n *  member's own look at how big it is, so the log of looks has none of it.", "x2ecqv, as decided"],
    ["// canon:rrsk3k — A member's named address, or the assistant's request for an address it discovered, directs a fetch; nothing else does", "// canon:rrsk3k — A member's named address directs a fetch, and so does the assistant's request for one it found or varied only by a date or a short number; nothing else does\n// canon:x2ecqv — A member's own search, view or read is not an observation", "today's title; x2ecqv"],
  ],
  lookAtRegister: [["so that the member can say what each column holds.\n", "so that the member can say what each column holds;\n *  the log of looks has none of it.\n", "x2ecqv, as decided"], ["*/\nexport declare const lookAt", "*/\n// canon:x2ecqv — A member's own search, view or read is not an observation\nexport declare const lookAt", "the same"]],
  REGISTER_LIMITS: [["as is a record of more than 8,388,608\n *  characters in its source, whatever its columns.", "as is a record longer in its\n *  source than `RECORD_CHARS_MAX` of `found/register-files`, whatever its columns.", "one holder of the figure"]],
  StatementMalformed: [["the detail names the field. */", "told as the facts `field`, and of what is too long `size` and `bound`; where\n *  a heading, a file or a part of a name is at fault, `value` has it. */", "ndq3mkvfv"]],
  ColumnIsContact: [["the detail names it.", "told as the facts `column`, its heading,\n *  and `reads`, the code `address` or `phone`.", "ndq3mkvfv"]],
  RegisterListed: [["the detail names it.", "told as the facts `register`, its id, and `name`. Addresses are compared\n *  in their one form, in either scheme (`normalizeAddress` of `found/html-capture`).", "ndq3mkvfv; one spelling"]],
  RegisterInUse: [["The team holds something of it (`Register.held`)", "The team holds something of it, or a file of it is being kept (`Register.held`)", "decided at the first commit of `keepRows`"]],
  correctRegister: [["goes by what was said when it began, and is cut (`register_changed`);", "is cut (`register_changed`);", "B4"]],
  RowFilter: [["With every field `null` it is every row. */", "With every field `null` it is every row.\n *\n *  Two filters are one where their one form is (`filterFor`): words without their case and accents, lists sorted and\n *  without repeats, amounts as numbers, a number as the register writes it, its outer blanks off and its leading zeros\n *  kept. */", "one spelling"]],
  FilterMalformed: [["the detail names the\n *  field. */", "told as the facts\n *  `field`, and of what is too long `size` and `bound`. */", "ndq3mkvfv"]],
  FilterUnanswerable: [["the detail names the field.", "told as the fact `field`.", "ndq3mkvfv"]],
  PartUnknown: [["the detail names it.", "told as the fact `part`.", "ndq3mkvfv"]],
  FileOrigin: [
    ["when, and when the source says it was last changed, `null` where\n *  it does not say.", "when, and when the source says it was last changed, `null` where\n *  it does not say. The address of a document is asked of capture each time it is told, never kept here: cut back where\n *  capture cut it back, and `null` once that document was expunged.", "A8, nz270fskv"],
    ["`null` where they say none, which is their word.", "`null` where they say none, or once that document was expunged, which is their word.", "A8"],
    ["      readonly address: string;\n", "      readonly address: string | null;\n", "A8"],
    ["// canon:170x29", "// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone\n// canon:pv4be6 — A paid or account-gated result is marked only by its capturer\n// canon:170x29", "A8"],
  ],
  SourceFile: [["Whoever obtains the same file can check a row\n *  against it. */", "Whoever obtains the same file can check a row\n *  against it. The address of an answer for one number holds that number, as its rows do. */", "A9, nxtynbw0y"]],
  ReadingId: [["/** The id of one reading of an import: opaque. */", "/** The id of one reading of an import (`slice/register-imports`): opaque. */", "names the package that makes it"]],
  Cell: [["and what that reads as. */", "and what that reads as. `read` may tell more of an address than\n *  `written` does, where a later reading of the same row under fuller profiles could; it is then no new version, and no\n *  change of the register's. Each version keeps by which view of the profiles its addresses were read. */", "A6, n2363re3q; OWED.md, the neighborhood of rows held from before"]],
  RowMatch: [["nor does a name alone.", "nor does a name alone.\n *  The registry is asked who holds it on the row's day, that of its first column of days that reads as one, or where it\n *  has none on the day its latest version was read; an answer that is undetermined matches nobody.", "B6"]],
  RowStanding: [
    ["and answers only what meets it, or the row is known by its cells alone.", "and answers only what meets it, or some line of the file could not be read, or the row is known by its cells alone.", "B1"],
    ["or a new key does not tell it. */", `or a new key does not tell it.
 *
 *  | What a file or an act shows | It then |
 *  |---|---|
 *  | the row as it was held | \`stands\` |
 *  | the row by its key, reading otherwise | \`stands\`, one version more |
 *  | a file read whole, every line of it taken, with no row of its key | \`gone\` |
 *  | no such row, in a file or an answer that can't tell so much | \`not_found\`; one that is \`gone\` stays so |
 *  | a file it stands in expunged, another keeping it; or a new key that doesn't tell it | \`not_read\`, for good |
 *  | it was removed, or the last file that kept it was expunged | removed, for good (\`RowRemovedAlready\`) |
 *
 *  \`since\` stays while the standing does. No file says anything of a row it was not asked for. Each move is written
 *  with its line in \`rowsMovedAfter\` and with the source status of the files the row stands in, or none is. */`, "T3"],
    ["// canon:wwwc20", "// canon:j2vacr — A detected change or removal sets the source's status and flags everything that cites the document\n// canon:wwwc20", "T3"],
  ],
  Searched: [
    ["the parts and filters by which rows came in.", "the parts and filters by which rows came in; and `unsearched`, whether some rows held of it were not\n *  searched, their file being out of use now or its index not ready.", "A5, nrn5g6s3d"],
    ["none in it\n *  means only that the call sees none.", "none in it\n *  means only that the call sees none (`registerImportsSeen`).", "the slot"],
    ["  readonly others: \"not_told\";\n", "  readonly others: \"not_told\";\n  readonly unsearched: boolean;\n", "A5"],
    ["// canon:m3nb22", "// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict\n// canon:m3nb22", "A5"],
  ],
  searchRegisters: [["and answers the rows held that meet it; what was searched;", "and answers the rows held that meet it; what was searched, and of which registers some rows were not;", "A5"]],
  RowRemovedAlready: [
    ["the detail says on what ground and when.", "the facts `ground`, a code, and `at` say on what ground\n *  and when.", "ndq3mkvfv"],
    ["Either way the mark keeps what the row was known by, as a digest alone, and no reading,", "Either way the mark keeps what the row was known by, as a digest\n *  keyed by a random number of the register's, which no answer, item or log gives, and which leaves in a team's copy for\n *  administrators alone; and no reading,", "A7, n1h7danhm"],
  ],
  RowRemoved: [["whether a litigation hold covered it;", "whether a litigation hold covered it, or could not be asked;", "B8"]],
  removeRow: [
    ["A mark stays, with the ground, by whom and when,", `Each does so in
 *  a commit of its own, the first with the row's mark; from then on the row is read by nobody and in no answer. After
 *  the last it is removed, for good, and told so once (\`rowsMovedAfter\`). Where it was stopped before that, asking
 *  again finishes it, on the ground then given; only then does it answer \`row_removed\`. A mark stays, with the ground, by whom and when,`, "T4, A4"],
    ["Admitted to a session of a member who holds contribute; it cannot be taken back. */", "Admitted to a session of a member who holds contribute. Rung: terminal; it asks for the member's password, and can\n *  never be undone. */", "every expunging asks for the password"],
    ["  | RowRemovedAlready\n", "  | RowRemovedAlready\n  | RowBeingKept\n", "T2 and T4 meet"],
    ["  | HoldUnknown,\n", "  | HoldUnknown\n  | OverLimit\n  | FilesUnavailable,\n", "what `giveWayToCopy` may refuse"],
  ],
  rowsRemovedUnderHold: [
    ["one for each act, for the package that", "one for each kept file that gave way so, since each goes in\n *  its own commit, with that file (`over`), by which the hold's placers are found, for the package that", "with whose hold it was"],
    ["    readonly row: RowId;\n", "    readonly row: RowId;\n    readonly over: InformationId;\n", "the same"],
    ["Internal: it applies no sight.", "It leaves with no export. Internal: it applies no sight.", "as the feeds beside it"],
  ],
  rowPlaces: [
    ["at most\n *  `ROWS_ANSWER_MAX` bytes of cells at a time. Given to `intake/acquisition` too, as its `registerRegisterFiles`,\n *  `holds` tells it that the document is not to be read into the text of the record.", "at most\n *  `ROWS_ANSWER_MAX` bytes of cells at a time. `holds` is `keptFileOf`; given to `intake/text` too, for its\n *  `registerRegisterFiles`, it tells it that the document is not to be read into the text of the record.", "F6: one answer, from the commit that files it"],
  ],
  registersResting: [["which is the rows of the whole\n *  team's taken from it, and a reading under way that takes them.", "which is the rows of the whole\n *  team's taken from it. A reading or a count under way that takes some is `slice/register-imports`' to say\n *  (`registerImportsResting`).", "a reading is the other package's"]],
  extractOf: [],
};
edits.RegisterStated = [["its files, each a part, with its name, its address, `null` for one not open,\n *  and the file within an archive; how they are written,", "its files, each a part (`RegisterFile`); how they are written,", "said at RegisterFile"]];
// what governs the whole package is cited in its CLAUDE.md (s6cae3)
const G3 = "// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first\n", GP = "// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits\n";
const why = "cited in CLAUDE.md, since it governs the whole package (`s6cae3`)";
for (const n of ["ListedRegister", "measureRegister", "nameRegister", "citeRow"]) (edits[n] ??= []).push([G3, "", why]);
for (const n of ["citeRow", "RegisterRow", "ListedLimit"]) (edits[n] ??= []).push([GP, "", why]);
const N = "names the package that has it now";
(edits.RegisterAccess ??= []).push(["(`ImportFrom`)", "(`ImportFrom` of `slice/register-imports`)", N]);
(edits.Register ??= []).push(["(`identifierSubject`)", "(`identifierSubject` of `slice/register-imports`)", N]);
