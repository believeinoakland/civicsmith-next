// The contract of `ui/shell`: what every screen of Civicsmith is made with and drawn by. A screen package declares its
// screens here in one form (what each reads, what it draws, where it stands) and builds them of the parts below; the
// shell does everything they share: the frame, the addresses, who is signed in, asking the program, the four beats of
// an act, refusals, and the explanations of marks. It runs in the member's browser and keeps nothing of the record.
//
// A view is data until the shell draws it. It is made only by the functions here, and none of them takes a sentence as
// plain text, so a screen cannot write one of its own: it says a word of `edge/words` by its key, or shows what people
// wrote as theirs.

import type { Said, WordKey } from "@civicsmith/edge-words";
import type { MemberFacts } from "@civicsmith/kernel-authority";
import type { Branded, GradeLetter, JsonValue } from "@civicsmith/kernel-grammar";
import type { MembersPage } from "@civicsmith/kernel-members";
import type { ItemClass } from "@civicsmith/kernel-notice";
import type { ActNeeds, Answer, Nature, Op, OpDescription, OutsideBound, RefusalFact } from "@civicsmith/kernel-ops";
import type { ExpungeGround } from "@civicsmith/kernel-store";
import type { IconName } from "@civicsmith/ui-assets";
import type { AskedSays, AskedShown } from "@civicsmith/ui-feed";
import {
  HANDED as HANDEDImpl,
  handedAddress as handedAddressImpl,
  readReviewSecret as readReviewSecretImpl,
  refuseClashes as refuseClashesImpl,
  reviewSecret as reviewSecretImpl,
  screenAddress as screenAddressImpl,
} from "./src/address.ts";
import {
  askAsked as askAskedImpl,
  askedHere as askedHereImpl,
  NOTHING_ASKED as NOTHING_ASKEDImpl,
  openAssistant as openAssistantImpl,
} from "./src/asked-work.ts";
import { placeRows as placeRowsImpl } from "./src/frame.ts";
import { setAside as setAsideImpl } from "./src/kit/aside.ts";
import {
  act as actImpl,
  field as fieldImpl,
  form as formImpl,
  handOver as handOverImpl,
  press as pressImpl,
  rows as rowsImpl,
  searchBox as searchBoxImpl,
  table as tableImpl,
  tabs as tabsImpl,
  toKeep as toKeepImpl,
} from "./src/kit/forms.ts";
import {
  activity as activityImpl,
  area as areaImpl,
  cannotWait as cannotWaitImpl,
  days as daysImpl,
  hourGrid as hourGridImpl,
  machineWork as machineWorkImpl,
  message as messageImpl,
  meter as meterImpl,
  nextSteps as nextStepsImpl,
  people as peopleImpl,
  ranked as rankedImpl,
  reading as readingImpl,
  storyInBrief as storyInBriefImpl,
  strip as stripImpl,
} from "./src/kit/glance.ts";
import { graph as graphImpl } from "./src/kit/graph.ts";
import {
  article as articleImpl,
  checked as checkedImpl,
  docked as dockedImpl,
  door as doorImpl,
  facts as factsImpl,
  fold as foldImpl,
  heading as headingImpl,
  layout as layoutImpl,
  linkBeside as linkBesideImpl,
  link as linkImpl,
  list as listImpl,
  lit as litImpl,
  paragraph as paragraphImpl,
  part as partImpl,
  picture as pictureImpl,
  quiet as quietImpl,
  row as rowImpl,
  sealedPage as sealedPageImpl,
  section as sectionImpl,
  strong as strongImpl,
  subsection as subsectionImpl,
  teamHead as teamHeadImpl,
  thing as thingImpl,
  walked as walkedImpl,
  withIcon as withIconImpl,
} from "./src/kit/layout.ts";
import {
  changed as changedImpl,
  due as dueImpl,
  expunged as expungedImpl,
  gap as gapImpl,
  grade as gradeImpl,
  hint as hintImpl,
  hunch as hunchImpl,
  itemClass as itemClassImpl,
  ladder as ladderImpl,
  level as levelImpl,
  madeBy as madeByImpl,
  origin as originImpl,
  outward as outwardImpl,
  recreated as recreatedImpl,
  removedSaid as removedSaidImpl,
  strength as strengthImpl,
  tag as tagImpl,
  tension as tensionImpl,
  undetermined as undeterminedImpl,
  whereItStands as whereItStandsImpl,
} from "./src/kit/marks.ts";
import { compared as comparedImpl, pageText as pageTextImpl } from "./src/kit/reading.ts";
import {
  empty as emptyImpl,
  loading as loadingImpl,
  refusal as refusalImpl,
  state as stateImpl,
  turnedAway as turnedAwayImpl,
  wait as waitImpl,
} from "./src/kit/states.ts";
import {
  bigNumber as bigNumberImpl,
  event as eventImpl,
  lanes as lanesImpl,
  sideBySide as sideBySideImpl,
  steps as stepsImpl,
} from "./src/kit/story.ts";
import {
  age as ageImpl,
  called as calledImpl,
  day as dayImpl,
  explained as explainedImpl,
  figure as figureImpl,
  forWidth as forWidthImpl,
  foundIn as foundInImpl,
  identifier as identifierImpl,
  moment as momentImpl,
  said as saidImpl,
  together as togetherImpl,
  written as writtenImpl,
} from "./src/kit/words.ts";
import { actsIn as actsInImpl, keysIn as keysInImpl } from "./src/look-into.ts";
import { pageHtml as pageHtmlImpl } from "./src/page.ts";
import {
  dataAt as dataAtImpl,
  each as eachImpl,
  fileAddress as fileAddressImpl,
  look as lookImpl,
  misnamed as misnamedImpl,
  needs as needsImpl,
  opRef as opRefImpl,
  refreshed as refreshedImpl,
  taken as takenImpl,
} from "./src/reach.ts";
import { defineScreen as defineScreenImpl } from "./src/screen.ts";
import { startInterface as startInterfaceImpl } from "./src/start.ts";

// ---- a view, and what it says ----

/** Something drawn: made only by the functions of this contract, and drawn only by the shell. */
export type View = Branded<object, "View">;
/** What stands inside a view: one, several in order, or nothing. */
export type ViewPart = View | readonly ViewPart[] | null;

/** A word of Civicsmith's own, by its key, with its values where it takes any. */
// canon:tb0cph — Every sentence a screen draws is read by key from the word list, and a screen's count of unkeyed sentences may only fall
export type Phrase = WordKey | Said;

/** Says a word, in the member's language, and in English where that has none. */
// canon:xydv97 — Each member chooses their language; a missing translation falls back to English word by word, never blank
export const said: (word: Phrase) => View = saidImpl;
/** Shows words people wrote (a question, a note, a passage quoted), in the serif that says so. */
// canon:sbqqjh — A serif for words people wrote, a sans for Civicsmith's words, a monospaced face only for identifiers a machine checks
export const written: (text: string) => View = writtenImpl;
/** Shows why or how, as somebody or an AI wrote it, between quotation marks where `quoted`; and where no words are there,
 *  one sentence, the same wherever and for whatever cause: none were given, or these aren't shown to this member. So it
 *  never tells that something is hidden, and no screen words it otherwise. Every reason or other free words of what was
 *  proposed go through it, taken up or not. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const explained: (words: string | null, as?: "quoted") => View = explainedImpl;
/** Shows words people wrote with what was looked for in them marked, each by where it begins and ends among the
 *  characters. */
export const foundIn: (text: string, marked: readonly { readonly from: number; readonly to: number }[]) => View =
  foundInImpl;
/** Shows a name as the record has it (a member's handle, an office, a place, a file), in the face around it. */
// canon:zyv5at — Other members are named by their handle, as the record shows them
export const called: (text: string) => View = calledImpl;
/** Shows an identifier a machine checks: a fingerprint, a short name, a receipt number, an address. */
export const identifier: (text: string) => View = identifierImpl;
/** Shows a number, as the member's language writes it. */
export const figure: (value: number) => View = figureImpl;
/** Shows a local day, `YYYY-MM-DD`, written out; or, where no more than that is known, a month, `YYYY-MM`, or a year,
 *  `YYYY`. */
export const day: (value: string) => View = dayImpl;
/** Shows an instant, by its day and time in the team's zone; in UTC, and said so, while the team has stated none. */
export const moment: (at: string) => View = momentImpl;
/** Shows how long ago an instant was, for what waits, by the days of the team's zone, or of UTC while the team has stated
 *  none: that it came in today, "1 day old" for one that came in yesterday, "3 days old". */
// canon:1zj258 — Captures still held are listed per member and per project, each with its age, and never notified
export const age: (at: string) => View = ageImpl;
/** Joins several into one. */
export const together: (...given: readonly ViewPart[]) => View = togetherImpl;
/** Takes what is drawn on a wide screen and on a phone, and draws the one that fits. */
export const forWidth: (wide: View, phone: View) => View = forWidthImpl;

// ---- layout ----

/** An arrangement of the design: `acts`, buttons beside each other; `areas`, blocks side by side, each an `area`; `beside`,
 *  a wide part and a narrow one next to it, given as two `stack`s or a `stack` and a `panel`; `box`, a surface with room
 *  around what stands on it, one thing under another; `cards` and one `card`; `explain`, a few words on how to read what
 *  follows; `columns`, two side by side; `doors`, ways to start, each a `link` drawn as a door; `links`, the ways on from a
 *  screen, a line for each, its icon first; `note`, a quiet line; `onscreen`, what is about the page and isn't printed;
 *  `panel`, a sheet of its own for what somebody fills in beside something else; `outside`, addresses beyond the team's record, one under another, each a `stack` of its name,
 *  the address and what is known of it; `pagebar`, which page of a document is shown, in `strong` words, with the ways to
 *  the others and to its file; `parts`, the numbered parts of a long task; `passage`, words quoted from a document; `sheet`, a
 *  surface that rows alone lie on; `small`, a line of small print; `stack`, parts one under another; `tiles`; `top`, a link at the
 *  right above a page's head; `usage`, a table with its `days` and `meter` beside it; `versions`, an `event` under
 *  another; and `welcome`. */
export type LayoutName =
  | "acts"
  | "areas"
  | "beside"
  | "box"
  | "cards"
  | "card"
  | "columns"
  | "doors"
  | "explain"
  | "links"
  | "note"
  | "onscreen"
  | "outside"
  | "pagebar"
  | "panel"
  | "parts"
  | "passage"
  | "sheet"
  | "small"
  | "stack"
  | "tiles"
  | "top"
  | "usage"
  | "versions"
  | "welcome";
/** Arranges what is given. An arrangement the design lacks is added here, never drawn by a screen. */
// canon:zhzqjs — One look for every screen and the published case
export const layout: (name: LayoutName, ...given: readonly ViewPart[]) => View = layoutImpl;

/** A paragraph. */
export const paragraph: (...given: readonly ViewPart[]) => View = paragraphImpl;
/** A list, numbered or not. */
export const list: (items: readonly ViewPart[], options?: { readonly numbered?: boolean }) => View = listImpl;
/** Names with their values, a line for each. */
export const facts: (rows: readonly (readonly [Phrase, ViewPart])[]) => View = factsImpl;

