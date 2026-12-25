export const head = `// The contract of \`slice/watches\`: what members rely on. It links something running, such as a follow, a watched
// address, a duty or a standing question, to the plan that set it running, and asks once, when the plan ends, whether to
// keep it or stop it. It holds each member's private watch marks, the team's flags for a second look, and whose meetings
// a document is about.
// It sets nothing running and fetches nothing. What it links is each owner's: it asks that one how a thing stands, and
// stops or keeps it only by the owner's own act, in the caller's name.
// It lives in the corpus. Every read below answers a call that may not see a plan, a watch or an item as though it were
// not held, and tells nobody of another member's marks.`;
export const sections = [
  ["binding", ["WATCHES_PACKAGE", "WATCHES_READINGS", "Watches", "watchesRebuild", "WatchesStart", "WatchesConsumer", "startWatches"]],
  ["documents watched for a body's meetings", ["MeetingUntold", "MeetingsNamed", "NoticeUnknown", "nameMeetings", "meetingsNamed"]],
  ["a watch, and the plan that set it running", ["WatchRef", "WatchLinkId", "WatchAnswer", "WatchLink", "PlanUnknown", "PlanClosed", "MatterUnknown", "WatchUnknown", "WatchOver", "linkWatch", "LinkUnknown", "LinkAnswered", "unlinkWatch", "planWatches", "NotAsked", "WatchReliedOn", "answerWatchQuestion"]],
  ["a member's watch marks, and the team's flags for a second look", ["MarkedItem", "ItemUnknown", "markWatched", "watchMarks", "SecondLook", "SECOND_LOOK_NOTE_MAX", "NoteMalformed", "NotFlagged", "flagSecondLook", "clearSecondLook", "secondLooks"]],
  ["notes that may not be held", ["expungeSecondLookNotes", "NotesPosition", "notesExpungedUnderHold"]],
  ["the slots", ["PlanReader", "registerPlanReader", "StandingQuestions", "registerStandingQuestions", "MarkableChange", "MarkableReader", "MarkableKindTaken", "registerMarkable"]],
  ["for the packages below and above", ["dutyTold", "MarksTold", "MarksRead", "marksReader"]],
  ["what members are told", ["MarkedChangedCode", "KeepOrStopCode", "MARKED_CHANGED", "KEEP_OR_STOP", "WATCHES_ITEMS"]],
];
export const passed = {};
const CRN = ["// canon:crnvxr — Find", "// canon:2aj7dr — A flag for a second look is seen by everyone who may see the item, and any of them who contributes clears it", "M"];
export const edits = {
  MeetingsNamed: [],
  WatchRef: [["something followed here, a policy's watch included;", "something followed (`slice/following`), a policy's watch included;", "names the package that keeps it"]],
  WatchLink: [
    ["the matters of it the watch serves (`null` for all),", "the matters of it the watch serves (`null` for all), leaving out\n *  what the call may not see,", "plans C2"],
    ["whether another open plan or another project relies on it, which is said\n *  and never whose;", "whether another open plan or another project that the call may see relies on it, which\n *  is said and never whose;", "what the call can't see is in no \"relied on\" (`m3nb22`)"],
    ["and the answer, `null` for\n *  none. */", `and the answer, \`null\` for
 *  none. One that serves none but matters the call may not see is answered to it nowhere.
 *
 *  | From | By | To |
 *  |---|---|---|
 *  | none | \`linkWatch\` | open |
 *  | open | the plan closed or its promises met, nobody else relying on the watch, somebody to ask, and the watch running | due |
 *  | due | any of these no longer so, as when the watch ends or the plan is opened again | open |
 *  | due | \`answerWatchQuestion\` | answered, for good |
 *  | open, due | \`unlinkWatch\` | taken back, for good, and counted for nothing |
 *
 *  Whether it is due is worked out at each reading (\`asked\`), never kept. */`, "T7; plans C2"],
    ["// canon:mwn6jz", "// canon:m3nb22 — A count is a disclosure\n// canon:mwn6jz", "the same"],
  ],
  LinkUnknown: [["or the call may not see its plan or its watch;", "or the call may not see its plan, its watch or any matter it serves;", "plans C2"]],
  WatchReliedOn: [["/** Another open plan or another project relies on the watch: it is not offered for stopping. */", "/** Another open plan or another project that the call may see relies on the watch: a standing\n *  link of that plan, an answer to keep it for one until a day not passed, or the watch being that project's. It is not\n *  offered for stopping. */", "F10; what the call can't see is in no refusal"]],
  answerWatchQuestion: [
    ["A watch another relies on is shown and not\n *  asked about, until nobody else does.", "A watch that another open plan or project\n *  relies on, as far as whoever would be asked may see, is shown and not asked about, until none does.", "the same"],
    ["here\n *  for what is followed; by `slice/operations`' `setWatchEnd` and `stopAct` for an address;", "by\n *  `slice/following`, in this act's transaction, for what is followed (`stopOrKeep`); by `setWatchEnd` of\n *  `slice/operations` and `stopAct` of `slice/standing-acts` for an address;", "names who does it now"],
    ["Keeping what is followed until a day is\n *  `setFollowEnd`,", "Keeping what is followed until a day is\n *  `setFollowEnd` of `slice/following`,", "names the package that declares it"],
  ],
  markWatched: [["(`FOLLOWING_ITEMS`)", "(`MARKED_CHANGED`)", "the item that tells it is here"]],
  SecondLook: [
    ["and their note, empty once that is\n *  expunged; and who cleared it\n *  and when, `null` while it is open. */", "and their note, `null` once it is\n *  expunged, and then by whom, when and on what ground (`expunged`); and who cleared it and when, `null` while it is\n *  open. A flag is open, then cleared; its note is held, then expunged, in either. */", "C, T8"],
    ["  readonly note: string;\n", "  readonly note: string | null;\n  readonly expunged: { readonly by: Actor; readonly at: Instant; readonly ground: ExpungeGround[\"ground\"] } | null;\n", "C"],
    CRN, ["// canon:2aj7dr", "// canon:2fvj3r — Expunging\n// canon:2aj7dr", "C"],
  ],
  NoteMalformed: [["or more than one line. */", "or more than one line. Of one too long the refusal tells the `size` and the\n *  `bound` as facts (`RefusalFact`). */", "a refusal tells what was over"]],
  flagSecondLook: [CRN], clearSecondLook: [CRN], secondLooks: [CRN],
  PlanReader: [
    ["What following reads of plans. `seen` answers whether the call may see a plan.", "What this package reads of plans. `seen` answers whether the call may see a plan, and `mattersSeen` those of its\n *  matters that the call may see.", "plans C2"],
    ["  readonly standing: (plan", "  readonly mattersSeen: (ctx: CallContext, plan: Id<string>) => readonly Id<string>[];\n  readonly standing: (plan", "plans C2"],
  ],
  StandingQuestions: [["What following needs of", "What this package needs of", "the package's own name"]],
  MarkableReader: [["What following reads of", "What this package reads of", "the same"]],
  MarksTold: [
    ["What following tells of", "What this package tells of", "the same"],
    ["when and their note, `null` for none. */", "when and their note, `null` for none. Of a note\n *  expunged `note` is `null` and `expunged` says by whom, when and on what ground, as `SecondLook` does. */", "C"],
    ["{ readonly by: Actor; readonly at: Instant; readonly note: string } | null;", "{\n    readonly by: Actor;\n    readonly at: Instant;\n    readonly note: string | null;\n    readonly expunged: SecondLook[\"expunged\"];\n  } | null;", "C"],
    CRN,
  ],
  MARKED_CHANGED: [["that `FOLLOW_CHANGED` or `POLICY_CHANGED`\n *  tells the same member,", "that `FOLLOW_CHANGED` or `POLICY_CHANGED` of\n *  `slice/following` tells the same member,", "names the package that declares them"]],
  KEEP_OR_STOP: [["whose watch nobody else relies\n *  on,", "whose watch nobody else that the\n *  one asked may see relies on,", "what they can't see is in no item"]],
};
export const files = ["new-watches.ts"];
export const handle = "watches: Watches";
