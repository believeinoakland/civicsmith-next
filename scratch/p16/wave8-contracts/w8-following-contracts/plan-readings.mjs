export const head = `// The contract of \`slice/follow-readings\`: what the sources of what is followed are asked, when, and what came. It
// takes the turns of everything followed, of every policy watched and of projects' stated interests; asks each source as
// the member behind; judges what came against the version served just before; hands what a source's own rows state to
// the packages that hold it; and answers what each reading found, which versions were served, which rows were left out
// and what a portal lists.
// What is followed, for which project, by whom, until when and who may see it are \`slice/following\`'s, which it asks
// each time through one slot (\`registerFollowed\`). It alone says when a turn comes, and every reason a thing isn't read
// (\`runningOf\`).
// It says that something changed, never what the change means. Bytes come through \`intake/gathering\`, and nothing in
// them is read before file safety releases them, so a reading that brought new bytes is settled in two steps.
// It lives in the corpus. Every op below, and every function that takes a call's context, answers a call that may not see
// what is followed as though nothing were. What a reading finds of the source itself is evidence and the team's; whose
// reading found it is not told.`;

export const sections = [
  ["binding", ["FOLLOW_READINGS_PACKAGE", "FOLLOW_READINGS_READINGS", "FollowReadings", "followReadingsRebuild", "FollowReadingsStart", "RegistrationRefused", "FollowingConsumer", "startFollowReadings", "armReadings", "FollowId", "PolicyWatchId", "FollowedId"]],
  ["shared by the ops", ["FollowUnknown", "FollowingPage"]],
  ["what may be followed", ["FollowPeriod", "RegisterAbout", "IdentifierIs", "FollowSubject", "FOLLOW_LIMITS", "FollowCadence", "FollowAccess", "FollowSettings", "BodyUnread", "subjectKey", "SubjectCovered", "covers"]],
  ["whether a thing is being read", ["NotRead", "FollowRunning", "BodyProgress"]],
  ["what stands under an id, as the package that keeps it answers", ["SlotFilled", "PolicyFollowed", "Followed", "TurnsPassed", "FollowedSource", "FollowedHold", "registerFollowed", "FollowMove", "followMoved"]],
  ["when a thing is read, and what is told of it", ["runningOf", "WhyNothingRead", "ReadingsTold", "toldOf", "DueAsked", "dueAmong"]],
  ["what a reading found", ["PASS_ROWS", "RowsUnread", "HandedOn", "FollowReadingId", "FollowReading", "FollowJudged", "FollowWrote", "FollowLook", "followReadings", "ReadingUnknown", "followLooks", "ActRequired", "PolicyOver", "readFollowNow", "NotAReading", "NotLater", "DocumentLimited", "NotOneDocument", "giveReading", "NotOfThatKind", "VersionsUnknown", "compareVersions", "VersionServed", "versionsServed", "LeftOut", "RowLeftOut", "rowsLeftOut", "PortalEntry", "portalEntries"]],
  ["what follows from a reading, and forgetting", ["SettledPosition", "ReadingFound", "ReadingSettled", "readingsSettledAfter", "forgetReadings"]],
  ["stated interests, and the order of work", ["StatedInterest", "InterestRead", "InterestSource", "registerInterestSource", "InterestNotRead", "InterestTurn", "InterestTurns", "interestTurns", "FollowOrder", "registerFollowOrder"]],
  ["for the packages below and above", ["watchedReader", "followsResting", "publisherRoutes"]],
];
export const passed = { PASS_ROWS: `/** What the rows of two versions differ in, as \`found/row-changes\` tells it: how many, and which. */
export type { RowChanged, RowCounts } from "@civicsmith/found-row-changes";` };