/** Says something in a quieter color: what goes with the words beside it, and could be left out. */
export const quiet: (...given: readonly ViewPart[]) => View = quietImpl;
/** Says something in bold, as the first words of a row do that say what it is. */
export const strong: (...given: readonly ViewPart[]) => View = strongImpl;
/** Says beside a field what came of checking what is typed in it: that it can be used, or that it can't. */
export const checked: (good: boolean, ...given: readonly ViewPart[]) => View = checkedImpl;

/** The one heading of a screen. Takes what the screen is for, and its name; or the particular thing it is about, with
 *  what its card says, and then the heading explains the thing first. Words people wrote (`written`) stand in it in their
 *  own face, and a name (`called`) in Civicsmith's. Where a wizard walks through the screen (`Guide`), its mark stands at
 *  the right of the heading by itself. `says` is the one line under it: what the reader finds here, or how the thing
 *  stands. `as` draws it large, as the title of something published. */
// canon:7nyfjr — A heading that names a thing explains that thing first; one element carries one explanation
export const heading: (
  purpose: Phrase,
  named: Phrase | { readonly thing: View; readonly card: readonly ViewPart[] },
  says?: ViewPart,
  options?: { readonly as?: "published" },
) => View = headingImpl;

/** One part of a published case, set off from the next by a line under it: its key among the others; the small heading
 *  over it, such as "Finding 1"; what it finds, in its authors' words, drawn larger; and the rest of it. */
export type ArticleShown = {
  readonly key: string;
  readonly over: Phrase;
  readonly finds?: ViewPart;
  readonly body: ViewPart;
};
/** Draws it. */
// canon:zhzqjs — One look for every screen and the published case
export const article: (given: ArticleShown) => View = articleImpl;

/** The head of the team's own page, which is its heading: the team's logo, or the first letters of its name where it has
 *  none, beside its name; and under that what it says of itself. A screen that draws it has `head: "own"`. */
// canon:cagrsg — Your team's page
// canon:nasjdn — A team may add its own logo; it is optional, and the team's name is always in words too
export const teamHead: (
  purpose: Phrase,
  team: { readonly name: string; readonly logo: string | null },
  says?: ViewPart,
) => View = teamHeadImpl;

/** One step of something walked through: where it stands, in small print; what it says; the ways on; and its title, which
 *  is the heading of a screen that is that step, or, in the dock beside the step's screen, the step's `words`. */
export type StepWalked = { readonly where: ViewPart; readonly says: ViewPart; readonly ways: ViewPart } & (
  | { readonly purpose: Phrase; readonly title: Phrase }
  | { readonly words: View }
);
/** Draws it. */
export const walked: (given: StepWalked) => View = walkedImpl;

/** A section under a heading: a word, or the thing the section is about, such as the project that a part of a list
 *  belongs to. `means` explains a heading that names a method or an idea. */
// canon:95p2xs — What explains itself on a working screen, and what does not
export const section: (
  title: Phrase | { readonly thing: View },
  body: ViewPart,
  options?: { readonly means?: Phrase },
) => View = sectionImpl;
/** A part of a section, under a smaller heading. */
export const subsection: (title: Phrase, ...body: readonly ViewPart[]) => View = subsectionImpl;

/** A row's parts, in the three columns every list has: its mark, its words, and its date or act; and what stands beneath
 *  them: the facts of it, one beside another (`beneath`), and then a sentence it says (`says`). `key` tells it from its
 *  neighbors, so that an open row stays open when the list changes. */
// canon:q9hq7y — On a desktop or laptop, the work sits in the middle and the dock on the right
export type RowParts = {
  readonly key?: string;
  readonly mark?: ViewPart;
  readonly words: ViewPart;
  readonly end?: ViewPart;
  readonly beneath?: ViewPart;
  readonly says?: ViewPart;
};
/** A row of a list. */
export const row: (given: RowParts) => View = rowImpl;
/** Lights a row up among its neighbors, as the one the member asked to be shown, and brings it into view as it is lit. At
 *  most one row of a screen is lit at a time. With `brings`, the keyboard's place goes to the row as well, for a press
 *  that isn't pressed again to put the light out: whoever goes by keyboard, or hears the page, goes on from the row. */
// canon:vcecev — Question
// canon:n7xh77 — Every member screen, and the published case as page, print and file, meets WCAG 2.2 at level AA
export const lit: (given: View, options?: { readonly brings?: "keyboard" }) => View = litImpl;

/** Whether a part of a long task has to be done first, is done, or may be left; or comes `later`, once another is done:
 *  it is then only named, and doesn't open. */
export type PartState = "needed" | "done" | "optional" | "later";
/** A numbered part of a long task, which opens and closes: its number, its title, what it is for in one line, its state
 *  and what it holds. */
// canon:ex0thw — Long tasks are drawn in numbered parts that open and close
export const part: (
  number: number,
  title: Phrase,
  why: Phrase,
  state: PartState,
  body: ViewPart,
  options?: { readonly open?: boolean },
) => View = partImpl;

/** What folds to one line. `name` tells it from the screen's others. With `firstVisit` it is an explanation that frames
 *  the screen, on a surface of its own: it stands open the first time this device draws it, unless the member has
 *  explanations on a longer pause, and closed after that until opened. */
// canon:0ggwx5 — An explanation that frames a screen folds to one line
export const fold: (name: string, title: Phrase, body: ViewPart, options?: { readonly firstVisit?: boolean }) => View =
  foldImpl;

/** One suggestion that a member set aside: what was suggested; whose, by its mark; who set it aside and when, `null` where
 *  that wasn't kept; why; what else is told of it; and who took it up since, or the act that does. */
export type SetAsideShown = {
  readonly key: string;
  readonly words: ViewPart;
  readonly mark?: ViewPart;
  readonly by: { readonly who: View; readonly at: string } | null;
  readonly reason: string | null;
  readonly says?: ViewPart;
  readonly taken?: { readonly by: View; readonly at: string };
  readonly act?: ViewPart;
};
/** Those of one kind, folded and counted, or open under a heading; `null` for none. `rest` says that there is more or that
 *  it couldn't be read, and then nothing is counted. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const setAside: (
  name: string,
  all: readonly SetAsideShown[],
  options?: { readonly heading?: Phrase; readonly rest?: ViewPart },
) => View | null = setAsideImpl;

/** Something the record holds, named in a view: its kind, as an op's `target` or an item's subject has it; its id; its
 *  name; and what its card says of it, one part to a line. */
export type ThingShown = {
  readonly kind: string;
  readonly id: string;
  readonly name: View;
  readonly card: readonly ViewPart[];
};
/** Names something the record holds: a link to the screen that opens its kind, where one does, with its card. */
// canon:d6accz — Names of people, offices and documents carry a dotted underline and open a card
export const thing: (given: ThingShown) => View = thingImpl;

/** Leads to an address: of this interface, or a page or file the program gives. `as` draws it as a button, the screen's
 *  one main one or another; or as a door, one of several ways to start: `strong` words, and under them `quiet` ones that
 *  say what it is for. A name of something the record holds is a `thing`, and never this. */
export const link: (
  address: string,
  words: ViewPart,
  options?: { readonly as?: "button" | "primary" | "door" },
) => View = linkImpl;
/** Leads to a page of somebody else's that is read or worked on beside this one, such as the page where an account is
 *  signed up for: it opens in a tab of its own, so that what stands on the screen stays, and is told nothing of where it
 *  was opened from. `as` draws it as a button. */
export const linkBeside: (address: string, words: ViewPart, options?: { readonly as?: "button" }) => View =
  linkBesideImpl;

/** One of several ways to start that opens where it stands: what it is called, what it is for, whether it is open now,
 *  and what a press does, which the screen's memory holds. One that leads to an address is a `link` drawn as a door, and
 *  what changes anything is an `act`. */
export type DoorShown = {
  readonly name: Phrase;
  readonly says: Phrase;
  readonly open: boolean;
  readonly does: () => void;
};
/** One, for the layout `doors`. */
export const door: (given: DoorShown) => View = doorImpl;

/** Lists places of the rail, each by its icon and its name, which lead there, with a line that says what it holds, in the
 *  words the rail has for it: for the phone's More, whose places the tabs don't hold. Each is given with the address of
 *  the screen that leads it. */
// canon:svzte0 — On a phone, the rail becomes five tabs and the dock a sheet
export const placeRows: (places: readonly { readonly place: Place; readonly to: string }[]) => View = placeRowsImpl;

/** Shows a picture the program gives (`fileAddress`), with what it is in words for whoever can't see it; as wide as it
 *  is, or `small`, at the head of a row. */
export const picture: (address: string, says: Phrase, options?: { readonly small?: true }) => View = pictureImpl;

/** Shows, in a frame of its own, a page the program gives (`fileAddress`) that isn't this team's, such as another team's
 *  published edition, with what it is in words. Nothing in it runs, loads or leads anywhere. The screen says around it whose
 *  it is, since the page says it only in its own words. */
// canon:e7763z — Another team's work is marked wherever it appears, and a finding not recreated never looks like one that was
export const sealedPage: (address: string, says: Phrase) => View = sealedPageImpl;

/** Stands an icon beside its word. */
// canon:p3tjv1 — One icon set, drawn for Civicsmith, each icon with one meaning and always beside its word
export const withIcon: (name: IconName, ...given: readonly ViewPart[]) => View = withIconImpl;

// ---- marks ----

/** A grade: its scale, its letter, what it was graded so for, and whether space is so short that the icon alone carries
 *  the scale. */
export type GradeShown = {
  readonly scale: "capture" | "connection" | "testimony" | "subject";
  readonly letter: GradeLetter;
  readonly because?: ViewPart;
  readonly short?: boolean;
};
/** A grade's badge. Its explanation holds its scale's whole ladder, with this grade's place on it. */
// canon:a3z71f — Clicking a reached ladder step shows how it was reached; clicking a grade opens its scale's full ladder
// canon:r6728c — Every evidence scale shares one A to D scale: A easiest for someone else to check, D a person's word alone
// canon:9yta5c — The four evidence scales: the question each answers, its letters, and what it never means
export const grade: (given: GradeShown) => View = gradeImpl;

/** A strength: its grades, each a badge or a gap; the one plain phrase against the project's bar; and its weakest part,
 *  with what would raise it. */
export type StrengthShown = {
  readonly grades: readonly View[];
  readonly phrase: ViewPart;
  readonly weakest: ViewPart;
};
/** A strength, its axes side by side and never merged. */
// canon:w0jrwn — Strength is shown on three axes side by side, never merged into one score
// canon:yw3pf5 — A question's strength reads as its two grades side by side and one plain phrase against the project's bar
export const strength: (given: StrengthShown) => View = strengthImpl;

/** What the record cannot tell, or will not. A refusal, the fifth of the family, is `refusal`. */
// canon:zp3cqz — All five are written as named terms
export type GapName = "undetermined" | "withheld" | "unrated" | "nobody";
/** "Undetermined", with its reason. The reason is never empty: one that is, or that holds nothing but what is empty,
 *  throws. */
// canon:j3jp1x — "Undetermined" is one component, rendered identically everywhere it appears
// canon:k5yf9r — "Undetermined" never appears without its reason, a mandatory "because…" line
export const undetermined: (because: ViewPart) => View = undeterminedImpl;
/** One of its three neighbors. It takes no detail, so that what is withheld is never described. */
// canon:cbck84 — Four neighbors of Undetermined, each visibly different: Withheld, Unrated, Nobody looked, Refused
export const gap: (name: Exclude<GapName, "undetermined">) => View = gapImpl;

