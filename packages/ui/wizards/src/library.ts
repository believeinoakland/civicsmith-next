// Civicsmith's own wizards: which there are, and of each its steps, each with the screen that owns it, the act it leads to
// and the wizard it may take the member through. Their sentences stand in `packages/edge/words/src/words/wizard-screens.ts`.
// What waits for a screen that isn't there has no row: Update your team's Civicsmith (the installer) and Translate the
// interface (item 82).
//
// canon:6axazg — Two libraries of wizards, and three that are required
// canon:3n3ar6 — A wizard runs from a wizard script for every team, with no AI and no key

import type { ScreenWordKey } from "@civicsmith/edge-words";
import type { Rung } from "@civicsmith/ui-shell";

/** Every screen that has a name of its own. */
export type ScreenId = ScreenWordKey extends infer K ? (K extends `screen.${infer S}.title` ? S : never) : never;
type Word = Extract<ScreenWordKey, `screen.wizards.${string}`>;

/** A button the guide rings for a step: answered, its act makes the step done, unless it only `leads` to the one that does. */
export type Led = Rung & { readonly leads?: true };
/** What is rung for a step that says nothing else: its act, whichever button of it. */
export const byAct = (act: string | null): readonly Led[] => (act === null ? [] : [{ op: act }]);
/** A step: its screen; the act it leads to, by its op's name, which the test holds to the acts there are, or `null` where
 *  the member only looks, where a later step sends the form that this one fills in, or where other acts of that op stand on
 *  the page, whose buttons would be rung too; the buttons to ring, the first of them that is there, which are no part of the
 *  text a team copies; what it is and why, by their words; and the wizard it may take them through. */
export type LibraryStep = {
  readonly screen: ScreenId;
  readonly act: string | null;
  readonly rings: readonly Led[];
  readonly what: Word;
  readonly why: Word;
  readonly trip: string | null;
};
/** One of them: `administrators`, that only they can do what it leads to, so that it is offered to nobody else; `starts`,
 *  the screen where it is offered, `null` for one that is met before there is a member; and `begins`, the step from 1 at
 *  which the guide takes it up, since no guide stands beside the setup page and joining, and `null` for one that is walked
 *  there alone. */
export type LibraryWizard = {
  readonly wizard: string;
  readonly name: Word;
  readonly says: Word;
  readonly required: boolean;
  readonly administrators?: true;
  readonly starts: ScreenId | null;
  readonly begins: number | null;
  readonly steps: readonly LibraryStep[];
};

const step = (
  screen: ScreenId,
  act: string | null,
  what: Word,
  why: Word,
  trip: string | null = null,
): LibraryStep => ({ screen, act, rings: byAct(act), what, why, trip });
/** The same with the buttons to ring where the act's op alone doesn't tell which. */
const ringing = (rings: readonly Led[], made: LibraryStep): LibraryStep => ({ ...made, rings });
/** On Add, something is captured from its address or brought in as a file: whichever way stands open. */
const BROUGHT: readonly Led[] = [{ op: "capture_address" }, { op: "finish_upload" }];
/** On a plan, one act chooses an option, declines it, says that it is done or blocked, or takes that back: a button each. */
const CHOSEN: readonly Led[] = [{ op: "decide_options", key: "chosen" }];
/** On the list of proceedings its name is made first, and it is registered on its own page. */
const REGISTERED: readonly Led[] = [
  { op: "register_proceeding" },
  { op: "create_entity", key: "proceeding", leads: true },
];

