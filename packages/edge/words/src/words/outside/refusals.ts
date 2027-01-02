// The words of the refusals that somebody outside the team can meet, whose browser is sent these and not the rest
// (`../../outside.ts`): the standard sentence for each condition, then what to do next or instead.
//
// canon:bectt8 — A refusal reads as the standard sentence for its condition, then the act's own recommendation of what to do next or instead
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms

import type * as Inbox from "@civicsmith/intake-inbox";
import type * as Sources from "@civicsmith/intake-sources";
import type * as Authority from "@civicsmith/kernel-authority";
import type * as Credentials from "@civicsmith/kernel-credentials";
import type * as Instance from "@civicsmith/kernel-instance";
import type * as Members from "@civicsmith/kernel-members";
import type * as Ops from "@civicsmith/kernel-ops";
import type * as DocketInbox from "@civicsmith/slice-docket-inbox";
import type * as PublicRead from "@civicsmith/slice-public-read";
import type * as Publication from "@civicsmith/slice-publication";
import type * as ReviewCopies from "@civicsmith/slice-review-copies";
import type { Codes, OwnRefusals, RefusalPair, RefusedBy } from "../../bind.ts";

/** The ops that a page for somebody outside the team asks or presses, by the owner each names. Joining is among them, and
 *  so is claiming a new installation. */
type Asked = {
  readonly "review-copies": Pick<typeof ReviewCopies, "openReviewCopy" | "sendReading">;
  readonly credentials: Pick<typeof Credentials, "recover" | "resetPassword" | "signIn" | "signOut">;
  readonly "docket-inbox": Pick<typeof DocketInbox, "docketDoor" | "sendToDocket">;
  readonly instance: Pick<typeof Instance, "courtNotice" | "teamLanguages" | "teamZone" | "toldOfCourt">;
  readonly members: Pick<
    typeof Members,
    "checkHandle" | "claim" | "enroll" | "inviteThroughJoinLink" | "ownFacts" | "readInvitation"
  >;
  readonly "public-read": Pick<
    typeof PublicRead,
    | "checkFingerprint"
    | "listCases"
    | "readCase"
    | "readCheckerPage"
    | "readDocket"
    | "readDocketEntry"
    | "readOpenedSeals"
    | "readPublishedFinding"
    | "readTeamPage"
  >;
  readonly sources: Pick<typeof Sources, "answerAsSource"> & Pick<typeof Inbox, "doorbell" | "knock">;
};

/** What is refused before an op runs, and what the public door answers in place of a page or a file. */
type AtTheDoor = Codes<
  | Ops.DoorMalformed
  | Ops.OpUnknown
  | Ops.AdmissionUnready
  | Ops.AdmissionCode
  | Ops.DryRunAbsent
  | Credentials.ResolveCode
  | Authority.SightCode
  | PublicRead.NothingPublished
  | PublicRead.AddressUnknown
  | PublicRead.ProgramUnavailable
  | PublicRead.LogoUnset
  | PublicRead.KeysNotCopied
  | PublicRead.OriginUnknown
  | Publication.FileDeleted
  | Publication.FileLost
>;