/** Who made something that is not the team's own: the assistant or an automatic check; another team, named with its
 *  edition; that nobody has judged it, that the team accepted or flagged it, or that a search found it. `facts` is what
 *  stands behind that: who, which edition, who accepted it and why. */
// canon:yqe3tz — The origin family: the team's own work carries no mark, and everything else says who made it
export type Origin =
  | { readonly by: "elsewhere"; readonly team: View; readonly facts?: ViewPart }
  | { readonly by: "machine" | "unevaluated" | "accepted" | "flagged" | "search"; readonly facts?: ViewPart };
/** The tag of who made something. */
export const origin: (given: Origin) => View = originImpl;
/** Draws what somebody else made with the edge down its side and its tag. */
// canon:4y3mhy — Machine work has a dotted edge and another team's work a double rule, and the words always say it too
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export const madeBy: (given: Origin, ...body: readonly ViewPart[]) => View = madeByImpl;
/** Something the member said in a conversation, at its right, so that it is told from what they were answered, which is a
 *  tray of machine work. */
export const message: (...given: readonly ViewPart[]) => View = messageImpl;
/** A tray of machine work: whose request it was made at and how, which stands beneath the rest; then what it made. */
export const machineWork: (by: ViewPart, ...body: readonly ViewPart[]) => View = machineWorkImpl;

/** How far an imported finding was recreated from its case file. */
export type Recreation = "unchecked" | "recreated" | "in_part" | "not_recreated";
/** Its mark. */
// canon:e7763z — Another team's work is marked wherever it appears, and a finding not recreated never looks like one that was
export const recreated: (state: Recreation) => View = recreatedImpl;

/** The mark of what the machine noticed, with how it was found and out of how many. */
// canon:je0ar1 — Hint
export const hint: (how: ViewPart) => View = hintImpl;
/** The mark of a member's suspicion, and whose it is. */
export const hunch: (whose: ViewPart) => View = hunchImpl;
/** The mark of something that conflicts with something else in the record, and with what. */
// canon:2v9g0g — "In tension": a claim that conflicts with another in the team's record, opened to see both sides
export const tension: (sides: ViewPart) => View = tensionImpl;
/** The mark of what changed since it was cited, and how. */
// canon:jz05sp — Change weighs as much as state
export const changed: (what: Phrase, detail?: ViewPart) => View = changedImpl;
/** The mark of an item's class. */
// canon:wbfmzv — The queue's kinds are told apart by icon and word, not color, and only a date's mark turns rust as it nears
export const itemClass: (name: ItemClass) => View = itemClassImpl;
/** A due date, with where it comes from. Whether it is near or overdue is the caller's to have read, not worked out. */
export const due: (
  when: { readonly day: string } | { readonly at: string },
  state: "ahead" | "near" | "overdue" | "met",
  basis?: ViewPart,
) => View = dueImpl;

/** A step of the way to publication. */
export type PublicationStep = "working" | "shared" | "published";
/** The small marker of where a document or a case stands on that way, all three steps named. `leads` gives the address a
 *  step leads to, where there is one. */
// canon:amc56w — Each document and case carries a small marker showing where it stands on the way to publication
export const whereItStands: (stands: PublicationStep, leads?: { readonly [K in PublicationStep]?: string }) => View =
  whereItStandsImpl;

/** How a tag is drawn: small and gray, where nothing is said; for a state the reader looks for down a list, `strong`, as
 *  our move is, or `faint`, as theirs is; or, for how a thing stands that can be well or not, framed: `good`, in green (on,
 *  done, connected), `attention`, in rust, for what somebody should look at (expired, retired), and `plain`, for neither
 *  (off, optional); and what it means, where its word doesn't say it all. */
// canon:ycrvsg — Rust is attention, and only attention
export type TagShown = {
  readonly as?: "strong" | "faint" | "good" | "attention" | "plain";
  readonly means?: Phrase;
};
/** A word that says what state or kind a thing is of, for which there is no mark of its own among these. */
export const tag: (word: Phrase, given?: TagShown) => View = tagImpl;

/** How far something is above the ordinary (how hard the team is being tried, how risky a file is), always in a word, and
 *  what that means. It is rust only where it is raised, and filled where it is high. */
// canon:ycrvsg — Rust is attention, and only attention
export const level: (stands: "ordinary" | "raised" | "high", word: Phrase, means: Phrase) => View = levelImpl;

/** The mark of what leaves the team's Civicsmith and will be seen outside, for the part of a screen that does it. An
 *  act's own button says so by itself. */
// canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
export const outward: View = outwardImpl;
/** Says, in place of words that were expunged, that they were removed for good (`words` of `kernel/authority`, where it
 *  is `"expunged"`). */
export const expunged: View = expungedImpl;

/** What an answer tells of something read in a document that went: with a passage removed from a letter that stays, or
 *  with the document itself, which is gone; which document; and the day, `YYYY-MM-DD` (`RemovedNote` of
 *  `kernel/passages`). */
export type RemovedFrom = {
  readonly went: "passage" | "document";
  readonly document: string;
  readonly on: string;
};
/** Says beside whatever may lack it that something read in a letter was removed, never what: a line for each letter,
 *  with the last of its days in the member's language, leading to `letterAt` of it, or nowhere where that is `null`,
 *  which is on the letter's own page; and of documents that are gone one line, however many went, with the last of
 *  their days, leading nowhere, since no page is left of one. Notes of several answers may be given together. It is `null` where there is none,
 *  and an answer that gives notes is never drawn without them. */
// canon:tnxf4b — The removal of cited material is never silent
export const removedSaid: (
  removed: readonly RemovedFrom[],
  letterAt: (letter: string) => string | null,
  language: string,
) => View | null = removedSaidImpl;

/** A ladder of progress: a project's stage, a case's readiness, or how far a source is known. */
export type LadderName = "stage" | "readiness" | "identity";
/** A step of one: its name; whether it was reached, lies ahead, cannot be judged yet, or is a closing that finished
 *  nothing; and how it was reached, which a reached step always says: one that says nothing throws. Of another step,
 *  `how` is what more there is to say of it. */
// canon:a3z71f — Clicking a reached ladder step shows how it was reached; clicking a grade opens its scale's full ladder
export type LadderStep = { readonly word: Phrase } & (
  | { readonly state: "reached"; readonly how: ViewPart }
  | { readonly state: "ahead" | "unjudged" | "closed"; readonly how?: ViewPart }
);
/** The ladder, every step named. */
// canon:9v552n — Each ladder has its own color family and texture, and every step is named, reached or not
// canon:1j31gn — An abandoned project never reads as a finished one
export const ladder: (name: LadderName, steps: readonly LadderStep[]) => View = ladderImpl;

// ---- at a glance ----

/** A number read at a glance: what it counts, the number, its change in words, and eight weeks of it with the word they
 *  say. */
export type ReadingShown = {
  readonly label: Phrase;
  readonly value: number;
  readonly change?: ViewPart;
  readonly weeks?: { readonly counts: readonly number[]; readonly word: Phrase };
};
/** One such number. */
// canon:rv0aqz — What reads at a glance on a dashboard
export const reading: (given: ReadingShown) => View = readingImpl;
/** A dashboard's first tier: at most four, those at zero left out. More than four throws. */
// canon:zmnsc2 — Every dashboard has three tiers, keeps the rail, and passes two tests
// canon:97p86s — The home never shows a reading at zero or a block with nothing in it
export const strip: (readings: readonly ReadingShown[]) => View = stripImpl;
/** One of the things that can't wait: how many, in what words, and the address where they are. */
export type Urgent = { readonly count: number; readonly words: ViewPart; readonly to: string };
/** The strip above the heading of the home and of every dashboard, that says what can't wait: at most four, those at zero
 *  left out, and nothing where none is left. More than four throws. On a phone it is their sum alone, which leads to
 *  `all`. */
// canon:zmnsc2 — Every dashboard has three tiers, keeps the rail, and passes two tests
// canon:97p86s — The home never shows a reading at zero or a block with nothing in it
export const cannotWait: (readings: readonly Urgent[], all: string) => View = cannotWaitImpl;

/** A block of `areas`: its name, and the address its name leads to; what needs the member in it, `null` where nothing
 *  does, left out where that isn't asked; its readings, each a number or a word with what it counts, those at zero left
 *  out; and what else it holds. Whether there is anything to show in it is the caller's to see: an empty one is not to
 *  be drawn. */
export type AreaShown = {
  readonly title: Phrase;
  readonly to?: string;
  readonly needs?: ViewPart;
  readonly readings?: readonly { readonly value: number | View; readonly words: ViewPart }[];
  readonly body?: ViewPart;
};
/** One. */
// canon:97p86s — The home never shows a reading at zero or a block with nothing in it
export const area: (given: AreaShown) => View = areaImpl;

/** How much of a limit is used: what it is of, with both amounts, in the caller's words; and the two as numbers of one
 *  unit, the limit `null` where none is set. `small` stands inside something else. */
export type MeterShown = {
  readonly says: ViewPart;
  readonly used: number;
  readonly limit: number | null;
  readonly small?: true;
};
/** A bar of it, with its part in percent, rounded down, which goes past a hundred where more was used than the limit. It
 *  turns rust at four fifths of the limit, and says so in words, and says when the limit is reached. */
// canon:rv0aqz — What reads at a glance on a dashboard
export const meter: (given: MeterShown) => View = meterImpl;
/** A run of days as bars: what they count; for each day, the oldest first, its amount and what it says of itself (its
 *  date, and the amounts in words); the first and the last date, for under the bars; and a line about the whole. */
export type DaysShown = {
  readonly label: Phrase;
  readonly bars: readonly { readonly value: number; readonly says: ViewPart }[];
  readonly from: ViewPart;
  readonly until: ViewPart;
  readonly says?: ViewPart;
};
/** Draws them, the newest darker. */
// canon:rv0aqz — What reads at a glance on a dashboard
// canon:0rsab6 — Every chart and badge has a text equivalent a screen reader can speak
export const days: (given: DaysShown) => View = daysImpl;

/** A grid of hours: what it is of; the instant each hour began, the oldest first, at most 24; and for each kind of thing
 *  counted, its name, and its count and its usual in each of those hours, in their order. */
export type HourGridShown = {
  readonly label: Phrase;
  readonly hours: readonly string[];
  readonly kinds: readonly {
    readonly name: Phrase;
    readonly counts: readonly number[];
    readonly usual: readonly number[];
  }[];
};
/** Draws it, a square an hour, each of which names its count and the usual, with what its four steps mean: at or below
 *  the usual, up to 5 times, up to 50, and over that. An hour whose usual is less than one is judged as if it were one. */
// canon:3xma62 — How hard the team is being tried: the security screen's level and hour grid
export const hourGrid: (given: HourGridShown) => View = hourGridImpl;
/** Counts ranked by the caller, each with its name and a bar of its part of the largest. */
// canon:rv0aqz — What reads at a glance on a dashboard
export const ranked: (rows: readonly { readonly name: ViewPart; readonly count: number }[]) => View = rankedImpl;