export const LIBRARY: readonly LibraryWizard[] = [
  // canon:dbccz9 — Set up and claim
  {
    wizard: "set-up",
    name: "screen.wizards.set-up",
    says: "screen.wizards.set-up-says",
    required: true,
    starts: null,
    begins: null,
    steps: [
      // canon:mxzd2f — Claim it with the one-time password, choosing your handle and your own password
      step("setup", "claim", "screen.wizards.set-up-1-what", "screen.wizards.set-up-1-why"),
      // canon:y3cawk — Open “Your team”: type its name as people should read it, and add its logo if it has one
      step("setup", "set_display_name", "screen.wizards.set-up-2-what", "screen.wizards.set-up-2-why"),
      // canon:5ckr3n — If your team has a website of its own, choose “Yes” and verify its address
      step("setup", "claim_domain", "screen.wizards.set-up-3-what", "screen.wizards.set-up-3-why"),
      // canon:y1ahmd — Open “Where your team works”: choose your place, and the languages your members read
      step("setup", "choose_profiles", "screen.wizards.set-up-4-what", "screen.wizards.set-up-4-why"),
      // canon:4wkwsy — Open “The officials you deal with”: check the offices and who holds them, then confirm the list
      step("setup", "confirm_offices", "screen.wizards.set-up-5-what", "screen.wizards.set-up-5-why"),
      // canon:hgv5ve — Open “Privacy and the law” and read who will see facts about people
      step("setup", null, "screen.wizards.set-up-6-what", "screen.wizards.set-up-6-why"),
      // canon:dtzytt — Open “The AI assistant”, read what it is, then choose whether your team uses it
      step("setup", "choose_assistant", "screen.wizards.set-up-7-what", "screen.wizards.set-up-7-why"),
      // canon:08g75k — If your team will pay for the assistant, choose “Your team, with one API key” and paste the key
      step("setup", null, "screen.wizards.set-up-8-what", "screen.wizards.set-up-8-why"),
      // canon:j0yabq — In “Privacy and the law”, choose whether members are told what a court can reach
      step("setup", "set_court_notice", "screen.wizards.set-up-9-what", "screen.wizards.set-up-9-why"),
      // canon:cb58kw — In “A second administrator”, record who holds the hosting account
      step("setup", "record_hosting_holder", "screen.wizards.set-up-10-what", "screen.wizards.set-up-10-why"),
      // canon:xp17hd — Invite a second administrator, now or later; your first members come after
      step("setup", "invite_member", "screen.wizards.set-up-11-what", "screen.wizards.set-up-11-why"),
      // canon:3vtepq — Optional: say who your team is
      step("identity", null, "screen.wizards.set-up-12-what", "screen.wizards.set-up-12-why", "team-identity"),
    ],
  },
  // canon:g5t0bx — Welcome a new member
  {
    wizard: "welcome",
    name: "screen.wizards.welcome",
    says: "screen.wizards.welcome-says",
    required: true,
    starts: null,
    begins: 3,
    steps: [
      // canon:xf97b8 — Choose your language
      step("join", null, "screen.wizards.welcome-1-what", "screen.wizards.welcome-1-why"),
      // canon:7m6zwr — Choose a handle and a password
      step("join", "enroll", "screen.wizards.welcome-2-what", "screen.wizards.welcome-2-why"),
      // canon:1a5bkw — This is your team's home: what it is working on, and what is waiting on you
      step("home", null, "screen.wizards.welcome-3-what", "screen.wizards.welcome-3-why"),
      // canon:dfs8d1 — Here is your team's most recent question, and two things to know first
      step("question", null, "screen.wizards.welcome-4-what", "screen.wizards.welcome-4-why"),
      // canon:5j3f8a — Optional: connect your own AI account, or skip
      step("your-ai", null, "screen.wizards.welcome-5-what", "screen.wizards.welcome-5-why", "connect-ai"),
      // canon:tjp1gf — Optional: tell the team about your own ties
      step("ties", null, "screen.wizards.welcome-6-what", "screen.wizards.welcome-6-why", "ties"),
      // canon:ff7m45 — Take a first step: join a project, capture a document, or record what you saw
      step("home", null, "screen.wizards.welcome-7-what", "screen.wizards.welcome-7-why"),
    ],
  },
  // canon:2v8vrr — Publication ceremony
  {
    wizard: "publish",
    name: "screen.wizards.publish",
    says: "screen.wizards.publish-says",
    required: true,
    starts: "publish",
    begins: 1,
    steps: [
      // canon:hdnq8t — Check what you are publishing: the case, its edition and its scope
      step("publish", null, "screen.wizards.publish-1-what", "screen.wizards.publish-1-why"),
      // canon:yt4tnv — Check each finding's strength against the bar, and anything still open
      step("publish", null, "screen.wizards.publish-2-what", "screen.wizards.publish-2-why"),
      // canon:cgam4c — Read what the case leaves out, and who acknowledged it
      step("case", "acknowledge_statement", "screen.wizards.publish-3-what", "screen.wizards.publish-3-why"),
      // canon:wksag4 — Check each person the case names, with the reason they matter to a finding
      step("case", null, "screen.wizards.publish-4-what", "screen.wizards.publish-4-why"),
      // canon:8y34bx — Check each photo the case relies on that wasn't public
      step("publish", "mark_photo", "screen.wizards.publish-5-what", "screen.wizards.publish-5-why"),
      // canon:rv4c42 — Read what will be disclosed
      step("publish", null, "screen.wizards.publish-6-what", "screen.wizards.publish-6-why"),
      // canon:t9ahvv — Read the team's declared bias as it will appear
      step("publish", null, "screen.wizards.publish-7-what", "screen.wizards.publish-7-why"),
      // canon:z4dbrh — Preview the public page as a stranger will see it
      step("publish", null, "screen.wizards.publish-8-what", "screen.wizards.publish-8-why"),
      // canon:dvz39f — Confirm you have no undeclared tie to anyone the case concerns, and prepare the edition for signing
      step("publish", "prepare_case", "screen.wizards.publish-9-what", "screen.wizards.publish-9-why"),
      // canon:5fms5n — Choose when it becomes public, enter your password again, and sign
      step("publish", "sign_case", "screen.wizards.publish-10-what", "screen.wizards.publish-10-why"),
    ],
  },
  // canon:w78yt0 — Get a record
  {
    wizard: "get-record",
    name: "screen.wizards.get-record",
    says: "screen.wizards.get-record-says",
    required: false,
    starts: "find",
    begins: 1,
    steps: [
      // canon:bxw3rv — Look first: is the record already public?
      step("find", null, "screen.wizards.get-record-1-what", "screen.wizards.get-record-1-why"),
      // canon:vrw2gx — If you find it, capture it from its address
      ringing(
        BROUGHT,
        step("add", "capture_address", "screen.wizards.get-record-2-what", "screen.wizards.get-record-2-why"),
      ),
      // canon:3xqb4q — If not, choose the office that holds the records
      step("request", null, "screen.wizards.get-record-3-what", "screen.wizards.get-record-3-why"),
      // canon:6s8hvq — Say plainly what records you want
      step("request", null, "screen.wizards.get-record-4-what", "screen.wizards.get-record-4-why"),
      // canon:nx9jve — Choose the law the request goes under, from your team's places
      step("request", "create_action", "screen.wizards.get-record-5-what", "screen.wizards.get-record-5-why"),
      // canon:bgtmr9 — Read the draft request and edit it until it is yours
      step("request", "prepare_text", "screen.wizards.get-record-6-what", "screen.wizards.get-record-6-why"),
      // canon:pbekfm — Approve the text
      step("request", "approve_text", "screen.wizards.get-record-7-what", "screen.wizards.get-record-7-why"),
      // canon:w56bx0 — Send it the way the office accepts requests, then record that you sent it
      step("request", "record_text_sent", "screen.wizards.get-record-8-what", "screen.wizards.get-record-8-why"),
      // canon:byqvew — Confirm the due date worked out from the law
      step("action", "settle_clock", "screen.wizards.get-record-9-what", "screen.wizards.get-record-9-why"),
    ],
  },
  // canon:30nr8v — Check a claim
  {
    wizard: "check-claim",
    name: "screen.wizards.check-claim",
    says: "screen.wizards.check-claim-says",
    required: false,
    starts: "add",
    begins: 1,
    steps: [
      // canon:7bppem — Capture the claim where the government made it: a budget, a report to council, a press release
      ringing(
        BROUGHT,
        step("add", "capture_address", "screen.wizards.check-claim-1-what", "screen.wizards.check-claim-1-why"),
      ),
      // canon:3s3he4 — Point at the words that make the claim
      step("document", "mark_citable", "screen.wizards.check-claim-2-what", "screen.wizards.check-claim-2-why"),
      // canon:cm5sj2 — Open the question: do the government's own records support the claim?
      step("project", "open_question", "screen.wizards.check-claim-3-what", "screen.wizards.check-claim-3-why"),
      // canon:71e1h9 — Pin down what the claim's words mean: what counts, and over what period
      step("question", "reword_question", "screen.wizards.check-claim-4-what", "screen.wizards.check-claim-4-why"),
      // canon:61qdga — Get the government's own records behind the claim: online, or by request
      step("find", null, "screen.wizards.check-claim-5-what", "screen.wizards.check-claim-5-why", "get-record"),
      // canon:f41m5x — Say which table of a document holds the figures, then work it out with the built-in calculation. Or bind your own spreadsheet to the captured records
      step(
        "calculation",
        "create_calculation",
        "screen.wizards.check-claim-6-what",
        "screen.wizards.check-claim-6-why",
      ),
      // canon:14t6x9 — Plan a spot-check: a recorded random draw picks which records members visit
      step("calculation", "record_draw", "screen.wizards.check-claim-7-what", "screen.wizards.check-claim-7-why"),
      // canon:0c83ht — Members visit and record what they find, with place and date, and a photo where they can take one
      step("add", "record_observation", "screen.wizards.check-claim-8-what", "screen.wizards.check-claim-8-why"),
      // canon:bhe1qf — Conclude with what the evidence supports, and say what would change it
      step("question", "conclude_question", "screen.wizards.check-claim-9-what", "screen.wizards.check-claim-9-why"),
    ],
  },
  // canon:rade5p — Your first question
  {
    wizard: "first-question",
    name: "screen.wizards.first-question",
    says: "screen.wizards.first-question-says",
    required: false,
    starts: "project",
    begins: 1,
    steps: [
      // canon:hehpdr — What drew you in?
      step("project", null, "screen.wizards.first-question-1-what", "screen.wizards.first-question-1-why"),
      // canon:6t64cc — Say what you want to know, as a question
      step("project", "open_question", "screen.wizards.first-question-2-what", "screen.wizards.first-question-2-why"),
      // canon:73bsm9 — Find or capture a document that bears on it
      step("find", null, "screen.wizards.first-question-3-what", "screen.wizards.first-question-3-why"),
      // canon:50mefr — Point at the passage that matters
      step("document", "mark_citable", "screen.wizards.first-question-4-what", "screen.wizards.first-question-4-why"),
      // canon:cp1gb2 — Say whether it supports the question or cuts against it
      step("question", "cite_leg", "screen.wizards.first-question-5-what", "screen.wizards.first-question-5-why"),
      // canon:gc513k — See the question's strength against the project's bar, and what would raise it
      step("question", null, "screen.wizards.first-question-6-what", "screen.wizards.first-question-6-why"),
    ],
  },
  // canon:qp2ypt — Follow a proceeding
  {
    wizard: "proceeding",
    name: "screen.wizards.proceeding",
    says: "screen.wizards.proceeding-says",
    required: false,
    starts: "add",
    begins: 1,
    steps: [
      // canon:ahv56s — Capture a filing, or the court's register page
      ringing(
        BROUGHT,
        step("add", "capture_address", "screen.wizards.proceeding-1-what", "screen.wizards.proceeding-1-why"),
      ),
      // canon:9vgjnx — Register the proceeding from its caption: the court, the number, and a neutral label
      ringing(
        REGISTERED,
        step(
          "proceeding",
          "register_proceeding",
          "screen.wizards.proceeding-2-what",
          "screen.wizards.proceeding-2-why",
        ),
      ),
      // canon:jahj37 — Add the parties by role
      step("proceeding", "record_line", "screen.wizards.proceeding-3-what", "screen.wizards.proceeding-3-why"),
      // canon:59psmp — Follow its register: on a schedule, or by your own capture where the register needs a login
      step("proceeding", "follow_subject", "screen.wizards.proceeding-4-what", "screen.wizards.proceeding-4-why"),
      // canon:3cerzt — Enter each order among the rules, then hold what it requires as obligations, with their reply dates
      step("proceeding", "declare_obligation", "screen.wizards.proceeding-5-what", "screen.wizards.proceeding-5-why"),
    ],
  },
  // canon:y6wtb4 — Follow the money
  {
    wizard: "money",
    name: "screen.wizards.money",
    says: "screen.wizards.money-says",
    required: false,
    starts: "add",
    begins: 1,
    steps: [
      // canon:0s1e4r — Capture the budget, financial report or contract
      ringing(BROUGHT, step("add", "capture_address", "screen.wizards.money-1-what", "screen.wizards.money-1-why")),
      // canon:b8nxwe — Start a money trail
      step("money", "create_money_set", "screen.wizards.money-2-what", "screen.wizards.money-2-why"),
      // canon:dpybr6 — Read just the figures you need, each with its stage and period
      step("money", "record_money_fact", "screen.wizards.money-3-what", "screen.wizards.money-3-why"),
      // canon:crp4qq — Include or leave out each item, with a reason
      step("money", "act_in_money_set", "screen.wizards.money-4-what", "screen.wizards.money-4-why"),
      // canon:rg6kn2 — Compare two sources of one figure, or what was committed against what was paid
      step("money", null, "screen.wizards.money-5-what", "screen.wizards.money-5-why"),
    ],
  },
  // canon:mwd9td — Build a timeline
  {
    wizard: "timeline",
    name: "screen.wizards.timeline",
    says: "screen.wizards.timeline-says",
    required: false,
    starts: "timeline",
    begins: 1,
    steps: [
      // canon:erm2qv — Record an event from a cited passage: what, when, and how precisely you know the date
      step("timeline", "hold_event", "screen.wizards.timeline-1-what", "screen.wizards.timeline-1-why"),
      // canon:5hv5q1 — Add who took part and in what role: decided, signed, voted
      step("timeline", "add_participant", "screen.wizards.timeline-2-what", "screen.wizards.timeline-2-why"),
      // canon:94eh1g — Link events: made under, answered, amended
      step("timeline", "relate_events", "screen.wizards.timeline-3-what", "screen.wizards.timeline-3-why"),
      // canon:hr0fvt — Keep a suspected cause as a hunch, never as a fact
      step("question", "hold_hypothesis", "screen.wizards.timeline-4-what", "screen.wizards.timeline-4-why"),
      // canon:yqwgxt — Review the two lanes before the case is signed: what they did, and what we did
      step("case", null, "screen.wizards.timeline-5-what", "screen.wizards.timeline-5-why"),
    ],
  },
  // canon:2149dt — Keep asking this
  {
    wizard: "keep-asking",
    name: "screen.wizards.keep-asking",
    says: "screen.wizards.keep-asking-says",
    required: false,
    starts: "ask",
    begins: 1,
    steps: [
      // canon:a54gxs — Choose how often to check, and until when
      step("ask", "ask_standing", "screen.wizards.keep-asking-1-what", "screen.wizards.keep-asking-1-why"),
      // canon:6bsna0 — The search runs on schedule
      step("ask", null, "screen.wizards.keep-asking-2-what", "screen.wizards.keep-asking-2-why"),
      // canon:ctk11w — The answer reaches your queue once
      step("queue", null, "screen.wizards.keep-asking-3-what", "screen.wizards.keep-asking-3-why"),
      // canon:wa2jxe — Stop it any time
      step("ask", "stop_standing", "screen.wizards.keep-asking-4-what", "screen.wizards.keep-asking-4-why"),
    ],
  },
  // canon:nd85qm — Use another team's case
  {
    wizard: "other-case",
    name: "screen.wizards.other-case",
    says: "screen.wizards.other-case-says",
    required: false,
    starts: "imported-case",
    begins: 1,
    steps: [
      // canon:3f063g — Import the case into its own read-only project
      step("imported-case", "open_bringing", "screen.wizards.other-case-1-what", "screen.wizards.other-case-1-why"),
      // canon:0m0xbf — Civicsmith recreates each finding and calculation from the case file
      step("imported-case", null, "screen.wizards.other-case-2-what", "screen.wizards.other-case-2-why"),
      // canon:85q94g — Accept what recreated, with a reason
      step("imported-case", "accept_imported", "screen.wizards.other-case-3-what", "screen.wizards.other-case-3-why"),
      // canon:7wqekr — Watch the publisher's docket for new editions and corrections
      step("imported-case", "watch_docket", "screen.wizards.other-case-4-what", "screen.wizards.other-case-4-why"),
    ],
  },
  // canon:7rzn80 — Say who your team is
  {
    wizard: "team-identity",
    name: "screen.wizards.team-identity",
    says: "screen.wizards.team-identity-says",
    required: false,
    administrators: true,
    starts: "identity",
    begins: 1,
    steps: [
      // canon:wsr3hj — What kind of team are you?
      step("identity", null, "screen.wizards.team-identity-1-what", "screen.wizards.team-identity-1-why"),
      // canon:m3a5n6 — What do you focus on: issues, places, offices or agencies?
      step("identity", null, "screen.wizards.team-identity-2-what", "screen.wizards.team-identity-2-why"),
      // canon:zde93c — Why does the team exist?
      step("identity", null, "screen.wizards.team-identity-3-what", "screen.wizards.team-identity-3-why"),
      // canon:d7qnty — Who should see this: members only, or also your public page?
      step(
        "identity",
        "set_team_description",
        "screen.wizards.team-identity-4-what",
        "screen.wizards.team-identity-4-why",
      ),
    ],
  },
  // canon:7f1x8h — Invite a member
  {
    wizard: "invite",
    name: "screen.wizards.invite",
    says: "screen.wizards.invite-says",
    required: false,
    administrators: true,
    starts: "members",
    begins: 1,
    steps: [
      // canon:trezqy — Who: a short id for the invitation, and the cover the team knows them by
      step("members", null, "screen.wizards.invite-1-what", "screen.wizards.invite-1-why"),
      // canon:bx2yc3 — What they may do
      step("members", "invite_member", "screen.wizards.invite-2-what", "screen.wizards.invite-2-why"),
      // canon:6scxbk — Send the link yourself
      step("members", null, "screen.wizards.invite-3-what", "screen.wizards.invite-3-why"),
      // canon:ck842k — Or let people join through your website: create a website key, or turn on the reusable join link
      step("members", "create_website_key", "screen.wizards.invite-4-what", "screen.wizards.invite-4-why"),
    ],
  },
  // canon:ycy6d8 — Connect your own AI account
  {
    wizard: "connect-ai",
    name: "screen.wizards.connect-ai",
    says: "screen.wizards.connect-ai-says",
    required: false,
    starts: "your-ai",
    begins: 1,
    steps: [
      // canon:m2y39e — The assistant is optional
      step("your-ai", null, "screen.wizards.connect-ai-1-what", "screen.wizards.connect-ai-1-why"),
      // canon:3w3ywx — Read what connecting means
      step("connect-ai", null, "screen.wizards.connect-ai-2-what", "screen.wizards.connect-ai-2-why"),
      // canon:723ygz — To connect your own subscription, open the provider's sign-in page, sign in and approve
      step("connect-ai", "begin_ai_sign_in", "screen.wizards.connect-ai-3-what", "screen.wizards.connect-ai-3-why"),
      // canon:dzdc69 — Copy the code the provider's page shows you, paste it, and connect with it
      step("connect-ai", "finish_ai_sign_in", "screen.wizards.connect-ai-4-what", "screen.wizards.connect-ai-4-why"),
      // canon:1fpntd — Using an API key instead?
      step("connect-ai", "connect_ai_account", "screen.wizards.connect-ai-5-what", "screen.wizards.connect-ai-5-why"),
      // canon:0c78dx — Set a limit on your account, if you want one: for everything or for one use, a day or a month
      step("your-ai", "set_ai_account_limits", "screen.wizards.connect-ai-6-what", "screen.wizards.connect-ai-6-why"),
      // canon:1kt4pe — Choose what your account pays for, and whether the assistant may suggest things without being asked
      step("your-ai", "set_ai_account_uses", "screen.wizards.connect-ai-7-what", "screen.wizards.connect-ai-7-why"),
      // canon:0aedg9 — You can disconnect at any time, here: your subscription, or your API key
      step("your-ai", "remove_ai_account", "screen.wizards.connect-ai-8-what", "screen.wizards.connect-ai-8-why"),
    ],
  },
  // canon:kg4bz0 — Your ties
  {
    wizard: "ties",
    name: "screen.wizards.ties",
    says: "screen.wizards.ties-says",
    required: false,
    starts: "ties",
    begins: 1,
    steps: [
      // canon:888nz8 — List your employer, relatives, and businesses you have an interest in
      step("ties", null, "screen.wizards.ties-1-what", "screen.wizards.ties-1-why"),
      // canon:6479vs — Only you and the administrators can see this
      step("ties", null, "screen.wizards.ties-2-what", "screen.wizards.ties-2-why"),
      // canon:7c0q7d — For each tie, choose how a published case discloses it when the case concerns them
      step("ties", "declare_tie", "screen.wizards.ties-3-what", "screen.wizards.ties-3-why"),
    ],
  },
  // canon:8jszq4 — Start and send
  {
    wizard: "start-send",
    name: "screen.wizards.start-send",
    says: "screen.wizards.start-send-says",
    required: false,
    starts: "plan",
    begins: 1,
    steps: [
      // canon:6pgppp — Choose the option, and say when to be reminded
      ringing(
        CHOSEN,
        step("plan", "decide_options", "screen.wizards.start-send-1-what", "screen.wizards.start-send-1-why"),
      ),
      // canon:w13n5m — See what starting does, and anything that would stop it
      step("send", null, "screen.wizards.start-send-2-what", "screen.wizards.start-send-2-why"),
      // canon:rrq204 — Start the action, addressed to the office by role
      step("send", "start_option", "screen.wizards.start-send-3-what", "screen.wizards.start-send-3-why"),
      // canon:2knfk9 — Prepare what is sent: start from your team's template for this kind of action if it has one
      step("send", "prepare_text", "screen.wizards.start-send-4-what", "screen.wizards.start-send-4-why"),
      // canon:cd2dxv — Approve the text
      step("send", "approve_text", "screen.wizards.start-send-5-what", "screen.wizards.start-send-5-why"),
      // canon:w0ac30 — Send it, then record that you sent it
      step("send", "record_text_sent", "screen.wizards.start-send-6-what", "screen.wizards.start-send-6-why"),
      // canon:ek4ezv — The due date and next checkpoint go into your queue
      step("action", "remind_me", "screen.wizards.start-send-7-what", "screen.wizards.start-send-7-why"),
    ],
  },
  // canon:67xe0p — Comment for the team
  {
    wizard: "comment",
    name: "screen.wizards.comment",
    says: "screen.wizards.comment-says",
    required: false,
    starts: "plan",
    begins: 1,
    steps: [
      // canon:7e8w68 — Choose a public comment as the option, and the meeting or comment period it is for
      ringing(CHOSEN, step("plan", "decide_options", "screen.wizards.comment-1-what", "screen.wizards.comment-1-why")),
      // canon:2xbee1 — Start the comment, addressed to the body that holds the meeting
      step("send", "start_option", "screen.wizards.comment-2-what", "screen.wizards.comment-2-why"),
      // canon:g2jwjn — Choose "For the team" or "As myself"
      step("send", "prepare_text", "screen.wizards.comment-3-what", "screen.wizards.comment-3-why"),
      // canon:fvygmn — Read any sentence pointed out as a policy position: remove it, or comment as yourself
      step("send", null, "screen.wizards.comment-4-what", "screen.wizards.comment-4-why"),
      // canon:ae4fjy — Approve the text
      step("send", "approve_text", "screen.wizards.comment-5-what", "screen.wizards.comment-5-why"),
      // canon:51svxk — Submit it, or read it at the meeting, then record that it was sent
      step("send", "record_text_sent", "screen.wizards.comment-6-what", "screen.wizards.comment-6-why"),
    ],
  },
  // canon:vdn0qm — Demand a correction
  {
    wizard: "demand",
    name: "screen.wizards.demand",
    says: "screen.wizards.demand-says",
    required: false,
    starts: "plan",
    begins: 1,
    steps: [
      // canon:mpfgej — Choose the demand as the option
      ringing(CHOSEN, step("plan", "decide_options", "screen.wizards.demand-1-what", "screen.wizards.demand-1-why")),
      // canon:q6hvce — See what starting does: the window the law gives the body to correct its act
      step("send", null, "screen.wizards.demand-2-what", "screen.wizards.demand-2-why"),
      // canon:5mxc8j — Start the demand, addressed to the body by role
      step("send", "start_option", "screen.wizards.demand-3-what", "screen.wizards.demand-3-why"),
      // canon:26zd6r — Write what the body did, the rule it seems to break, and what correcting it would look like
      step("send", "prepare_text", "screen.wizards.demand-4-what", "screen.wizards.demand-4-why"),
      // canon:7c01j6 — Rewrite any sentence pointed out as asking for something for your team
      step("send", null, "screen.wizards.demand-5-what", "screen.wizards.demand-5-why"),
      // canon:jn5xaz — Approve the text
      step("send", "approve_text", "screen.wizards.demand-6-what", "screen.wizards.demand-6-why"),
      // canon:57e7jk — Send it, then record that you sent it
      step("send", "record_text_sent", "screen.wizards.demand-7-what", "screen.wizards.demand-7-why"),
      // canon:ep7jxs — The window's end goes into your queue
      step("action", "remind_me", "screen.wizards.demand-8-what", "screen.wizards.demand-8-why"),
    ],
  },
  // canon:dn499a — Refer it to an oversight body
  {
    wizard: "refer",
    name: "screen.wizards.refer",
    says: "screen.wizards.refer-says",
    required: false,
    starts: "plan",
    begins: 1,
    steps: [
      // canon:nt2kxk — Choose a referral to the oversight body as the option
      ringing(CHOSEN, step("plan", "decide_options", "screen.wizards.refer-1-what", "screen.wizards.refer-1-why")),
      // canon:20s0k8 — Start the referral, addressed to the oversight body by role
      step("send", "start_option", "screen.wizards.refer-2-what", "screen.wizards.refer-2-why"),
      // canon:py1sj3 — Write what happened and ask the body to look into it
      step("send", "prepare_text", "screen.wizards.refer-3-what", "screen.wizards.refer-3-why"),
      // canon:vt70tt — Approve the text
      step("send", "approve_text", "screen.wizards.refer-4-what", "screen.wizards.refer-4-why"),
      // canon:6y940q — Send it, then record that you sent it
      step("send", "record_text_sent", "screen.wizards.refer-5-what", "screen.wizards.refer-5-why"),
      // canon:p7vefe — If the referral shouldn't be published, make the action confidential, with your reason
      step("action", null, "screen.wizards.refer-6-what", "screen.wizards.refer-6-why"),
      // canon:1kehw2 — When they reply, record it, with their own words for its status
      step("action", "record_received", "screen.wizards.refer-7-what", "screen.wizards.refer-7-why"),
    ],
  },
  // canon:vm0yaq — Take an escalation to its next stage
  {
    wizard: "escalation",
    name: "screen.wizards.escalation",
    says: "screen.wizards.escalation-says",
    required: false,
    starts: "matter",
    begins: 1,
    steps: [
      // canon:tc54ty — Read where the escalation stands
      step("matter", null, "screen.wizards.escalation-1-what", "screen.wizards.escalation-1-why"),
      // canon:nrnr8r — If they replied, record what they said
      step("action", "record_received", "screen.wizards.escalation-2-what", "screen.wizards.escalation-2-why"),
      // canon:7kmrd0 — Advance to the next stage, or decline to escalate with your reason
      step("matter", "answer_stage", "screen.wizards.escalation-3-what", "screen.wizards.escalation-3-why"),
      // canon:dc8qsb — If your team is stopping, stop pursuing it, with your reason
      step("matter", "change_pursuit", "screen.wizards.escalation-4-what", "screen.wizards.escalation-4-why"),
      // canon:3w4b25 — Set when to look at it again
      step("action", "remind_me", "screen.wizards.escalation-5-what", "screen.wizards.escalation-5-why"),
    ],
  },
  // canon:bvcfx8 — Pick up a plan
  {
    wizard: "pick-up-plan",
    name: "screen.wizards.pick-up-plan",
    says: "screen.wizards.pick-up-plan-says",
    required: false,
    starts: "plan",
    begins: 1,
    steps: [
      // canon:z5kj7b — Read where it stands: the matters, what each has reached, and what is due next
      step("plan", null, "screen.wizards.pick-up-plan-1-what", "screen.wizards.pick-up-plan-1-why"),
      // canon:t7gw3f — Read the latest status report, if a member saved one, and what changed since
      step("plan", null, "screen.wizards.pick-up-plan-2-what", "screen.wizards.pick-up-plan-2-why"),
      // canon:4drs4f — Take up an item you can do
      step("plan", "take_up_item", "screen.wizards.pick-up-plan-3-what", "screen.wizards.pick-up-plan-3-why"),
      // canon:9jhf9z — Set a reminder for your item
      step("plan", "remind_me_of_option", "screen.wizards.pick-up-plan-4-what", "screen.wizards.pick-up-plan-4-why"),
    ],
  },
];