// A code that one of these pages can meet, and that has no words here, does not compile.
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
export const OUTSIDE_REFUSALS = {
  link_unknown: ["That is not one of the kinds of link between decisions.", "Choose one of the kinds offered."],
  words_malformed: ["The text is empty, or longer than fits here.", "Write something, or shorten it."],
  secrets_unready: [
    "Nothing secret can be kept yet, because no key to lock it with has been set.",
    "Whoever installed your team's Civicsmith can set one.",
  ],
  answer_unrecognized: [
    "That was not accepted.",
    "Check that you have entered the words exactly as you were given them, and use the page you were given.",
  ],
  bound_reached_sender: [
    "You have sent as much as is taken from one sender for now.",
    "Try again later, or reach the team another way.",
  ],
  bound_reached_all: [
    "This inbox has taken as much as it can for now.",
    "Try again later, or reach the team another way.",
  ],
  entry_unknown: [
    "The history holds no such entry that you can see, or it no longer stands.",
    "Open the history again.",
  ],
  knock_empty: [
    "What you sent holds nothing: the file or the message is empty.",
    "Attach the file again, or write a message.",
  ],
  knock_too_large: ["The file is larger than this inbox takes.", "Send a smaller file, or reach the team another way."],
  secret_weak: ["That secret is too short to protect you.", "Choose a longer one: several unrelated words work well."],
  arguments_malformed: [
    "Something needed for this is missing or not in a form that can be read.",
    "Check what you entered. If everything looks right, reload the page and try again.",
  ],
  claim_unusable: [
    "That one-time password does not open this Civicsmith. It may be mistyped or used already.",
    "Check it, or ask whoever installed your team's Civicsmith.",
  ],
  daily_cap_reached: [
    "This link has made all the invitations it may in one day.",
    "Try again tomorrow, or ask an administrator to invite you directly.",
  ],
  handle_malformed: [
    "A handle is 2 to 41 lower-case letters, digits and hyphens, and begins with a letter or a digit.",
    "Choose another handle.",
  ],
  handle_reserved: ["That handle is kept for the founder.", "Choose another handle."],
  handle_taken: ["That handle is already taken here.", "Choose another handle."],
  invitation_unusable: [
    "This invitation can't be used. It may have been used, withdrawn or run out.",
    "Ask the team for a new one.",
  ],
  issued_key_unusable: [
    "This link does not work.",
    "Check that you have the whole link, or ask whoever gave it to you for a new one.",
  ],
  not_a_session: ["This is done only by a member who has signed in.", "Sign in, then try again."],
  password_required: ["This asks for your password again.", "Enter the password you sign in with."],
  password_weak: ["That password is too short.", "Choose a longer one: several unrelated words work well."],
  sign_in_paused: [
    "Sign-in is paused for a while after too many tries. This keeps others from guessing passwords; it isn't a judgment on you.",
    "Wait a while, then try again.",
  ],
  recovery_refused: [
    "That didn't work: the handle, the code or both aren't right, or the code was already used.",
    "Check them and try again, or ask an administrator for a link.",
  ],
  reset_browser_unknown: [
    "This link is for an administrator, and doesn't open in this browser. It opens only in one where they have signed in before, and, if somebody else made it for them, never in one where that person has.",
    "The link is not used up: open it in such a browser. Without one, use a recovery code, or ask whoever holds your team's hosting account to let you in.",
  ],
  reset_expired: ["This link has run out.", "Ask an administrator for a new one."],
  reset_unknown: [
    "This link does not work.",
    "Check that you have the whole link, or ask an administrator for a new one.",
  ],
  reset_used: [
    "This link has already been used.",
    "Sign in with the password you set, or ask an administrator for a new link.",
  ],
  reset_withdrawn: ["This link was withdrawn.", "Ask an administrator for a new one."],
  sign_in_refused: [
    "That handle and password don't match.",
    "Check both and try again; after several tries, sign-in pauses for a while.",
  ],
  court_notice_off: [
    "Your team no longer tells its members this, so there is nothing to record.",
    "You can go on with what you were doing.",
  ],
  occasion_malformed: [
    "It can't be told what you were about to do when you were shown this.",
    "Go on with what you were doing. You may be shown it again.",
  ],
  files_unavailable: [
    "Your team's files can't be reached just now. This says nothing about whether a file is there.",
    "Try again in a few minutes. If it keeps happening, tell an administrator of your team.",
  ],
  draft_moved: ["The draft has changed since you read it.", "Read it again as it now stands, then decide."],
  own_statement: ["You wrote this statement, so you can't be its second reader.", "Ask another member to read it."],
  reader_has_joined: [
    "You are a member of this project, so you comment here as yourself.",
    "Open the draft from the project.",
  ],
  readings_full: ["Nothing more can be taken here for now.", "Try again later."],
  statement_missing: [
    "Nobody has written what the draft leaves out, so nobody can have read it yet.",
    "Write it first.",
  ],
  statement_covered: [
    "Part of what the draft leaves out is covered from you, so you can't say that you read it.",
    "Send a comment instead, or ask whoever sent you the link.",
  ],
  text_malformed: [
    "The text is empty, longer than fits, or has more lines than it may.",
    "Write something, or shorten it. Nothing is ever cut off for you.",
  ],
  position_unknown: ["This list can't go on from where you were.", "Start again from the top of the list."],
  limit_refused: [
    "The limit is not a whole number within the range allowed.",
    "Enter a number within the range shown.",
  ],
  case_unknown: ["No such published case is held here.", "Check the address, or look for the case in the list."],
  edition_unknown: ["No published edition of this case with that number is held here.", "Look at the editions listed."],
  door_malformed: [
    "This request could not be read.",
    "This is a fault of the page, not of what you did. Reload it, and tell an administrator of your team if it happens again.",
  ],
  op_unknown: [
    "This release of Civicsmith has no such act.",
    "This is a fault of the page, not of what you did. Reload it, and tell an administrator of your team if it happens again.",
  ],
  admission_unready: ["Your team's Civicsmith is still starting.", "Try again in a minute."],
  op_unprovided: [
    "This act is not ready in your team's Civicsmith.",
    "Tell an administrator of your team: a part of your team's Civicsmith is not set up, or not working.",
  ],
  assistant_fenced: ["The assistant can suggest this and never do it.", "A member decides."],
  session_required: ["This is done only by a member who has signed in.", "Sign in, then try again."],
  class_refused: ["This can't be done from here.", "A member of the team does it, signed in."],
  assistant_gate_unready: [
    "The assistant is not ready in your team's Civicsmith.",
    "You can do everything yourself meanwhile.",
  ],
  assistant_gate_refused: [
    "The assistant was not allowed to do this.",
    "Do it yourself, or look at what the assistant may do in this project.",
  ],
  dry_run_absent: ["What this would do can't be shown beforehand.", "Read what the act does, then decide."],
  credential_malformed: [
    "You are not signed in, or the link you used is incomplete.",
    "Sign in, or check that you have the whole link.",
  ],
  credential_unknown: ["You are not signed in any more.", "Sign in again."],
  credential_expired: ["You have been signed out, because some time has passed.", "Sign in again."],
  credential_revoked: ["You have been signed out.", "Sign in again."],
  sight_member_absent: ["You are not a member of this team.", "Ask one of its members to invite you."],
  sight_member_inactive: ["You are no longer active on this team.", "Ask an administrator."],
  keep_away_unready: [
    "What is kept away from AI can't be read yet, so the assistant is not used.",
    "Tell an administrator of your team: a part of your team's Civicsmith is not set up, or not working.",
  ],
  keep_away_unreadable: [
    "What is kept away from AI can't be read just now, so the assistant is not used.",
    "Try again in a few minutes. If it keeps happening, tell an administrator of your team.",
  ],
  team_kept_away: [
    "Your team keeps its material away from AI, so no assistant is used here.",
    "You can do everything yourself. An administrator can change this.",
  ],
  nothing_published: ["This project has published no case.", "Come back once it has."],
  address_unknown: ["There is nothing at this address.", "Check the address, or begin at the team's page."],
  program_unavailable: [
    "The checking program can't be read from here just now. That says nothing about the case.",
    "Try again later, or use a copy of the program you already have.",
  ],
  logo_unset: ["The team has no logo.", "There is nothing more to do."],
  keys_not_copied: ["The team's keys can't be shown here yet.", "Try again later."],
  origin_unknown: [
    "The address of this Civicsmith is not known yet.",
    "Tell an administrator of your team: a part of your team's Civicsmith is not set up, or not working.",
  ],
  file_deleted: ["This file was published and has since been deleted.", "The docket says why."],
  file_lost: ["This file was published, and can't be found any more.", "Tell the team that published it."],
} satisfies Readonly<Record<{ [Owner in keyof Asked]: RefusedBy<Asked[Owner]> }[keyof Asked] | AtTheDoor, RefusalPair>>;