/** Weeks of activity as bars, with the word they say. */
// canon:0rsab6 — Every chart and badge has a text equivalent a screen reader can speak
export const activity: (weeks: readonly number[], word: Phrase) => View = activityImpl;
/** Members, by the first letters of their handles. */
export const people: (handles: readonly string[]) => View = peopleImpl;
/** A step of a path: its words, its act, and whether it is the one to take now. */
export type NextStep = { readonly words: ViewPart; readonly act?: ViewPart; readonly now?: boolean };
/** The next steps, numbered, each the act itself. */
export const nextSteps: (steps: readonly NextStep[]) => View = nextStepsImpl;
/** An event of a story: its day, whether they or the team did it, and what it was. */
export type BriefEvent = { readonly day: string; readonly did: "they" | "we"; readonly words: ViewPart };
/** A timeline in brief: what they did above the line, what the team did below it. */
export const storyInBrief: (events: readonly BriefEvent[]) => View = storyInBriefImpl;

/** Something that happened, or a version of something, in its box: its key among the others; when it was, as it is known;
 *  what it was; what more there is to say; and whether the team did it, or stands on it. */
export type EventShown = {
  readonly key: string;
  readonly when?: ViewPart;
  readonly what?: ViewPart;
  readonly says?: ViewPart;
  readonly ours?: boolean;
};
/** One, for the layout `versions`. */
export const event: (given: EventShown) => View = eventImpl;
/** Two lanes of events in one order, theirs and the team's, each under its heading; on a phone one lane, in which each
 *  event says its heading. */
export type LanesShown = {
  readonly theirs: Phrase;
  readonly ours: Phrase;
  readonly events: readonly EventShown[];
};
/** Draws them. What has no place in the order is no part of them, and is listed apart. */
export const lanes: (given: LanesShown) => View = lanesImpl;

/** A step of something done in an order: its word; whether it is done, is the one the reader is at, or lies ahead; and
 *  the address it leads to. */
export type WalkStep = { readonly word: Phrase; readonly stands: "done" | "here" | "ahead"; readonly to?: string };
/** The steps of one, such as a ceremony, in a line. A ladder of progress is a `ladder`, and a list of acts `nextSteps`. */
export const steps: (given: readonly WalkStep[]) => View = stepsImpl;

/** A fact of several that are read side by side: its name, what it is, and a line about it. */
export type FactShown = { readonly name: Phrase; readonly value: ViewPart; readonly says?: ViewPart };
/** Shows what a calculation came to, large, in a box of its own, with what it says and out of what under it. */
// canon:resv46 — A share and a ratio always carry their denominator, and a denominator of zero is undetermined
export const bigNumber: (came: ViewPart, says: ViewPart) => View = bigNumberImpl;
/** Shows two to four of them in one box, a column for each. Names with their values under each other are `facts`. */
export const sideBySide: (facts: readonly FactShown[]) => View = sideBySideImpl;

/** A thing in a graph of connections: its key; its name, as the record has it, a word where the screen says something in
 *  a name's place (what kind of event it is, or that its name could not be read), or `null` where the record has none,
 *  which is then said; what it is, `unstated` where a source says that there was one and not which, and `other` for
 *  anything else the record holds, or where what it is could not be read; what its card says; and whether exploring
 *  stopped at it by its limit. */
export type GraphThing = {
  readonly key: string;
  readonly name: string | Said | null;
  readonly is: "person" | "office" | "organization" | "fund" | "document" | "payment" | "event" | "unstated" | "other";
  readonly card: readonly ViewPart[];
  readonly stopped?: boolean;
};
/** A step between two things of a graph, by their keys: its own key; what kind it is, `source` where a member backed a
 *  declared step with a passage, `lead` where it is declared or a hunch and nothing backs it, and `other` for whatever
 *  else the record joins two things by, such as a duty or a link from one document to another; its word; its grade, on
 *  the subject-match scale for `same` and on that of connections for every other, `null` where it has none, when no
 *  letter is drawn and it is read out as unrated; and what its card says, its citation among it. */
export type Connection = {
  readonly key: string;
  readonly from: string;
  readonly to: string;
  readonly kind: "position" | "part" | "money" | "mention" | "same" | "source" | "lead" | "other";
  readonly word: View;
  readonly grade: GradeLetter | null;
  readonly card: readonly ViewPart[];
};
/** A graph: the trail of what was its center, by their keys, the last being the center now; what there is to draw, each
 *  thing of the trail among it, whether or not anything still joins it to the center; and what is called with the new
 *  trail when the member makes something the center. The screen keeps the trail in its memory and may read more for the
 *  new center; what it read of the trail's things it keeps. */
export type GraphShown = {
  readonly trail: readonly [string, ...string[]];
  readonly things: readonly GraphThing[];
  readonly steps: readonly Connection[];
  readonly choose: (trail: readonly [string, ...string[]]) => void;
};
/** Draws the center, what is joined to it, and what is joined to those; what lies further out is not drawn until something
 *  nearer to it is the center. The more there is, the larger the picture, so that nothing stands on anything else; it
 *  scrolls, and opens at the center. A thing of the trail that is not among the things throws. */
// canon:rv0aqz — What reads at a glance on a dashboard
export const graph: (given: GraphShown) => View = graphImpl;

// ---- the words of a document ----

/** One passage of a document's text: its key among the others; its words, in the lines they came in; whether it is a
 *  heading; and what is said of it alone, over it. */
export type PassageShown = {
  readonly key: string;
  readonly text: string;
  readonly heading?: boolean;
  readonly over?: ViewPart;
};
/** A page of a document, or a stretch of one with no pages: its passages in order. Where one can be chosen, `choosing` is
 *  which is chosen now; what is called as the member chooses one, by a click on it, by selecting words in it, or by Enter
 *  on it, with the words they selected, or `null` for none, and with `null` for the passage as they let go of the chosen
 *  one; and what stands beneath the chosen one, such as the act on it. */
export type PageText = {
  readonly passages: readonly PassageShown[];
  readonly choosing?: {
    readonly chosen: string | null;
    readonly choose: (passage: string | null, words: string | null) => void;
    readonly beneath: ViewPart;
  };
};
/** Draws it. Who read it, where a machine did, is said around it (`madeBy`) or over a passage. */
// canon:a91wgz — Document
export const pageText: (given: PageText) => View = pageTextImpl;

/** A stretch of words: whether the other side lacks it (`added`), or the other side has something in its place
 *  (`removed`); where nothing is said, the two agree. */
export type Stretch = { readonly text: string; readonly is?: "added" | "removed" };
/** One side of two that are read beside each other: what it is, when and by whom it came, and its passages, each with what
 *  is said of it alone, over it, such as that a machine read it. */
export type SideShown = {
  readonly title: Phrase;
  readonly when: ViewPart;
  readonly passages: readonly { readonly key: string; readonly words: readonly Stretch[]; readonly over?: ViewPart }[];
};
/** Two sides beside each other, on a phone one under the other. What differs is marked by more than its color. */
// canon:02fp31 — See the versions the record holds of one address
export const compared: (one: SideShown, other: SideShown) => View = comparedImpl;

// ---- asking the program ----

type Wire<T> = T extends string
  ? Record<never, never> extends Record<T, 1>
    ? string
    : T
  : T extends number | boolean | null | undefined
    ? T
    : T extends readonly (infer One)[]
      ? readonly Wire<One>[]
      : T extends object
        ? { readonly [K in keyof T]: Wire<T[K]> }
        : T;
/** An op's arguments as a screen gives them: an id or any other text is plain text, since it comes from an address or a
 *  field, and the op's own parser judges it. */
export type Arguments<A> = Wire<A>;

/** Every nature an op may have. */
export type WireNature = Nature;

declare const refTypes: unique symbol;
/** An op as a screen names it: its name, and its types, taken from the owner's contract. The handle itself is not held,
 *  since with it the package's whole program would travel to the browser. So it is a name, where the coding standard
 *  asks for the handle; what holds the name to the op is `misnamed`. */
export type OpRef<A, T extends JsonValue, C extends string, N extends Nature> = Branded<
  {
    readonly name: string;
    readonly [refTypes]: { readonly args: A; readonly answer: T; readonly codes: C; readonly nature: N };
  },
  "OpRef"
>;
/** The reference of an op, from the type of its handle. */
export type RefOf<O> =
  O extends Op<infer A, infer T extends JsonValue, infer C extends string, infer N extends Nature>
    ? OpRef<A, T, C, N>
    : never;

/** Takes an op's name and returns its reference: `opRef<typeof search>("search")`, `search` imported as a type. That the
 *  name is the op's own cannot be checked as it compiles; each screen package checks it by `misnamed`. */
export const opRef: <O>(name: string) => RefOf<O> = opRefImpl;

/** Takes references and the ops they are of, under the same names, and returns those whose name is not their op's own.
 *  For a screen package's test, which imports the ops themselves. */
export const misnamed: (
  refs: Readonly<Record<string, OpRef<never, JsonValue, string, Nature> | { readonly name: string }>>,
  ops: Readonly<Record<string, { readonly description: Pick<OpDescription, "name"> }>>,
) => readonly string[] = misnamedImpl;

/** Something to be read from the program, whose answer is a `T`. */
export type Ask<T> = Branded<{ readonly take: (answer: never) => T }, "Ask">;

/** Asks an op. An authored op is never asked so: it is an act (`act`), and one given here throws as it is asked. */
// canon:4j877t — Every capability is an op, and the interface and the assistant are two clients of the same ops
export const look: <A, T extends JsonValue, C extends string, N extends Exclude<Nature, "authored">>(
  op: OpRef<A, T, C, N>,
  args: Arguments<A>,
) => Ask<T> = lookImpl;
/** Asks what the acts on an object need, for the caller, as it stands. `act` asks this by itself. */
// canon:d4my3b — What an act needs is published as the refusals its own checks find on the object as it stands
export const needs: (target: { readonly kind: string; readonly id: string }) => Ask<readonly ActNeeds[]> = needsImpl;
/** Asks a public page as data, by its address (`publicPath` of `slice/public-read`). `T` is that page's type. */
export const dataAt: <T extends JsonValue>(address: string) => Ask<T> = dataAtImpl;
/** Takes an ask and a function, and asks the same, its answer given through the function. The function is the one of the
 *  latest drawing, so it may turn on the screen's memory; it is called as often as the screen is drawn. */
export const taken: <T, U>(ask: Ask<T>, through: (answer: T) => U) => Ask<U> = takenImpl;
/** Takes an ask, and what to ask of its answer, and answers both: `given`, the answer; and `each`, the reading of every ask
 *  made of it, in their order, each one waiting, refused or read by itself. It is for an answer that names things by their
 *  ids alone, such as the questions that rest on a document. The asks that `then` makes may themselves be made by `each`;
 *  the ask it is given may not, and throws as the screen opens. It is for what a screen `asks` and for a panel's `serves`,
 *  and not for a screen's desk (`ScreenDesk`), where it throws. */
export const each: <T, U>(
  ask: Ask<T>,
  then: (answer: T) => readonly Ask<U>[],
) => Ask<{ readonly given: T; readonly each: readonly Reading<U>[] }> = eachImpl;
/** Takes an ask and has it asked again every 45 seconds while the screen is before the member, so that what others do
 *  shows; never while the member is typing. */
