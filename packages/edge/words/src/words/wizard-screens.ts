// The sentences of `ui/wizards` that are no package's code: its page, the guide, and what each of Civicsmith's own wizards
// says at each step, which the canon states. They stand apart from those of `screens.ts`, which takes them in, since one
// list of all of them is longer than the compiler writes down. `packages/app/plane/src/library.ts` holds the digest of
// each wizard's text, so a wizard's word that changes here changes its row there.
//
// canon:tb0cph — Every sentence a screen draws is read by key from the word list, and a screen's count of unkeyed sentences may only fall
// canon:gy6n52 — A sentence that carries a screen's data is keyed when the screen is built, as screen.<id>.<part>, with placeholders

import type { ScreenWord } from "./outside/screens.ts";

// canon:9xztmx — A screen's sentence is protected when it warns before an outward, signed or irreversible act, is the court notice, or says who can see something
export const WIZARD_SCREEN_WORDS = {
  "screen.wizards.administrator-does": { en: "An administrator does this." },
  "screen.wizards.all": { en: "See all wizards" },
  "screen.wizards.away": { en: "This step is on another page." },
  "screen.wizards.back": { en: "Back" },
  "screen.wizards.back-means": { en: "Goes back one step. What you did stays done." },
  "screen.wizards.back-to": { en: "When this ends you go back to" },
  "screen.wizards.began": { en: "It began as:" },
  "screen.wizards.broken": {
    en: "Not offered now: a step of it can't be followed. It is offered again once that is put right.",
  },
  "screen.wizards.button-away": {
    en: "The button isn't on this page now. Something may have to be opened or chosen first, or this act isn't one you can do.",
  },
  "screen.wizards.by-itself": {
    en: "Your team was taken through this as it was set up, so it isn't started here. Its last step can be walked by itself:",
  },
  "screen.wizards.check-claim": { en: "Check a claim" },
  "screen.wizards.check-claim-1-what": {
    en: "Capture the claim where the government made it: a budget, a report to council, a press release.",
  },
  "screen.wizards.check-claim-1-why": { en: "The claim itself is your first piece of evidence." },
  "screen.wizards.check-claim-2-what": { en: "Point at the words that make the claim." },
  "screen.wizards.check-claim-2-why": { en: "Every later step refers back to exactly what was said." },
  "screen.wizards.check-claim-3-what": { en: "Open the question: do the government's own records support the claim?" },
  "screen.wizards.check-claim-3-why": {
    en: "A claim cannot be checked; a question can be answered, or shown undetermined.",
  },
  "screen.wizards.check-claim-4-what": {
    en: "Pin down what the claim's words mean: what counts, and over what period. If the government never says, record that.",
  },
  "screen.wizards.check-claim-4-why": {
    en: "A share means nothing until you know what was counted. A gap is recorded as undetermined, with its reason.",
  },
  "screen.wizards.check-claim-5-what": {
    en: "Get the government's own records behind the claim: online, or by request.",
  },
  "screen.wizards.check-claim-5-why": {
    en: "The claim should be checked against the government's own records, not anyone's impression.",
  },
  "screen.wizards.check-claim-6-what": {
    en: "Say which table of a document holds the figures, then work it out with the built-in calculation. Or bind your own spreadsheet to the captured records.",
  },
  "screen.wizards.check-claim-6-why": { en: "The method is shown with the result, so anyone can check it." },
  "screen.wizards.check-claim-7-what": {
    en: "Plan a spot-check: a recorded random draw picks which records members visit.",
  },
  "screen.wizards.check-claim-7-why": {
    en: "A draw anyone can repeat means no one can say you picked the worst cases.",
  },
  "screen.wizards.check-claim-8-what": {
    en: "Members visit and record what they find, with place and date, and a photo where they can take one. Choose “What I saw or heard” there.",
  },
  "screen.wizards.check-claim-8-why": { en: "Firsthand checks test whether the records match the street." },
  "screen.wizards.check-claim-9-what": {
    en: "Conclude with what the evidence supports, and say what would change it.",
  },
  "screen.wizards.check-claim-9-why": { en: "A conclusion that names what would change it is one others can trust." },
  "screen.wizards.check-claim-says": { en: "Walks you from something a government said to what its own records show." },
  "screen.wizards.close": { en: "Close" },
  "screen.wizards.close-means": { en: "Closes this list. Nothing is started." },
  "screen.wizards.comment": { en: "Comment for the team" },
  "screen.wizards.comment-1-what": {
    en: "Choose a public comment as the option, and the meeting or comment period it is for.",
  },
  "screen.wizards.comment-1-why": { en: "Choosing records why this option, now." },
  "screen.wizards.comment-2-what": { en: "Start the comment, addressed to the body that holds the meeting." },
  "screen.wizards.comment-2-why": { en: "It goes to the body by role, so it reaches whoever sits there that day." },
  "screen.wizards.comment-3-what": {
    en: "Write what the record shows and what you ask the body to examine or apply. Start from your team's template for a written comment if it has one.",
  },
  "screen.wizards.comment-3-why": { en: "The comment is the team's act, so it says what the team's record shows." },
  "screen.wizards.comment-4-what": {
    en: "Read any sentence pointed out as a policy position: take it out, or say in your own words why it stands.",
  },
  "screen.wizards.comment-4-why": {
    en: "A comment for the team states facts and asks. A position is a member's to take as themselves.",
  },
  "screen.wizards.comment-5-what": { en: "Approve the text." },
  "screen.wizards.comment-5-why": { en: "Approving is kept apart from sending, so you can stop between them." },
  "screen.wizards.comment-6-what": { en: "Send it in, or read it at the meeting, then record that it was sent." },
  "screen.wizards.comment-6-why": { en: "The record keeps what the team said, and when." },
  "screen.wizards.comment-says": {
    en: "Walks you through a public comment that your team makes to the body holding a meeting.",
  },
  "screen.wizards.connect-ai": { en: "Connect your own AI account" },
  "screen.wizards.connect-ai-1-what": {
    en: "The assistant is optional. If your team offers its own AI account, you can use it already; your own account, if you connect one, always comes first.",
  },
  "screen.wizards.connect-ai-1-why": {
    en: "Your own account serves only you. Everything works without the assistant.",
  },
  "screen.wizards.connect-ai-2-what": { en: "Read what connecting means." },
  "screen.wizards.connect-ai-2-why": {
    en: "Your questions, and what is read to answer them, go to the AI's provider under your own account.",
    protected: true,
  },
  "screen.wizards.connect-ai-3-what": {
    en: "To connect your own subscription, open the provider's sign-in page, sign in and approve. Or use an API key, or skip.",
  },
  "screen.wizards.connect-ai-3-why": {
    en: "You sign in on the provider's own page; Civicsmith never sees your password there. Skipping is a real choice: every journey stays open.",
  },
  "screen.wizards.connect-ai-4-what": {
    en: "Copy the code the provider's page shows you, paste it, and connect with it.",
  },
  "screen.wizards.connect-ai-4-why": {
    en: "The code is used once and never kept. Your subscription then serves only your own questions, and you can disconnect at any time.",
  },
  "screen.wizards.connect-ai-5-what": { en: "Using an API key instead? Paste it and connect with it." },
  "screen.wizards.connect-ai-5-why": {
    en: "The provider bills you for each use of your own key; it serves only your questions.",
  },
  "screen.wizards.connect-ai-6-what": {
    en: "Set a limit on your account, if you want one: for everything or for one use, a day or a month.",
  },
  "screen.wizards.connect-ai-6-why": {
    en: "It binds only your own account. The team's and a project's limits never bind it.",
  },
  "screen.wizards.connect-ai-7-what": {
    en: "Choose what your account pays for, and whether the assistant may suggest things without being asked. Suggestions are off unless you turn them on.",
  },
  "screen.wizards.connect-ai-7-why": { en: "Some members want suggestions; others want quiet." },
  "screen.wizards.connect-ai-8-what": {
    en: "You can disconnect at any time, here: your subscription, or your API key.",
  },
  "screen.wizards.connect-ai-8-why": {
    en: "Disconnecting removes the sign-in or the key from your team's Civicsmith.",
  },
  "screen.wizards.connect-ai-says": {
    en: "Walks you through connecting an account that serves only you, and setting its limits.",
  },
  "screen.wizards.demand": { en: "Demand a correction" },
  "screen.wizards.demand-1-what": { en: "Choose the demand as the option. A lawyer's view helps before it is sent." },
  "screen.wizards.demand-1-why": {
    en: "A demand can lead to a court; knowing that before starting is part of choosing it.",
  },
  "screen.wizards.demand-2-what": {
    en: "See what starting does: the window the law gives the body to correct its act, if your places' rules give one, and anything that would stop it.",
  },
  "screen.wizards.demand-2-why": { en: "A demand starts a legal clock. You see it before anything runs." },
  "screen.wizards.demand-3-what": { en: "Start the demand, addressed to the body by role." },
  "screen.wizards.demand-3-why": { en: "The body's holder that day is shown, so you know who will read it." },
  "screen.wizards.demand-4-what": {
    en: "Write what the body did, the rule it was under, and what correcting it would look like. Start from your team's demand template if it has one.",
  },
  "screen.wizards.demand-4-why": {
    en: "A demand asks the body to correct its own act, so it says exactly what correcting it means.",
  },
  "screen.wizards.demand-5-what": {
    en: "Rewrite any sentence pointed out as asking for something for your team, or say in your own words why it stands.",
  },
  "screen.wizards.demand-5-why": { en: "A demand asks for the correction, and nothing for the team." },
  "screen.wizards.demand-6-what": { en: "Approve the text." },
  "screen.wizards.demand-6-why": { en: "Approving is kept apart from sending, so you can stop between them." },
  "screen.wizards.demand-7-what": { en: "Send it, then record that you sent it." },
  "screen.wizards.demand-7-why": { en: "Recording it starts the body's window to correct the act." },
  "screen.wizards.demand-8-what": { en: "See when the window ends, and ask to be reminded of it." },
  "screen.wizards.demand-8-why": { en: "If the body doesn't correct it by then, the next stage is ready." },
  "screen.wizards.demand-says": { en: "Walks you through asking a body, in writing, to correct its own act." },
  "screen.wizards.done": { en: "Done" },
  "screen.wizards.draft": {
    en: "Words offered by whoever made this wizard. They are yours only once you have made them so:",
  },
  "screen.wizards.draft-out": { en: "Leave them out" },
  "screen.wizards.draft-words": { en: "The words offered" },
  "screen.wizards.escalation": { en: "Take an escalation to its next stage" },
  "screen.wizards.escalation-1-what": {
    en: 'Read where the escalation stands. Each stage is a question, such as "Did we tell them?" or "What did they say?".',
  },
  "screen.wizards.escalation-1-why": { en: "The questions say what each stage needs before the next." },
  "screen.wizards.escalation-2-what": { en: "If they replied, record what they said." },
  "screen.wizards.escalation-2-why": { en: "The next stage rests on the reply, or on there being none." },
  "screen.wizards.escalation-3-what": { en: "Advance to the next stage, or decline to escalate with your reason." },
  "screen.wizards.escalation-3-why": { en: "Either way the record keeps why." },
  "screen.wizards.escalation-4-what": { en: "If your team is stopping, stop pursuing it, with your reason." },
  "screen.wizards.escalation-4-why": {
    en: "Stopping is never recorded as ended or as a success, and it can be reopened where it stopped.",
  },
  "screen.wizards.escalation-5-what": {
    en: "On the action it waits for, ask to be reminded when to look at it again.",
  },
  "screen.wizards.escalation-5-why": { en: "An escalation moves only when a member moves it." },
  "screen.wizards.escalation-says": {
    en: "Walks you from a body's reply, or its silence, to the next stage or to stopping.",
  },
  "screen.wizards.find-it": { en: "Find it" },
  "screen.wizards.finished-none": { en: "Not finished yet." },
  "screen.wizards.finished-once": { en: "Finished once." },
  "screen.wizards.finished-times": { en: "Finished {count} times." },
  "screen.wizards.first-question": { en: "Your first question" },
  "screen.wizards.first-question-1-what": {
    en: "What drew you in? A problem you live with, a person, a payment or contract, or something you read.",
  },
  "screen.wizards.first-question-1-why": { en: "Any of these is a good start, and each can be put as a question." },
  "screen.wizards.first-question-2-what": { en: "Say what you want to know, as a question." },
  "screen.wizards.first-question-2-why": {
    en: "A question is something the record can answer: yes, no, or undetermined, and why.",
  },
  "screen.wizards.first-question-3-what": { en: "Find or capture a document that bears on it." },
  "screen.wizards.first-question-3-why": { en: "Every answer rests on documents anyone could check." },
  "screen.wizards.first-question-4-what": {
    en: "Choose the passage that matters by marking its words, then press “Mark to cite”.",
  },
  "screen.wizards.first-question-4-why": {
    en: "Citing a passage, not a whole document, shows exactly what you rely on.",
  },
  "screen.wizards.first-question-5-what": { en: "Say whether it supports the question or cuts against it." },
  "screen.wizards.first-question-5-why": { en: "Evidence against is kept as carefully as evidence for." },
  "screen.wizards.first-question-6-what": {
    en: "See the question's strength, and what would raise it. It shows once somebody has said how what you cited belongs together. Opened from a project that has set a bar, it also shows how it stands to that bar.",
  },
  "screen.wizards.first-question-6-why": {
    en: "Strength is two grades, never one score: how well the documents are held and how firmly they are linked.",
  },
  "screen.wizards.first-question-says": {
    en: "Walks you from what drew you in to a question with evidence for it or against it.",
  },
  "screen.wizards.from-home": {
    en: "The first two steps are part of joining. Starting it takes you on from your team's home.",
  },
  "screen.wizards.from-nobody": { en: "Its file names no team." },
  "screen.wizards.from-team": { en: "Its file names the team {team}. Nothing proves that they made it." },
  "screen.wizards.get-record": { en: "Get a record" },
  "screen.wizards.get-record-1-what": {
    en: "Look first: is the record already public? Search what your team holds and where the office publishes.",
  },
  "screen.wizards.get-record-1-why": {
    en: "Much is public already. A copy from the office's own site holds up better than one found elsewhere.",
  },
  "screen.wizards.get-record-2-what": { en: "If you find it, capture it from its address. Then you are done." },
  "screen.wizards.get-record-2-why": { en: "Capturing keeps a fingerprinted copy that cannot change under you." },
  "screen.wizards.get-record-3-what": { en: "If not, choose the office that holds the records." },
  "screen.wizards.get-record-3-why": {
    en: "The request goes to the office by its role, so it reaches whoever holds the post that day. You will see who that is.",
  },
  "screen.wizards.get-record-4-what": { en: "Say plainly what records you want." },
  "screen.wizards.get-record-4-why": { en: "A clear description is harder to refuse, or to answer only in part." },
  "screen.wizards.get-record-5-what": { en: "Choose the law the request goes under, from your team's places." },
  "screen.wizards.get-record-5-why": {
    en: "The law sets the office's deadline. Where a faster kind of request fits, it is offered.",
  },
  "screen.wizards.get-record-6-what": { en: "Read the draft request and edit it until it is yours." },
  "screen.wizards.get-record-6-why": { en: "The draft starts from a template. The words that are sent are yours." },
  "screen.wizards.get-record-7-what": { en: "Approve the text." },
  "screen.wizards.get-record-7-why": { en: "Approving is kept apart from sending, so you can stop between them." },
  "screen.wizards.get-record-8-what": {
    en: "Send it the way the office accepts requests, then record that you sent it.",
  },
  "screen.wizards.get-record-8-why": {
    en: "Sending tells the office what your team is looking at. Recording the send starts the clock.",
    protected: true,
  },
  "screen.wizards.get-record-9-what": {
    en: "Confirm the due date worked out from the law. Download it to your calendar if you like.",
  },
  "screen.wizards.get-record-9-why": { en: "You can see exactly how it was counted, and challenge it." },
  "screen.wizards.get-record-says": {
    en: "Walks you through finding a record that is public already, or asking an office for it.",
  },
  "screen.wizards.go": { en: "Go to its page" },
  "screen.wizards.go-means": { en: "Opens the page of this step. Nothing is changed." },
  "screen.wizards.head-says": {
    en: "Each takes you through something one step at a time, on the screens where it is done. Nothing depends on one, and you can leave at any step.",
  },
  "screen.wizards.history": { en: "What was done to it" },
  "screen.wizards.invite": { en: "Invite a member" },
  "screen.wizards.invite-1-what": {
    en: "Who: the name your team has for them, never their legal name.",
  },
  "screen.wizards.invite-1-why": {
    en: "They choose their own handle when they join. The record never needs a legal name; administrators keep that name so they know who is who.",
  },
  "screen.wizards.invite-2-what": { en: "What they may do. Contributing is the default." },
  "screen.wizards.invite-2-why": { en: "Give only what the person needs; you can change it later." },
  "screen.wizards.invite-3-what": { en: "Send the link yourself. It works once and expires after seven days." },
  "screen.wizards.invite-3-why": { en: "Civicsmith sends no email, so the link reaches them only through you." },
  "screen.wizards.invite-4-what": {
    en: "Or let people join through your website: create a website key, or turn on the reusable join link.",
  },
  "screen.wizards.invite-4-why": {
    en: "Anyone let through can see the team's shared work, so each comes with limits and a daily cap.",
    protected: true,
  },
  "screen.wizards.invite-says": {
    en: "Walks you through inviting one person, or letting people join through your website.",
  },
  "screen.wizards.keep-asking": { en: "Keep asking this" },
  "screen.wizards.keep-asking-1-what": { en: "Choose how often to check, and until when." },
  "screen.wizards.keep-asking-1-why": { en: "An end date is required, so no question runs forever." },
  "screen.wizards.keep-asking-2-what": {
    en: "The search runs on schedule. With the assistant connected, it reads only what is new, on your account and within your limit.",
  },
  "screen.wizards.keep-asking-2-why": { en: "Without the assistant, new matches arrive as a list for you to read." },
  "screen.wizards.keep-asking-3-what": { en: "The answer reaches your queue once." },
  "screen.wizards.keep-asking-3-why": { en: "Only you see it; it is never shared.", protected: true },
  "screen.wizards.keep-asking-4-what": { en: "Stop it any time." },
  "screen.wizards.keep-asking-4-why": { en: "Stopping is immediate, and nothing further is checked." },
  "screen.wizards.keep-asking-says": {
    en: "Walks you through asking the record the same question again and again, until a day you choose.",
  },
  "screen.wizards.money": { en: "Follow the money" },
  "screen.wizards.money-1-what": { en: "Capture the budget, financial report or contract." },
  "screen.wizards.money-1-why": { en: "Every figure must point back to where it was printed." },
  "screen.wizards.money-2-what": { en: "Start a money trail." },
  "screen.wizards.money-2-why": { en: "A trail gathers the figures one question needs." },
  "screen.wizards.money-3-what": { en: "Read just the figures you need, each with its stage and period." },
  "screen.wizards.money-3-why": {
    en: "Proposed, adopted, committed and paid are different facts. Mixing them is how money stories go wrong.",
  },
  "screen.wizards.money-4-what": { en: "Include or leave out each item, with a reason." },
  "screen.wizards.money-4-why": { en: "Your reasons show a reader why the trail adds up the way it does." },
  "screen.wizards.money-5-what": {
    en: "Compare two sources of one figure, or what was committed against what was paid.",
  },
  "screen.wizards.money-5-why": { en: "Differences in basis, period or rounding are named, not hidden." },
  "screen.wizards.money-says": {
    en: "Walks you from a budget or a contract to a trail of figures, each with its source.",
  },
  "screen.wizards.name": { en: "What it is called" },
  "screen.wizards.name-help": {
    en: "Every member sees it. Name the journey, and no person, project or anything your team keeps to itself.",
    protected: true,
  },
  "screen.wizards.name-needed": { en: "Give it a name first." },
  "screen.wizards.needs-account": { en: "To begin, choose on Your AI what you connect. This step goes on there." },
  "screen.wizards.needs-action": { en: "Open the action first. This step goes on there." },
  "screen.wizards.needs-document": { en: "Open the document first. This step goes on there." },
  "screen.wizards.needs-matter": { en: "Open the matter first, from its project. This step goes on there." },
  "screen.wizards.needs-option": {
    en: "At the option on its plan, press “Start…”. Where its action was started already, open that. This step goes on there.",
  },
  "screen.wizards.needs-project": { en: "Choose the project first." },
  "screen.wizards.needs-project-none": { en: "You take part in no project yet. Start or join one first." },
  "screen.wizards.needs-question": { en: "Open the question first, from its project. This step goes on there." },
  "screen.wizards.needs-subject": {
    en: "Open the person, the office or whatever else the timeline is about first. Its page leads to the timeline.",
  },
  "screen.wizards.next": { en: "Next" },
  "screen.wizards.next-means": { en: "Goes to the next step. You can go on whether or not you did this one." },
  "screen.wizards.none-here": { en: "There is no wizard at this address." },
  "screen.wizards.none-so": { en: "None now." },
  "screen.wizards.not-in-use": { en: "This wizard isn't in use, so it can't be started." },
  "screen.wizards.not-whole": { en: "This version can't be put in use yet. What is missing stands at each step." },
  "screen.wizards.offered": { en: "Wizards that start here" },
  "screen.wizards.older-in-use": { en: "an older version is in use" },
  "screen.wizards.on-screen": { en: "On {screen}" },
  "screen.wizards.on-screen-act": { en: "On {screen}: {act}" },
  "screen.wizards.only-looks": { en: "Only looked at" },
  "screen.wizards.original": { en: "See the original" },
  "screen.wizards.original-changed": { en: "The original has a newer version in use:" },
  "screen.wizards.original-changed-ours": { en: "Civicsmith has changed the original since." },
  "screen.wizards.original-gone": { en: "This release no longer has the original." },
  "screen.wizards.other-case": { en: "Use another team's case" },
  "screen.wizards.other-case-1-what": { en: "Import the case into its own read-only project." },
  "screen.wizards.other-case-1-why": { en: "Another team's work stays marked as theirs, and cannot be edited." },
  "screen.wizards.other-case-2-what": {
    en: "Civicsmith recreates each finding and calculation from the case file. Watch each one's mark.",
  },
  "screen.wizards.other-case-2-why": {
    en: "Recreated, recreated in part, or did not recreate: you never rely on what you could not check.",
  },
  "screen.wizards.other-case-3-what": { en: "Accept what recreated, with a reason." },
  "screen.wizards.other-case-3-why": { en: "Accepting names one edition and changes no grade." },
  "screen.wizards.other-case-4-what": { en: "Watch the publisher's docket for new editions and corrections." },
  "screen.wizards.other-case-4-why": { en: "Anything relying on the case is told when it changes." },
  "screen.wizards.other-case-says": {
    en: "Walks you through bringing in another team's case and checking it before you rely on it.",
  },
  "screen.wizards.other-in-use": { en: "Another version is in use." },
  "screen.wizards.own": { en: "Civicsmith's own" },
  "screen.wizards.own-means": { en: "They come with Civicsmith, for every team." },
  "screen.wizards.pick-up-plan": { en: "Pick up a plan" },
  "screen.wizards.pick-up-plan-1-what": {
    en: "Read where it stands: the matters, what each has reached, and what is due next.",
  },
  "screen.wizards.pick-up-plan-1-why": {
    en: "Joining midway starts from what is already true, not from the beginning.",
  },
  "screen.wizards.pick-up-plan-2-what": {
    en: "Read the latest status report, if a member saved one, and what changed since.",
  },
  "screen.wizards.pick-up-plan-2-why": { en: "Each line cites what it rests on, so you can check it." },
  "screen.wizards.pick-up-plan-3-what": { en: "Take up an item you can do. Nobody assigns anybody: you choose." },
  "screen.wizards.pick-up-plan-3-why": { en: "Taking it up routes its dates and reminders to you." },
  "screen.wizards.pick-up-plan-4-what": { en: "Set a reminder for a date your item hangs on." },
  "screen.wizards.pick-up-plan-4-why": { en: "Your reminder is yours alone." },
  "screen.wizards.pick-up-plan-says": {
    en: "Walks you into a plan that others began, to an item of it that you can take up.",
  },
  "screen.wizards.proceeding": { en: "Follow a proceeding" },
  "screen.wizards.proceeding-1-what": { en: "Capture a filing, or the court's register page." },
  "screen.wizards.proceeding-1-why": { en: "The proceeding is registered from what it says about itself." },
  "screen.wizards.proceeding-2-what": {
    en: "Register the proceeding from its caption: the court, the number, and a neutral label.",
  },
  "screen.wizards.proceeding-2-why": { en: "A neutral label keeps your own view out of the record's name for it." },
  "screen.wizards.proceeding-3-what": { en: "Add the parties by role." },
  "screen.wizards.proceeding-3-why": { en: "Roles say who is suing, who is sued, and who is deciding." },
  "screen.wizards.proceeding-4-what": {
    en: "Follow its register: on a schedule, or by your own capture where the register needs a login.",
  },
  "screen.wizards.proceeding-4-why": { en: "New filings are flagged, so nothing arrives unseen." },
  "screen.wizards.proceeding-5-what": {
    en: "Enter each order among the rules, then hold what it requires as obligations, with their reply dates.",
  },
  "screen.wizards.proceeding-5-why": {
    en: "An order is a standard the office must meet. Its dates go into your queue.",
  },
  "screen.wizards.proceeding-says": {
    en: "Walks you through following a court case, from its first filing to what an order requires.",
  },
  "screen.wizards.publish": { en: "Publication ceremony" },
  "screen.wizards.publish-1-what": { en: "Check what you are publishing: the case, its edition and its scope." },
  "screen.wizards.publish-1-why": { en: "Publishing is permanent. This is the last look before it.", protected: true },
  "screen.wizards.publish-10-what": {
    en: "Enter your password again, and sign: your device asks you once to confirm with your key, for the edition, its findings and their evidence together.",
  },
  "screen.wizards.publish-10-why": {
    en: "Only you can sign, and Civicsmith never sees your key. Publishing is permanent; corrections come as a new edition, never by changing this one.",
    protected: true,
  },
  "screen.wizards.publish-2-what": { en: "Check each finding's strength against the bar, and anything still open." },
  "screen.wizards.publish-2-why": {
    en: "A reader sees each finding's strengths. Anything still open is disclosed, never hidden.",
  },
  "screen.wizards.publish-3-what": {
    en: "Read what the case leaves out, the evidence that points the other way included, and who acknowledged it.",
  },
  "screen.wizards.publish-3-why": { en: "Saying what a case does not cover is part of its honesty." },
  "screen.wizards.publish-4-what": {
    en: "Check each person the case names, with the reason they matter to a finding.",
  },
  "screen.wizards.publish-4-why": { en: "A case cannot be signed while any reason is missing." },
  "screen.wizards.publish-5-what": {
    en: "Check each photo the case relies on that wasn't public. Mark anyone in it who is not part of a finding, any license plate, and a person's home address or phone number. Say whether it lists private persons with their race, sex, age or the like.",
  },
  "screen.wizards.publish-5-why": {
    en: "The public copy shows them obscured and says so; the original stays inside the team.",
    protected: true,
  },
  "screen.wizards.publish-6-what": {
    en: "Read what will be disclosed: the timeline as it stands, and any workbook that wasn't recomputed here.",
  },
  "screen.wizards.publish-6-why": { en: "Readers must see what the case could not settle." },
  "screen.wizards.publish-7-what": { en: "Read the team's declared bias as it will appear." },
  "screen.wizards.publish-7-why": { en: "Every published case carries the lens it was made through." },
  "screen.wizards.publish-8-what": { en: "Preview the public page as a stranger will see it." },
  "screen.wizards.publish-8-why": { en: "This is how a reader with no account meets your work." },
  "screen.wizards.publish-9-what": {
    en: "Confirm you have no undeclared tie to anyone the case concerns, and prepare the edition for signing.",
  },
  "screen.wizards.publish-9-why": {
    en: "Including anyone paid in its money. Your confirmation goes inside what you sign. A tie disclosed is a strength; one found later is not.",
  },
  "screen.wizards.publish-says": { en: "Walks you from a last look at a case to signing it." },
  "screen.wizards.purpose": {
    en: "Walks through what is done here in several steps, on the screens where it is done.",
  },
  "screen.wizards.read-newest": { en: "Read the newest" },
  "screen.wizards.record": { en: "Record a new wizard" },
  "screen.wizards.record-again": { en: "Record its steps again" },
  "screen.wizards.record-again-means": {
    en: "The guide lists the pages you open and the buttons you press. They become a new version, whose steps have no words yet. The earlier versions stay.",
  },
  "screen.wizards.record-here": { en: "Record a new one from here" },
  "screen.wizards.record-keep": { en: "Keep it as a draft" },
  "screen.wizards.record-means": {
    en: "Go through a journey as you always do. The guide lists the pages you open and the buttons you press, and nothing is kept until you say so.",
  },
  "screen.wizards.record-stop": { en: "Drop it" },
  "screen.wizards.record-stop-means": {
    en: "Ends the recording and keeps nothing of it. What you did on the pages stays done.",
  },
  "screen.wizards.recording": { en: "Recording" },
  "screen.wizards.recording-none": { en: "Nothing is recorded yet. Open the page where the journey starts." },
  "screen.wizards.recording-onto": { en: "A new version of" },
  "screen.wizards.recording-says": {
    en: "Go through the journey on the real pages: what you do there is really done. Each page you open and each button you press is listed here.",
  },
  "screen.wizards.recording-seen": {
    en: "What you type, choose or read is never recorded, nor which project or document a page is about. Once you keep the recording, every member can read these steps and see that you recorded them, so take out any that you would rather not show.",
    protected: true,
  },
  "screen.wizards.recording-too": { en: "Your recording goes on meanwhile." },
  "screen.wizards.refer": { en: "Refer it to an oversight body" },
  "screen.wizards.refer-1-what": { en: "Choose a referral to the oversight body as the option." },
  "screen.wizards.refer-1-why": { en: "Choosing records why this option, now." },
  "screen.wizards.refer-2-what": {
    en: "Start the referral, addressed to the oversight body by role. Say if no reply is owed.",
  },
  "screen.wizards.refer-2-why": {
    en: "It reaches whoever holds the role that day. Some bodies don't reply to a referral; saying so keeps a missing reply from being counted against them.",
  },
  "screen.wizards.refer-3-what": {
    en: "Write what happened and ask the body to look into it. Start from your team's referral template if it has one.",
  },
  "screen.wizards.refer-3-why": {
    en: "A referral asks for an examination. It doesn't claim a breach the body hasn't found.",
  },
  "screen.wizards.refer-4-what": { en: "Approve the text." },
  "screen.wizards.refer-4-why": { en: "Approving is kept apart from sending, so you can stop between them." },
  "screen.wizards.refer-5-what": { en: "Send it, then record that you sent it." },
  "screen.wizards.refer-5-why": { en: "The record keeps what your team sent, and when." },
  "screen.wizards.refer-6-what": {
    en: "If the referral shouldn't be published, open “Who sees it, and whether a reply is owed” on its action and keep it inside the team, with your reason.",
  },
  "screen.wizards.refer-6-why": {
    en: "A confidential action is seen inside the team and never published.",
    protected: true,
  },
  "screen.wizards.refer-7-what": { en: "When they reply, record it, with their own words for its status." },
  "screen.wizards.refer-7-why": { en: "Outcomes are kept in the oversight body's own terms." },
  "screen.wizards.refer-says": { en: "Walks you through asking an oversight body to look into something." },
  "screen.wizards.remove": { en: "Remove words of it for good" },
  "screen.wizards.remove-every": { en: "What every version says" },
  "screen.wizards.remove-needed": { en: "Choose which words first." },
  "screen.wizards.remove-reason": { en: "The reason given at act" },
  "screen.wizards.remove-says": {
    en: "For words your team may not hold. Who did what, and when, stays. A file your team already gave away can't be reached.",
  },
  "screen.wizards.remove-version": { en: "What version {version} says" },
  "screen.wizards.remove-which": { en: "Which words" },
  "screen.wizards.removed": { en: "Those words are gone for good." },
  "screen.wizards.removed-also": { en: "These may say the same, and are still there:" },
  "screen.wizards.removed-proposals": { en: "So may something that was proposed for it." },
  "screen.wizards.required": { en: "Every team has this one." },
  "screen.wizards.revise": { en: "Change what it says" },
  "screen.wizards.revise-means": { en: "Opens its name and the words of each step, to be saved as a new version." },
  "screen.wizards.revised-meanwhile": {
    en: "Somebody saved a newer version while you wrote, so yours isn't saved yet. Press again to save it all the same.",
  },
  "screen.wizards.revising": { en: "What the new version says" },
  "screen.wizards.revising-newer": {
    en: "You are changing version {version}, and version {newest} is there already. What you save has nothing of what was changed in it. Every version stays, to be read.",
  },
  "screen.wizards.revising-says": {
    en: "Every member can read what you write here, and so can another team, if a member gives them this wizard. Say what a step is and why it is needed. What to conclude is for whoever walks it.",
    protected: true,
  },
  "screen.wizards.revising-stop": { en: "Leave it as it is" },
  "screen.wizards.revising-stop-means": { en: "Closes this. No version is saved." },
  "screen.wizards.set-up": { en: "Set up and claim" },
  "screen.wizards.set-up-1-what": {
    en: "Make it yours: with the one-time password (already filled in if you came straight from the installer), choose your handle and your own password, and claim.",
  },
  "screen.wizards.set-up-1-why": {
    en: "Only the person holding the one-time password can become the first administrator. Once you claim, it is spent.",
  },
  "screen.wizards.set-up-10-what": { en: "In “A second administrator”, record who holds the hosting account." },
  "screen.wizards.set-up-10-why": { en: "If you are ever unreachable, this is how the team gets back in." },
  "screen.wizards.set-up-11-what": {
    en: "Invite a second administrator, now or later; your first members come after.",
  },
  "screen.wizards.set-up-11-why": {
    en: "With one administrator the team depends on one person. A second means it is never stuck.",
  },
  "screen.wizards.set-up-12-what": {
    en: "Optional: say who your team is. You will come back here when you finish or stop.",
  },
  "screen.wizards.set-up-12-why": {
    en: "It shapes how each member is welcomed. It locks nothing and is never required.",
  },
  "screen.wizards.set-up-2-what": {
    en: "Open “Your team”: type its name as people should read it, and add its logo if it has one.",
  },
  "screen.wizards.set-up-2-why": {
    en: "The team's name heads everything it publishes and can change at any time; the short name you chose at install stays fixed in addresses and signatures.",
  },
  "screen.wizards.set-up-3-what": {
    en: "If your team has a website of its own, choose “Yes” and verify its address: put the small file Civicsmith gives you on the site.",
  },
  "screen.wizards.set-up-3-why": {
    en: "Readers can then confirm that a published case really comes from your team. The public page names the site, so a team that wants to stay unnamed skips this.",
    protected: true,
  },
  "screen.wizards.set-up-4-what": {
    en: "Open “Where your team works”: choose your place, and the languages your members read.",
  },
  "screen.wizards.set-up-4-why": {
    en: "Deadlines, holidays and offices come from these places, never from Civicsmith itself. If yours is not listed, choose “Somewhere else”: everything else works, and you enter due dates yourself.",
  },
  "screen.wizards.set-up-5-what": {
    en: "Open “The officials you deal with”: check the offices and who holds them, then confirm the list. Each is marked with where it came from.",
  },
  "screen.wizards.set-up-5-why": {
    en: "Requests go to offices by role, so correct anything before members rely on it.",
  },
  "screen.wizards.set-up-6-what": { en: "Open “Privacy and the law” and read who will see facts about people." },
  "screen.wizards.set-up-6-why": {
    en: "Facts from public documents follow those documents; a project's own notes about a person stay inside the project.",
    protected: true,
  },
  "screen.wizards.set-up-7-what": {
    en: "Open “The AI assistant”, read what it is, then choose whether your team uses it. Choosing “No” keeps the team's material away from AI and hides the rest.",
  },
  "screen.wizards.set-up-7-why": {
    en: "Any member may connect their own AI account unless you keep the material away from AI; then members see who chose it and your reason. Everything works without the assistant.",
  },
  "screen.wizards.set-up-8-what": {
    en: "If your team will pay for the assistant, let its account serve members, then connect the account in Settings, under AI providers.",
  },
  "screen.wizards.set-up-8-why": {
    en: "It serves every member with no account of their own; each is told once, before their first question, that it goes to the AI's provider under the team's account. Leave it out and members bring their own.",
    protected: true,
  },
  "screen.wizards.set-up-9-what": {
    en: "In “Privacy and the law”, choose whether members are told what a court can reach.",
  },
  "screen.wizards.set-up-9-why": {
    en: "A court order your team cannot defeat can require anything not public to be shown. Some teams want every member told; the explanation is always one tap away.",
    protected: true,
  },
  "screen.wizards.set-up-says": { en: "Walks you from claiming a new Civicsmith to a team that is ready to work." },
  "screen.wizards.share": { en: "Give it to another team" },
  "screen.wizards.share-says": {
    en: "Your team gets a file, and you send it yourself. It holds this version's name and every word of its steps, with your team's short name, and names no member. Read it through first: whoever has the file can read all of it, and it can't be taken back.",
    protected: true,
  },
  "screen.wizards.share-send": { en: "This is the file. Send it to the other team as you like." },
  "screen.wizards.start": { en: "Start it" },
  "screen.wizards.start-means": {
    en: "Opens its first step, with a guide beside it. Nothing is changed by starting it.",
  },
  "screen.wizards.start-send": { en: "Start and send" },
  "screen.wizards.start-send-1-what": { en: "Choose the option, and say when to be reminded." },
  "screen.wizards.start-send-1-why": { en: "Choosing records why this option, now." },
  "screen.wizards.start-send-2-what": { en: "See what starting does, and anything that would stop it." },
  "screen.wizards.start-send-2-why": { en: "Refusals are shown before anything runs." },
  "screen.wizards.start-send-3-what": { en: "Start the action, addressed to the office by role." },
  "screen.wizards.start-send-3-why": { en: "The office's holder that day is shown, so you know who will read it." },
  "screen.wizards.start-send-4-what": {
    en: "Prepare what is sent: start from your team's template for this kind of action if it has one, or write it yourself. A template or draft is labeled until you make it yours.",
  },
  "screen.wizards.start-send-4-why": { en: "The words that leave the team are always a member's." },
  "screen.wizards.start-send-5-what": { en: "Approve the text." },
  "screen.wizards.start-send-5-why": { en: "Approving is kept apart from sending, so you can stop between them." },
  "screen.wizards.start-send-6-what": { en: "Send it, then record that you sent it." },
  "screen.wizards.start-send-6-why": {
    en: "This tells the office what your team is looking at, and starts the clock.",
    protected: true,
  },
  "screen.wizards.start-send-7-what": {
    en: "See when the reply is due, and ask to be reminded. A next step of the plan can wait on the reply.",
  },
  "screen.wizards.start-send-7-why": { en: "If no reply comes, the next step is ready without anyone remembering." },
  "screen.wizards.start-send-says": {
    en: "Walks you from an option of a plan to an action that is sent and recorded.",
  },
  "screen.wizards.step": { en: "Step {step} of {steps}" },
  "screen.wizards.step-at": { en: "Step {step}." },
  "screen.wizards.step-down": { en: "Move down" },
  "screen.wizards.step-down-means": { en: "Puts this step after the next one." },
  "screen.wizards.step-out": { en: "Leave this step out" },
  "screen.wizards.step-out-means": { en: "The new version won't have it. The version you read keeps it." },
  "screen.wizards.step-up": { en: "Move up" },
  "screen.wizards.step-up-means": { en: "Puts this step before the one above." },
  "screen.wizards.steps": { en: "Its steps" },
  "screen.wizards.steps-needed": { en: "Keep at least one step." },
  "screen.wizards.stop": { en: "Stop" },
  "screen.wizards.stop-means": { en: "Ends the walk. What you did stays done, and nobody is told." },
  "screen.wizards.stop-trip-means": {
    en: "Leaves this part and goes back to the step you came from. What you did stays done.",
  },
  "screen.wizards.take-in": { en: "A wizard from another team" },
  "screen.wizards.take-in-file": { en: "The file they gave you" },
  "screen.wizards.take-in-needed": { en: "Choose the file first." },
  "screen.wizards.take-in-says": {
    en: "It is offered to nobody until a member of your team has read it, approved it and put it in use.",
  },
  "screen.wizards.take-out": { en: "Take out" },
  "screen.wizards.take-out-means": { en: "This step won't be kept. What you did there stays done." },
  "screen.wizards.team": { en: "Your team's" },
  "screen.wizards.team-identity": { en: "Say who your team is" },
  "screen.wizards.team-identity-1-what": { en: "What kind of team are you? Pick one or more, or describe your own." },
  "screen.wizards.team-identity-1-why": {
    en: "It shapes how each member is welcomed. It never limits what anyone can do.",
  },
  "screen.wizards.team-identity-2-what": { en: "What do you focus on: issues, places, offices or agencies?" },
  "screen.wizards.team-identity-2-why": { en: "New members see your focus first when they choose where to start." },
  "screen.wizards.team-identity-3-what": { en: "Why does the team exist? Say it in your own words." },
  "screen.wizards.team-identity-3-why": { en: "Your declared bias can start from what you write here." },
  "screen.wizards.team-identity-4-what": {
    en: "Who should see this: members only, or also your public page?",
    protected: true,
  },
  "screen.wizards.team-identity-4-why": {
    en: "Members only is the default. A team that wants to stay unnamed keeps it that way.",
    protected: true,
  },
  "screen.wizards.team-identity-says": {
    en: "Walks you through what new members, and readers if you like, are told of your team.",
  },
  "screen.wizards.team-means": {
    en: "Wizards that members of your team made or brought in. Any member can start those in use.",
  },
  "screen.wizards.team-none": {
    en: "None yet. Record one, or copy one of Civicsmith's from its page and change the copy.",
  },
  "screen.wizards.teams-words": { en: "A wizard of your team's. What it says is its maker's, and not Civicsmith's." },
  "screen.wizards.theirs": {
    en: "Another team made this. Read each step first. Once a member approves it, your team can put it in use and change it.",
  },
  "screen.wizards.through": { en: "From here you can go through" },
  "screen.wizards.ties": { en: "Your ties" },
  "screen.wizards.ties-1-what": { en: "List your employer, relatives, and businesses you have an interest in." },
  "screen.wizards.ties-1-why": { en: "A case concerning any of them can then disclose the tie honestly." },
  "screen.wizards.ties-2-what": { en: "Only you and the administrators can see this.", protected: true },
  "screen.wizards.ties-2-why": {
    en: "Your ties never appear in a case unless one concerns it, and then only as you choose.",
    protected: true,
  },
  "screen.wizards.ties-3-what": {
    en: "For each tie, choose how a published case discloses it when the case concerns them: naming you by your handle, or as “a member of the team”.",
  },
  "screen.wizards.ties-3-why": {
    en: "Readers learn of the tie either way; not naming you protects you while keeping the case honest.",
  },
  "screen.wizards.ties-says": {
    en: "Walks you through telling the team of your own ties, so that a case can disclose one honestly.",
  },
  "screen.wizards.timeline": { en: "Build a timeline" },
  "screen.wizards.timeline-1-what": {
    en: "Record an event from a cited passage: what, when, and how precisely you know the date.",
  },
  "screen.wizards.timeline-1-why": {
    en: "Every event points at its source. A date you only know roughly is recorded as rough.",
  },
  "screen.wizards.timeline-2-what": { en: "Add who took part and in what role: decided, signed, voted." },
  "screen.wizards.timeline-2-why": { en: "Roles are what make an event useful to a finding." },
  "screen.wizards.timeline-3-what": { en: "Link events: made under, answered, amended." },
  "screen.wizards.timeline-3-why": { en: "Links let a reader follow one thread through the record." },
  "screen.wizards.timeline-4-what": { en: "Keep a suspected cause as a hunch, never as a fact." },
  "screen.wizards.timeline-4-why": { en: "A hunch is marked as yours and is never evidence." },
  "screen.wizards.timeline-5-what": {
    en: "Review the two lanes before the case is signed: what they did, and what we did. The owners of the case can leave out an event that it has no need of; one that bears on a finding is then named as left out. What your team published stays in.",
  },
  "screen.wizards.timeline-5-why": { en: "The timeline is frozen into the case when it is signed." },
  "screen.wizards.timeline-says": {
    en: "Walks you through recording what happened, who took part and how it is linked.",
  },
  "screen.wizards.title": { en: "Wizards" },
  "screen.wizards.trip": { en: "This step can take you through" },
  "screen.wizards.trip-kept": { en: "The one it leads through now" },
  "screen.wizards.trip-means": { en: "Takes you through it, and brings you back to this step. Next passes over it." },
  "screen.wizards.trip-none": { en: "None" },
  "screen.wizards.trip-through": { en: "Another wizard this step can lead through" },
  "screen.wizards.unnamed": { en: "A wizard whose name was removed" },
  "screen.wizards.version": { en: "Version {version}" },
  "screen.wizards.version-of": { en: "Version {version} of {newest}" },
  "screen.wizards.versions": { en: "Its versions" },
  "screen.wizards.welcome": { en: "Welcome a new member" },
  "screen.wizards.welcome-1-what": { en: "Choose your language." },
  "screen.wizards.welcome-1-why": {
    en: "Everything that follows should be in words you read easily. It starts from your device's setting.",
  },
  "screen.wizards.welcome-2-what": { en: "Choose a handle and a password." },
  "screen.wizards.welcome-2-why": {
    en: "The record shows your handle on your work. It needn't be your legal name: a known name lends credibility, a pen name shields you, and administrators still know who you are.",
  },
  "screen.wizards.welcome-3-what": {
    en: "This is your team's home: what it is working on, and what is waiting on you.",
  },
  "screen.wizards.welcome-3-why": { en: "Come back here whenever you lose your place." },
  "screen.wizards.welcome-4-what": {
    en: "Open any of your team's questions. Two things to know first: its strength against its project's bar, and \"Undetermined\".",
  },
  "screen.wizards.welcome-4-why": {
    en: "You will see these everywhere. Every other mark is explained where you meet it, one tap away.",
  },
  "screen.wizards.welcome-5-what": { en: "Optional: connect your own AI account, or skip." },
  "screen.wizards.welcome-5-why": { en: "The assistant serves only you, and every journey works without it." },
  "screen.wizards.welcome-6-what": { en: "Optional: tell the team about your own ties." },
  "screen.wizards.welcome-6-why": {
    en: "Only you and the administrators see them, and they let a case disclose a tie honestly.",
    protected: true,
  },
  "screen.wizards.welcome-7-what": {
    en: "Take a first step: join a project, capture a document, or record what you saw.",
  },
  "screen.wizards.welcome-7-why": { en: "One small act is enough to begin. Nothing here has to be done in order." },
  "screen.wizards.welcome-says": {
    en: "Walks you through your first visit: where you are, two marks to know, and a first step.",
  },
  "screen.wizards.what": { en: "What to do" },
  "screen.wizards.where": { en: "Show me where" },
  "screen.wizards.where-keys": { en: "Alt+Shift+W" },
  "screen.wizards.where-means": {
    en: "Brings you to the button of this step and draws a ring around it. Only you press it.",
  },
  "screen.wizards.why": { en: "Why:" },
  "screen.wizards.why-needed": { en: "Why it is needed" },
  "screen.wizards.words-gone": { en: "What this wizard said was removed for good." },
} as const satisfies Record<string, ScreenWord>;
