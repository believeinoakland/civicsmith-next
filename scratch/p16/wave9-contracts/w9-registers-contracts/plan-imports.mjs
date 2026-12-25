export const head = `// The contract of \`slice/register-imports\`: bringing rows in from a public register. It works out what bringing some in
// would add; brings them in, whole or by a filter, as a member's act that goes on by itself; and keeps each import with
// its filter and its readings. What a project brought in is what it has said it is interested in, and
// \`slice/follow-readings\` has it read again. It also makes what a member follows of one filer, license or docket, and
// asks an outside alert service about dockets, with the team's own key.
// What registers there are, and the rows held of them, are \`slice/registers\`'. This package writes no row and says of
// none how it stands: it reads the source's file by what that contract offers, and has each stretch of it compared,
// marked and kept there.
// Everything here is done by fixed steps: no AI is ever asked.
// It lives in the corpus. The rows an import brings in are the whole team's, and so are the files that keep them. For
// which project, and by what filter, is told only to those who see that project, and every read here answers a call
// that may not see an import, a plan or an alert as though it had never been.
//
// Rule: what a refusal tells. Where a code below says that a fact is told, the refusal carries it by that name
// (\`RefusalFact\` of \`kernel/ops\`), and what a package beneath told of its own refusal is passed on with it. No fact is
// told of a thing hidden from the caller.`;
export const sections = [
  ["binding", ["REGISTER_IMPORTS_PACKAGE", "IMPORT_ID", "ALERT_ID", "ImportId", "AlertId", "REGISTER_IMPORTS_BUNDLES", "ALERT_KEY", "RegisterImports", "RegisterImportsStart", "RegistrationRefused", "RegistersConsumer", "startRegisterImports", "REGISTER_IMPORTS_READINGS", "registerImportsRebuild"]],
  ["a filter begun from a project", ["ProjectFacts", "ProjectFactsReader", "registerProjectFacts", "prefillFilter"]],
  ["what an import would add", ["ImportFrom", "ImportFor", "NotWatched", "PlanId", "PlanCount", "ImportPlan", "OlderFile", "ImportRefused", "planImport", "PlanUnknown", "readPlan", "stopCounting"]],
  ["bringing one in", ["ReadingCut", "ImportReading", "RegisterImport", "PlanCounting", "PlanStale", "importRegister", "ImportUnknown", "imports", "importReadings", "ReadingUnderWay", "NothingUnderWay", "readImportAgain", "stopReading", "Unwatchable", "setWatched", "StandingId", "StandingUnknown", "setStandingEnd", "takeOverStanding"]],
  ["the rows of a reading", ["ReadingUnknown", "readingRows"]],
  ["removing what members wrote", ["RegisterWordsItem", "NothingToExpunge", "expungeRegisterWords", "RegisterWordsPosition", "registerWordsExpungedUnderHold"]],
  ["watching a filer, a license or a docket by its number", ["NoAnswerForOne", "IdentifierUnnamed", "identifierSubject"]],
  ["alerts from an outside service", ["AlertServiceName", "AlertService", "alertServices", "ServiceUnknown", "KeyRefused", "KeysUnready", "connectAlerts", "NotConnected", "disconnectAlerts", "AlertNotRunning", "Alert", "AlertsFull", "askForAlert", "stopAlert", "alerts"]],
  ["the assisted part", ["RegisterWork", "RegisterProposal", "REGISTER_WORK", "askForRegisters", "RegisterProposalRefused", "proposeForRegisters", "openRegisterProposals", "ProposalUnknown", "acceptForRegisters", "declineForRegisters"]],
  ["for the packages below and above", ["P:Interest", "registerInterestTurns", "interestSource", "standingBehind", "registerImportsResting"]],
  ["what members are told", ["ImportEndedCode", "StandingPausedCode", "AlertCameCode", "AlertsUnreadCode", "IMPORT_ENDED", "STANDING_PAUSED", "ALERT_CAME", "ALERTS_UNREAD", "REGISTERS_ITEMS"]],
];
export const passed = { "P:Interest": `/** How the turns of a watched import stand, and why one is not read, as \`slice/follow-readings\` keeps and tells them. */
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
export type { InterestNotRead, InterestTurn, InterestTurns } from "@civicsmith/slice-follow-readings";` };
export const files = ["new-imports.ts"]; export const handle = ["registers: Registers", "importing: RegisterImports"];
const LOOK = "// canon:sygewt — Every look is recorded, including one that found nothing";
export const edits = {
  RegistersConsumer: [
    ["`register-rows`: no request; it reads each kept file once. ", "", "its own type in slice/registers"],
    ["`register-upkeep`: no request; once a day its own rows.", "`register-upkeep`: no request; once a day its own\n *  tables.", "its rows are none of a register's"],
    ["None asks an AI. A team", "None asks an AI. What the rows brought in cost, `slice/registers` says\n *  (`RegisterRowsConsumer`). A team", "the same"],
    ["  /** Goes on with the readings under way and the counts plans asked for,", "  /** Goes on with the readings under way, one that waits for its kept files' verdict and rows among them (`keptOf` of\n   *  `slice/registers`), and the counts plans asked for,", "how a reading learns that a file was released"],
    ["  /** Takes the rows out of each kept file once file safety has released it. */\n  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict\n  | \"register-rows\"\n", "", "slice/registers'"],
  ],
  ProjectFactsReader: [],
  registerProjectFacts: [["the package that keeps projects offers (`slice/projects`)", "the package that keeps projects offers (`slice/projects`)", ""]],
  NotWatched: [["as following's\n   *  `AsksByName` reads one;", "as `AsksByName`\n   *  of `slice/following` reads one;", "names the package"]],
  ImportRefused: [["  | NotThatRegister\n", "  | NotThatRegister\n  | FileUnread\n  | OlderFile\n", "A3, new10q472; why a document can't be read"]],
  planImport: [
    ["A count is a member's\n *  act, which the pause does not stop; its end is told (`IMPORT_ENDED`).", `A count is a member's
 *  act, which the pause does not stop; its end is told (\`IMPORT_ENDED\`). It reads and compares as a reading does, by the
 *  same table (\`ImportReading\`), and ends once all is compared.
 *
 *  Every file a count asks of the source is in the log of looks (\`slice/looks\`), under the plan, however the count ends,
 *  and seen there by the plan's maker alone, also once the plan is forgotten. An estimate is the member's own look at
 *  how big it is, as \`measureRegister\` of \`slice/registers\` is, and is in no log.`, "neef2n7at; x2ecqv, as decided"],
    [" */\nexport declare const planImport", " */\n" + LOOK + "\n// canon:x2ecqv — A member's own search, view or read is not an observation\nexport declare const planImport", "the same"],
  ],
  ReadingCut: [
    ["  /** The source refused, failed or could not be reached; `code` is `intake/fetch`'s. */", "  /** The source refused, failed or could not be reached, or gave what can't be read; or the document it is read from\n   *  was removed, limited to projects or put out of use. `code` is then of `intake/fetch`, `found/register-files`, or the\n   *  package that keeps the document. */", "B3"],
    ["  /** What is said of the register changed, so that the filter asks a column it no longer keeps, or the reading had\n   *  begun by what was said before. */\n  | { readonly why: \"register_changed\" }", "  /** What is said of the register changed, so that the filter asks a column it no longer keeps, or the reading had\n   *  begun by what was said before. */\n  | { readonly why: \"register_changed\" }\n  /** Meanwhile rows of that part came from a file later than the document it is read from (`OlderFile`). */\n  | { readonly why: \"older_file\" }", "A3, for readings that cross"],
  ],
  ImportReading: [
    ["what it is doing;", "what it is doing, `waiting` never saying for what;", "B2"],
    ["what came of the rows: added, read otherwise than before, gone from the register, not found\n *  (`RowStanding`), held as they stood, `undetermined`,", "what came of the rows: added, read otherwise than before, gone from the register, not found\n *  (`RowStanding`), held as they stood, `undetermined`,", ""],
    ["the documents kept of them;", "the documents kept of them (`keptOf` of `slice/registers`);", "read there, never counted twice"],
    ["is read otherwise, kept so and not called gone.\n", `is read otherwise, kept so and not called gone.
 *
 *  **How it goes on.** File by file, each step written last that it is done, so that one stopped anywhere goes on from
 *  there and ends with the same rows, counts and files:
 *
 *  | It is | \`doing\` | Moved on by | To |
 *  |---|---|---|---|
 *  | to do | \`waiting\` | its turn, and the source or the document asked | arriving |
 *  | arriving | \`reading\` | a stretch set aside, with the place in the file | arriving; after the last, aside |
 *  | | | the source holds us off, or our own pace does | arriving, asked again at a set time; no failure |
 *  | | | the source fails | arriving; at the fifth failure in a row, cut |
 *  | | | the source serves another file than it did (its validators differ) | cut |
 *  | aside | \`waiting\` | no other reading or count compares or keeps rows of the part, and \`partStands\` answers | comparing |
 *  | | | rows of the part came meanwhile from a later file | to do, anew; read from a document, cut |
 *  | comparing | \`reading\` | a stretch compared and marked; stale, it is compared again | comparing; after the last, keeping; of a count, done |
 *  | keeping | \`reading\` | a file kept (\`keepRows\`) | keeping; after the last, the next file to do, or the verdict |
 *  | the verdict | \`awaiting_verdict\` | file safety released them all | taking rows |
 *  | | | it holds one from use | cut |
 *  | taking rows | \`taking_rows\` | each file kept is \`ready\`, or was expunged | done, noted (\`noteRead\`) |
 *
 *  Nothing leads out of \`done\` and \`cut\`. From any other state it is cut by a stop, by headings or a register that
 *  changed, by a document that went, was limited or put out of use; and it goes with its import when that is expunged.
 *  What it set aside goes in the same commit, and no write of an earlier turn fits after it. A watched one that is
 *  paused, or whose member left or whose browser was never read, stays where it is and says why, which is no failure.
 *  Until its file is being kept, a row or a kept file of the part removed, or a copy put back, has the file begin anew,
 *  since what was set aside may hold what was removed. A cut stops no file already being kept: its rows still come in.
 *
 *  Failures in a row are counted anew with any byte that comes. Bytes, rows, \`undetermined\`, \`emptied\` and
 *  \`passedOver\` are kept for each file and counted anew when it begins anew. \`added\` and \`changed\` are what
 *  \`keptOf\` answers.
 *
 *  **Which file is asked.** Where every number a filter asks for has an address of its own (\`rowsFor\`), each number's
 *  answer is a file, and speaks for the rows of that number alone. A number whose space nobody said is asked at each
 *  space's address. Otherwise the whole of a part is read.
 *
 *  **What the log of looks has.** Each file asked of the source is one look, under the import, written in the commit in
 *  which the reading of it ends, whole, cut or stopped, as partial where only some of it was read; each time the source
 *  gave nothing is one more; and one it says is unchanged is noted on the look before. A document read is none.
`, "T1 to T3, F4; neef2n7at"],
    ["and that it is part of that file: never the filter, the project or that there is one.", "and that it is part of that file: never the filter, the project or that there is one; though the\n *  address of an answer for one number holds that number, as its rows do, and stays when the import is expunged.", "A9, nxtynbw0y"],
    ["// canon:dn5xhj", LOOK + "\n// canon:18rb1g — The marker that says a piece of work is complete is written last\n// canon:dn5xhj", "T1; the log"],
  ],
  RegisterImport: [
    ["is watched, with its turns as following keeps them (`InterestTurn`)", "is watched, with its turns as `slice/follow-readings` keeps them (`InterestTurn`)", "names the package that keeps them"],
    ["its last reading.\n", `its last reading.
 *
 *  | Watched | By | Then |
 *  |---|---|---|
 *  | not yet | \`importRegister\`, for a project, where nothing forbids it (\`NotWatched\`) | watched |
 *  | yes | \`setWatched\`, off | not, \`member_chose\`; bringing it in again leaves it so |
 *  | yes | its last day passes | not, \`ended\`; the same |
 *  | yes | the register is listed no longer, or a name is found in the filter | not, and why |
 *  | not | \`setWatched\`, on, where nothing forbids it | watched, the caller behind it |
 *  | either | \`expungeRegisterWords\` | expunged: nothing leads out |
 *
 *  Only a member's act puts it on.
`, "T5"],
  ],
  importRegister: [["never to a machine.", "never to a machine. A plan begun twice, or two that say the same, come to one import and one\n *  reading: the second answers `stood`.", "where two acts meet"]],
  stopReading: [["Admitted to\n *  any session", "A file being kept comes in all\n *  the same. Admitted to any session", "T1"]],
  Unwatchable: [["the detail says why, as `NotWatched` does.", "told as the fact `reason`, a code of `NotWatched`.", "ndq3mkvfv"]],
  takeOverStanding: [["and puts the caller behind it: it goes on, and presents as them.", "and puts the caller behind it: it goes on, and presents as them.\n *  Who stands behind a watched import and who began its reading may be two members: whichever of the two is paused is\n *  taken over, and both where both are.", "F12"]],
  readingRows: [["A difference is what the register did, and never\n *  says what it means.", "A difference is what the register did, and never\n *  what the profiles have since learned of an address (`Cell` of `slice/registers`); and it never says what it means.", "A6, n2363re3q"]],
  expungeRegisterWords: [
    ["Of an import: the import itself, with its filter, its history and its turns, which\n *  no answer then tells of; the rows it brought in stay. A mark stays,", `Of an import: the import itself, with its filter, its history, its readings
 *  and its turns, with the plans it was begun by, their counts, and what any of them set aside: all in one transaction, or nothing goes. No answer, count, item or refusal then tells of it. The rows
 *  it brought in stay, each file with the address it was served at, which of an answer for one number holds that number.
 *  The log of looks (\`slice/looks\`) stays as it is, each row with the address that was asked, which may hold a number of
 *  the filter; it is shown to whoever could see the import, and to nobody else. So do the attempts of \`intake/fetch\`,
 *  which name the address and no member, project or act. A mark stays,`, "A1, as decided since; n5xgxk5p4; V15"],
    ["and\n *  the others proceed; a lawful demand only of a kind an active profile lists.", "and\n *  the others proceed, the mark saying that a hold stood (`registerWordsExpungedUnderHold`): a hold on the import or its\n *  project, and any hold in the team for a register or an import for the team. A lawful demand only of a kind an active profile lists.", "A2, n5xgxk5p4"],
    ["it cannot be taken back. */", "rung: terminal; it asks for the member's password, and can\n *  never be undone. */", "every expunging asks for the password"],
    ["// canon:5qbxm3", "// canon:5d3t3q — A log row is never updated, and only purging the whole store deletes from the log\n// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone\n// canon:5qbxm3", "A1"],
  ],
  AlertService: [
    ["many are asked for. */", `many are asked for.
 *
 *  | It is | By | Then |
 *  |---|---|---|
 *  | off | \`connectAlerts\` | connected |
 *  | connected | \`disconnectAlerts\` | off, its key destroyed |
 *  | connected | an answer that refuses the key | refusing it (\`key_refused\`), until \`connectAlerts\` is given another |
 *  | connected | no answer | unreachable, since the first that failed; told after two days; ended by any answer | */`, "T7"],
  ],
  Alert: [
    ["no\n *  receipt, no capture and nothing to cite. */", `no
 *  receipt, no capture and nothing to cite.
 *
 *  | It is | By | Then |
 *  |---|---|---|
 *  | none | \`askForAlert\` | standing |
 *  | standing | \`stopAlert\` | stopped |
 *  | standing | its last day passes | ended |
 *  | stopped, ended | \`askForAlert\`, for the same number and project | standing, as now asked, the caller behind it |
 *
 *  Its first answer, and the first after it stands again or went unread for two weeks, says from when entries are new,
 *  and tells nothing. */`, "T6"],
  ],
  askForAlert: [["and where it stood, `stood` says so.", "and where it stood, `stood` says so; a stopped or\n *  ended one stands again as now asked.", "B9"]],
  askForRegisters: [], 
  registerInterestTurns: [["the reader of turns `slice/following` offers", "the reader of turns `slice/follow-readings` offers", "names the package that offers it"]],
  interestSource: [
    ["returns the source for the slot `slice/following` declares,", "returns the source for the slot `slice/follow-readings` declares,", "names the package that declares it"],
    ["Until\n *  following is given it nothing is read by itself.", "Until\n *  it is given nothing is read by itself. One reading of an import is under way at a time, whoever asks: where a member\n *  or `register-imports` has it in hand, `read` answers `going_on`. How a reading ended is answered alike when it is\n *  asked again.", "where two acts meet"],
  ],
  standingBehind: [["The root joins it with those of `slice/operations`\n *  and `slice/following`.", "The root joins it with those of\n *  `slice/standing-acts` and `slice/following`.", "names the package that offers it"]],
  IMPORT_ENDED: [["What a watched reading found is told by following.", "What a watched reading found is told by `slice/following`.", "names the package"]],
  STANDING_PAUSED: [["or for one of no project to nobody yet.", "or for one of no project to nobody yet: any member who may\n *  take it over sees it.", "B7"]],
};
for (const k of Object.keys(edits)) edits[k] = edits[k].filter(([a, b]) => a !== b); 
const N = "names the package that has it now";
const name = (n, a, b, why = N) => (edits[n] ??= []).push([a, b, why]);
name("RegistersConsumer", "/** What registers registers with the scheduler.", "/** What this package registers with the scheduler.", "whose they are");
name("REGISTERS_ITEMS", "/** The kinds of item registers puts before members,", "/** The kinds of item this package puts before members,", "the same");
name("ImportReading", " *  **How it goes on.** File by file,", " *  **How it goes on.** What is named here and declared elsewhere is `slice/registers`'. File by file,");
name("ImportReading", "(`RowStanding`), held as they stood,", "(`RowStanding` of `slice/registers`), held as they stood,");
name("readingRows", "Admitted as `searchRegisters` is.", "Admitted as `searchRegisters` of `slice/registers` is.");
name("NothingToExpunge", "(`correctRegister`)", "(`correctRegister` of `slice/registers`)");
name("NoAnswerForOne", "(`Register.asksOne`)", "(`Register.asksOne` of `slice/registers`)");
name("RegisterWork", "unlike one a member makes by `searchRegisters`,", "unlike one a member makes by `searchRegisters` of `slice/registers`,");
name("RegisterProposal", "as `matchRow` takes one;", "as `matchRow` of `slice/registers` takes one;");
name("acceptForRegisters", "to be run by `searchRegisters`,", "to be run by `searchRegisters` of `slice/registers`,");
name("acceptForRegisters", "a match is made by `matchRow`;", "a match is made by its `matchRow`;");
name("IMPORT_ENDED", "offers `searchRegisters` and `readingRows`,", "offers `searchRegisters` of `slice/registers` and `readingRows`,");