/** What the packages of a case's docket refuse with where it means something else than elsewhere. */
export const DOCKET_ENTRY_UNKNOWN = [
  "The case's docket has no such entry, or it is of another kind.",
  "Open the docket to see its entries.",
] as const satisfies RefusalPair;
export const DOCKET_DAY_MALFORMED = [
  "That is not a day in the calendar, is later than today, or comes before the edition was published.",
  "Check the date.",
] as const satisfies RefusalPair;
export const DOCKET_FILED_ALREADY = [
  "The same document is already filed on this edition as the same thing and from the same.",
  "Open what is filed, and change what it says there.",
] as const satisfies RefusalPair;

/** The codes by which an owner of these ops means something else than the others do: each owner is named, so that a code
 *  not listed here is known to mean what it does elsewhere. */
export const OUTSIDE_OWNERS_REFUSALS = {
  "review-copies": {
    link_unknown: [
      "This link does not open anything. It may have ended, or have been copied incompletely.",
      "Check that you have the whole link, or ask whoever sent it to you for a new one.",
    ],
  },
  credentials: {
    period_malformed: [
      "The period does not begin before it ends, is too long, or reaches back more than 90 days.",
      "Choose a shorter period within the last 90 days.",
    ],
  },
  "docket-inbox": {
    day_malformed: DOCKET_DAY_MALFORMED,
    filed_already: DOCKET_FILED_ALREADY,
    text_malformed: [
      "The text is empty, longer than fits, has more lines than it may, or is a reason that begins with a web address.",
      "Write something, or shorten it. Nothing is ever cut off for you.",
    ],
  },
  instance: {},
  members: {
    nothing_to_expunge: [
      "There are no such words that you can see, or they are already gone.",
      "Reload the page to see what is still there.",
    ],
  },
  "public-read": { entry_unknown: DOCKET_ENTRY_UNKNOWN },
  sources: {},
} as const satisfies {
  readonly "review-copies": OwnRefusals<typeof ReviewCopies>;
  readonly credentials: OwnRefusals<typeof Credentials>;
  readonly "docket-inbox": OwnRefusals<typeof DocketInbox>;
  readonly instance: OwnRefusals<typeof Instance>;
  readonly members: OwnRefusals<typeof Members>;
  readonly "public-read": OwnRefusals<typeof PublicRead>;
  readonly sources: OwnRefusals<typeof Sources>;
} & { readonly [Owner in keyof Asked]: unknown };