// canon:y353p0 — Alive means live: what changes shows promptly, unless the update would disrupt the member
export const refreshed: <T>(ask: Ask<T>) => Ask<T> = refreshedImpl;
/** Takes a kind of file the program gives and what is asked of it, and returns the address a picture or a link has. */
export const fileAddress: (kind: string, asked: JsonValue) => string = fileAddressImpl;

/** A code the program's own door answers, beside the ops': the request was not of its form or too large; another site's
 *  page sent it; nothing answers there; the page is drawn by nobody; a copy is being put back; it could not start; or
 *  something failed. */
export type ProgramCode =
  | "request_malformed"
  | "request_too_large"
  | "origin_refused"
  | "path_unknown"
  | "page_undrawn"
  | "being_put_back"
  | "not_started"
  | "failed";

/** A refusal as it came: its code, the items it names, and why, the facts it tells included, as `kernel/ops` gives them. */
export type RefusalCame = {
  readonly code: string;
  readonly items?: readonly string[];
  readonly heldFor?: string;
  readonly outside?: OutsideBound;
  readonly browser?: string;
  readonly askAgain?: string;
  readonly facts?: readonly RefusalFact[];
};

/** What a screen has of something it asked: nothing yet; its value; a refusal, with the op that refused; or that the
 *  program did not answer, when it is asked again by itself. While something is asked again its last value stands. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export type Reading<T> =
  | { readonly is: "waiting" }
  | { readonly is: "read"; readonly value: T }
  | {
      readonly is: "refused";
      readonly refusal: RefusalCame;
      readonly op: Pick<OpDescription, "name" | "owner"> | null;
    }
  | { readonly is: "unreached" };

/** Draws something asked, in one of the four ordinary states: still loading; could not be read, and why; nothing here,
 *  where `none` says so of the value; or what `draw` makes of it. */
// canon:2g6e7b — The ordinary states share one vocabulary on every screen
export const state: <T>(
  reading: Reading<T>,
  draw: (value: T) => ViewPart,
  options?: { readonly none?: (value: T) => boolean; readonly empty?: View },
) => View = stateImpl;
/** "Still loading". */
export const loading: View = loadingImpl;
/** "Nothing here", or a word of the screen's own that says so, and a next step where the member has just made this. */
// canon:rf46rp — An empty screen offers a next step only on something the member has just created
export const empty: (word?: Phrase, next?: ViewPart) => View = emptyImpl;

/** A refusal to show: as it came; the op that refused, or `null`; how to name an item, for whoever may see it; what else
 *  the screen says of it; and whether an act was refused, so that it says that nothing was changed. */
export type RefusalShown = {
  readonly refusal: RefusalCame;
  readonly op?: Pick<OpDescription, "name" | "owner"> | null;
  readonly names?: (item: string) => ViewPart;
  readonly also?: ViewPart;
  readonly act?: boolean;
};
/** Shows a refusal in the standard sentence for its condition, why, with each fact it tells, the items it names, what to
 *  do next, and from when the same may be asked again. An act's own are shown beside it by the shell. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
// canon:bva8mf — A refusal is shown in the system's own words, naming the offending items, and nothing is written
// canon:bectt8 — A refusal reads as the standard sentence for its condition, then the act's own recommendation of what to do next or instead
// canon:wekg40 — A surface may render a refusal it received from the system, and never computes one
export const refusal: (given: RefusalShown) => View = refusalImpl;
/** Says in a refusal's look what came to nothing outside the acts of this page, such as an address that a site didn't
 *  give, or a file that was not filed: what it was and why, by the words of the package that says so. */
// canon:cbck84 — Four neighbors of Undetermined, each visibly different: Withheld, Unrated, Nobody looked, Refused
export const turnedAway: (...says: readonly ViewPart[]) => View = turnedAwayImpl;

/** A wait: for what, from whom, and by when, `null` where no date is set. */
export type WaitShown = { readonly what: ViewPart; readonly from: ViewPart; readonly by: ViewPart };
/** Says it, in one line. */
// canon:922p09 — Every wait names what is awaited, from whom, and the expected or legal date, or that none is set
export const wait: (given: WaitShown) => View = waitImpl;

// ---- fields ----

/** One of several to choose from: its value, its words, and in one line what choosing it does. */
export type Choice = { readonly value: string; readonly words: View; readonly means?: Phrase };

/** What a field takes: a line; several lines; a password; a local day; a number; a file, or a photo, which a phone takes
 *  there and then; one of several; or any of several. */
export type FieldKind =
  | "line"
  | "lines"
  | "password"
  | "day"
  | "number"
  | { readonly file: string }
  | "photo"
  | { readonly one: readonly Choice[] }
  | { readonly any: readonly Choice[] };

/** A field: its name on this screen, by which an act takes what is in it; its label, and the help printed under it, of one
 *  sentence or several; what it takes, and the most characters it may hold; whether what is typed is words people will
 *  read as the member's.
 *
 *  `starts` is what stands in it to begin with, to be seen and changed; nothing to choose from is ever chosen beforehand.
 *  `held`, for any of several, is which of them the record holds as chosen already: they stand ticked to begin with.
 *  `draft` says whose words `starts` are, where they are the assistant's or a template's: the field is then marked as a
 *  draft and counts as empty until the member keeps the words or changes them.
 *
 *  `atOnce` is for one of several whose choice takes effect as it is made and is no act, such as a filter kept in the
 *  screen's memory or what the member likes on this device: which is chosen now, and what a choice does. */
// canon:vdg0d2 — Nothing is chosen for a member unseen: any default is visible and changeable at the moment it applies
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
// canon:g0dss1 — In descriptive own-words fields a labeled draft may be offered, and is the member's only when kept or edited
//
// `choices` is how several to choose from are drawn: each on a surface of its own (`cards`, where nothing is said), for a
// choice that needs its consequence told; one under another (`plain`), where the words of each say all; or in a list that
// opens (`menu`), for one of many. A `menu` shows no `means`.
//
// `suggests` is what a line may be filled with, each with its words, offered as the member types and bound to none of them,
// such as the time zones.
//
// `paused` is told what stands in a line once the member has stopped typing for a moment, for a field that says whether
// what is in it can be used; the screen asks by its memory. It is never told a password.
export type FieldOptions = {
  readonly name: string;
  readonly label: Phrase;
  readonly help?: Phrase | readonly Phrase[];
  readonly takes: FieldKind;
  readonly choices?: "cards" | "plain" | "menu";
  readonly most?: number;
  readonly ownWords?: boolean;
  readonly starts?: string;
  readonly held?: readonly string[];
  readonly draft?: ViewPart;
  readonly autocomplete?: string;
  readonly atOnce?: { readonly stands: string; readonly choose: (value: string) => void };
  readonly paused?: (value: string) => void;
  readonly suggests?: readonly { readonly value: string; readonly words: View }[];
};
/** A field. What is in it, a file included, is kept through redraws and a lock, and goes when the member leaves the
 *  screen. A draft that comes once the member has written something is not put in its place. */
export const field: (options: FieldOptions) => View = fieldImpl;

/** Fields and the act they are for: Enter in one of them presses the primary act among what is given. */
export const form: (...given: readonly ViewPart[]) => View = formImpl;

/** Takes a line to search by and what searches (an `act`, or a `press`, with the tone `primary`), and draws them beside
 *  each other. Enter in the line presses it. The line's label is read out, and not drawn: the button beside it says what
 *  the line is for. */
export const searchBox: (options: Omit<FieldOptions, "takes" | "help">, go: View) => View = searchBoxImpl;

/** A form by which the member's browser sends a secret, such as a key, straight to the program that keeps it, at an
 *  address of that program's own: where it goes, the ticket sent with it, and the names the two are sent by; its label,
 *  with its help; and the words of its button. */
export type HandedOver = {
  readonly to: {
    readonly action: string;
    readonly ticket: string;
    readonly ticketField: string;
    readonly givenField: string;
  };
  readonly label: Phrase;
  readonly help?: Phrase;
  readonly sends: Phrase;
};
/** Draws it. What is typed there is no field of the screen's: it is told to nobody here, neither the screen nor the main
 *  program, and stays in no memory of the shell's. Sending it leaves the page for that address. */
// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
export const handOver: (given: HandedOver) => View = handOverImpl;

/** A button for what is no act of the program's: it changes what the screen shows, or something in the member's own
 *  browser, such as the file of their signing key. Its label; what it does, which explains it; its icon and tone; `on`,
 *  for one that is switched on and off, whether it is on now; `key`, what tells it from another with the same label in
 *  the same place; and what a press does, told what the member has given: never a reason, and no password but what is typed
 *  in the one field that `secret` names, for what is opened in the browser itself, such as a signing key by its
 *  passphrase, and forgotten once the press is done. Where a press takes time it returns a promise, and until it settles
 *  the button says that it is working and a second press does nothing. What came of it the screen says by its memory: a
 *  promise that is refused is a defect. `opens` names the acts that stand in what the press opens, given only while that
 *  is closed: a wizard's guide that looks for one of them is led to this button until the act itself is on the page.
 *
 *  What asks the program to change anything is an `act`, and never this. */
export type PressOptions = {
  readonly label: Phrase;
  readonly means: Phrase;
  readonly icon?: IconName;
  readonly tone?: "primary" | "quiet";
  readonly on?: boolean;
  readonly key?: string;
  readonly secret?: string;
  readonly opens?: readonly { readonly name: string }[];
  readonly does: (given: Given) => void | Promise<void>;
};
/** One. */
// canon:3y9hax — Every button answers a press in four states: pressed, working, answered, refused
export const press: (options: PressOptions) => View = pressImpl;

/** Several views of one thing, of which one is shown at a time: its name on this screen; what the tabs are of, which is
 *  read out; each tab's value and word; which is shown now, and what choosing another does (the screen's memory holds
 *  it); and what is shown under it. */
export type TabsShown = {
  readonly name: string;
  readonly label: Phrase;
  readonly tabs: readonly { readonly value: string; readonly words: Phrase }[];
  readonly stands: string;
  readonly choose: (value: string) => void;
  readonly body: ViewPart;
};
/** Draws them. */
export const tabs: (given: TabsShown) => View = tabsImpl;

/** Text somebody is to take away with them: codes shown once, a receipt, a link to pass on, a file to put elsewhere. It is
 *  shown as it is, or not again where the screen says it better (`shown`), with a button that copies it and, where `file`
 *  names one, another that saves it. */
export type ToKeep = { readonly text: string; readonly file?: string; readonly shown?: false };
/** Shows it. */
export const toKeep: (given: ToKeep) => View = toKeepImpl;

/** What the member has given on a screen: what is typed in a field, blank where nothing is; what is chosen, `null` where
 *  nothing is, or ticked; the file; the rows picked in a table; and the reason and the password the shell asked for. */
export type Given = {
  readonly typed: (field: string) => string;
  readonly chosen: (field: string) => string | null;
  readonly ticked: (field: string) => readonly string[];
  readonly file: (field: string) => File | null;
  readonly picked: (table: string) => readonly string[];
  readonly reason: string;
  readonly password: string;
};

// ---- acts ----

/** Something the member has yet to give, said beside the act in place of sending it. */
export type Missing = { readonly missing: Phrase };

/** Sends an op as a step of the act that was pressed, with a file's bytes where it takes some, and returns its answer.
 *  Where it is refused or not answered the act stops there, and that is what stands beside the button; what sent it
 *  need not look. Only an op that a press alone would do may be a step: one with no rung or reversible, with nothing felt
 *  outside, nothing beyond undoing and no password to ask; and of these one with a rung only before the act (`first`),
 *  since of a step after it nothing is said. Any other is an act of its own, and throws. */
