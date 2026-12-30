// The contract of `tool/browser-capture`: Civicsmith's own browser tool, with which a member gives their team the page
// they are looking at. It has two sides, and both are here so that they agree on every word they exchange: the tool,
// in the member's browser, which reads one page when pressed; and the receiving side of the team's own page, where the
// member is signed in, sees what came, and files it as they file any upload.
// The tool passes a copy from one tab to another inside the member's browser, and sends nothing of it, or of the
// member, anywhere else. All it asks of the network is the source, again, for the file a tab shows or a page's pictures
// and styles, those alone that the browser had asked for itself. It holds no credential, calls no op, and never learns
// who the member is. It runs only when pressed. It holds no words, and reaches the browser only through the host its
// entry gives it.

import type { AddressCode, OwnHost, readPublicAddress } from "@civicsmith/intake-fetch";
import type { HandOver, HandOverMeans, OwnBrowserAddress, OwnBrowserCost } from "@civicsmith/intake-member-sign-ins";
import type { Branded, Instant, JsonValue, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { Clock, Randomness } from "@civicsmith/kernel-store";
import {
  PRESSED_FILE as PRESSED_FILEImpl,
  TOOL_PERMISSIONS as TOOL_PERMISSIONSImpl,
  toolManifest as toolManifestImpl,
} from "./src/manifest.ts";
import { lookAtPage as lookAtPageImpl } from "./src/page/look.ts";
import { pieceOfPage as pieceOfPageImpl } from "./src/page/piece.ts";
import { takePage as takePageImpl } from "./src/page/take.ts";
import { receiveCopy as receiveCopyImpl } from "./src/receive.ts";
import {
  PIECE_BYTES as PIECE_BYTESImpl,
  readPageSays as readPageSaysImpl,
  readToolSays as readToolSaysImpl,
  TOOL_OLDEST as TOOL_OLDESTImpl,
  TOOL_PROTOCOLS as TOOL_PROTOCOLSImpl,
} from "./src/says.ts";
import {
  cleanStated as cleanStatedImpl,
  GIVE_PATH as GIVE_PATHImpl,
  isToolOrigin as isToolOriginImpl,
  largestOf as largestOfImpl,
  parseTeamOrigin as parseTeamOriginImpl,
  parseToolVersion as parseToolVersionImpl,
  STATED_LIMITS as STATED_LIMITSImpl,
  WAIT_LIMITS as WAIT_LIMITSImpl,
} from "./src/stated.ts";
import {
  ALWAYS_TAKEN as ALWAYS_TAKENImpl,
  GIVING_COSTS as GIVING_COSTSImpl,
  NEVER_TAKEN as NEVER_TAKENImpl,
} from "./src/told.ts";
import { startTool as startToolImpl } from "./src/tool.ts";

// ---- what each browser is asked for ----

/** The browsers the tool is built for. `edge` is Chrome's build given to Edge's own store; `firefox` and `safari`
 *  include their phones' and tablets' browsers that take extensions. */
export type ToolBrowser = "chrome" | "edge" | "firefox" | "safari";

/** A release of the tool, as every browser's manifest writes one: one to four whole numbers with dots between. */
export type ToolVersion = Branded<string, "ToolVersion">;
/** The value is no such version. */
export type ToolVersionMalformed = "tool_version_malformed";
/** Reads a version from outside. */
export const parseToolVersion: (value: unknown) => Outcome<ToolVersion, ToolVersionMalformed> = parseToolVersionImpl;

/** Everything the tool asks a browser for: `activeTab`, the tab the member pressed it on; `scripting`, to read there;
 *  and `storage`, for the teams' addresses. It asks for no site, at installation or later. How far `activeTab` reaches
 *  is the browser's: in Firefox and Safari to the one document, in Chrome and Edge to every page of that origin until
 *  the tab leaves it. The tool holds itself to less than they allow: it runs in the pressed tab alone, and takes
 *  nothing but from the document it looked at (`LookMark`). */
// canon:r3y9ev — The browser tool reads one page at a press, asks for no site, holds no credential, and leaves out hidden text and what stands in fields
export const TOOL_PERMISSIONS: readonly ["activeTab", "scripting", "storage"] = TOOL_PERMISSIONSImpl;

/** The one script of the tool's entry that the manifest names, at the root of the package: the browser runs it when the
 *  member presses the tool, and at nothing else. */
export const PRESSED_FILE: "pressed.js" = PRESSED_FILEImpl;

/** Takes a browser and a version, and returns the manifest of the tool's build for it, its name and description being
 *  the messages `ManifestWordKey` names. Every build is of manifest version 3 and names exactly `TOOL_PERMISSIONS`: no
 *  site and no optional permission, no script that a page is given by itself, no page of the tool's that a site may
 *  open or frame, and no site or tool that may send it messages. Its own pages may load nothing from outside the
 *  package and connect nowhere. It is off in private windows where the browser lets a tool say so (`private_window`
 *  covers the rest). For Firefox it declares that website content and browsing activity leave the browser, and the
 *  oldest version that shows that to a person installing it. It names no id for Firefox: Mozilla signs no such tool
 *  without one, and it can never change after, so `app/browser-tool` adds the publisher's. */
// canon:r3y9ev — The browser tool reads one page at a press, asks for no site, holds no credential, and leaves out hidden text and what stands in fields
export const toolManifest: (browser: ToolBrowser, version: ToolVersion) => { readonly [key: string]: JsonValue } =
  toolManifestImpl;

// ---- what others state ----

/** The most characters taken of each thing that a page, another window or the device's storage states: 8,192 of an
 *  address, 1,000 of a title, 200 of a team's name or a file's, 255 of a media type; and 32 protocol versions. */
export const STATED_LIMITS: {
  readonly address: 8_192;
  readonly title: 1_000;
  readonly teamName: 200;
  readonly fileName: 200;
  readonly mediaType: 255;
  readonly protocols: 32;
} = STATED_LIMITSImpl;

/** Takes text a page states and the most characters to keep, and returns it fit to be shown: without control characters
 *  and those that change the direction of what is around them, each run of white space made one space, trimmed, and
 *  cut. Every title and team's name in a view, an offer or the device's storage has been through it. */
export const cleanStated: (stated: string, most: number) => string = cleanStatedImpl;

// ---- how long each waits ----

/** How long anything is waited for, in milliseconds. Neither side waits for the other without an end.
 *  - `answer`, a minute: either side, for the other's next message, once one is owed.
 *  - `copy`, ten minutes: the tool, for the copy to be made; the team's page allows a minute more for the offer.
 *  - `sign_in`, half an hour: the tool, from the first `sign_in` until the page is `ready`, however often it loads.
 *  - `unused`, an hour: the copy, in the source's page, since it was made or a piece was last asked for. */
export const WAIT_LIMITS: {
  readonly answer: 60_000;
  readonly copy: 600_000;
  readonly sign_in: 1_800_000;
  readonly unused: 3_600_000;
} = WAIT_LIMITSImpl;

// ---- the team's own site ----

/** The origin of a team's Civicsmith: `https`, its host in lower case and in ASCII form, and its port if it has one.
 *  It alone says which team a copy goes to; a name never does. */
export type TeamOrigin = Branded<string, "TeamOrigin">;
/** The value is no `https` origin. */
export type TeamOriginMalformed = "team_origin_malformed";
/** Reads an origin from outside, or the origin of an address. */
export const parseTeamOrigin: (value: unknown) => Outcome<TeamOrigin, TeamOriginMalformed> = parseTeamOriginImpl;

/** The name of the `<meta>` element that every page of a team's Civicsmith carries, its content being the team's name.
 *  Any site can carry one: it lets the tool offer to keep the site as a team, and is no proof that it is one. */
export const TEAM_MARK = "civicsmith-team";
/** The path, on every team's origin, of the page that receives a copy. The tool opens no other, and no site states
 *  another. */
export const GIVE_PATH: "/give" = GIVE_PATHImpl;

/** A team the member keeps in the tool: its origin, the name its page stated then, and when it was kept. A list of
 *  these is all the tool keeps, on this device alone and never in the browser maker's account. */
// canon:r3y9ev — The browser tool reads one page at a press, asks for no site, holds no credential, and leaves out hidden text and what stands in fields
export type TeamKept = { readonly origin: TeamOrigin; readonly name: string; readonly kept: Instant };

// ---- what is taken of a page, and what is left ----

/** What kind of copy a page gives. */
export type CopyKind =
  /** A file the tab shows, such as a PDF: the bytes the source sent when the tool asked for it again. */
  | "as_sent"
  /** A web page: one HTML file made by the tool from what the page was showing, its styles and pictures written into
   *  it. It is no copy of the bytes the source sent, and says so at its own head (`SAVED_PAGE_MARK`). */
  | "as_shown";

/** What the tool leaves out of a page it makes a copy of, each counted. The page and every frame and part of it that
 *  the tool can read are held to the same rules. */
// canon:r3y9ev — The browser tool reads one page at a press, asks for no site, holds no credential, and leaves out hidden text and what stands in fields
export type LeftOutKind =
  /** Scripts, with whatever they hold, and every attribute that shows nothing. */
  | "scripts"
  /** What stands in a field, typed or filled in, whatever its kind: a password, a search, a choice, and any part of the
   *  page that can be typed in, such as an unsent message. The field stays, empty. */
  | "field_entries"
  /** What the page holds and does not show, as the browser lays it out: what is given no room or marked not to be seen,
   *  as a closed menu or section, a hidden field or a comment is; what is wholly transparent, or of size nought; and
   *  what is cut to a point or placed where no scrolling reaches, as words for a screen reader alone are. What is only
   *  covered by something else, or of the colour of its background, counts as shown: no browser says so reliably. So
   *  does what a mask or a clip drawn elsewhere in the page cuts off, or a clip of a form not listed at `takePage`; and
   *  the words of a style (`::before`) that a box cuts off. The member opens a section first to have it taken. */
  | "hidden"
  /** A frame of another origin, or one the page keeps apart as if it were. The page's own frames are taken. */
  | "other_origins_frames"
  /** Sound and moving pictures. */
  | "media"
  /** A picture, style, drawing or closed part that the browser did not let the tool read, as it mostly does not where a
   *  page keeps its pictures on another host, or had not itself asked for yet, as it may not have far down a page; or
   *  that would pass the size limit; or what lies deeper in the page, or takes longer to measure, than a browser lets
   *  a tool go on for. */
  | "parts_unread";

/** What was left out of one copy: each kind with how many, those with none not listed. Nothing of `as_sent`. */
export type LeftOut = readonly { readonly what: LeftOutKind; readonly count: number }[];

/** What the member is told is left, before they act: what a copy leaves out, and what the tool never reads at all: the
 *  browser's cookies, stored data and saved passwords; other tabs and windows; and what they visited before. */
// canon:r3y9ev — The browser tool reads one page at a press, asks for no site, holds no credential, and leaves out hidden text and what stands in fields
export type NeverTaken = LeftOutKind | "cookies_and_passwords" | "other_tabs" | "history";
/** Every one for each kind of copy, in the order shown. A file is taken whole, whatever it holds, so for `as_sent`
 *  there is no `LeftOutKind` among them. */
export const NEVER_TAKEN: Readonly<Record<CopyKind, readonly NeverTaken[]>> = NEVER_TAKENImpl;

/** What the member is told is taken, before they act. */
export type AlwaysTaken =
  /** The page's address, whole: some addresses hold a key to an account. */
  | "address"
  /** All the words the page shows, down to its end, their own name or messages included where the page shows them. */
  | "words_shown"
  /** The page's pictures and styles, so far as the browser lets the tool read them. Some may be missing. */
  | "pictures_and_styles"
  /** The addresses its links lead to. */
  | "link_addresses"
  /** The whole file: what is filled in, noted or hidden in it too. */
  | "whole_file";
/** Every one for each kind of copy, in the order shown: `address` and `whole_file` for `as_sent`, and all but
 *  `whole_file` for `as_shown`. */
export const ALWAYS_TAKEN: Readonly<Record<CopyKind, readonly AlwaysTaken[]>> = ALWAYS_TAKENImpl;

/** What acting costs the member, each shown before they act: fetch's costs of using one's own browser, and the
 *  tool's own. */
// canon:qpt20g — A member may fetch a document from their own browser or network, by one act of theirs, and it enters as received material
// canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
export type GivingCost =
  | OwnBrowserCost
  /** The browser may ask the source again for the file, or for a picture or style of the page, as reloading would. The
   *  tool asks for no picture that the browser had not; but as the page is read to its end, the browser may ask for
   *  what it had put off until the member scrolled there, of whichever host the page names. */
  | "source_may_be_asked_again"
  /** The page's address is one over http, so anyone between the source and the member could have changed what came. */
  | "connection_unprotected"
  /** The file is what the browser holds of that address or what the source answers now, and either may differ from what
   *  the tab shows: a report renewed each day, or what a form led to. The tool cannot tell which of the two it was given,
   *  nor compare it with the tab. */
  | "file_may_differ";
/** Every such cost for each kind of copy, in the order shown. Each holds all of fetch's `OWN_BROWSER_COSTS`;
 *  `file_may_differ` is of `as_sent` alone, and `connection_unprotected` of neither: `BeforeGiving` adds it, last, where
 *  the address is one over http. */
// canon:qpt20g — A member may fetch a document from their own browser or network, by one act of theirs, and it enters as received material
export const GIVING_COSTS: Readonly<Record<CopyKind, readonly GivingCost[]>> = GIVING_COSTSImpl;

/** Takes a copy's media type and answers the most bytes of it the tool passes on and the team's page takes: 50 MiB for
 *  a picture or a table of values, capture's limits for those kinds, and 100 MiB for anything else, since a copy is
 *  held in the browser's memory. Only an archive may be larger for capture, and a member brings one by saving it. */
// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
export const largestOf: (mediaType: string) => 52_428_800 | 104_857_600 = largestOfImpl;

/** The name of the `<meta>` element at the head of a page the tool made, its content the canonical JSON of
 *  `SavedPageStated`. It is a statement anyone could write, and evidence of nothing. */
export const SAVED_PAGE_MARK = "civicsmith-saved-page";
/** What such a page states of itself. */
export type SavedPageStated = {
  readonly copy: "as_shown";
  readonly address: string;
  readonly takenAt: Instant;
  readonly left: LeftOut;
  readonly tool: ToolVersion;
};

// ---- the three functions that run in the page ----

// Each is handed to the browser to be run in the tab, in a world of the tool's own that the page's scripts can neither
// see nor change. It is taken there as text, so it closes over nothing, and both what it is given and what it answers
// are JSON. What it answers is a page's content: text to be shown as text, and never obeyed.

/** Marks one look at one document. It is drawn by the tool and kept in the tool's own world in that page. */
export type LookMark = Branded<string, "LookMark">;

/** What a first look tells: the address and title; the type the browser gives the document, `file` being whether that
 *  is anything but a web page; and the name `TEAM_MARK` states, `null` where the page carries none. */
export type PageSeen = {
  readonly address: string;
  readonly title: string;
  readonly mediaType: string;
  readonly file: boolean;
  readonly teamName: string | null;
};
/** Leaves the mark, and answers what a first look tells, each thing but the address cut to its limit. It reads nothing
 *  else, asks the source nothing and changes nothing the page can see. */
export const lookAtPage: (mark: LookMark, limits: typeof STATED_LIMITS) => PageSeen = lookAtPageImpl;

/** The document the member was shown is gone: the tab moved on, or its address changed. Nothing was taken. */
export type PageChanged = "page_changed";
/** The copy would be over the largest allowed. */
export type CopyTooLarge = "copy_too_large";
/** The file could not be read again: the source refused, sent another type than the tab shows, or led elsewhere. */
export type FileNotRead = "file_not_read";

/** A copy made and waiting in the page: its kind, size, and what it leaves out. */
export type PageTaken = { readonly copy: CopyKind; readonly bytes: number; readonly left: LeftOut };
/** Takes the mark, the address the member was shown, the largest size, the head's other facts and how long an unused
 *  copy is kept, and makes the copy, which it keeps in the tool's own world in the page and lets go by itself after
 *  that long. A web page's holds what the page shows and nothing of `LeftOutKind`: elements that are not shown are left
 *  whole, and of the others only the attributes that say how or what they show, or where a link leads. How each looks
 *  is written as the browser worked it out, so a style kept on another host is not missed where its rules cannot be
 *  read. A clip is judged where it is `clip`, or `clip-path` as an inset, a circle or ellipse of a stated size, a
 *  polygon or a path. A file is asked for at its own address, from what the browser already holds where it can, and
 *  with the member's sign-in at that site, as the tab itself asked. */
// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
// canon:r3y9ev — The browser tool reads one page at a press, asks for no site, holds no credential, and leaves out hidden text and what stands in fields
export const takePage: (order: {
  readonly mark: LookMark;
  readonly address: string;
  readonly largest: number;
  readonly takenAt: Instant;
  readonly tool: ToolVersion;
  readonly keepFor: number;
}) => Promise<Outcome<PageTaken, PageChanged | CopyTooLarge | FileNotRead>> = takePageImpl;

/** The size of each piece of a copy but its last: 4 MiB. */
export const PIECE_BYTES: 4_194_304 = PIECE_BYTESImpl;
/** Takes the mark and a piece's place from 0, and answers that piece in base64; `null` where there is no such piece or
 *  no copy. A place of -1 lets the copy go, one still being made too, and answers `null`. */
export const pieceOfPage: (mark: LookMark, index: number) => string | null = pieceOfPageImpl;

// ---- what the tool and the team's page say to each other ----

// Each says it by the browser's `postMessage` between two windows. The tool addresses every message to the one team's
// origin, so that the browser itself delivers it nowhere else, and hears only the window it opened, at that origin.
// The page hears only the window that opened it, and only where that is a browser tool. Whatever does not read as one
// of these is passed over in silence, whoever sent it.
// Each loading of the team's page begins the exchange afresh with `here`, so signing in may load it again. The tool
// answers each, and offers the same copy again from its first piece, until a page has said `have_it`. The browser keeps
// the order of messages, and a page hears an offer only after its own `ready` and a piece only when it asked for that
// one, so what was meant for the page before is passed over.

/** The versions of this exchange the tool speaks, newest first. A team updates its Civicsmith when it chooses and a
 *  store updates the tool by itself, so the tool goes on speaking every version that a supported release speaks. */
export const TOOL_PROTOCOLS: readonly number[] = TOOL_PROTOCOLSImpl;
/** The oldest release of the tool this release of Civicsmith takes a copy from. It is raised when an older one is
 *  withdrawn for a fault. */
export const TOOL_OLDEST: ToolVersion = TOOL_OLDESTImpl;

/** What the tool states of the copy it offers: where it is from, the title or `null`, a file name made from them, its
 *  type, its kind and size, when it was taken by this device's clock, what it leaves out, and the tool's browser and
 *  release. All of it is what this browser says, as a saved file's facts would be. The name holds no path, control or
 *  direction-changing character, begins with no dot, and has the ending of its type where the type has one. */
// canon:7q4pf8 — A file name the member gives is the member's statement; the stored file is named from its digest
export type Offered = {
  readonly address: string;
  readonly title: string | null;
  readonly name: string;
  readonly mediaType: string;
  readonly copy: CopyKind;
  readonly bytes: number;
  readonly takenAt: Instant;
  readonly left: LeftOut;
  readonly browser: ToolBrowser;
  readonly tool: ToolVersion;
};

/** What the tool says. */
export type ToolSays =
  /** It answers each `here`, saying what it is and which versions it speaks. */
  | { readonly civicsmith: "hello"; readonly protocols: readonly number[]; readonly tool: ToolVersion }
  /** It offers a copy. Said only once the page is `ready`. */
  | { readonly civicsmith: "offer"; readonly protocol: number; readonly offered: Offered }
  /** A piece the page asked for. */
  | { readonly civicsmith: "piece"; readonly index: number; readonly bytes: Uint8Array }
  /** There is no more to come: the giving ended at the tool's side. */
  | { readonly civicsmith: "stopped" };

/** This release of the tool is older than any the team's Civicsmith takes from (`TOOL_OLDEST`). */
export type ToolTooOld = "tool_too_old";
/** The team's Civicsmith is too old, or too new, to share a version with this release of the tool. */
export type NoSharedProtocol = "no_shared_protocol";
/** The team's Civicsmith takes no copy from that address. Its page says why. */
export type AddressNotTaken = "address_not_taken";

/** What the team's page says. Nothing in it tells who the member is. All but `here` is addressed to the browser tool
 *  that said `hello`, so that no website which opens the page learns whether a member is signed in on it. */
export type PageSays =
  /** It is there. Said each time it loads, to whatever window opened it, before anything is known of that window. */
  | { readonly civicsmith: "here" }
  /** A member has first to sign in on it. */
  | { readonly civicsmith: "sign_in" }
  /** A member is signed in on it, and it will take an offer in this version. */
  | { readonly civicsmith: "ready"; readonly protocol: number }
  /** It takes nothing from this release of the tool, or not this copy. */
  | { readonly civicsmith: "refused"; readonly why: ToolTooOld | NoSharedProtocol | AddressNotTaken }
  /** It asks for a piece. */
  | { readonly civicsmith: "next"; readonly index: number }
  /** It has the whole copy, and the tool lets its own go. The member has still to file it. */
  | { readonly civicsmith: "have_it" }
  /** It takes no more of it. */
  | { readonly civicsmith: "stopped" };

/** The message is none of these or not in this shape, states more than `STATED_LIMITS` allows, names a kind twice in
 *  what is left out, offers as a page the tool made what is no HTML or as a file what is a web page, or holds a title or
 *  name that is not as its own promise says. */
export type NotOurs = "not_ours";
/** Reads what a window was sent, as the team's page reads the tool's. */
export const readToolSays: (value: unknown) => Outcome<ToolSays, NotOurs> = readToolSaysImpl;
/** Reads what a window was sent, as the tool reads the team's page's. */
export const readPageSays: (value: unknown) => Outcome<PageSays, NotOurs> = readPageSaysImpl;

// ---- the tool ----

/** The browser lets no tool read this tab: one of its own pages, its store, or, in Firefox, a PDF. */
export type ClosedToTools = "closed_to_tools";
/** The tab the page was in was closed, or left that document where the browser tells documents apart, or the browser took
 *  the access back; or the page answered nothing, as one that stands still does. */
export type PageGone = "page_gone";

/** Why nothing can be taken here. An address that `beginOwnBrowserFetch` would refuse is told here, by fetch's own
 *  reading of it (`ToolHost.readAddress`), so that the member learns it before they act. They can still save the
 *  page or file themselves and drop it in. */
// canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
export type CannotTake =
  | ClosedToTools
  | AddressCode
  /** It is no `http` or `https` address, such as a file on this device. */
  | "no_web_address"
  /** The address is longer than `STATED_LIMITS` allows. */
  | "address_too_long"
  /** It is a page of the only team the member keeps, and a team takes no copy of its own pages. */
  | "teams_own_page"
  /** The window is a private one. */
  | "private_window"
  /** The tool's own page was loaded again, or opened by no press, so it has no page to look at. Its entry shows this by
   *  itself: `startTool` is for a press. */
  | "not_pressed";

/** The member stopped it, on the side that says so. */
export type YouStopped = "you_stopped";

/** Why a giving ended with nothing passed on, or not all of it. The copy in the team's page, if any, is dropped. */
export type GivingStopped =
  | PageChanged
  | CopyTooLarge
  | FileNotRead
  | PageGone
  | ToolTooOld
  | NoSharedProtocol
  | AddressNotTaken
  /** The copy was not made within `WAIT_LIMITS.copy`. */
  | "copy_too_slow"
  /** The browser did not let the tool open the team's page. */
  | "window_blocked"
  /** The team's page said nothing within `WAIT_LIMITS.answer`, at any stage where it owed an answer: no Civicsmith is
   *  there, the page went elsewhere or stopped working, or this browser parts the two windows. */
  | "team_silent"
  /** No member signed in on the team's page within `WAIT_LIMITS.sign_in`. */
  | "not_signed_in"
  /** The browser says the team's page is closed. It says so too of a page that cut itself off from the tool. */
  | "window_gone"
  /** The team's page stopped taking it. */
  | "team_stopped"
  | YouStopped;

/** What the member is shown before they act: the address, title and type of this page; what kind of copy it gives, and
 *  for that kind what is taken, what is not, each cost and the most bytes; and the teams they keep, but for one whose
 *  own page this is. `chosen` is the only one where they keep one, and `null` where they keep several, so that a team
 *  is always picked and never assumed. The screen shows a team's origin beside its name. */
// canon:qpt20g — A member may fetch a document from their own browser or network, by one act of theirs, and it enters as received material
// canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
// canon:r3y9ev — The browser tool reads one page at a press, asks for no site, holds no credential, and leaves out hidden text and what stands in fields
export type BeforeGiving = {
  readonly address: string;
  readonly title: string;
  readonly mediaType: string;
  readonly copy: CopyKind;
  readonly takes: readonly AlwaysTaken[];
  readonly leaves: readonly NeverTaken[];
  readonly costs: readonly GivingCost[];
  readonly largest: number;
  readonly teams: readonly TeamKept[];
  readonly chosen: TeamOrigin | null;
};

/** A page that says it is a team's Civicsmith, by `TEAM_MARK`. The member may keep it by a press of its own, having
 *  been shown its origin and that any site can say so. `kept` is whether it is kept already, and may be forgotten here.
 *  `others` are the teams kept at other origins, always shown before one more is kept, since a name can be made to look
 *  like another's in ways no comparison finds; `alike` are those of them whose name is the same once case, width, white
 *  space and characters that show nothing are set aside. */
export type TeamFound = {
  readonly origin: TeamOrigin;
  readonly name: string;
  readonly kept: boolean;
  readonly others: readonly TeamKept[];
  readonly alike: readonly TeamOrigin[];
};

/** What the tool's page shows. `found` is `null` where the page carries no mark, an empty one, or is not at an `https`
 *  origin. It stands beside what the page gives and never in its place, so that no site can keep itself from being
 *  given by carrying a mark. */
export type ToolView =
  | { readonly at: "looking" }
  /** Pressed on a page to give. With no team kept, the page says how to keep one, and nothing can be given yet. */
  | { readonly at: "before"; readonly before: BeforeGiving; readonly found: TeamFound | null }
  | { readonly at: "cannot"; readonly why: CannotTake; readonly found: TeamFound | null }
  /** The team's page was opened and has not answered, or waits for the member to sign in there. */
  | { readonly at: "waiting"; readonly team: TeamOrigin; readonly for: "team_page" | "sign_in" }
  | { readonly at: "giving"; readonly team: TeamOrigin; readonly passed: number; readonly bytes: number | null }
  /** The team's page has the copy, and the tool has let its own go. It is in no record until the member files it there,
   *  and if that page is closed or loaded again first, the page has to be given again. */
  | { readonly at: "given"; readonly team: TeamOrigin; readonly left: LeftOut }
  /** `savable`: a copy was made and is still here, and `saveCopy` writes it to this device to be dropped in by hand. It
   *  is let go once written, at `stop`, or after `WAIT_LIMITS.unused`. */
  | { readonly at: "stopped"; readonly why: GivingStopped; readonly savable: boolean };

/** A window the tool opened on a team's page. The tool can tell that it closed, and never where it went. It can send
 *  the tool's own tab to another address, as any opened window can: the giving then ends as at the tool's closing. */
export type TeamWindow = {
  /** Says something to it, addressed to that origin and to no other. */
  readonly say: (says: ToolSays, to: TeamOrigin) => void;
  /** Whether the browser says it is closed. The tool asks at least once in each `WAIT_LIMITS.answer`. */
  readonly closed: () => boolean;
};

/** What the tool does outside itself. Its entry gives it, one for each time the tool is pressed, bound to the tab it
 *  was pressed on; it has no other reach. */
export type ToolHost = {
  readonly browser: ToolBrowser;
  readonly version: ToolVersion;
  /** Whether that tab is in a private window. */
  readonly privateWindow: boolean;
  /** Runs one of the three functions in that tab's own document, in the tool's own world; or says that the browser does
   *  not let it, or that the tab is gone. */
  readonly inPage: <A extends readonly unknown[], T>(
    run: (...given: A) => T | Promise<T>,
    given: A,
  ) => Promise<Outcome<T, ClosedToTools | PageGone>>;
  /** Fetch's `readPublicAddress`, so that the tool and the team judge an address by one reading. */
  // canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
  readonly readAddress: typeof readPublicAddress;
  /** Opens a tab at an address, keeping hold of its window, or answers `null` where the browser did not. It is called
   *  within the member's press, before anything is awaited. */
  readonly open: (address: string) => TeamWindow | null;
  /** Gives the listener each message of the window last opened, with the origin the browser says sent it. */
  readonly onSaid: (listener: (said: unknown, origin: string) => void) => void;
  /** Calls the listener as the tool's own page is closed or left, where the browser says so. */
  readonly onClosing: (listener: () => void) => void;
  /** The teams kept on this device as they were last written, `null` for none, any that does not read as a `TeamKept`
   *  being passed over; and writing them, answering whether it could. */
  readonly kept: () => Promise<unknown>;
  readonly keep: (teams: readonly TeamKept[]) => Promise<boolean>;
  /** Writes a file to this device by the browser's own download, answering whether it could. */
  readonly save: (name: string, mediaType: string, pieces: readonly Uint8Array[]) => Promise<boolean>;
  /** Calls back once after so many milliseconds, unless what it answers is called first. */
  readonly after: (milliseconds: number, then: () => void) => () => void;
  readonly show: (view: ToolView) => void;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** No page that says it is a team's is shown, or the one shown is kept already. */
export type NoTeamToKeep = "no_team_to_keep";
/** The device's storage did not give or did not take the list of teams, which is as it was. */
export type TeamsNotWritten = "teams_not_written";
/** There is no copy here to save, or no longer one. */
export type NoCopy = "no_copy";
/** The browser did not write the file. The copy is still here. */
export type CopyNotWritten = "copy_not_written";

/** The tool at work on one page. */
export type Tool = {
  /** Looks at the page, once, and shows what it is. It takes nothing, and no team's page is opened. */
  readonly look: () => Promise<void>;
  /** The member's one act for this page. Takes a team they keep; opens its page, makes the copy, and passes it on once
   *  a member is signed in there and it asks. It does nothing unless `before` is shown and the team is one of those in
   *  it, and is spent by being called: another copy, of this page or the next, takes another press of the tool. A web
   *  page's copy is of the document `before` spoke of, or nothing is taken (`page_changed`). A file is what the browser
   *  holds of that document's address, or what the source answers there when it is asked again (`file_may_differ`). */
  // canon:qpt20g — A member may fetch a document from their own browser or network, by one act of theirs, and it enters as received material
  // canon:ync1qf — No bearer token in a member's name reaches the ops; a member acts through their own signed-in session
  readonly give: (team: TeamOrigin) => void;
  /** Keeps the team `found` shows, and shows the page anew with it. Nothing keeps a team by itself. */
  readonly keepTeam: () => Promise<Outcome<true, NoTeamToKeep | TeamsNotWritten>>;
  /** Takes a team and forgets it, and shows the page anew without it. One not kept is forgotten already. */
  readonly forgetTeam: (team: TeamOrigin) => Promise<Outcome<true, TeamsNotWritten>>;
  /** Writes the copy to this device, where `stopped` says it can. */
  readonly saveCopy: () => Promise<Outcome<true, NoCopy | CopyNotWritten>>;
  /** Stops, lets the copy go and tells the team's page. Closing the tool's page does the same where the browser says it
   *  is closing (`onClosing`); where it does not, the page falls silent to the team's, and the copy goes by itself. */
  readonly stop: () => void;
};

/** Takes the host of one press and returns the tool for it. It begins nothing by itself, and holds a copy only until
 *  the team's page has it, the member saves it or stops, or `WAIT_LIMITS.unused` is over. Never throws for what a page,
 *  a team's page or the device's storage holds. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export const startTool: (host: ToolHost) => Tool = startToolImpl;

// ---- the team's page ----

/** Takes the origin the browser says a message came from, and answers whether it is a browser tool's: one no website
 *  can have. It does not tell Civicsmith's tool from another, since not every browser gives a tool one origin on every
 *  device. Another tool can so offer a member a file, which they see and file or not, as with this one. */
export const isToolOrigin: (origin: string) => boolean = isToolOriginImpl;

/** What the receiving side of the team's page is given: the window that opened it, `null` where none did, and what it
 *  says; whether a member is signed in on this page now; how `beginOwnBrowserFetch` would take an address, or why not,
 *  as `judgeOwnBrowserAddress` answers it, a promise that fails being one that could not be asked; and a call back after
 *  so many milliseconds, unless what it answers is called first. */
export type ReceivingHost = {
  readonly opener: { readonly say: (says: PageSays, to: string) => void } | null;
  readonly onSaid: (listener: (said: unknown, origin: string) => void) => void;
  readonly signedIn: () => boolean;
  // canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
  readonly takesAddress: (address: string) => Promise<Outcome<OwnBrowserAddress, AddressCode | OwnHost>>;
  readonly after: (milliseconds: number, then: () => void) => () => void;
  readonly show: (view: ReceivingView) => void;
};

/** A copy that came whole, in this page's memory and nowhere else: what the tool states of it, the address as fetch
 *  takes it, its bytes, and their digest and size as counted here. `means`, `came` and `stated` are what the hand-over
 *  states of it: received material, whatever the tool says. */
// canon:w3w457 — What a member's own browser brings in never earns the grade of the system's own capture
// canon:52ezj9 — Material also enters the record by received routes, which earn no fetched grade
export type CopyReceived = {
  readonly offered: Offered;
  readonly address: OwnBrowserAddress;
  readonly bytes: Uint8Array;
  readonly sha256: Sha256Hex;
  readonly came: "own_browser";
  readonly means: Extract<HandOverMeans, "browser_tool">;
  readonly stated: NonNullable<HandOver["copy"]>;
};

/** Why the receiving side ended without a copy: fetch's codes for an address it does not take among them. */
export type ReceivingEnded =
  | ToolTooOld
  | NoSharedProtocol
  | CopyTooLarge
  | AddressCode
  | OwnHost
  /** The tool said there is no more to come. */
  | "tool_stopped"
  /** The tool owed an offer or a piece and none came in time: its page was closed or left, or stopped working. */
  | "tool_silent"
  /** What came was not what was offered: a piece missing, too long or too short; or the offer was of another release
   *  than the one that said `hello`. */
  | "not_as_offered"
  /** Whether the address would be taken could not be asked, or was not answered within `WAIT_LIMITS.answer`. */
  | "address_not_judged"
  | YouStopped;

/** What the receiving side shows. */
export type ReceivingView =
  /** No window opened this page, or the one that did has not said `hello` as a browser tool within
   *  `WAIT_LIMITS.answer`. It offers the ordinary upload. */
  | { readonly at: "alone" }
  | { readonly at: "sign_in" }
  | { readonly at: "waiting" }
  | { readonly at: "receiving"; readonly offered: Offered; readonly received: number }
  /** The copy is here. The page shows the member what it is, with everything `offered` states, and the costs of
   *  `intake/fetch` that filing tells; it asks what any upload asks, whose account the browser was signed in under
   *  among it; and files it by the member's press alone, by `beginOwnBrowserFetch` and then `beginUpload`. Until then
   *  nothing of it has reached the team. */
  // canon:qpt20g — A member may fetch a document from their own browser or network, by one act of theirs, and it enters as received material
  // canon:170x29 — An upload requires the member's statement of where the file came from
  | { readonly at: "received"; readonly copy: CopyReceived }
  | { readonly at: "ended"; readonly why: ReceivingEnded };

/** The receiving side at work. */
export type Receiving = {
  /** To be called when the member has signed in on this page. */
  readonly signedInNow: () => void;
  /** Drops what came, and tells the tool where it still waits. Nothing where it is over already. */
  readonly stop: () => void;
};

/** Takes what the page gives it, tells the window that opened the page that it is here, and takes one copy from it. It
 *  hears only messages of an origin `isToolOrigin` accepts, and answers only the one it first heard. It takes no offer
 *  until a member is signed in, and one only for each loading of the page; it asks `takesAddress` of the offer before
 *  it asks for a piece; and it never files anything. Never throws for what a window sends.
 *
 *  The page can only be heard while the browser keeps the two windows joined: it, and every page that signing in passes
 *  through in its tab, is served with a `Cross-Origin-Opener-Policy` of `unsafe-none`, or a member signs in without
 *  leaving it. */
export const receiveCopy: (host: ReceivingHost) => Receiving = receiveCopyImpl;

// ---- its words ----

/** The messages of the manifest: the tool's name and what it does, as a store and a browser show them. */
export type ManifestWordKey = "tool_name" | "tool_description";

/** What the tool's own page heads each list with: what is taken and what is not, the costs of acting, and what a copy
 *  that was given left out. The words of a list say what is in it, and not which list it is. */
// canon:r3y9ev — The browser tool reads one page at a press, asks for no site, holds no credential, and leaves out hidden text and what stands in fields
export type ToolPart = "takes" | "leaves" | "costs" | "left_out";

/** The keys of the words the tool's own page and manifest show, a closed list: every code it can meet. The team's page
 *  is Civicsmith's own, and its words are bound with that page's. */
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
export type ToolWordKey =
  | ManifestWordKey
  | `at.${ToolView["at"]}`
  | `waiting.${Extract<ToolView, { at: "waiting" }>["for"]}`
  | `copy.${CopyKind}`
  | `takes.${AlwaysTaken}`
  | `leaves.${NeverTaken}`
  | `left_out.${LeftOutKind}`
  | `cost.${GivingCost}`
  | `cannot.${CannotTake}`
  | `stopped.${GivingStopped}`
  | `failed.${NoTeamToKeep | TeamsNotWritten | NoCopy | CopyNotWritten}`
  | `part.${ToolPart}`
  | "largest"
  | "team.found"
  | "team.keep"
  | "team.forget"
  | "team.none_kept"
  | "team.others_kept"
  | "team.alike"
  | "team.any_site_can_say"
  | "act.give"
  | "act.stop"
  | "act.save_copy"
  | "act.save_it_yourself";

/** The tool's words, a sentence for each key. The edge that builds the tool binds them, so a code without words does
 *  not compile. */
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
export type ToolWords = Readonly<Record<ToolWordKey, string>>;