const COMPARE = ["`intake/acquisition`'s `compareCaptures`", "`intake/interpretation`'s `compareCaptures`", "`compareCaptures` is declared there"];
export const edits = {
  FollowingConsumer: [
    ["What following registers with the scheduler. The first two fetch, and want no wake while fetching is paused; the\n *  others fetch nothing and go on. One with nothing to do wants no wake.", "What this package registers with the scheduler. The first two fetch, and want no wake while fetching is paused; the\n *  third fetches nothing and goes on. One with nothing to do wants no wake.", "the upkeep is now `slice/following`'s, and the meetings `slice/watches`'"],
    [" `following-findings`: no request; it reads each new version once. `following-upkeep`: no\n *  request; once a day it reads its own rows, the policies held and the calendars of the bodies named. None asks an AI.\n *  A team that follows nothing and holds no policy from a public address is woken for the last alone, once a day, and\n *  only once it holds a document, since nothing tells of a policy newly declared. */", " `following-findings`: no request; it reads each new version once. None asks an AI, and\n *  a team that follows nothing and holds no policy from a public address is woken for none. */", "the same"],
    ["\n  | \"following-findings\"\n  /** Records as ended, once, each follow whose last day has passed; makes a watch for each policy that has come to need\n   *  one and ends those whose policy no longer does, within a day; and works out the coming meetings of the bodies that\n   *  documents are watched for (`MeetingsNamed`). */\n  // canon:7mrdfh — A follow may carry an end date, after which it ends by itself\n  // canon:7fvqxm — Every policy the team holds whose text came from a public address is watched with no member's act\n  // canon:v4vvtc — What is followed, and how each is read\n  | \"following-upkeep\";", "\n  | \"following-findings\";", "the same"],
  ],
  FollowPeriod: [["(`WatchEnd`)", "(`WatchEnd` of `slice/operations`)", "names the package that declares it"]],
  FollowingPage: [["operations' `OPERATIONS_PAGE_MAX`", "`OPERATIONS_PAGE_MAX` of `slice/standing-acts`", "names the package that declares it"]],
  FollowId: [["/** A follow's id. */", "/** A follow's id (`FOLLOW_ID` of `slice/following`). */", "names the package that declares the id kind"]],
  PolicyWatchId: [["/** A policy's standing watch's id. */", "/** A policy's standing watch's id (`POLICY_WATCH_ID` of `slice/following`). */", "the same"]],
  NotRead: [
    ["Those of `slice/operations` mean what they\n *  mean there.", "Those of `NotRunning` of `slice/standing-acts`\n *  mean what they mean there.", "names the package that declares it"],
    ["it is read only by a member's act. */", "it is read only by a member's act. It stands without\n   *  `fetching_paused` beside it, since a pause stops nothing that a member does. */", "L"],
    ["(`slice/operations`' `AddressClosed`)", "(`AddressClosed` of `slice/standing-acts`)", "names the package that declares it"],
    ["/** The policy was superseded or withdrawn,", "/** The policy was superseded, by a policy that everybody who sees this one may see, or withdrawn,", "G"],
  ],
  FollowReading: [
    [" *  Every figure is of the looks the call may see (`followLooks`), and so is every count drawn from readings, an item's\n *  included.", ` *  A reading is under way, then waits for what is not yet judged, then is settled; or it is cut, as its follow is
 *  stopped, changed (a body's) or ends (\`FollowMove\`), when it is settled as not whole. Settled or cut, it stays so. A
 *  turn is taken though an earlier reading still waits.
 *
 *  Every figure is of the looks the call may see (\`followLooks\`), and so is every count drawn from readings, an item's
 *  included. A document expunged since counts as seen by whoever could see it, and is named by its id alone, so that
 *  the look, and that anybody looked, stays told.`, "T3, E"],
  ],
  FollowJudged: [
    COMPARE,
    [" *  A judgment never says what a change means,", ` *  \`undetermined\`: the bytes differ, and whether what they say does cannot be told, so the difference is reported as one:
 *  as where text is missing from either version, since what was not read may differ, or where one lists nothing or its
 *  rows lost their key, since an outage looks the same. It is never a confirmation, and never "unchanged". Met again,
 *  such a version is compared anew, for more of it may be read by then, and flags what cites the document no second time.
 *
 *  A judgment never says what a change means,`, "`undetermined` in the words of `slice/operations`"],
    ["// canon:k96jgc", "// canon:vv9nz7 — When uncertain, monitoring is noisy\n// canon:8ghvb1 — Undetermined is a first-class answer\n// canon:k96jgc", "the same"],
  ],
  FollowWrote: [
    ["what cites the document is\n *  flagged.", "what cites the document is\n *  flagged, once for each such version however many looks meet it.", "`undetermined` flags once for each version"],
  ],
  FollowLook: [
    [" *  A look is judged against the version served just before, whose bytes may equal it, when nothing new is kept. A\n *  removal is confirmed by a second look a day after the first, as in `slice/operations`. */", ` *  A look is judged against the version served just before it, by when each was made or taken and never by the order in
 *  which they came, whose bytes may equal it, when nothing new is kept. A source gone back to an earlier text is a
 *  change like any other, though no document is new.
 *
 *  | A look | With | Then |
 *  |---|---|---|
 *  | asked | the bytes served before | judged at once, \`unchanged\` |
 *  | asked | other bytes | waits: for the capture, then its safety check, then, for a policy or a page, its reading |
 *  | waits | its file released | judged, as \`FollowJudged\` says |
 *  | waits | a threat found, or no scanner able to clear it | judged, \`held_from_use\` |
 *  | judged \`held_from_use\` | its file released later | judged then, against the version served just before it, and told |
 *  | waits | its document expunged | judged, \`version_removed\` |
 *  | waits | a text that will never come (\`textStatesOf\` of \`intake/acquisition\`) | judged, \`undetermined\`, \`not_readable\` |
 *  | asked or waits | its reading cut | gone; a document that still comes is the team's, and no look here |
 *
 *  **An archive's copy** (\`route\`) is none of the source's own word. One that the archive took no later than the source
 *  last served the version before (\`CopyServed\` of \`intake/capture\`) changes nothing and tells nothing; one taken since
 *  shows a change, a return to an earlier text among them. It confirms no removal and undoes none.
 *
 *  **A removal** is stated at the first answer that the address is gone, and confirmed by another at least 24 hours
 *  later (\`REMOVAL_WINDOW_HOURS\` of \`slice/operations\`), with no look and no given copy between the two that found it
 *  there. Found there again it is undone, and \`unchanged\` is written.
 *
 *  Where the team's own browser or copy stopped, that is said, and is no failure of the source. */`, "F, T4, T5, what an archive shows, a source gone back, `not_readable`, a stop of our own"],
    ["// canon:9jg1bq", "// canon:vxyv0j — Detecting change is mechanical, what a change means is not, and a change raises a flag for a member\n// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source\n// canon:9jg1bq", "the same"],
  ],
  followLooks: [["leaving out one that names a document the call may not see.", "leaving out one that names a document the call may not see, though not for a\n *  document expunged since that it could see (`FollowReading`).", "E"]],
  PolicyOver: [["/** The policy was superseded or withdrawn,", "/** The policy was superseded, by a policy that everybody who sees this one may see, or withdrawn,", "G"], ["// canon:7fvqxm", "// canon:m3nb22 — A count is a disclosure\n// canon:7fvqxm", "G"]],
  readFollowNow: [["// canon:rrsk3k — A member's named address, or the assistant's request for an address it discovered, directs a fetch; nothing else does", "// canon:rrsk3k — A member's named address directs a fetch, and so does the assistant's request for one it found or varied only by a date or a short number; nothing else does", "M"]],
  giveReading: [["and the next turn is counted from\n *  it.", "and the next turn is counted from\n *  it, or from a later look. Given while a reading goes on it is taken at once, in its place by when it was taken.", "J"]],
  compareVersions: [["compared by `intake/acquisition`'s", "compared by `intake/interpretation`'s", "`compareCaptures` is declared there"]],
  RowsUnread: [["/** Why the rows of two versions could not be set against each other, though the bytes differ. */", "/** Why the rows of two versions could not be set against each other, though the bytes differ. A refusal by `over_limit`\n *  tells the `size` and the `bound` as facts (`RefusalFact`). */", "a refusal tells what was over"], ["was never read to its end. */", "will never be read to its end. */", "a text that will never come is `not_readable`; one that still may is waited for"]],
  PortalEntry: [["That says only that the caller sees none. */", "That says only that the caller sees none. An entry not\n *  listed that is listed again is newly listed then, `since` counted from that day. */", "T8"]],
  StatedInterest: [],
  InterestSource: [
    ["Following keeps the turns, one a week, asks the pause, orders what is due among its own and tells the project once\n *  for each reading that found a change (`FOLLOW_CHANGED`).", "This package keeps the turns, one a week, asks the pause and orders what is due among its own; `slice/following`\n *  tells the project once for each reading that found a change (`FOLLOW_CHANGED`).", "names who does what now"],
    ["is told by the package that keeps it. */", "is told by the package that keeps it. In a call, one is\n *  seen by whoever sees its project. */", "whose sight holds for an interest's id"],
  ],
  watchedReader: [["and answers as the one of\n *  `slice/operations`, with which the root joins it.", "and answers as the one of\n *  `slice/operations`, with which the root joins it: `true` only where each look of the span, its first included,\n *  reached the source itself, never an archive's copy, and found it unchanged.", "\"answers as the one of operations\" said in full; an archive's copy is none of the source's word"]],
  FollowOrder: [],
};
export const files = ["new-readings.ts"];
export const handle = "readings: FollowReadings";
