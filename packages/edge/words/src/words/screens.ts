// The sentences a screen draws that are no package's code, each under the key by which the screen reads it. The packages
// that draw the screens add theirs here as each screen is built; those below are what other packages' contracts ask a
// screen to say.
//
// canon:tb0cph — Every sentence a screen draws is read by key from the word list, and a screen's count of unkeyed sentences may only fall
// canon:gy6n52 — A sentence that carries a screen's data is keyed when the screen is built, as screen.<id>.<part>, with placeholders

/** A sentence of a screen; `protected` where it warns before an act that is outward, signed or can't be undone, is the
 *  court notice, or says who can see something. */
export type ScreenWord = { readonly en: string; readonly protected?: true };

// canon:9xztmx — A screen's sentence is protected when it warns before an outward, signed or irreversible act, is the court notice, or says who can see something
export const SCREEN_WORDS = {
  "screen.assistant.searches-confidential": {
    en: "When the assistant searches the web, its words may come from material your team holds in confidence, and the search engine is sent them.",
    protected: true,
  },
  // Shown as somebody joins, and again before anything is published.
  // canon:mbss81 — Membership is not a security boundary
  "screen.add-ons.warning": {
    en: "An add-on in your browser can see and do whatever you can here, and no website can stop it. Use a browser profile without add-ons for this.",
    protected: true,
  },
  "screen.ai-accounts.doubtful-words": {
    en: "Before you connect, read these words of the provider. It isn't clear that they allow this.",
    protected: true,
  },
  "screen.web-search.trains": { en: "It uses searches to train its AI.", protected: true },
  "screen.web-search.trains-not": { en: "It does not use searches to train its AI." },
  "screen.web-search.license": { en: "It takes the right to use searches for good.", protected: true },
  "screen.web-search.keeps-days": { en: "It keeps searches for at most {days} days." },
  "screen.web-search.keeps-unlimited": { en: "It states no limit on how long it keeps searches.", protected: true },
  "screen.web-search.nothing-personal": { en: "It asks that nothing personal be put in a search." },
  "screen.security-tools.budget": {
    en: "The budget counts the files a tool is sent. Its tests, its lists and its hourly figures are not counted.",
  },
  "screen.restore.let-in": {
    en: "After your team's record was put back, {member} was let in first, on {at}, for this reason: {reason}",
  },
  "screen.steps.why-not-kept": { en: "You are asked why these words are removed. Your answer is not kept." },
  "screen.questions.opens-steps": {
    en: "Its steps are opened with it, with their notes and the handles of the members who worked on them.",
    protected: true,
  },
  "screen.contradictions.first-act": {
    en: "This was found in work on a hidden project. The first thing you do here, removing words too, shows it to every member who can see both sides.",
    protected: true,
  },
  "screen.sources.genuine-printed": {
    en: "A published case prints these words exactly as you write them.",
    protected: true,
  },
  "screen.documents.words-wider": { en: "Some of these words may stand outside the place marked." },
  "screen.filings.immediate-first-words": {
    en: "The words that ask for immediate disclosure stand at the top of the page, above everything printed before a letter.",
  },
  "screen.looks.web-search-found": { en: "The assistant searched the web and was given results." },
  "screen.looks.web-search-nothing": { en: "The assistant searched the web and was given no results." },
  "screen.looks.web-search-unmade": { en: "The assistant's search of the web was refused or could not be made." },
  // canon:pgs9qk — An owner signs in their own browser, with a registered key, as a deliberate act
  "screen.signing.advice": {
    en: "A key opened by your passphrase is enough to sign with. It has one risk: an add-on in your browser could copy the key with its passphrase, and sign elsewhere as you. A key held by your device, or a security key, can't be copied that way. Civicsmith advises one, and never requires it.",
    protected: true,
  },
  "screen.signing.passphrase-short": {
    en: "This passphrase has fewer than 12 characters. Choose a longer one: several words are easy to remember.",
  },
  "screen.signing.passphrase-wrong": {
    en: "This passphrase doesn't open your key. Type it again as you chose it. Nobody can recover it: if it is lost, revoke this key and register a new one.",
  },
  "screen.signing.browser-cannot-sign": {
    en: "This browser can't make or use a signing key. Update it, or use another browser, and open Civicsmith at its https address.",
  },
  "screen.signing.device-keeps-nothing": {
    en: "Civicsmith couldn't use this browser's storage: your browser's settings refuse it, or it is full. Nothing was kept or removed, and a key you kept here before may still be here. Let this site keep things in your browser's settings and try again, or use your key file each time you sign.",
  },
  "screen.signing.kept-key-unreadable": {
    en: "What this browser keeps as your signing key can't be read. Remove it from this device, then use your key file or register a new key.",
  },
  "screen.signing.other-key-kept": {
    en: "This browser already keeps another signing key of yours. Save that key's file if you still need it, then remove it from this device.",
  },
  "screen.signing.key-file-unreadable": {
    en: "This isn't a signing key file, or it is damaged. Choose the file you saved when you made your key.",
  },
  "screen.signing.text-unsignable": {
    en: "One of these texts holds a broken character, so your key can't sign it as you see it. Find it where it was written, and mend it there.",
  },
  "screen.shell.account": { en: "Your account" },
  "screen.shell.act-unanswered": {
    en: "Your team's Civicsmith did not answer, so whether this was done isn't certain. Look at what this page shows now before you try again.",
  },
  "screen.shell.acts-unread": { en: "What can be done with this could not be read." },
  "screen.shell.applies-all-or-nothing": { en: "It is done for all you picked, or for none of them." },
  "screen.shell.applies-item-by-item": {
    en: "It is done for each one you picked by itself. Any that is refused stays listed, with why.",
  },
  "screen.shell.applies-proceed": {
    en: "It is done for every one it can be done for. Any that is refused stays listed, with why.",
  },
  "screen.shell.assistant": { en: "The assistant" },
  "screen.shell.assistant-holds": {
    en: "Opens the assistant beside your work. What it makes is machine work until a member accepts it.",
  },
  "screen.shell.back-to": { en: "Goes back to" },
  "screen.shell.band-imported-means": {
    en: "This is another team's published case, as yours brought it in. It can be read here and not changed.",
  },
  "screen.shell.band-review-means": {
    en: "This is your team's draft, and it is not public. The people outside your team it was shared with can read it, and nobody else outside is shown it. A court order the team can't defeat can still require it to be shown.",
    protected: true,
  },
  "screen.shell.band-working": { en: "not public · seen by your team's members", protected: true },
  "screen.shell.cancel": { en: "Cancel" },
  "screen.shell.capture-a": { en: "An archive-grade copy, with a full record of how it was served." },
  "screen.shell.capture-b": { en: "We fetched it ourselves and fingerprinted it on receipt." },
  "screen.shell.capture-c": { en: "Only a public archive's copy, or a reference with no copy held." },
  "screen.shell.capture-d": { en: "No copy has this letter: a member's own account is testimony." },
  "screen.shell.changed-means": { en: "It changed since your team cited it. Nothing moves until a member decides." },
  "screen.shell.civicsmith": { en: "Civicsmith" },
  "screen.shell.civicsmith-means": {
    en: "The plumb bob is Civicsmith's mark. A builder's plumb bob shows what is truly upright.",
  },
  "screen.shell.close": { en: "Close" },
  "screen.shell.connection-a": { en: "The source itself links the two, and both ends were captured." },
  "screen.shell.connection-b": { en: "The same identifier, such as an ordinance number, is in both captures." },
  "screen.shell.connection-c": { en: "Only a resemblance: a name, a title, a nearby date." },
  "screen.shell.connection-d": { en: "A member says so, on the basis they state, with no document." },
  "screen.shell.could-not-read": { en: "This could not be read." },
  "screen.shell.dock-side": { en: "Other side" },
  "screen.shell.dock-usual": { en: "Usual width" },
  "screen.shell.dock-wider": { en: "Wider" },
  "screen.shell.dock-width": { en: "How wide this panel is" },
  "screen.shell.foreseeing": { en: "Checking what would be refused." },
  "screen.shell.grade-here": { en: "This is where it stands." },
  "screen.shell.guide": { en: "The wizard's guide" },
  "screen.shell.held": { en: "{count} picked" },
  "screen.shell.keep-draft": { en: "Keep these words" },
  "screen.shell.larger-screen": { en: "This is done on a larger screen. Open the same page there to finish it." },
  "screen.shell.let-go": { en: "Let them go" },
  "screen.shell.loading": { en: "Still loading" },
  "screen.shell.locked": { en: "This page is locked" },
  "screen.shell.locked-again": {
    en: "Nothing was done on this device for 30 minutes, so your session was locked. Your password opens this page again, {member}. What was typed and not sent is gone.",
  },
  "screen.shell.locked-away": {
    en: "Nothing was done here for 30 minutes, so this page was taken away. Your password brings it back as you left it, {member}.",
  },
  "screen.shell.locked-standing": {
    en: "Your session could not be ended yet. That is tried again every 30 seconds.",
  },
  "screen.shell.locked-says": {
    en: "Nothing was done here for 30 minutes, so your session was ended. Your password brings the page back as you left it, {member}.",
  },
  "screen.shell.made-with": { en: "Made with Civicsmith" },
  "screen.shell.made-with-means": {
    en: "Civicsmith is free software for teams that check whether a government keeps its own word. It neither wrote nor checked what this page says.",
  },
  "screen.shell.menu": { en: "Your menu" },
  "screen.shell.menu-holds": { en: "Your account, light or dark, and signing out." },
  "screen.shell.met": { en: "Met" },
  "screen.shell.needs-scripts": {
    en: "This page is drawn by a script, and your browser doesn't run it. Allow scripts for this address, then open the page again.",
  },
  "screen.shell.no-answer": { en: "Your team's Civicsmith can't be reached now. It is asked again every 30 seconds." },
  "screen.shell.not-me": { en: "Sign in as somebody else" },
  "screen.shell.not-public-means": {
    en: "Your team's Civicsmith shows this to nobody outside. A court order the team can't defeat can still require it to be shown.",
    protected: true,
  },
  "screen.shell.nothing-here": { en: "Nothing here" },
  "screen.shell.nowhere": { en: "Can't open this" },
  "screen.shell.nowhere-home": { en: "Go to the first page" },
  "screen.shell.nowhere-says": { en: "This address leads nowhere, or to something you can't see." },
  "screen.shell.only-undetermined": { en: "Only those with something undetermined: {count}" },
  "screen.shell.open-items": { en: "Items open for you in your queue" },
  "screen.shell.opens-gap": { en: "Press to see what is undetermined here, and what evidence would help." },
  "screen.shell.opens-row": {
    en: "Press to see where it came from, what is undetermined about it, and what you can do with it.",
  },
  "screen.shell.opens": { en: "Press to open it." },
  "screen.shell.overdue": { en: "Overdue" },
  "screen.shell.pace-ask": {
    en: "You have had these explanations for a month. Do you want them to go on opening as they do, or only on a longer pause? You can change this at the top of any page.",
  },
  "screen.shell.pace-holds": {
    en: "How soon explanations open. Marks and names always open after half a second. On a longer pause, what explains a page or a button waits a second and a half.",
  },
  "screen.shell.pace-longer": { en: "Explain on a longer pause" },
  "screen.shell.pace-promptly": { en: "Explain promptly" },
  "screen.shell.part-done": { en: "Done" },
  "screen.shell.part-needed": { en: "Needed first" },
  "screen.shell.part-optional": { en: "Optional" },
  "screen.shell.password": { en: "Your password" },
  "screen.shell.password-needed": { en: "Enter your password first." },
  "screen.shell.password-why": { en: "It confirms that this is you." },
  "screen.shell.path": { en: "Where this page is" },
  "screen.shell.people": { en: "{count} working on this: {handles}" },
  "screen.shell.pick": { en: "Pick" },
  "screen.shell.place-add": { en: "Add" },
  "screen.shell.place-add-holds": { en: "Capture a document, photograph a handout, or record what you saw." },
  "screen.shell.place-find": { en: "Find" },
  "screen.shell.place-find-holds": { en: "Search what your team holds, and see where nobody looked." },
  "screen.shell.place-home": { en: "Home" },
  "screen.shell.place-home-holds": { en: "What needs you, what your team is working on, and what changed." },
  "screen.shell.place-more": { en: "More" },
  "screen.shell.place-more-holds": { en: "Projects, people and settings." },
  "screen.shell.place-people": { en: "People" },
  "screen.shell.place-people-holds": { en: "The people and organizations your team's record follows." },
  "screen.shell.place-projects": { en: "Projects" },
  "screen.shell.place-projects-holds": { en: "Every project you can see, with its questions." },
  "screen.shell.place-queue": { en: "Queue" },
  "screen.shell.place-queue-holds": { en: "What wants you: things to do, things noticed, and how things stand." },
  "screen.shell.place-settings": { en: "Settings" },
  "screen.shell.place-settings-holds": { en: "Your own settings, then your team's." },
  "screen.shell.places": { en: "Places" },
  "screen.shell.rail-width": { en: "How wide this list of places is" },
  "screen.shell.reason": { en: "Your reason" },
  "screen.shell.reason-help": { en: "In your own words. It becomes part of the record, under your name." },
  "screen.shell.reason-needed": { en: "Write your reason first." },
  "screen.shell.receipt": { en: "Recorded by {member}, {at}." },
  "screen.shell.recreated": { en: "Recreated" },
  "screen.shell.recreated-in-part": { en: "Recreated in part" },
  "screen.shell.recreated-means": {
    en: "Whether Civicsmith got the same finding again from the case file alone. It says nothing of whether your team accepts it.",
  },
  "screen.shell.recreated-not": { en: "Did not recreate" },
  "screen.shell.recreated-unchecked": { en: "Not yet checked" },
  "screen.shell.search": { en: "Search" },
  "screen.shell.search-holds": { en: "Search what your team holds." },
  "screen.shell.sign-out": { en: "Sign out" },
  "screen.shell.signed-in-as": { en: "Signed in as {member}" },
  "screen.shell.signs": {
    en: "Your key signs it, under your name. What it asserts is what is said above, and nothing more.",
    protected: true,
  },
  "screen.shell.sort-by": { en: "Sort by" },
  "screen.shell.sorts": { en: "A press sorts the rows on your screen. Nothing else changes." },
  "screen.shell.step-ahead": { en: "Not reached" },
  "screen.shell.step-ahead-means": { en: "This step has not been reached." },
  "screen.shell.step-closed-means": { en: "It was closed here, and that finished nothing." },
  "screen.shell.step-closed": { en: "Closed here" },
  "screen.shell.step-reached": { en: "Reached" },
  "screen.shell.subject-a": { en: "The name as written is one your team's record holds." },
  "screen.shell.subject-b": { en: "The name matches once it is written in its usual form." },
  "screen.shell.subject-c": { en: "Only the document's label matches." },
  "screen.shell.subject-d": { en: "A member says so." },
  "screen.shell.subject-match": { en: "Subject match" },
  "screen.shell.subject-match-means": {
    en: "How easily someone else could check that this document is about the subject we think it is.",
  },
  "screen.shell.tab-title": { en: "{screen} · {team}" },
  "screen.shell.team-means": { en: "Your team. This is its own Civicsmith, in an account the team controls." },
  "screen.shell.team-unnamed": { en: "Your team" },
  "screen.shell.tension": { en: "In tension" },
  "screen.shell.tension-means": {
    en: "Something else in your team's record says otherwise. Open it to see both sides.",
  },
  "screen.shell.test": { en: "This is a test Civicsmith" },
  "screen.shell.test-says": {
    en: "Parts of its assistant have not yet passed Civicsmith's tests. Each answer those parts give says so.",
  },
  "screen.shell.testimony-d": { en: "A person's firsthand account, labeled by its author." },
  "screen.shell.theme": { en: "Light or dark" },
  "screen.shell.theme-dark": { en: "Dark" },
  "screen.shell.theme-device": { en: "As this device is set" },
  "screen.shell.theme-light": { en: "Light" },
  "screen.shell.unforeseen": { en: "What would be refused could not be checked." },
  "screen.shell.unlock": { en: "Bring it back" },
  "screen.shell.waiting-by": { en: "by" },
  "screen.shell.waiting-for": { en: "Waiting for" },
  "screen.shell.waiting-from": { en: "from" },
  "screen.shell.waiting-undated": { en: "no date set" },
  "screen.shell.width-holds": {
    en: "Drag it, or use the arrow keys. A double click, or Home, brings the usual width back.",
  },
  "screen.shell.request-malformed": { en: "This page asked for something your team's Civicsmith could not read." },
  "screen.shell.request-malformed-next": { en: "Reload the page, and try again." },
  "screen.shell.request-too-large": { en: "What was sent is over 16 megabytes, the most that is taken at once." },
  "screen.shell.request-too-large-next": {
    en: "Give a smaller file, or bring this one in from Add, which sends a large file in parts.",
  },
  "screen.shell.origin-refused": { en: "This came from another website's page, so nothing was done." },
  "screen.shell.origin-refused-next": { en: "Open your team's own address, and do it there." },
  "screen.shell.path-unknown": { en: "Nothing answers at that address." },
  "screen.shell.path-unknown-next": { en: "Reload the page. Your team's Civicsmith may have been updated." },
  "screen.shell.page-undrawn": { en: "This page can't be drawn here." },
  "screen.shell.page-undrawn-next": { en: "Ask an administrator of your team." },
  "screen.shell.being-put-back": {
    en: "Your team's record is being put back from a copy, so nothing can be read or done yet.",
  },
  "screen.shell.being-put-back-next": { en: "This page asks again every 30 seconds." },
  "screen.shell.not-started": { en: "Your team's Civicsmith is starting, or could not start." },
  "screen.shell.not-started-next": {
    en: "This page asks again every 30 seconds. If it lasts more than a few minutes, tell whoever holds your team's hosting account.",
  },
  "screen.shell.failed": {
    en: "Your team's Civicsmith failed partway, so whether this was done isn't certain.",
  },
  "screen.shell.failed-next": {
    en: "Look at what this page shows now before you try again. If it happens again, tell an administrator of your team.",
  },
} as const satisfies Record<string, ScreenWord>;

/** The words of refusals in general: that nothing was written, and what is said of a code this list has no words for. */
export const REFUSED_WORDS = {
  "refusal.nothing-written": "Nothing was changed.",
  "refusal.unworded.says": "Civicsmith refused this, for a reason this page has no words for: {code}",
  "refusal.unworded.next": "Reload the page, and tell an administrator of your team if it happens again.",
} as const;