// canon:t6q5xx — Friction is as low as it can be, and rises with the rung
// canon:33xz5s — Every act has four beats: choose, see what it will refuse, author the reason, get a receipt
export type SendStep = <A, T extends JsonValue, C extends string, N extends Nature>(
  op: OpRef<A, T, C, N>,
  args: Arguments<A>,
  bytes?: { readonly at: readonly string[]; readonly file: Blob },
) => Promise<Answer<T, N>>;

/** Whose computer a session begins on. */
export type SignsIn = "own_device" | "shared_device";

/** How a screen offers an act.
 *
 *  - `on`, the id of the object it acts on, where its op has a target.
 *  - `key`, what tells it from another of its op on the same object under the same label. Acts in different rows (of a
 *    table, or of a `row` with a key) are told apart by the row. Two that nothing tells apart throw as they are drawn,
 *    since what is typed for one would stand in the other.
 *  - `args`, its arguments from what the member has given, or what is missing.
 *  - `first`, what takes time between the member's press and the sending: their key signs, or a large file is sent in
 *    parts, by `send`. It takes the arguments and returns them as they are to be sent, or what is missing. The button
 *    says that it is working meanwhile. Where a step was done and then the act was not, that is said beside the button,
 *    but for a step that changes only the member's own settings, and what the screen reads is read again. It is never run
 *    for a dry run, which is given `args` alone.
 *  - `every`, for several things picked, where the op takes one: its arguments for each, by its item, from those that
 *    `args` gave. One press and one reason serve them all, and the button says that each is done by itself. Each is sent
 *    in their order: one refused stops no other and is named with why, by `names`; where the program doesn't answer, the
 *    rest aren't sent, and how many were done is said. Not with `first`, `bytes` or `next`, nor for an act a password
 *    confirms.
 *  - `once`, with `every` alone: what the same press also does, by `send`, once they were sent and at least one was done.
 *    What `next` says of such a step holds for it.
 *  - `bytes`, a file sent with them, and where among them it goes.
 *  - `reason`: a reasoned act asks for one, unless the screen says that a field of its own holds it (`own`) or that the
 *    op takes none (`none`); any other act asks where the screen says that its op takes one (`asked`). A reason asked and
 *    never taken by `args` is a defect, and throws: no member writes one that is dropped.
 *  - `password`: the op takes the member's password among its arguments. Of an act whose op asks for it itself
 *    (`kernel/ops`' `asksPassword`) a screen says nothing: the shell asks for it, and sends it beside the arguments.
 *  - `forGood`, for an act that does something for good on this object as it now stands, or with what the member has
 *    given, though its op doesn't everywhere: the sentences that say what, or none. Where there is one, the act weighs as
 *    one that can never be undone: by its mark, its dialog, which gives the sentences, and on a phone. It is asked anew at
 *    each drawing and as the member gives something. Once answered the button is ready again, unless the op itself is
 *    done for good.
 *  - `warns`, for an act that can be done again until something else, such as a publication, makes what stands then
 *    permanent: the sentences that say so. The full dialog gives them; the act keeps its own weight, on a phone too.
 *  - `phone`: `larger` for an act that signs, publishes or sends; one that can never be undone is held so by itself.
 *  - `label` and `icon`, where the act's own name does not fit here; `tone`, `primary` for the screen's one main act.
 *  - `names`, how to name an item in a refusal, for those the screen shows.
 *  - `next`, what the same press also does once it is answered, by `send`, before the screen goes on. Where such a step is
 *    refused or not answered, the act stands and nothing is said, so only what the member can see and do again elsewhere
 *    belongs here.
 *  - `then`, what the screen does once it is answered. What the screen reads is read again in any case.
 *  - `refused`, what the screen does once the act itself was refused, told the refusal, which stands beside the button in
 *    any case: for a screen that asks for something only where the act refuses without it. It isn't told of what a step,
 *    a dry run or an item of `every` was refused.
 *  - `signs`, for the act that begins a session: the shell starts again as whoever signed in, at the address `opens`
 *    gives, or where they were going, or their home. Its arguments say whose computer it is too (`signIn`'s `computer`);
 *    where the member chose it, `signs` reads it from them as they were sent.
 *  - `ends`, for an act that ends this very session: once it is answered the shell goes on as from signing out in its own
 *    menu, in every tab of the browser. */
export type ActOptions<A, T extends JsonValue, _C extends string, N extends Nature> = {
  readonly on?: string;
  readonly key?: string;
  readonly args: (given: Given) => Arguments<A> | Missing;
  readonly first?: (args: Arguments<A>, given: Given, send: SendStep) => Promise<Arguments<A> | Missing>;
  readonly every?: (args: Arguments<A>) => readonly { readonly item: string; readonly args: Arguments<A> }[];
  readonly once?: (send: SendStep) => Promise<void>;
  readonly bytes?: (given: Given) => { readonly at: readonly string[]; readonly file: Blob } | null;
  readonly reason?: "own" | "asked" | "none";
  readonly password?: true;
  readonly forGood?: (given: Given) => readonly Phrase[];
  readonly warns?: readonly Phrase[];
  readonly phone?: "larger";
  readonly label?: Phrase;
  readonly icon?: IconName;
  readonly tone?: "primary" | "quiet";
  readonly names?: (item: string) => ViewPart;
  readonly next?: (answer: Answer<T, N>, given: Given, send: SendStep) => Promise<void>;
  readonly then?: (answer: Answer<T, N>) => void;
  readonly refused?: (refusal: RefusalCame) => void;
  readonly signs?: SignsIn | ((args: Arguments<A>) => SignsIn);
  readonly ends?: true;
  readonly opens?: string;
};

/** An act, drawn as a button that says what the act does, then its weight.
 *
 *  **It is drawn only where the caller may take it.** Until the program has said who is asking and what they are
 *  offered, nothing is. An op the caller's class is not offered, or one that their part in the team or the project
 *  doesn't allow, is not drawn at all. Where the object as it stands would refuse it, the refusal stands in its place.
 *  Where what the acts on an object need could not be read, that is said once for the object, and it is asked again.
 *
 *  **Its four beats.** Pressing chooses it. An act a member can undo runs. A reasoned one opens a field for the reason,
 *  which nothing fills. One that ends something, is signed, can never be undone or has an effect outside the record opens
 *  a dialog that says what it does and what follows, whatever its rung; so does one a password confirms, and one whose op
 *  asks for it by its arguments, once the program has said so. Where the op has a dry run, what it would refuse is shown
 *  there before it is sent, and asked again as the member gives more; that it is still asked, or could not be, is said
 *  too. Then the button says that it is working, and a second press does nothing, also after the dialog is left, which
 *  stops nothing that was sent; and the receipt says what was done, by whom and when, or the refusal stands beside it. The
 *  receipt stays though the act can no longer be taken. A press on which something in the page breaks is a defect and
 *  throws, and the member is told that it failed.
 *
 *  Of an act on a set, the button says how it applies, and every item refused is named with why. On a phone, an act that
 *  signs, publishes, sends or can never be undone says where to finish it. */
// canon:33xz5s — Every act has four beats: choose, see what it will refuse, author the reason, get a receipt
// canon:t6q5xx — Friction is as low as it can be, and rises with the rung
// canon:ey2qg5 — An act the member may not perform is absent, never grayed, and no act is drawn before the member is known
// canon:3y9hax — Every button answers a press in four states: pressed, working, answered, refused
export const act: <A, T extends JsonValue, C extends string, N extends Nature>(
  op: OpRef<A, T, C, N>,
  options: ActOptions<A, T, C, N>,
) => View = actImpl;

// ---- tables ----

/** A column: its heading, what it shows, its cell in a row, and what the rows are sorted by where they can be. A column
 *  of figures is set to the right. `undetermined` says of a row why this column's cell is undetermined there, and what
 *  evidence would help, or `null` where it is not. The cell is then drawn as undetermined in place of `cell`, and opens
 *  the row's panel at that; the first column's, which names the row, is told in the panel alone. */
export type Column<Row> = {
  readonly heading: Phrase;
  readonly means?: Phrase;
  readonly cell: (row: Row) => ViewPart;
  readonly undetermined?: (row: Row) => ViewPart;
  readonly sortedBy?: (row: Row) => string | number;
  readonly figures?: boolean;
};

/** What is held when rows are picked: the acts on them all, until when the set is held, and what changed since. */
export type HoldParts = {
  readonly acts: (picked: readonly string[]) => ViewPart;
  readonly until?: ViewPart;
  readonly changed?: ViewPart;
};

/** A table. Its first column names the row. `panel` is what opens beneath a row: where it came from, what is
 *  undetermined about it, and every act on it, which stand nowhere else. Where the row's name is a `thing`, the panel
 *  begins with the way to it, and what a column says is undetermined is told there too. `undetermined` says which rows
 *  have something undetermined that no column says, for the filter that keeps those alone. */
export type TableOptions<Row> = {
  readonly name: string;
  readonly rows: readonly Row[];
  readonly key: (row: Row) => string;
  readonly columns: readonly [Column<Row>, ...Column<Row>[]];
  readonly panel?: (row: Row) => ViewPart;
  readonly undetermined?: (row: Row) => boolean;
  readonly hold?: HoldParts;
  readonly empty?: View;
};
/** A table whose rows are acted on where they are. On a phone each row is a card, every value labeled. A row picked that
 *  is no longer among the rows is no longer picked. */
// canon:be8w1b — A table's rows are acted on where they are
// canon:05dwjr — A row's name opens a panel beneath it: where it came from, what is undetermined, and every act on that row
// canon:q1egev — The hold strip: how many, until when, and what changed since they were picked
export const table: <Row>(options: TableOptions<Row>) => View = tableImpl;

/** Rows of a list that may be picked and acted on together: the list's name on this screen, by which an act takes what is
 *  picked (`Given.picked`); its rows, each with its key and, where it can be picked, what names it (`pick`), when the box
 *  stands in place of its mark; what is held when some are; and what is said where there is no row. */
export type RowsOptions = {
  readonly name: string;
  readonly rows: readonly (RowParts & { readonly key: string; readonly pick?: ViewPart })[];
  readonly hold: HoldParts;
  readonly empty?: View;
};
/** Such a list, on its `sheet`, with the strip of what is held beneath it. What has columns is a `table`. */
// canon:q1egev — The hold strip: how many, until when, and what changed since they were picked
export const rows: (options: RowsOptions) => View = rowsImpl;

// ---- what was asked, beside the button that asks ----

/** The requests for work about a thing (`askedOfThing` of `ui/feed`), and the handles that begin as was typed. */
export type AskedRead = {
  readonly given: { readonly asked: readonly AskedShown[] };
  readonly each: readonly Reading<MembersPage>[];
};
/** What a screen that draws them remembers for them: how the handle being typed begins; the ground chosen, and for what;
 *  and what the member just removed for good, with whose work holds a copy of it yet. */