/** The words of refusals in general: that nothing was written; what is said of a code this list has no words for; and the
 *  sentence that tells a fact, with what each fact is called. A fact's name means the same whatever op tells it. */
export const REFUSED_WORDS = {
  "refusal.nothing-written": "Nothing was changed.",
  "refusal.unworded.says": "Civicsmith refused this, for a reason this page has no words for: {code}",
  "refusal.unworded.next": "Reload the page, and tell an administrator of your team if it happens again.",
  "refusal.fact-told": "{name}: {value}",
  "refusal.fact-none": "none",
  "refusal.fact.size": "Size",
  "refusal.fact.bound": "Limit",
  "refusal.fact.within": "It has to lie in",
  "refusal.fact.field": "Field",
  "refusal.field.sweeps.title": "Name of the sweep",
  "refusal.field.sweeps.scope": "Sites it may visit",
  "refusal.field.sweeps.pages": "Pages it starts from",
  "refusal.field.sweeps.terms": "What to keep",
  "refusal.field.sweeps.cadence": "How often",
  "refusal.field.sweeps.budget.perRun": "The most it may fetch in one run",
  "refusal.field.sweeps.budget.backlog": "The most that may wait for a member",
  "refusal.field.operations.title": "What to gather",
  "refusal.field.operations.description": "Which one it is, in more words",
  "refusal.field.operations.addresses": "Where to find it",
  "refusal.field.operations.cadence": "How often",
  "refusal.fact.number": "Number",
  "refusal.fact.role": "Role",
  "refusal.fact.result": "Result",
  "refusal.fact.reason": "Reason",
  "refusal.fact.earns": "Grade the basis earns",
  "refusal.fact.value": "Given",
  "refusal.fact.forbidden_word": "Word that can't be used here",
  "refusal.fact.said": "About",
  "refusal.fact.sentence": "Sentence",
  "refusal.fact.blank": "Blank",
  "refusal.fact.position": "Which one in the list",
  "refusal.fact.place": "Which one, in order",
  "refusal.fact.cite": "Which of what it cites, in order",
  "refusal.fact.links": "Invitations that still work",
  "refusal.fact.why": "Why",
  "refusal.fact.with": "It is with",
  "refusal.fact.undrawn": "Could not be put together",
  "refusal.fact.step": "Step",
  "refusal.fact.step_part": "Part of the step",
  "refusal.fact.input": "What it is worked out from",
  "refusal.fact.operand": "One side is in",
  "refusal.fact.portion": "Part of the rule",
  "refusal.fact.row": "Row",
  "refusal.fact.column": "Column",
  "refusal.fact.document": "Document",
  "refusal.fact.latest": "Not after",
  "refusal.fact.earliest": "Not before",
  "refusal.fact.first_day": "First day possible",
  "refusal.fact.last_day": "Last day possible",
  "refusal.fact.export": "Copy",
  "refusal.fact.package": "Part of Civicsmith",
  "refusal.fact.version": "Version",
  "refusal.fact.wait": "Wait",
  "refusal.fact.kind": "Kind",
  "refusal.fact.template": "Template",
  "refusal.fact.axis": "In",
  "refusal.fact.years_there": "Years there are written",
  "refusal.fact.earned": "Grade the record gives there",
  "refusal.fact.leg": "Thing the answer rests on",
  "refusal.fact.legs": "Things it rests on",
  "refusal.fact.statement": "Statement",
  "refusal.fact.file": "File",
  "refusal.fact.index": "Piece",
  "refusal.fact.state": "How it stands",
  "refusal.fact.stage": "Stage",
  "refusal.fact.phase": "Phase, by its own name",
  "refusal.fact.date": "Date, by its own id",
  "refusal.fact.clock": "Date of the action, by its own id",
  "refusal.fact.occurrence": "Which time the duty fell due, by its own id",
  "refusal.fact.lacks": "Still wanted",
  "refusal.fact.consequences": "What the breach did",
  "refusal.fact.ground": "Reasons",
  "refusal.fact.side": "Which of the two",
  "refusal.fact.respect": "How they may differ",
  "refusal.fact.words": "Words",
  "refusal.fact.read_by": "Read by",
  "refusal.fact.in": "In",
  "refusal.fact.act": "Act",
  "refusal.fact.bar": "What keeps it back",
  "refusal.fact.contact": "Reads as an address or a phone number",
  "refusal.fact.detail":
    "Reads as an address, a phone number or an email address, or is the name of a document with one in it",
  "refusal.fact.case": "Case",
  "refusal.fact.edition": "Edition",
  "refusal.fact.entry": "Entry of the docket",
  "refusal.fact.finding": "Finding",
  "refusal.fact.proposal": "Proposal",
  "refusal.fact.milestone": "Milestone, by its own id",
  "refusal.fact.register": "Register",
  "refusal.fact.name": "Name",
  "refusal.fact.reads": "It reads as",
  "refusal.fact.status": "The site's answer, by its number",
  "refusal.fact.at": "When",
  "refusal.fact.removed_from": "Document from which something read here was removed",
  "refusal.fact.removed_on": "Removed on",
  "refusal.fact.progression": "Progression",
  "refusal.fact.entity": "Person, body or place",
  // What a page or a search of the web met.
  "refusal.fact.host": "Site",
  "refusal.fact.led_to": "It led to",
  "refusal.fact.connection": "Connection",
  "refusal.fact.next_step": "What could be done next",
  "refusal.fact.engine": "Search engine",
  "refusal.fact.other_engine": "Another search engine that is ready",
  "refusal.fact.counted_in": "Counted in",
  // The fields of a place in a document, by which a refusal says what a passage lies outside.
  "refusal.fact.page": "Page",
  "refusal.fact.rect": "Place on the page",
  "refusal.fact.para": "Paragraph",
  "refusal.fact.table": "Table",
  "refusal.fact.slide": "Slide",
  "refusal.fact.shape": "Object on the slide",
  "refusal.fact.sheet": "Sheet",
  "refusal.fact.cell": "Cell",
  "refusal.fact.range": "Cells",
  "refusal.fact.part": "Part",
  "refusal.fact.element": "Name inside that part",
  // One of several figures that a member is to choose among.
  "refusal.fact.money_fact": "Money figure",
  "refusal.fact.not_in_text": "Not in the words cited for it",
  "refusal.fact.not_in_text_beneath": "Not in the words cited for the figure it was read from",
  "refusal.fact.figure": "Figure",
  "refusal.fact.period": "Period",
  "refusal.fact.standing": "What its source says of it",
  "refusal.fact.source": "Where it was read",
  "refusal.fact.chosen": "Chosen",
  "refusal.fact.more": "More such figures, not named here",
  "refusal.fact.cause": "What moved, by its own id",
  "refusal.fact.changed": "Not as you were shown it",
  "refusal.fact.bound_of": "What the limit is on",
  "refusal.fact.most": "The most it may be",
  // What stands in the way of a case.
  "refusal.fact.check": "Check that fails",
  "refusal.fact.want": "Still needed",
  "refusal.fact.account": "Which signed account of it, in order",
} as const;
