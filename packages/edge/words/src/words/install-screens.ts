// The sentences of the installer's pages (`dist/installer`), which a founder reads who may never have heard of
// Cloudflare. They stand apart from those of `screens.ts`, which takes them in, since no page of a team's own draws one.
// For the same reason none is a `.title`, by which `app/plane` knows the screens of a team's own program.
//
// canon:tb0cph — Every sentence a screen draws is read by key from the word list, and a screen's count of unkeyed sentences may only fall
// canon:gy6n52 — A sentence that carries a screen's data is keyed when the screen is built, as screen.<id>.<part>, with placeholders

import type { ACTION_SCREEN_WORDS } from "./action-screens.ts";
import type { OUTSIDE_SCREEN_WORDS, ScreenWord } from "./outside/screens.ts";

// canon:9xztmx — A screen's sentence is protected when it warns before an outward, signed or irreversible act, is the court notice, or says who can see something
export const INSTALL_SCREEN_WORDS = {
  // What several of its pages share.
  "screen.install.heading": { en: "Create your Civicsmith team" },
  "screen.install.purpose": { en: "Puts a Civicsmith of your team's own into your team's own Cloudflare account." },
  "screen.install.back": { en: "Back" },
  "screen.install.back-means": { en: "Goes back one page. Nothing you chose is lost." },
  "screen.install.nothing-made": { en: "Nothing was created or changed by this." },
  "screen.install.cloudflare-said": { en: "Cloudflare said:" },
  "screen.install.unreached": { en: "The installer didn't answer. Check that you are online, then try again." },
  "screen.install.unreached-means": { en: "Asks the installer again. Nothing is created by asking." },
  "screen.install.malformed": {
    en: "The installer couldn't use these choices, perhaps because it was updated since you made them. Look at them again. Nothing was changed.",
  },
  "screen.install.origin": {
    en: "The installer couldn't tell that this request came from its own page, so it did nothing. Load this page again.",
  },
  "screen.install.leave": { en: "Stop here and give the permission back" },
  "screen.install.leave-means": {
    en: "Cloudflare is told that the installer's permission is over. What you chose stays in this browser.",
  },
  "screen.install.left": { en: "The installer no longer has any permission in your account." },
  "screen.install.left-unsaid": {
    en: "This browser has let go of the permission. Cloudflare didn't confirm that it took it back; it ends by itself within a short time.",
  },
  "screen.install.over-means": { en: "Forgets what you chose in this browser. Nothing in your account changes." },

  // A: what is needed, and whether there is an account.
  "screen.install.ask.says": { en: "A few choices here, then Cloudflare. First, what your team needs." },
  "screen.install.ask.need": { en: "What you need" },
  "screen.install.ask.need-account": {
    en: "An account at Cloudflare, on its plan called Workers Paid ($5 a month, with a payment method). It should belong to your team, not to one person.",
  },
  "screen.install.ask.need-time": { en: "About twenty minutes at a computer." },
  "screen.install.ask.need-no-ai": { en: "No AI account. AI is optional, and you can add it later." },
  "screen.install.ask.question": { en: "Do you already have a Cloudflare account?" },
  "screen.install.ask.what": {
    en: "Cloudflare is the company whose computers will run your team's Civicsmith, in an account that your team controls.",
  },
  "screen.install.ask.yes": { en: "Yes, I have one" },
  "screen.install.ask.yes-means": { en: "Goes on to your choices." },
  "screen.install.ask.no": { en: "No, or I'm not sure it's ready" },
  "screen.install.ask.no-means": { en: "Walks you through it in four short steps." },

  "screen.install.ask.there": { en: "Does your team already have a Civicsmith?" },
  "screen.install.ask.there-says": {
    en: "Then you can update it, finish setting it up, or remove it, with nothing to choose first.",
  },
  "screen.install.ask.look": { en: "Look at what our account holds" },
  "screen.install.ask.look-means": { en: "Goes on to Cloudflare's permission. Nothing is created." },

  // The four short pages for somebody without an account.
  "screen.install.guide.step": { en: "Step {step} of 4" },
  "screen.install.guide.cost": { en: "What it costs" },
  "screen.install.guide.next": { en: "I've done this: next step" },
  "screen.install.guide.next-means": { en: "Goes on. The installer checks later that each step was done." },
  "screen.install.guide.choices": { en: "Go on to your choices" },
  "screen.install.guide.open": { en: "Open this page at Cloudflare" },
  "screen.install.guide.resume": {
    en: "You can close this page at any step. When you come back in this browser, it opens where you were.",
  },
  "screen.install.guide.1.heading": { en: "Open a Cloudflare account and confirm its email" },
  "screen.install.guide.1.why": {
    en: "Your team's Civicsmith runs in this account. So use an email address that your team shares, not one person's own.",
  },
  "screen.install.guide.1.do": {
    en: "On Cloudflare's page, enter the email address and a password. Cloudflare then sends an email: open it and press its link.",
  },
  "screen.install.guide.1.cost": { en: "Nothing. Opening the account is free." },
  "screen.install.guide.2.heading": { en: "Choose Workers Paid and add a payment method" },
  "screen.install.guide.2.why": {
    en: "Workers Paid is the Cloudflare plan that can run every part of your team's Civicsmith. The free plan can't.",
  },
  "screen.install.guide.2.do": {
    en: "On Cloudflare's page, choose Workers Paid. Add a card or another payment method when Cloudflare asks for one.",
  },
  "screen.install.guide.2.cost": {
    en: "$5 a month, paid to Cloudflare and never to the people who make Civicsmith. You cancel it in the same place.",
  },
  "screen.install.guide.3.heading": { en: "Turn on R2, the storage" },
  "screen.install.guide.3.why": {
    en: "R2 is where your team's Civicsmith keeps the documents and evidence that your members collect.",
  },
  "screen.install.guide.3.do": {
    en: "On Cloudflare's page, complete the checkout that turns R2 on. It is a checkout of its own, though you already have a plan.",
  },
  "screen.install.guide.3.cost": {
    en: "You pay for what you store. Cloudflare gives an amount free each month, and shows the price at the checkout.",
  },
  "screen.install.guide.4.heading": { en: "Sign in to Cloudflare and choose Allow" },
  "screen.install.guide.4.why": {
    en: "Cloudflare asks you, on its own page, whether this installer may set up your team's Civicsmith in your account.",
  },
  "screen.install.guide.4.do": {
    en: "This step comes after your choices. The installer sends you to Cloudflare; you sign in there, and press Allow. The installer never sees your password and never asks for a key to your account.",
  },
  "screen.install.guide.4.cost": { en: "Nothing." },

  // What people ask, beside those pages.
  "screen.install.asked.heading": { en: "Questions people ask" },
  "screen.install.asked.own": { en: "Why does my team need its own Cloudflare account?" },
  "screen.install.asked.own-says": {
    en: "So that nobody else holds your team's work. The people who make Civicsmith keep none of it and can't open your account. Whoever can sign in to the account controls your team's Civicsmith, so let at least two people you trust have it.",
  },
  "screen.install.asked.cost": { en: "What does it cost, and how do we stop paying?" },
  "screen.install.asked.cost-says": {
    en: "Cloudflare charges $5 a month for the plan, and more only for what you use beyond what the plan includes. Nothing is paid to the people who make Civicsmith. You cancel at Cloudflare. Your team's Civicsmith stops working when the plan ends, so agree on it as a team first.",
  },
  "screen.install.asked.card": { en: "Does Civicsmith see our card?" },
  "screen.install.asked.card-says": {
    en: "No. Your payment method stays with Cloudflare. The permission you give here can't reach billing.",
  },
  "screen.install.asked.access": { en: "What can the installer do in our account?" },
  "screen.install.asked.access-says": {
    en: "It puts up, updates or removes your team's Civicsmith, and leaves everything else as it is. When it is done it gives its permission back. It keeps nothing about your team.",
  },
  "screen.install.asked.existing": { en: "What if we already use Cloudflare?" },
  "screen.install.asked.existing-says": {
    en: "Use that account if it belongs to your team. Civicsmith goes beside what is there, under names of its own, and the installer checks that there is room. If the account is one person's, open a separate one for the team.",
  },
  "screen.install.asked.stuck": { en: "What if we get stuck?" },
  "screen.install.asked.stuck-says": {
    en: "Close the page and come back later: nothing is lost. When something is missing, the installer says what it is and opens the right page at Cloudflare.",
  },

  // B: the choices.
  "screen.install.choices.heading": { en: "Your choices" },
  "screen.install.choices.says": { en: "Nothing is created yet. You can change any of this until you install." },
  "screen.install.choices.says-begun": {
    en: "Setting up was already begun by these choices. To go on with it, leave them as they are. By another short name you begin a second Civicsmith, and what was made for the first stays in your account.",
  },
  "screen.install.choices.name": { en: "Your team's short name" },
  "screen.install.choices.name-says": {
    en: "Your team has two names. Its name is what people read: you choose it later, and can change it. Its short name, chosen here, is in its web addresses and beside every signature, and can never change.",
  },
  "screen.install.choices.name-label": { en: "Short name" },
  "screen.install.choices.name-help": {
    en: "Lowercase letters, digits and hyphens, such as harbor-watch. A team that wants to stay unnamed picks one that reveals nothing.",
  },
  "screen.install.choices.name-good": {
    en: "“{name}” can be a short name. Whether it is free in your account is checked later.",
  },
  "screen.install.choices.name-malformed": {
    en: "Use lowercase letters and digits, with single hyphens between words. No spaces or capitals.",
  },
  "screen.install.choices.name-over": { en: "That is too long. Use at most {most} characters." },
  "screen.install.choices.name-ending": {
    en: "Choose another ending. The installer uses this one to name a part of a team's Civicsmith.",
  },
  "screen.install.choices.name-needed": { en: "Type your team's short name first." },
  "screen.install.choices.places": { en: "Your team's places" },
  "screen.install.choices.places-label": { en: "The places whose rules apply" },
  "screen.install.choices.places-help": {
    en: "Each brings its deadlines, holidays, offices and records laws. You can change this later in Settings.",
  },
  "screen.install.choices.places-none": {
    en: "If your place isn't here, tick none. Everything else works, and your team enters due dates and offices itself.",
  },
  "screen.install.choices.places-copy": { en: "The places come with the copy, so none is asked for." },
  "screen.install.choices.kept": { en: "Where your team's record is kept" },
  "screen.install.choices.near": { en: "Near you: {region}" },
  "screen.install.choices.near-says": {
    en: "Cloudflare creates your record close to where you are now, so that it answers quickly. This is for speed, and no promise about where your team's work is kept. It can't be changed later.",
  },
  "screen.install.choices.near-unread": {
    en: "The installer couldn't tell where you are, so Cloudflare chooses the place. It can't be changed later.",
  },
  "screen.install.choices.region": { en: "Kept in one region only" },
  "screen.install.choices.region-says": {
    en: "If a law or an agreement says where your team's record must be kept, wait for it: a record can't be moved.",
  },
  "screen.install.choices.not-yet": { en: "Not yet available" },
  "screen.install.choices.chosen": { en: "Chosen" },
  "screen.install.choices.level": { en: "The size of your team" },
  "screen.install.choices.level-team": { en: "Team" },
  "screen.install.choices.level-institution": { en: "Institution" },
  "screen.install.choices.level-enterprise": { en: "Enterprise" },
  "screen.install.choices.ai": { en: "AI, if your team wants it" },
  "screen.install.choices.ai-label": { en: "AI providers' own programs" },
  "screen.install.choices.ai-help": {
    en: "Optional. A program lets a member use an AI by their own account at that provider. Each takes up to 2 GB in your team's account. An update can add one later.",
  },
  "screen.install.choices.ai-none": { en: "This release has none to offer." },
  "screen.install.choices.ai-not-offered": {
    en: "Not offered, because its provider gives it out only as a file: {name}.",
  },
  "screen.install.choices.copy": { en: "Are you putting a team's copy back?" },
  "screen.install.choices.copy-says": {
    en: "Only if your team already has a copy of its Civicsmith, saved as a file. The new one is then left empty, and you put the copy into it after you claim it.",
  },
  "screen.install.choices.copy-label": { en: "What will this Civicsmith begin with?" },
  "screen.install.choices.copy-no": { en: "A new record of our team's" },
  "screen.install.choices.copy-yes": { en: "Leave it empty, for our team's copy" },
  "screen.install.choices.go-on": { en: "Go on" },
  "screen.install.choices.go-on-means": { en: "Shows your short name once more. Nothing is created." },
  "screen.install.sure.heading": { en: "“{name}” is permanent" },
  "screen.install.sure.says": {
    en: "It will be in every address of your team's Civicsmith and beside every signature your members make. Nobody can ever change it, unless your team sets up its Civicsmith again from the start.",
    protected: true,
  },
  "screen.install.sure.address": { en: "Your address will begin like this:" },
  "screen.install.sure.yes": { en: "Use “{name}”" },
  "screen.install.sure.yes-means": { en: "Goes on to Cloudflare's permission. Nothing is created yet." },
  "screen.install.sure.no": { en: "Change it" },

  // C: the permission.
  "screen.install.allow.heading": { en: "Let this installer into your Cloudflare account" },
  "screen.install.allow.says": {
    en: "Next, Cloudflare's own page opens. Sign in there and press Allow. The installer never sees your Cloudflare password.",
  },
  "screen.install.allow.asks": { en: "What Cloudflare will ask you to allow" },
  "screen.install.allow.account": { en: "Seeing your accounts, to show them to you by name." },
  "screen.install.allow.programs": { en: "Putting the programs of your team's Civicsmith into the account." },
  "screen.install.allow.files": {
    en: "Making two places to store files: for documents, and for what your team publishes.",
  },
  "screen.install.allow.containers": {
    en: "Running the parts that scan files, show risky files safely and fetch web pages.",
  },
  "screen.install.allow.gateways": { en: "Setting up the way to AI so that no log keeps what your members ask." },
  "screen.install.allow.gateways-declined": {
    en: "You may decline this one. Your team then has no AI, and no web search by a key of its own.",
  },
  "screen.install.allow.logs": {
    en: "Reading the account's log settings, to see that no log records who opens which file.",
  },
  "screen.install.allow.logs-declined": {
    en: "You may decline this one. The installer then says that it couldn't tell.",
  },
  "screen.install.allow.never": {
    en: "It never asks for billing, a password, a key to your account or an account number. The permission lasts a short time, and the installer gives it back when it is done.",
  },
  "screen.install.allow.controls": { en: "Whoever can sign in to this account controls your team's Civicsmith" },
  "screen.install.allow.controls-says": {
    en: "They can read everything in it and lock everyone out, and no vote of your administrators can stop them. So use an account of the team's, and let at least two people you trust sign in to it. It is also the way back in if every administrator is locked out.",
    protected: true,
  },
  "screen.install.allow.go": { en: "Continue to Cloudflare" },
  "screen.install.allow.go-means": { en: "Opens Cloudflare's page in this tab. It sends you back here." },
  "screen.install.allow.declined": { en: "Permission was not given, so nothing was created. You can ask again." },
  "screen.install.allow.failed": {
    en: "The permission didn't arrive. That happens when it takes over 15 minutes, or when Cloudflare's page was opened in another browser. Nothing was created. Try again.",
  },
  "screen.install.allow.declined-begun": {
    en: "Permission was not given, so nothing more was done. What was already made stays in your account. You can ask again.",
  },
  "screen.install.allow.failed-begun": {
    en: "The permission didn't arrive. That happens when it takes over 15 minutes, or when Cloudflare's page was opened in another browser. What was already made stays in your account. Try again.",
  },
  "screen.install.allow.over": {
    en: "The installer has no permission now: each lasts only a short time. Cloudflare needs you to approve again.",
  },
  "screen.install.allow.ended": {
    en: "The permission has ended, as it does after a short time. Cloudflare needs you to approve again. Then the work goes on from where it was: nothing already done is done again.",
  },
  "screen.install.allow.again": {
    en: "The installer let go of its permission when it finished, so Cloudflare asks you again.",
  },

  // D: which account.
  "screen.install.accounts.heading": { en: "Choose your team's Cloudflare account" },
  "screen.install.accounts.says": {
    en: "Your sign-in reaches more than one account. Choose the one that belongs to your team. Choosing creates nothing.",
  },
  "screen.install.accounts.use": { en: "Use “{name}”" },
  "screen.install.accounts.use-means": { en: "Looks at this account. Nothing is created." },
  "screen.install.accounts.hidden": {
    en: "Cloudflare doesn't let you see into this account, so it can't be chosen.",
  },
  "screen.install.accounts.none": {
    en: "Cloudflare showed no account that this sign-in may use. Sign in with the account your team opened, and choose Allow again.",
  },
  "screen.install.accounts.other": { en: "Choose another account" },
  "screen.install.accounts.other-means": { en: "Shows your accounts again. Nothing you chose is lost." },
  "screen.install.accounts.looking": { en: "Looking at your Cloudflare account." },
  "screen.install.accounts.again": { en: "Look again" },
  "screen.install.accounts.again-means": { en: "Reads your accounts again. Nothing is created." },

  // E: the account holds a Civicsmith already.
  "screen.install.held.heading": { en: "This account already holds a Civicsmith" },
  "screen.install.held.says": { en: "Here is what is there. Looking at it changed nothing." },
  "screen.install.held.ask-first": {
    en: "If it is your team's, ask its administrators before you choose. They may be using it today.",
  },
  "screen.install.held.no-team": { en: "Its team has given no name." },
  "screen.install.held.team-unknown": { en: "Its team's name isn't known: it didn't tell." },
  "screen.install.held.release": { en: "Release {version}" },
  "screen.install.held.release-unknown": { en: "Which release it runs isn't known." },
  "screen.install.held.no-address": { en: "It has no address yet." },
  "screen.install.held.finished": { en: "Finished" },
  "screen.install.held.unfinished": { en: "Not finished" },
  "screen.install.held.go-on": { en: "Go on with “{name}”" },
  "screen.install.held.go-on-means": {
    en: "Finishes it by the choices it was begun with. Nothing already done is done again.",
  },
  "screen.install.held.begun-unread": {
    en: "Setting it up or removing it was begun, and by what choices can't be read. It can only be removed.",
  },
  "screen.install.held.begun-silent": {
    en: "By what choices it was begun couldn't be read just now. Look at the account again in a few minutes.",
  },
  "screen.install.held.updating": { en: "An update of it was begun and isn't finished." },
  "screen.install.held.update": { en: "Update “{name}”" },
  "screen.install.held.update-means": {
    en: "Opens the page of updates. An update keeps its records, members and settings.",
  },
  "screen.install.held.remove": { en: "See what removing “{name}” would delete" },
  "screen.install.held.remove-means": { en: "Lists all that would go. Nothing is deleted by looking." },
  "screen.install.held.none": { en: "This account holds no Civicsmith" },
  "screen.install.held.none-says": { en: "The installer looked, and found none in this account." },
  "screen.install.held.alongside": { en: "Install yours alongside" },
  "screen.install.held.alongside-says": {
    en: "For another team in the same account. Each has its own short name, address, members and record, and neither can read the other's. Whoever can sign in to the account controls both.",
  },
  "screen.install.held.alongside-means": { en: "Goes on to check the account. What is there stays as it is." },

  // F: check my account.
  "screen.install.check.heading": { en: "Check my account" },
  "screen.install.check.says": {
    en: "Before it installs anything, the installer looks whether your account is ready. Checking leaves nothing behind.",
  },
  "screen.install.check.in-account": { en: "In the account “{account}”, under the short name “{name}”." },
  "screen.install.check.press": { en: "Check my account" },
  "screen.install.check.press-means": { en: "Makes every check at once. Nothing is created that stays." },
  "screen.install.check.again": { en: "Check again" },
  "screen.install.check.all-ready": { en: "Every line is ready." },
  "screen.install.check.not-all": { en: "“Install now” opens when every line is ready." },
  "screen.install.check.ready": { en: "Ready" },
  "screen.install.check.not-ready": { en: "Not ready yet" },
  "screen.install.check.unknown": { en: "Couldn't tell" },
  "screen.install.check.unknown-says": { en: "Check again in a moment. This usually passes by itself." },
  "screen.install.check.open": { en: "Put it right at Cloudflare" },
  "screen.install.check.sign_in": { en: "Your permission" },
  "screen.install.check.sign_in-ready": { en: "It covers what is needed." },
  "screen.install.check.sign_in-not": { en: "One thing that is needed wasn't allowed:" },
  "screen.install.check.sign_in-ask": { en: "Ask Cloudflare again" },
  "screen.install.check.plan": { en: "Workers Paid" },
  "screen.install.check.plan-ready": { en: "The account is on Workers Paid." },
  "screen.install.check.plan-not": { en: "The account is on the free plan. Choose Workers Paid at Cloudflare." },
  "screen.install.check.payment": { en: "Storage and payment method" },
  "screen.install.check.payment-ready": { en: "R2, the storage, is on." },
  "screen.install.check.payment-not": {
    en: "R2, the storage, isn't turned on. Complete its checkout at Cloudflare; that needs a payment method.",
  },
  "screen.install.check.containers": { en: "Containers" },
  "screen.install.check.containers-ready": { en: "The account can run them." },
  "screen.install.check.containers-not": { en: "They come with Workers Paid. Choose that plan first." },
  "screen.install.check.room": { en: "Room in the account" },
  "screen.install.check.room-ready": { en: "There is room for your team's Civicsmith." },
  "screen.install.check.room-workers": {
    en: "The account has reached its limit of programs. Remove one you no longer use.",
  },
  "screen.install.check.room-classes": {
    en: "The account has reached a limit on what its programs may store. Remove a program you no longer use.",
  },
  "screen.install.check.room-schedules": {
    en: "The account has reached its limit of programs that run at set times. Remove one you no longer use.",
  },
  "screen.install.check.room-gateways": {
    en: "The account has reached its limit of AI gateways. Remove one you no longer use.",
  },
  "screen.install.check.name": { en: "The short name" },
  "screen.install.check.name-ready": { en: "It is free in this account." },
  "screen.install.check.name-not": { en: "It is taken in this account. Choose another." },
  "screen.install.check.name-taken": {
    en: "Something in the account already has a name that your team's Civicsmith needs. It is left as it is. Choose another short name. It is called:",
  },
  "screen.install.check.name-use": { en: "Use “{name}” instead" },
  "screen.install.check.name-use-means": { en: "Changes the short name and checks again. Nothing is created." },
  "screen.install.check.name-change": { en: "Choose another short name" },
  "screen.install.check.address": { en: "The account's name in web addresses" },
  "screen.install.check.address-ready": { en: "It has one." },
  "screen.install.check.address-not": {
    en: "It has none yet. Every program in the account has this name in its address, your team's Civicsmith too.",
  },
  "screen.install.check.address-label": { en: "The account's name in addresses" },
  "screen.install.check.address-help": {
    en: "Lowercase letters, digits and hyphens. It must be one that nobody else at Cloudflare has.",
  },
  "screen.install.check.address-warns": {
    en: "Treat it as permanent. It is the whole account's: changing it later breaks every link already given out.",
    protected: true,
  },
  "screen.install.check.address-use": { en: "Use this name" },
  "screen.install.check.address-use-means": { en: "Gives the account this name in addresses, and checks again." },
  "screen.install.check.address-refused": {
    en: "Cloudflare didn't give that name: somebody else has it, or it isn't allowed. Try another. Nothing was changed.",
  },
  "screen.install.check.parts": { en: "Every part of the release" },
  "screen.install.check.parts-ready": { en: "All of it is here, signed by Civicsmith and unaltered." },
  "screen.install.check.parts-not": { en: "This part can't be had, so nothing is begun. Check again later:" },
  "screen.install.check.held": { en: "What your team's Civicsmith holds" },
  "screen.install.check.held-ready": { en: "Its settings can be read, and stay as they are." },
  "screen.install.check.held-not": { en: "Its settings can't be read, so it isn't touched." },
  "screen.install.check.alone": { en: "Nobody else is installing" },
  "screen.install.check.alone-ready": { en: "Nobody else is installing in this account." },
  "screen.install.check.alone-not": {
    en: "Somebody else is installing in this account, or stopped less than ten minutes ago. Check again after that.",
  },
  "screen.install.check.foreign": {
    en: "A program in the account has a name that the installer needs for itself while it works. Ask whoever looks after the account whether it may go. It is called:",
  },
  "screen.install.check.left": {
    en: "The installer tried something and couldn't take it away again. You may delete it at Cloudflare. It is called: {name}",
  },
  "screen.install.check.strange": {
    en: "The account also holds these, whose names begin like yours. They aren't part of this and are left as they are:",
  },
  "screen.install.check.costs": { en: "What it costs, by Cloudflare's own prices" },
  "screen.install.check.cost-paid_plan": { en: "The plan, Workers Paid: ${dollars} a month." },
  "screen.install.check.cost-record": { en: "Your team's record: by use." },
  "screen.install.check.cost-files": { en: "Documents and evidence: by how much you store." },
  "screen.install.check.cost-containers": { en: "Scanning files, showing them safely and fetching web pages: by use." },
  "screen.install.check.cost-images": { en: "AI providers' programs: by use, for up to {gigabytes} GB." },
  "screen.install.check.cost-price": { en: "Cloudflare's price" },
  "screen.install.check.cost-included": {
    en: "The plan includes an amount of each. A small team often pays little beyond the plan, but nobody can say beforehand.",
  },
  "screen.install.check.without": { en: "What this Civicsmith will be without" },
  "screen.install.check.install": { en: "Install now" },
  "screen.install.check.install-means": {
    en: "Puts your team's Civicsmith into your Cloudflare account. It takes some minutes, and can be stopped and gone on with.",
  },

  // What a part is, and what is missing without it.
  "screen.install.part.main": { en: "The main program" },
  "screen.install.part.store": { en: "The record" },
  "screen.install.part.interface": { en: "The pages your members see" },
  "screen.install.part.agent": { en: "The AI assistant" },
  "screen.install.part.ai-tester": { en: "Trying out an AI" },
  "screen.install.part.archive-worker": { en: "Making and opening archives" },
  "screen.install.part.browser": { en: "Fetching web pages" },
  "screen.install.part.file-scanner": { en: "The file scanner" },
  "screen.install.part.keyholder": { en: "Keeping AI keys safe" },
  "screen.install.part.ocr-worker": { en: "Reading scanned pages" },
  "screen.install.part.pdf-worker": { en: "Reading PDF files" },
  "screen.install.part.sheet-worker": { en: "Reading spreadsheets" },
  "screen.install.lacks.agent": { en: "Your members can't ask the assistant anything." },
  "screen.install.lacks.ai-tester": { en: "Your team can't try out an AI before it uses it." },
  "screen.install.lacks.archive-worker": { en: "Your team can't open archives or save large ones." },
  "screen.install.lacks.browser": {
    en: "Your team can't capture web pages by their address. Members can still add files.",
  },
  "screen.install.lacks.file-scanner": { en: "Files are kept and marked as not scanned." },
  "screen.install.lacks.keyholder": { en: "Your team can't connect an AI by a key or an account." },
  "screen.install.lacks.ocr-worker": { en: "Words in scanned pages can't be read or searched." },
  "screen.install.lacks.pdf-worker": { en: "Words in PDF files can't be read or searched." },
  "screen.install.lacks.sheet-worker": { en: "Tables in spreadsheets can't be read or searched. The files are kept." },
  "screen.install.why.not_called_yet": { en: "This release doesn't use it yet." },
  "screen.install.why.declined": { en: "You declined the permission it needs." },
  "screen.install.why.image": { en: "It couldn't be built in your account, or didn't start." },
  "screen.install.why.refused": { en: "Cloudflare refused it." },
  "screen.install.unbound.network": {
    en: "A security scanner that only your organization's own computers can reach can't be connected yet.",
  },
  "screen.install.unbound.key_store": {
    en: "Your team can't store an AI key in its Civicsmith yet.",
  },
  "screen.install.unbound.declined": {
    en: "No AI, and no web search by a key, since you declined leave for the way to AI. An update can add it.",
  },

  // G: the work.
  "screen.install.work.heading": { en: "Setting up your team's Civicsmith" },
  "screen.install.work.says": {
    en: "In the account “{account}”. This takes some minutes. Leave this page open.",
  },
  "screen.install.work.resumed": { en: "Continuing where it stopped. Nothing already done is done again." },
  "screen.install.work.check": { en: "Check the account and the release" },
  "screen.install.work.file_stores": { en: "Make the storage for documents and evidence" },
  "screen.install.work.gateways": { en: "Set up the way to AI, with no log" },
  "screen.install.work.main_first": { en: "Put the main program in place" },
  "screen.install.work.image": { en: "Build what some parts run in" },
  "screen.install.work.member": { en: "Put the other parts in place" },
  "screen.install.work.main_bound": { en: "Join the parts together" },
  "screen.install.work.address": { en: "Open its address" },
  "screen.install.work.serving": { en: "Ask every part whether it runs this release" },
  "screen.install.work.logging": { en: "Look whether a log records who opens which file" },
  "screen.install.work.hand_over": { en: "Hand it over to you" },
  "screen.install.work.done": { en: "Done" },
  "screen.install.work.already": { en: "Already done" },
  "screen.install.work.now": { en: "Working" },
  "screen.install.work.ahead": { en: "Waiting" },
  "screen.install.work.left-out": { en: "Left out" },
  "screen.install.work.waited": { en: "For {minutes} min so far, and up to {most} min." },
  "screen.install.work.slow": { en: "The installer isn't answering just now. Trying again." },
  "screen.install.work.elsewhere": {
    en: "Another tab or window of this browser is doing this work. Go on there, or close it and go on here.",
  },
  "screen.install.work.old-browser": {
    en: "This browser is too old to do this safely. Update it, or open this page in another one.",
  },

  // A stop, by its code: what stopped, and what to do.
  "screen.install.stop.heading": { en: "It stopped" },
  "screen.install.stop.made": {
    en: "What was already made stays in your account. It is used when you go on, and nothing is made twice.",
  },
  "screen.install.stop.maker": {
    en: "To build parts in your account, the installer puts up a program of its own there. It may be there now. It goes when you go on, or when a Civicsmith in the account is updated or removed. It is called: {name}",
  },
  "screen.install.stop.go-on": { en: "Go on" },
  "screen.install.stop.go-on-means": { en: "Tries again from where it stopped." },
  "screen.install.stop.check": { en: "Look at the check again" },
  "screen.install.stop.choices": { en: "Look at my choices" },
  "screen.install.stop.release_refused": {
    en: "This installer holds a release that it can't confirm is Civicsmith's own. Come back later.",
  },
  "screen.install.stop.file_absent": { en: "A part of the release couldn't be found. Come back later." },
  "screen.install.stop.file_altered": {
    en: "A part of the release isn't as Civicsmith signed it, so it isn't used. Come back later.",
  },
  "screen.install.stop.account_unready": { en: "Your account isn't ready any more. The check says what is missing." },
  "screen.install.stop.version_other": {
    en: "This installer holds another release than the one you chose. Choose again in your Civicsmith, under Settings, Updates.",
  },
  "screen.install.stop.version_older": {
    en: "Your team's Civicsmith runs a newer release than this installer holds, so it was left as it is.",
  },
  "screen.install.stop.plan_other": {
    en: "A Civicsmith with this short name was begun with other choices. Look at your account again, and go on with it there.",
  },
  "screen.install.stop.name_taken": {
    en: "The short name is taken in this account, by a Civicsmith that somebody has claimed or by something else. It was left as it is.",
  },
  "screen.install.stop.no_such_copy": { en: "There is no Civicsmith of this short name in the account any more." },
  "screen.install.stop.address_name_refused": { en: "Cloudflare didn't give the account that name in addresses." },
  "screen.install.stop.other_install_runs": {
    en: "Somebody else is installing in this account, or stopped a short while ago. You can go on in {minutes} min.",
  },
  "screen.install.stop.held_unreadable": {
    en: "The settings of what is there can't be read, so it was left as it is. Try again in a few minutes.",
  },
  "screen.install.stop.cloudflare_away": { en: "Cloudflare didn't answer for a while. Go on in a few minutes." },
  "screen.install.stop.cloudflare_refused": { en: "Cloudflare refused something the installer asked for." },
  "screen.install.stop.read_back_differs": {
    en: "What Cloudflare holds isn't what the installer put there. Go on, and it is put there again. It is about:",
  },
  "screen.install.stop.parts_lag": {
    en: "Not every part runs this release yet. That can take a while at Cloudflare. Go on in a few minutes. Still waited for:",
  },
  "screen.install.stop.name_not_typed": { en: "What you typed isn't its short name. Nothing was deleted by this." },
  "screen.install.stop.still_there": { en: "Cloudflare would not remove this:" },

  // H: it is ready.
  "screen.install.done.heading": { en: "Your team's Civicsmith is ready" },
  "screen.install.done.says": { en: "One step is left: you become its first administrator." },
  "screen.install.done.title-part": { en: "Not complete yet" },
  "screen.install.done.says-part": {
    en: "Your team's Civicsmith runs, but some of its parts are missing. You can use it as it is, or try those again.",
  },
  "screen.install.done.checked": { en: "What was checked" },
  "screen.install.done.parts": { en: "Every part that was installed runs release {version}" },
  "screen.install.done.log-none": { en: "No log in the account records who opens which file" },
  "screen.install.done.log-records_readers": {
    en: "A log in the account records who opens which file. Whoever can sign in to the account can read it. Remove it at Cloudflare, under Analytics & Logs, Logpush.",
    protected: true,
  },
  "screen.install.done.log-undetermined": {
    en: "Whether a log in the account records who opens which file couldn't be told. Look at Cloudflare, under Analytics & Logs, Logpush.",
    protected: true,
  },
  "screen.install.done.passed": { en: "Passed" },
  "screen.install.done.look": { en: "Look at this" },
  "screen.install.done.missing": { en: "What it is without" },
  "screen.install.done.ai-missing": { en: "The AI program “{name}” couldn't be built." },
  "screen.install.done.again": { en: "Try those again" },
  "screen.install.done.again-means": {
    en: "Asks Cloudflare for the permission again and tries only what is missing.",
  },
  "screen.install.done.again-password": {
    en: "Until somebody has claimed your team's Civicsmith, trying again makes a new one-time password, and this one stops working.",
  },
  "screen.install.done.password": { en: "Your one-time password: save it now" },
  "screen.install.done.password-says": {
    en: "It is shown once, here. With it you become the first administrator, and then it is spent. Whoever has it before that can take your place, so show it to nobody. Save it somewhere safe, such as a password manager.",
    protected: true,
  },
  "screen.install.done.claimed": {
    en: "Somebody has already claimed your team's Civicsmith, so there is no one-time password to show.",
  },
  "screen.install.done.address": { en: "Your team's address" },
  "screen.install.done.address-says": { en: "You and your members open your team's Civicsmith here. Bookmark it." },
  "screen.install.done.probe": { en: "A key for a monitoring service (most teams never need it)" },
  "screen.install.done.probe-says": {
    en: "With it, a service can ask which release each part runs, and whether your team's Civicsmith was claimed, and nothing else. It is shown once.",
  },
  "screen.install.done.left": {
    en: "To build parts in your account, the installer put up a program of its own there, and Cloudflare refused to remove it. You may delete it at Cloudflare. It is called: {name}",
  },
  "screen.install.done.go": { en: "Continue to your team's Civicsmith" },
  "screen.install.done.go-means": { en: "Opens it, with the one-time password already filled in." },
  "screen.install.done.go-claimed-means": { en: "Opens it, where you sign in." },
  "screen.install.done.given-back": {
    en: "The installer has let go of its permission and keeps nothing of your team's.",
  },
  "screen.install.was.heading": { en: "Your team's Civicsmith was set up" },
  "screen.install.was.says": { en: "The one-time password was shown once, and isn't kept anywhere." },
  "screen.install.was.open": { en: "Open your team's Civicsmith" },
  "screen.install.was.lost": { en: "I don't have the one-time password" },
  "screen.install.was.lost-means": {
    en: "Asks Cloudflare for the permission again and makes a new password, as long as nobody has claimed your team's Civicsmith.",
  },
  "screen.install.was.other": { en: "Set up another one" },

  // Removing a Civicsmith: what goes, what stays, each thing as it goes, and the end.
  "screen.install.remove.heading": { en: "Remove “{name}”?" },
  "screen.install.remove.says": { en: "Read what would be deleted, for good. Reading it deletes nothing." },
  "screen.install.remove.begun": {
    en: "A removal of this was begun and not finished. What is gone is gone for good. Here is what is still there.",
  },
  "screen.install.remove.goes": { en: "What would be deleted, for good" },
  "screen.install.remove.record": { en: "Everything in its record" },
  "screen.install.remove.record-says": {
    en: "Every project, question, note, finding and case, the settings, and every member's account and sign-in, the administrators' too.",
    protected: true,
  },
  "screen.install.remove.captured": { en: "The documents and evidence its members collected" },
  "screen.install.remove.published": { en: "The files of what the team published" },
  "screen.install.remove.files": { en: "Files in there: {count}." },
  "screen.install.remove.files-least": { en: "Files in there: at least {count}. The installer stopped counting." },
  "screen.install.remove.files-unknown": { en: "How many files are in there couldn't be told." },
  "screen.install.remove.address": { en: "Its address, which stops answering" },
  "screen.install.remove.address-says": { en: "Links to it and to what the team published there stop working." },
  "screen.install.remove.programs": { en: "Its programs" },
  "screen.install.remove.programs-note": {
    en: "If its setup wasn't finished, the installer's own note of how far it was goes too.",
  },
  "screen.install.remove.containers": { en: "The containers that some of its programs run in" },
  "screen.install.remove.gateways": { en: "Its AI gateways" },
  "screen.install.remove.images": { en: "What was built in the account for its containers" },
  "screen.install.remove.stays": { en: "What stays" },
  "screen.install.remove.stays-gateways": { en: "Its AI gateways" },
  "screen.install.remove.stays-gateways-says": {
    en: "You declined leave for the way to AI, so the installer can't delete them. You can, at Cloudflare, under AI, AI Gateway.",
  },
  "screen.install.remove.stays-providers": { en: "AI providers that the account was told of" },
  "screen.install.remove.stays-providers-says": {
    en: "They belong to the whole account, and another Civicsmith in it may use them.",
  },
  "screen.install.remove.stays-unlooked": {
    en: "You declined leave for the way to AI, so the installer didn't look whether the account was told of AI providers. If it was, they stay.",
  },
  "screen.install.remove.stays-unseen": {
    en: "The installer saw no AI gateway of its. If you declined leave for the way to AI, it didn't look for AI providers that the account was told of, and they stay.",
  },
  "screen.install.remove.stays-containers": {
    en: "The account isn't on Workers Paid any more, so the installer can't see containers, or what was built for them. If this Civicsmith had any, they may still be there.",
  },
  "screen.install.remove.stays-strange": { en: "Things whose names begin like its own" },
  "screen.install.remove.stays-strange-says": {
    en: "The installer can't tell whose they are, so it leaves them as they are.",
  },
  "screen.install.remove.stays-keys": {
    en: "AI keys that the team pasted, if it did, stay in the account's Secrets Store at Cloudflare. The installer doesn't look there.",
  },
  "screen.install.remove.stays-account": {
    en: "The Cloudflare account and its plan stay. Cloudflare goes on charging for the plan until you cancel it there.",
  },
  "screen.install.remove.stays-copies": {
    en: "Copies that other people have of what the team published aren't touched.",
  },
  "screen.install.remove.confirm": { en: "Before you delete it" },
  "screen.install.remove.export": {
    en: "The installer keeps no copy. If anything should be kept, its administrators export it first, in its Settings, before you go on.",
    protected: true,
  },
  "screen.install.remove.no-way-back": {
    en: "As soon as you begin, the address that Cloudflare gives it is closed, and it can only be removed from then on, even if the removal stops before anything is deleted. An address of your team's own answers until the end.",
    protected: true,
  },
  "screen.install.remove.type": { en: "To confirm, type its short name" },
  "screen.install.remove.type-help": {
    en: "Its short name is {name}. Typing it makes sure that the right Civicsmith is removed.",
  },
  "screen.install.remove.go": { en: "Delete it for good" },
  "screen.install.remove.go-means": {
    en: "Closes it and deletes all that is listed under “What would be deleted, for good”. Nobody can undo this.",
    protected: true,
  },
  "screen.install.remove.back-means": { en: "Goes back to what the account holds. Nothing is deleted." },
  "screen.install.remove.elsewhere": {
    en: "Another tab or window of this browser is installing, updating or deleting just now. Nothing was deleted by this. Try again when that one is done.",
  },
  "screen.install.remove.going": { en: "Deleting “{name}”" },
  "screen.install.remove.going-says": {
    en: "Leave this page open. Files go a few hundred at a time, so many files take a while.",
  },
  "screen.install.remove.is-gone": { en: "Deleted" },
  "screen.install.remove.is-left": { en: "Still there" },
  "screen.install.remove.slow": { en: "No answer just now. Trying again." },
  "screen.install.remove.stop-made": {
    en: "Whatever was deleted before this is gone for good. Look again to see what is still there.",
  },
  "screen.install.remove.stop-nothing": { en: "Nothing was deleted by this." },
  "screen.install.remove.again": { en: "See what is still there" },
  "screen.install.remove.again-means": { en: "Reads it again. Reading deletes nothing." },
  "screen.install.remove.account": { en: "Look at the account" },
  "screen.install.remove.allow": {
    en: "For a removal Cloudflare asks for the same permission. Nothing is deleted before you have read what goes and typed the short name.",
  },
  "screen.install.remove.declined": { en: "Permission was not given, so nothing more was deleted. You can ask again." },
  "screen.install.remove.failed": {
    en: "The permission didn't arrive. That happens when it takes over 15 minutes, or when Cloudflare's page was opened in another browser. Nothing more was deleted. Try again.",
  },
  "screen.install.remove.ended": {
    en: "The permission has ended, as it does after a short time. What was deleted is gone for good. Once you approve again you see what is still there, and nothing more goes before you type the short name again.",
  },
  "screen.install.removed.heading": { en: "“{name}” is removed" },
  "screen.install.removed.says": {
    en: "At the end the installer looked again. Of what it may delete, it found nothing more in the account that it can tell was part of it.",
  },
  "screen.install.removed.no-list": {
    en: "What was deleted and what stays was listed as it ended, and isn't kept anywhere. To see what is left of it, look at Cloudflare for names that begin with its short name.",
  },
  "screen.install.removed.gone": { en: "What was deleted" },
  "screen.install.removed.earlier": {
    en: "If a removal of it was begun before, what went then isn't in this list.",
  },
  "screen.install.removed.unseen": { en: "What the installer didn't see go" },
  "screen.install.removed.unseen-says": {
    en: "These were to be deleted, and no answer said that they were: one may have been lost on the way. Look for them at Cloudflare:",
  },
  "screen.install.removed.install": { en: "Set up a new Civicsmith" },
  "screen.install.removed.install-means": {
    en: "Goes on to your choices, or to the check where you have made them. Nothing is created yet.",
  },

  // Updating.
  "screen.install.update.heading": { en: "Update your team's Civicsmith" },
  "screen.install.update.purpose": { en: "Puts a newer release in place of the one that your team's Civicsmith runs." },
  "screen.install.update.says": {
    en: "For whoever holds your team's Cloudflare account. An update changes Civicsmith's own programs, and leaves records, members and settings alone.",
  },
  "screen.install.update.release": { en: "This update: release {version}" },
  "screen.install.update.chosen": {
    en: "The release named by the link you opened. Your Civicsmith's Settings, Updates gives such a link for the release that an administrator chose. This page installs that release and no other.",
  },
  "screen.install.update.not-chosen": {
    en: "This is the release that the installer holds. Go on only if an administrator chose it in your Civicsmith, under Settings, Updates, or if it is the one that already runs there.",
  },
  "screen.install.update.holds": { en: "This installer holds release {version}." },
  "screen.install.update.name": { en: "Which Civicsmith, by its short name" },
  "screen.install.update.ai-help": {
    en: "Optional. Those it already has stay, whether you tick them here or not. Tick one to add it. Each takes up to 2 GB in your team's account.",
  },
  "screen.install.update.runs-on": {
    en: "If a step stops, this page says which release your team's Civicsmith then runs, as far as the installer can tell, and you can go on from there.",
  },
  "screen.install.update.go": { en: "That is so: go on" },
  "screen.install.update.go-means": {
    en: "Asks Cloudflare for the permission, if the installer has none. Nothing is changed yet.",
  },
  "screen.install.update.which": { en: "Which Civicsmith do you want to update?" },
  "screen.install.update.which-says": { en: "Choose the one of your team. Choosing changes nothing." },
  "screen.install.update.which-use": { en: "Update “{name}”" },
  "screen.install.update.which-use-means": { en: "Goes on to check the account. Nothing is changed yet." },
  "screen.install.update.none": {
    en: "The accounts that this sign-in shows hold no Civicsmith. Sign in at Cloudflare with the account of your team.",
  },
  "screen.install.update.none-named": {
    en: "The accounts that this sign-in shows hold no Civicsmith of this short name. Sign in at Cloudflare with the account of your team. The short name is:",
  },
  "screen.install.update.hidden": {
    en: "Cloudflare doesn't let you see into this account, so the installer can't tell what it holds.",
  },
  "screen.install.update.from": { en: "It runs release {before}. This update brings release {version}." },
  "screen.install.update.from-unknown": {
    en: "Which release it runs isn't known. This update brings release {version}.",
  },
  "screen.install.update.name-ready": { en: "Your team's Civicsmith is there." },
  "screen.install.update.name-not": {
    en: "There is no Civicsmith of this short name that can be updated: its setup or a removal may have stopped halfway. Look at what the account holds.",
  },
  "screen.install.update.name-taken": {
    en: "Something in the account has a name that this release needs, and isn't known to be part of your team's Civicsmith. It is left as it is. Ask whoever looks after the account whether it may go. It is called:",
  },
  "screen.install.update.not-all": { en: "“Update now” opens when every line is ready." },
  "screen.install.update.install": { en: "Update now" },
  "screen.install.update.install-means": { en: "Puts this release in place of the one that runs, step by step." },
  "screen.install.update.work": { en: "Updating your team's Civicsmith" },
  "screen.install.update.hand_over": { en: "Finish the update" },
  "screen.install.update.runs-as-it-did": { en: "Your team's Civicsmith runs as it did before." },
  "screen.install.update.runs-old": { en: "Your team's Civicsmith still runs release {version}, as before." },
  "screen.install.update.runs-new": {
    en: "The main program of your team's Civicsmith is of release {version} already. Some of its other parts may not be yet. Go on to finish.",
  },
  "screen.install.update.runs-unknown": {
    en: "Which release your team's Civicsmith runs just now can't be told from here. Go on, and the installer looks.",
  },
  "screen.install.update.open": { en: "Look at what the account holds" },
  "screen.install.update.open-means": {
    en: "Opens the installer's first page, where you can see it, go on with it, or remove it.",
  },
  "screen.install.update.done": { en: "Your team's Civicsmith is updated" },
  "screen.install.update.was": { en: "Your team's Civicsmith was updated" },
  "screen.install.update.done-says": { en: "It runs release {version}. It ran release {before}." },
  "screen.install.update.done-says-new": { en: "It runs release {version}. Which one it ran before isn't known." },
  "screen.install.update.kept": {
    en: "An update doesn't touch its records, members or settings, nor any password or key of theirs.",
  },
  "screen.install.update.owes": {
    en: "Your team's Civicsmith hasn't recorded yet which team makes its record. Until an administrator does that in it, it can sign no case and no complete copy. An update never does it for you.",
  },
  "screen.install.update.owes-name": { en: "A suggestion, and no more, is the short name it was installed by:" },
  "screen.install.update.owes-unknown": {
    en: "Whether an administrator still has to record which team makes its record couldn't be told.",
  },

  // The regions a record can be near.
  "screen.install.region.wnam": { en: "western North America" },
  "screen.install.region.enam": { en: "eastern North America" },
  "screen.install.region.sam": { en: "South America" },
  "screen.install.region.weur": { en: "western Europe" },
  "screen.install.region.eeur": { en: "eastern Europe" },
  "screen.install.region.apac": { en: "Asia and the Pacific" },
  "screen.install.region.apac-ne": { en: "northeast Asia" },
  "screen.install.region.apac-se": { en: "southeast Asia" },
  "screen.install.region.oc": { en: "Oceania" },
  "screen.install.region.afr": { en: "Africa" },
  "screen.install.region.me": { en: "the Middle East" },
} as const satisfies Record<string, ScreenWord> & {
  readonly [K in keyof typeof ACTION_SCREEN_WORDS | keyof typeof OUTSIDE_SCREEN_WORDS]?: never;
};