export type AskedMemory = {
  readonly handle: string | null;
  readonly ground: { readonly of: string; readonly is: ExpungeGround["ground"] } | null;
  readonly gone: { readonly says: AskedSays; readonly run: string | null; readonly others: readonly string[] } | null;
};
/** That memory, to begin with. */
export const NOTHING_ASKED: AskedMemory = NOTHING_ASKEDImpl;
/** Asks for the requests about a thing, kept fresh. */
export const askAsked: (of: { readonly kind: string; readonly id: string }, memory: AskedMemory) => Ask<AskedRead> =
  askAskedImpl;
/** A screen that draws them, which reads and remembers them as `askedWork`. */
export type AskedView = Pick<ScreenView<object, object>, "me"> & {
  readonly readings: { readonly askedWork?: Reading<AskedRead | undefined> | undefined };
  readonly memory: { readonly askedWork: AskedMemory };
  readonly remember: (some: { readonly askedWork: AskedMemory }) => void;
};
/** Draws those that a button beside it asks for or, where no button stands, all `but` those shown elsewhere on the screen;
 *  `null` where there is none: what is open, who has it as far as the member may know, how the assistant's work on it
 *  stands, and each act that is theirs. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export const askedHere: (
  view: AskedView,
  shows: readonly AskedSays[] | { readonly but: readonly AskedSays[] },
) => View | null = askedHereImpl;
/** A button that opens the assistant's panel beside the screen it stands on, or beside the page of a question or project
 *  whose work the panel is to show. Nothing is drawn where the assistant isn't there for the member. */
// canon:78xxc3 — Where no account reaches a member, the assistant is absent, and settings say "not connected"
export const openAssistant: (beside?: { readonly kind: string; readonly id: string } | null) => View =
  openAssistantImpl;

// ---- a screen ----

/** The rail's places, in its order. */
export type Place = "home" | "queue" | "find" | "add" | "projects" | "people" | "settings";

/** A screen's frame: `working`, with the masthead, the rail and the dock; `setup`; `public`, for someone with no
 *  account; or `published`, the clean sheet of a case. */
// canon:0wgzgq — The frames differ at a glance by ground, masthead and band
// canon:qpkqkt — Published pages and the pages for people without an account use their own frames
export type FrameName = "working" | "setup" | "public" | "published";

/** What the band of a working screen says: that this is not public, and who sees it; that a draft is shared for review,
 *  who outside can read it and until when; or that the case is another team's, read-only. The words are the screen's. */
export type Band = { readonly is: "working" | "review" | "imported"; readonly words: ViewPart };

/** What a screen's address names: the thing it is about, and a second, such as the project it was opened from; and the
 *  secret of a link somebody was handed (`handedAddress`), `null` where it was opened by none. The secret stands after the
 *  `#`, which no browser sends and no server's log holds; it is taken out of the browser's address and history as the page
 *  opens, and is held only by the screen it opened. */
export type Address = {
  readonly subject: string | null;
  readonly within: string | null;
  readonly secret: string | null;
};

/** The links somebody is handed, each opening the page where its secret is used: an invitation; the team's join link; a
 *  link to set a new password; the one-time password with which a team is claimed; and a reader's link to a review copy,
 *  whose secret is `reviewSecret`'s. */
export type HandedLink = "invitation" | "join_link" | "password_reset" | "claim" | "review_copy";
/** Takes a kind of link and its secret, and returns the link's address beneath the team's own. The screens that make such
 *  links and those that open them both have it from here. */
// canon:f726xp — A used or leaked invitation link reveals nothing
export const handedAddress: (kind: HandedLink, secret: string) => string = handedAddressImpl;
/** The address parts of the page each opens. */
export const HANDED: Readonly<Record<HandedLink, readonly string[]>> = HANDEDImpl;

/** What a reader's link to a review copy opens it with (`LinkPresented` of `slice/case-drafts`): the project, the grant
 *  and the grant's own secret. */
export type ReviewLink = { readonly project: string; readonly grant: string; readonly secret: string };
/** Takes all three and returns them as the one secret of the link's address (`handedAddress` of `review_copy`), so that
 *  no server's log holds any of them. */
// canon:9p0qcr — A recipient gets in by the grant's own secret, read-only, stored only as a hash
export const reviewSecret: (link: ReviewLink) => string = reviewSecretImpl;
/** Takes the secret such an address carried and returns the three, or `null` where it doesn't hold them all. */
export const readReviewSecret: (secret: string) => ReviewLink | null = readReviewSecretImpl;

/** How the member likes the interface: light or dark, or as the device is set; how soon explanations open; whether it
 *  makes sounds; and its language, always a tag, `en` for English. Whoever is signed in has what they chose on whatever
 *  device (`ownSettings` of `kernel/authority`), and the device's own language where they chose none. With nobody signed
 *  in, what this device keeps serves; a member's choices are kept on it only where it is their own. */
// canon:va8h7j — Member screens follow the device's light or dark setting, with a choice in settings; the public case follows the reader's
// canon:6214yv — Two levels of explanation: marks and names always, and guidance
// canon:4v1g1z — Sounds are each member's own choice and are off to start
// canon:xydv97 — Each member chooses their language; a missing translation falls back to English word by word, never blank
export type Liking = {
  readonly theme: "device" | "light" | "dark";
  readonly pace: "promptly" | "longer";
  readonly sounds: boolean;
  readonly language: string;
};

/** What is known of this device before somebody signs in: that whoever signed in here last said it is their own; and how
 *  the last session ended since the page was opened, `signed_out` by the member or `ended` by itself. */
// canon:cagrsg — Your team's page
export type DeviceKnown = { readonly own: boolean; readonly left: "signed_out" | "ended" | null };

/** A screen as it is being drawn: its address; the member, `null` where nobody is signed in; what it asked, by name; and
 *  its memory, which lasts while the member is on it. `me` can change meanwhile, since what they may do is read again
 *  after each act and from time to time. `remember` changes some of the memory and draws again. `offers` says whether the
 *  caller is offered an op, for words that turn on it. `go` opens an address; `print` prints. `liking` is what the member
 *  chose, and `choose` changes some of it: at once here, and, for one who is signed in, on every device they use, by
 *  `setOwnSettings`. A change the program refused lasts until the page is opened again; one it hasn't answered is sent
 *  again then. `device` is for the screen where they sign in. `team` is what the team is called outside the working
 *  frame: its name, else its short name; `null` while neither is known.
 *
 *  A panel of the dock stands beside a screen: `beside` is that screen's id, and `address` what it is about. Of a screen
 *  itself, `beside` is `null`.
 *
 *  `now` is the clock, in milliseconds: a screen reads no other. */
export type ScreenView<R, M> = {
  readonly address: Address;
  readonly beside: string | null;
  readonly me: MemberFacts | null;
  readonly readings: { readonly [K in keyof R]: Reading<R[K]> };
  readonly memory: M;
  readonly remember: (some: Partial<M>) => void;
  readonly offers: (op: { readonly name: string }) => boolean;
  readonly go: (address: string) => void;
  readonly print: () => void;
  readonly liking: Liking;
  readonly choose: (some: Partial<Liking>) => void;
  readonly device: DeviceKnown;
  readonly team: string | null;
  readonly now: () => number;
};

/** A screen the frame itself leads to, where there is one: the member's own `account`, from their menu; the `team`'s, from
 *  its name; `more`, the phone's fifth tab, with the places the others don't hold; and `about`, the short page that says
 *  what Civicsmith is, from "Made with Civicsmith". */
// canon:svzte0 — On a phone, the rail becomes five tabs and the dock a sheet
// canon:vd97x0 — Civicsmith is software, never an organization, a firm or a person, and is credited quietly
export type Landmark = "account" | "team" | "more" | "about";

/** One step of the path to a screen: its words, and the address it leads back to. */
export type PathStep = { readonly words: View; readonly to: string };

/** What a member's own device keeps for them on one screen's behalf: what is no part of the record, such as what they and
 *  the assistant said. It is kept by its member and that screen, so nobody else who signs in on the device is shown it,
 *  and stays once they sign out, in the browser's own store, shared by its tabs and as safe as the rest of the device.
 *  `all` answers everything kept, `null` where it can't be read. `keep` puts under a key what `made` gives for what stands
 *  there, `null` where nothing does, in one transaction, so that no other tab's write comes between; it writes nothing
 *  where `made` gives back what stood. It answers what stands there then, once it truly does, and `null` where the device
 *  hasn't done it. `drop` takes something away, and answers whether the device has done it. `heard` calls back each time
 *  another tab has changed something here, until what it returns is called; a tab that the browser put to sleep may miss
 *  one. How long anything is kept is the screen's to say. */
// canon:7z23py — Transcripts are internal notes, never in the record
export type DeviceKept = {
  readonly all: () => Promise<readonly JsonValue[] | null>;
  readonly keep: (key: string, made: (stood: JsonValue | null) => JsonValue) => Promise<JsonValue | null>;
  readonly drop: (key: string) => Promise<boolean>;
  readonly heard: (does: () => void) => () => void;
};

/** What a screen is given beyond being drawn, for one that hears another window or watches something as it goes on: the
 *  browser's window; the member, `null` where nobody is signed in; what changes its memory and draws it again; what asks
 *  the program something, once; and the clock, in milliseconds.
 *
 *  `tell` sends what a page says by itself and no member presses, such as that its member is there, and answers what came
 *  of it: only an op that could be a step after an act (`SendStep`), and any other throws. `isBefore` says whether it stands
 *  before the member now: the page is shown and not locked, and of a panel, the dock is open at it. `kept` is what the
 *  device keeps for them, `null` on a shared one, and with nobody signed in. */
export type ScreenDesk<M> = {
  readonly window: Window & typeof globalThis;
  readonly me: MemberFacts | null;
  readonly remember: (some: Partial<M>) => void;
  readonly ask: <T>(ask: Ask<T>) => Promise<Reading<T>>;
  readonly tell: <A, T extends JsonValue, C extends string, N extends Nature>(
    op: OpRef<A, T, C, N>,
    args: Arguments<A>,
  ) => Promise<Reading<Answer<T, N>>>;
  readonly isBefore: () => boolean;
  readonly kept: DeviceKept | null;
  readonly now: () => number;
};

/** What a screen is.
 *
 *  - `id`, its name in addresses and word keys. `at`, its address's parts, `:subject` and `:within` standing for what it
 *    is about: `["app", "question", ":subject", ":within"]`. The last may be left out of an address.
 *  - `frame`; `title`, its name, for the path and the browser's tab.
 *  - `named`, what the path and the tab call the particular thing the screen is about, in place of its name; `null` while
 *    that isn't known.
 *  - `head`, who heads a screen outside the working frame, under its path: the team, by its name (`team`), as on every
 *    public page unless it says otherwise; Civicsmith, with its mark and the team's name beside it (`civicsmith`), as on
 *    every setup page unless it says otherwise; or the screen itself (`own`), by `teamHead`.
 *  - `place`, whose entry of the rail it belongs to; `opensPlace`, whether that entry leads to it; `landmark`, which of
 *    the screens the frame leads to it is.
 *  - `opens`, the kinds of thing it opens, so that a name of one (`thing`) leads to it.
 *  - `takesBrought`, for the one screen that finishes what a member began with the program that keeps keys and sign-ins
 *    (`fleet/keyholder`). That program sends the browser to `/` with a query (its `Returned`, `KeyReturned` or
 *    `ProgramReturned`): the shell takes it out of the address and history at once, and opens this screen with it,
 *    without its `?`, as the address's `secret`. With nobody signed in it waits in the page's memory, for whoever signs in
 *    next, and is gone once they leave. Anybody can write such an address, so the screen takes nothing in it for true.
 *    Any other query changes nothing.
 *  - `path`, the steps between the place and the screen.
 *  - `band`, what a working screen's band says; the team's own sentence where it is left out.
 *  - `foot`, what stands at the foot of a published page, beside the credit: who signed it, and by which key.
 *  - `asks`, what it reads, by name, a panel's told which screen it stands beside, and each the clock; `memory`, what it
 *    remembers to begin with.
 *  - `begins`, called once as the screen comes before the member, where it needs more of the browser than being drawn; it
 *    returns what ends it, called as the member leaves.
 *  - `draw`, the screen: `heading` once, and all it shows. It only draws: it is called as often as anything changes. */
