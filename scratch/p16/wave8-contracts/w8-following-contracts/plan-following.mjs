export const head = `// The contract of \`slice/following\`: what members follow. A member follows a public body, a register, a register's
// answer for one identifier, a data portal's dataset or a policy portal; every policy the team holds from a public
// address is watched likewise, with no member's act. It keeps what is followed and how, for which project, who is behind
// it, its last day and its history; what is proposed for following; and the act by which words that may not be held are
// taken out. It says which bodies are followed over which days, and tells members what changed.
// When a thing is read, whether it is or why not, and what a reading found are \`slice/follow-readings\`', which it asks
// and never judges for itself. Who relies on a follow is \`slice/watches\`', which it asks through one slot
// (\`registerReliers\`).
// It says that something changed, never what the change means.
// It lives in the corpus. A follow made for a project is seen only by those who see that project, and every read below
// answers a call that may not see one as though it had never been made.`;

export const sections = [
  ["binding", ["FOLLOWING_PACKAGE", "FOLLOW_ID", "POLICY_WATCH_ID", "FOLLOW_BUNDLE", "Following", "FOLLOW_TEAM_TEXT", "FOLLOWING_READINGS", "followingRebuild", "FollowingStart", "FollowUpkeepConsumer", "startFollowing", "armFollowing"]],
  ["shared by the ops", ["ProjectUnknown", "FollowMovedOn", "FollowStanding", "PolicyStands"]],
  ["what may be followed", ["EntityUnknown", "PeriodMalformed", "AsksByName", "IdentifierUnnamed", "KeyMalformed", "PortalMalformed", "StandardUnknown", "SubjectRefused"]],
  ["a follow", ["FollowState", "Follow", "followSubject", "OtherSubject", "changeFollow", "setFollowEnd", "stopFollow", "takeOverFollow", "follows", "FollowEntry", "followHistory"]],
  ["words that may not be held", ["FollowWordsItem", "NothingToExpunge", "FollowWordsExpunged", "expungeFollowWords", "FollowWordsPosition", "followWordsExpungedUnderHold"]],
  ["the policies the team holds", ["PolicyWatch", "policyWatches", "PolicyUnknown", "PolicyVersion", "policyVersions"]],
  ["proposals", ["FollowProposal", "FollowWork", "FOLLOW_WORK", "askForFollow", "proposeFollow", "openFollowProposals", "ProposalUnknown", "acceptFollow", "declineFollow"]],
  ["who relies on what is followed, and what they read of it", ["FollowReliers", "registerReliers", "WatchStands", "watchStands", "followSeen", "stopOrKeep", "changesUntold", "toldOtherwise"]],
  ["for the packages below and above", ["followReader", "standingBehind"]],
  ["what members are told", ["FollowChangedCode", "PolicyChangedCode", "FollowPausedCode", "CopyDueCode", "FollowUnreadCode", "FOLLOW_CHANGED", "POLICY_CHANGED", "FOLLOW_PAUSED", "COPY_DUE", "FOLLOW_UNREAD", "FOLLOWING_ITEMS"]],
];
export const passed = {};
export const edits = {
  Following: [["given by the composition root to the packages that fill its slots or read by it.", "given by the composition root to `slice/watches`, which fills its slot, and to those that read by it.", "its other slots are now the two pieces'"]],
  FOLLOW_BUNDLE: [],
  PolicyStands: [["it ends when the policy\n *  is superseded or withdrawn.", "it ends when the policy\n *  is withdrawn, or superseded by one that everybody who sees it may see.", "G"]],
  IdentifierUnnamed: [["/** The identifier is blank, too long, holds no digit, or does not stand in the address:", "/** The identifier is blank, too long, holds no digit, or does not stand whole in the address's path or query:", "I"], ["is then no\n *  one identifier the member named. */", "is then no\n *  one identifier the member named. Of one too long the refusal tells the `size` and the `bound` as facts\n *  (`RefusalFact`). */", "a refusal tells what was over"]],
  KeyMalformed: [["/** The key field is blank or too long. */", "/** The key field is blank or too long; of one too long the refusal tells the `size` and the `bound` as facts\n *  (`RefusalFact`). */", "a refusal tells what was over"]],
  PortalMalformed: [["or its pages are on several\n *  hosts. */", "or its pages are on several\n *  hosts. The refusal tells which list as the fact `field` (`RefusalFact`), `listings` or `under`, and of one that is\n *  too long its `size` and the `bound`. */", "a refusal tells which"]],
  Follow: [
    ["and whether an open plan, or a project other than its own, relies on it, which is said\n *  and never whose. */", "and whether an open plan, or a project other than its own, that the call may see relies on it, which\n *  is said and never whose. */", "what the call can't see is in no \"relied on\" (`m3nb22`)"],
    ["// canon:mwn6jz", "// canon:m3nb22 — A count is a disclosure\n// canon:mwn6jz", "the same"],
  ],
  followSubject: [
    ["That another project follows the same thing is not said, and no two follows share a fetch.", "That another project follows the same thing is not said, and no two follows share a fetch.\n *  One expunged whole never stands again: to follow the same thing is then another follow, under another id.", "A"],
  ],
  changeFollow: [],
  follows: [["and last those with no turn to come.", "and last those with no turn to come, as `dueAmong` of `slice/follow-readings` orders them and holds a position.", "who gives the order"]],
  FollowEntry: [
    ["`words_expunged` says that every reason written before it, and all that the follow said before it, was expunged\n *  (`expungeFollowWords`), and on what ground:", "`words_expunged` says that every reason written before it, and all that the follow said before it, was expunged\n *  (`expungeFollowWords`), on what ground, and whether the `whole` of the follow went:", "A"],
    ["{ readonly did: \"words_expunged\"; readonly ground: ExpungeGround[\"ground\"] }", "{ readonly did: \"words_expunged\"; readonly what: \"earlier\" | \"whole\"; readonly ground: ExpungeGround[\"ground\"] }", "A"],
  ],
  followHistory: [["answers what was done to it, newest\n *  first.", "answers what was done to it, newest\n *  first; of a follow expunged whole too, to whoever could see it.", "A"]],
  FollowWordsItem: [["*", `/** What holds words a member wrote here, as an expunging names it:
 *  - a follow: all that it said before what it says now, and why it was ever stopped;
 *  - the \`whole\` of a follow: what it says now too, its address and the identifier it reads among it;
 *  - a proposal, whether open, taken up or set aside: all of it.
 *
 *  The note of a flag for a second look is \`slice/watches\`' (\`expungeSecondLookNotes\`). */
export type FollowWordsItem =
  | { readonly follow: string }
  | { readonly whole: string }
  | { readonly proposal: string };`, "A; the notes of flags go to `slice/watches`"]],
  expungeFollowWords: [
    ["Who did what, and when, stays, and a flag stays open.", "Who did what, and when, stays.", "flags are `slice/watches`'"],
    [` What it says now stays: what may be corrected of that is first corrected by \`changeFollow\`, and this
 *  then removes what it was. The address and the identifier it reads are what a source was asked, which its looks and
 *  \`slice/looks\` hold too, and are not reached here. A policy's watch holds no member's words. A proposal expunged goes
 *  whole, is open no more and is never taken up. A note on a document that is itself expunged is gone already.
`, ` What it says now stays: what may be corrected of that is first corrected by \`changeFollow\`, and this
 *  then removes what it was. What a source was asked stays too, in its looks and in \`slice/looks\`. A policy's watch
 *  holds no member's words. A proposal expunged goes whole, is open no more and is never taken up.
 *
 *  Of the whole of a follow all that goes too, with what it says now, the notes of flags on it, and every address in the
 *  looks and requests that \`slice/follow-readings\` and \`intake/gathering\` keep of it: all in one transaction, or
 *  nothing goes. The log of looks (\`slice/looks\`) stays as it is, each row with the address that was asked. The follow
 *  ends there, for everybody, and is never read or set going again: it is in no list, count, item or search, and every
 *  act and read answers \`follow_unknown\` of it but \`followHistory\`, which still says who did what to it and when, this
 *  act last; and a plan's link to it stays, as ended. Nobody is sent a notice. The documents it brought in are the
 *  team's and stay, each with the address it was captured at, until it is expunged itself; so a screen shows them before
 *  the act (\`followLooks\` of \`slice/follow-readings\`), since nothing here names them after it.
 *  What its readings handed on stays.
`, "A"],
    ["a hold on the follow, on the item flagged or on the\n *  project of a proposal, and any hold in the team for a proposal of no project.", "a hold on the follow, or on the project of a\n *  proposal, and any hold in the team for what belongs to no project, a follow for the team at large among it.", "D"],
  ],
  followWordsExpungedUnderHold: [
    ["in\n *  which project (`null` for none, or for an item flagged), on what ground, by whom and when, and never of what.", "in\n *  which project (`null` for none), what the hold was asked of (`over`: the follow, or a proposal's project; `null` where\n *  any hold in the team covers it), by which its placers are found, on what ground, by whom and when, and never of what.", "B"],
    ["    readonly project: Id<string> | null;\n", "    readonly project: Id<string> | null;\n    readonly over: Id<string> | null;\n", "B"],
  ],
  FollowWordsPosition: [],

  policyWatches: [["that it is superseded or\n *  withdrawn,", "that it is withdrawn, or\n *  superseded by one that everybody who sees it may see,", "G"]],
  policyVersions: [["differed\n *  from the one before, newest first.", "differed\n *  from the one before, newest first, as `versionsServed` of `slice/follow-readings` has them.", "who keeps the versions"]],
  FollowProposal: [["/** A follow as proposed: all that `followSubject` takes, and why. */", "/** A follow as proposed: all that `followSubject` takes, and why. It is open until a member takes it up or sets it aside,\n *  and is open again after neither; expunged in any of the three it is gone for good. */", "T8"], ["// canon:crkvxx", "// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up\n// canon:crkvxx", "T8"]],
  acceptFollow: [["Admitted\n *  as `followSubject` is. */", "Admitted\n *  as `followSubject` is.\n *\n *  What is taken up, edited or in the member's own words too, is for the same project as proposed, or for none as it\n *  was: another project is refused `project_unknown`. Else a proposal that everybody sees could leave their list for a\n *  follow they may not see. For another project the member follows it by an act of their own. */", "K"]],
  standingBehind: [["The root\n *  joins it with that of `slice/operations`. */", "The root\n *  joins it with that of `slice/standing-acts`. */", "names the package that declares it"]],
  FollowUnreadCode: [],
  FOLLOW_CHANGED: [
    ["as `portalEntries` answers them,", "as `portalEntries` of `slice/follow-readings` answers them,", "names the package that declares it"],
    ["a stated interest that found a change (`InterestSource`)", "a stated interest that found a change (`InterestSource` of `slice/follow-readings`)", "the same"],
    ["It offers `compareVersions` or `portalEntries`,", "It offers `compareVersions` or `portalEntries` of\n *  `slice/follow-readings`,", "the same"],
    ["(`FollowWrote`)", "(`FollowWrote` of `slice/follow-readings`)", "the same"],
  ],
  POLICY_CHANGED: [["It offers `compareCaptures`,", "It offers `compareCaptures` of `intake/interpretation`,", "names the package that declares it"]],
  COPY_DUE: [["It offers `captureAddress`, `giveReading` and `setFollowEnd`.", "It offers `captureAddress` of `intake/gathering`, `giveReading` of\n *  `slice/follow-readings`, and `setFollowEnd`.", "names the packages that declare them"]],
  FOLLOW_UNREAD: [["It offers `readFollowNow`,\n *  `followLooks`,", "It offers `readFollowNow`\n *  and `followLooks` of `slice/follow-readings`,", "names the package that declares them"], ["`KEEP_OR_STOP` or `COPY_DUE`.", "`COPY_DUE` or, for a caller asked whether to keep it, `KEEP_OR_STOP` of `slice/watches`.", "the same; asked through the slot"]],
  FOLLOWING_ITEMS: [
    [" An open flag for a second look is shown where its item is and among those browsed, and raises none.", "", "flags are `slice/watches`'"],
    ["// canon:crnvxr — Find\n", "", "the same"],
    ["  typeof MARKED_CHANGED,\n", "", "it goes to `slice/watches`"], ["  typeof KEEP_OR_STOP,\n", "", "the same"],
  ],
};
export const files = ["new-following.ts"];
export const handle = "following: Following";