// canon:fgyexd — Every screen opens with its path in the same place
export type Screen<R, M> = {
  readonly id: string;
  readonly at: readonly string[];
  readonly frame: FrameName;
  readonly title: Phrase;
  readonly named?: (view: ScreenView<R, M>) => View | null;
  readonly head?: "team" | "civicsmith" | "own";
  readonly place?: Place;
  readonly opensPlace?: true;
  readonly landmark?: Landmark;
  readonly opens?: readonly string[];
  readonly takesBrought?: true;
  readonly path?: (view: ScreenView<R, M>) => readonly PathStep[];
  readonly band?: (view: ScreenView<R, M>) => Band;
  // canon:0wgzgq — The frames differ at a glance by ground, masthead and band
  readonly foot?: (view: ScreenView<R, M>) => ViewPart;
  readonly memory: M;
  readonly asks: (
    address: Address,
    memory: M,
    me: MemberFacts | null,
    beside: string | null,
    now: () => number,
  ) => { readonly [K in keyof R]: Ask<R[K]> };
  readonly begins?: (desk: ScreenDesk<M>) => () => void;
  readonly draw: (view: ScreenView<R, M>) => View;
};

/** A screen, whatever it reads and remembers. */
export type AnyScreen = Branded<{ readonly id: string }, "AnyScreen">;
/** Takes a screen and returns it as the shell holds it. */
export const defineScreen: <R, M>(screen: Screen<R, M>) => AnyScreen = defineScreenImpl;

/** Takes a screen's address parts and what it is about, and returns the address. */
export const screenAddress: (at: readonly string[], about?: Partial<Address>) => string = screenAddressImpl;

/** What the dock holds beside the work: the assistant's panel, or a wizard's guide. `asks` and `draw` are a screen's, and
 *  are told which screen it stands beside and what that is about. The frame names, widens, moves and closes it; `docked`
 *  gives it the rest. `serves` asks whether it is there for the member, by `each` where one answer isn't enough; it is
 *  there for nobody who isn't offered every op in `uses`, and then nothing on the page says that it could be. */
// canon:5em39g — The assistant is docked beside the screen it serves, and some of the work always stays visible
// canon:78xxc3 — Where no account reaches a member, the assistant is absent, and settings say "not connected"
export type Panel = {
  readonly screen: AnyScreen;
  readonly serves: Ask<boolean>;
  readonly uses?: readonly { readonly name: string }[];
};
/** What a panel of the dock draws: beside its name, a few words or one button, such as what is left of the day's limit;
 *  what it holds, which scrolls; and what always stays in view at its foot, such as the field to ask by. It is the whole
 *  of what the panel's `draw` returns, and stands inside nothing. */
export const docked: (given: {
  readonly beside?: ViewPart;
  readonly body: ViewPart;
  readonly foot?: ViewPart;
}) => View = dockedImpl;

/** What a screen is about, without the secret its address may carry. */
export type About = Pick<Address, "subject" | "within">;
/** What a wizard's guide is told and may do. It is told which screen is drawn and what that is about, and each act
 *  pressed on it or in its own panel, never a value. It may show the dock; open a screen by its id; and ring the button
 *  of an act on the screen, once, or `again` when the member asks, which opens the folds it stands in and brings them to
 *  it. Where the act is not on the page and a button that opens it is (`opens` of `PressOptions`), that one is rung in its
 *  place until the act is there. `ring` answers whether either is on the page now: where neither is yet, it is rung once
 *  it is, while the member stays there. `me` answers the member as they stand now, `null` with nobody signed in: an act of
 *  theirs or of somebody else's may make them an administrator, or no longer one, while the page is open. */
// canon:00kyqw — The wizard's guide rings the real control, and a labeled draft has a dashed edge
// canon:skfwwy — A wizard never says or submits anything for a member; the member alone presses an act's button
export type GuideDesk = {
  readonly onScreen: (told: (screen: string, about: About) => void) => void;
  readonly onAct: (told: (op: string, answered: boolean) => void) => void;
  readonly show: (shown: boolean) => void;
  readonly open: (screen: string, about?: Partial<About>) => void;
  readonly ring: (op: string | null, again?: boolean) => boolean;
  readonly me: () => MemberFacts | null;
};
/** Which wizards walk through a screen, by its id: `through` returns the name of each, none where there is none, and
 *  `offer` is called when the member presses the mark beside the screen's heading, "Show me how". */
export type Walks = { readonly through: (screen: string) => readonly View[]; readonly offer: (screen: string) => void };
/** A wizard's guide: its panel, what it does with its desk, and the screens where a wizard starts. */
// canon:126044 — The wizard mark is a walked path, never a gear
export type Guide = {
  readonly screen: AnyScreen;
  readonly begin: (desk: GuideDesk) => void;
  readonly walks?: Walks;
};

// ---- the whole ----

/** What the frame says of the team: its name, `null` where it has none; the short name it is known by where an address is
 *  shown, `null` where that can't be told; and the address of its logo, `null` without one. The name stands in words
 *  beside a logo. For a team with no name the short name stands in its place at the head of the public and setup pages,
 *  and in what the page states to Civicsmith's browser tool (`TEAM_MARK` of `tool/browser-capture`); the working frame
 *  says that the team has no name yet. */
// canon:nasjdn — A team may add its own logo; it is optional, and the team's name is always in words too
// canon:4za2hj — The team's display name leads where people read, its short name where an address or a signature is shown
export type TeamShown = {
  readonly name: string | null;
  readonly shortName: string | null;
  readonly logo: string | null;
};

/** How many items are open for the member, and whether everything that raises them answered: where something didn't, the
 *  count is of the rest, and the frame says that there may be more, at zero too. */
// canon:b0c12k — The feed says which of its sources answered, and a failed source never reads as "none"
export type OpenItems = { readonly count: number; readonly whole: boolean };

/** What the interface is put together from: every screen; the assistant's panel and the wizard's guide, each `null` where
 *  there is none; and what the frame shows on every screen: the team; its zone, `null` where it has stated none; how many
 *  items are open for the member, or `null` where nothing counts them (a count that can't be had is said as one that
 *  lacks everything); whether this is a test Civicsmith, or `null` where nothing says; and a language's words, or `null`
 *  where only English is held. Where these are only the parts that somebody not signed in needs, `rest` brings in what
 *  comes next, these among them, and what it brings has a `rest` of its own until all are here. */
export type InterfaceParts = {
  readonly screens: readonly AnyScreen[];
  readonly assistant: Panel | null;
  readonly guide: Guide | null;
  readonly team: Ask<TeamShown>;
  readonly zone: Ask<string | null>;
  readonly openItems: Ask<OpenItems> | null;
  readonly test: Ask<boolean> | null;
  readonly language: ((language: string) => Promise<Readonly<Record<string, string>> | null>) | null;
  readonly rest?: () => Promise<InterfaceParts>;
};

/** The browser the interface runs in: its window, and its clock, in milliseconds. */
export type Browser = { readonly window: Window & typeof globalThis; readonly now: () => number };
/** The interface, running: it opens an address, and ends, taking down all it set. */
export type Interface = { readonly go: (address: string) => void; readonly end: () => void };

/** Takes the browser and the parts, and starts the interface in the page `pageHtml` wrote. Two screens with one id, one
 *  place, one landmark or one kind they open, or that one address could open with nothing to choose between them, are a
 *  defect, and throw. Of two an address could open, the one with more words of its own is meant: `question/new` before
 *  `question/:subject`.
 *
 *  **What comes later.** Parts that have a `rest` serve somebody who isn't signed in, at the addresses of their screens;
 *  they may have no screen yet, and the page says that it is loading. The rest is brought in once somebody is signed in,
 *  all of it before anything of theirs is drawn, and, as far as it takes, once an address opens none of those screens. So
 *  are the words of `edge/words` that the page was not sent, once a drawing asks for one: no word is ever shown as its
 *  key, or left out. What can't be had is said to be unread, and asked for again; where that fails again though the
 *  program answers, the page is loaded anew, since a release replaced meanwhile no longer gives its files. A refusal whose
 *  words can't be had is said by its code until they can, and nothing typed is lost.
 *
 *  **Who is signed in** is asked of the program and never of the member. With nobody signed in, an address of the
 *  working frame leads to the page at `/`, and back to itself once somebody is. While the program can't say, the page
 *  says so and asks again.
 *
 *  **Away from the device.** On a member's own, after 30 minutes with nothing done the screen is taken away and the
 *  session ended; the password brings it back as it was, with what was typed; after 12 hours more it is gone. A page
 *  closed or loaded again meanwhile asks for the password alone, and opens at its address, without what was typed. On a
 *  shared one the session ends after 15 minutes. What any of the browser's tabs does counts for all. A session that could
 *  not be ended is said to stand, and is ended as soon as it can be.
 *
 *  **What is kept on the device,** and nothing of the record: the rail's and the dock's width and side, light or dark,
 *  the language, how soon explanations open, sounds, when something was last done, and, while a member's own device is
 *  locked, for whom; and on a member's own, what a screen keeps there for them (`DeviceKept`). */
// canon:weh7q9 — Every working screen has the same anatomy: masthead, band, rail, the work and the dock
// canon:p6kewz — You are who you signed in as: no screen asks who you are, and no one acts as anyone else
// canon:cagrsg — Your team's page
export const startInterface: (browser: Browser, parts: InterfaceParts) => Promise<Interface> = startInterfaceImpl;

/** Takes the address of the interface's program, and returns the page it runs in, for whoever serves the interface's
 *  files at every address of the working, setup and public frames. It holds no script or style of its own, so that it may
 *  be served forbidding both; whoever serves it says what a browser holds it to. */
// canon:0c8e49 — Everything the interface needs ships inside the team's own installation: no outside fonts, analytics or trackers
export const pageHtml: (script: string) => string = pageHtmlImpl;

// ---- for tests ----

/** Takes a view and returns the key of every word in it, explanations included, in order. For a screen's tests, which
 *  check a word's key and never its English. */
// canon:jfr22y — A test checks a word's key, never its English
export const keysIn: (view: View) => readonly WordKey[] = keysInImpl;
/** Takes a view and returns the name of the op of every act in it, those in a table's panels included, in order. */
export const actsIn: (view: View) => readonly string[] = actsInImpl;
/** Takes every screen of an interface, and throws where two stand in each other's way, as `startInterface` would as it
 *  starts. For the test of whoever joins the screens of several packages, which needs no browser for it. */
export const refuseClashes: (screens: readonly AnyScreen[]) => void = refuseClashesImpl;
