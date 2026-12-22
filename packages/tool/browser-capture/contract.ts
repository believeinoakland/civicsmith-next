// The contract of `tool/browser-capture`: Civicsmith's own browser tool, with which a member gives their team the page
// they are looking at. It has two sides, and both are here so that they agree on every word they exchange: the tool,
// in the member's browser, which reads one page when pressed; and the receiving side of the team's own page, where the
// member is signed in, sees what came, and files it as they file any upload.
// The tool passes a copy from one tab to another inside the member's browser. It sends nothing over the network, holds
// no credential, calls no op, and never learns who the member is. It runs only when pressed.
// It holds no words, and reaches the browser only through the host its entry gives it.

import type { HandOverMeans, OwnBrowserCost } from "@civicsmith/intake-fetch";
import type { Branded, Instant, JsonValue, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { Clock, Randomness } from "@civicsmith/kernel-store";

// ---- what each browser is asked for ----

/** The browsers the tool is built for. `edge` is Chrome's build given to Edge's own store; `firefox` and `safari`
 *  include their phones' and tablets' browsers that take extensions. */
export type ToolBrowser = "chrome" | "edge" | "firefox" | "safari";

/** A release of the tool, as every browser's manifest writes one: one to four whole numbers with dots between. */
export type ToolVersion = Branded<string, "ToolVersion">;
/** The value is no such version. */
export type ToolVersionMalformed = "tool_version_malformed";
/** Reads a version from outside. */
export declare const parseToolVersion: (value: unknown) => Outcome<ToolVersion, ToolVersionMalformed>;

/** Everything the tool asks a browser for: `activeTab`, the tab the member pressed it on, until they leave that page;
 *  `scripting`, to read there; and `storage`, for the teams' addresses. It asks for no site, at installation or later,
 *  so it can read nothing it was not pressed on. */
export declare const TOOL_PERMISSIONS: readonly ["activeTab", "scripting", "storage"];

/** Takes a browser and a version, and returns the manifest of the tool's build for it, its name and description being
 *  message keys. Every build is of manifest version 3 and names exactly `TOOL_PERMISSIONS`: no site and no optional
 *  permission, no script that a page is given by itself, no page of the tool's that a site may open or frame, and no
 *  site or tool that may send it messages. Its own pages may load nothing from outside the package and connect
 *  nowhere. It is off in private windows where the browser lets a tool say so (`private_window` covers the rest). For
 *  Firefox it declares that website content and browsing activity leave the browser, and the oldest version that shows
 *  that to a person installing it. */
export declare const toolManifest: (
  browser: ToolBrowser,
  version: ToolVersion,
) => { readonly [key: string]: JsonValue };

// ---- the team's own site ----

/** The origin of a team's Civicsmith: `https`, its host in lower case and in ASCII form, and its port if it has one.
 *  It alone says which team a copy goes to; a name never does. */
export type TeamOrigin = Branded<string, "TeamOrigin">;
/** The value is no `https` origin. */
export type TeamOriginMalformed = "team_origin_malformed";
/** Reads an origin from outside, or the origin of an address. */
export declare const parseTeamOrigin: (value: unknown) => Outcome<TeamOrigin, TeamOriginMalformed>;

/** The name of the `<meta>` element that every page of a team's Civicsmith carries, its content being the team's name.
 *  Any site can carry one: it lets the tool offer to keep the site as a team, and is no proof that it is one. */
export declare const TEAM_MARK: "civicsmith-team";
/** The path, on every team's origin, of the page that receives a copy. The tool opens no other, and no site states
 *  another. */
export declare const GIVE_PATH: "/give";

/** A team the member keeps in the tool: its origin, the name its page stated then, and when it was kept. A list of
 *  these is all the tool keeps, on this device alone and never in the browser maker's account. */
export type TeamKept = { readonly origin: TeamOrigin; readonly name: string; readonly kept: Instant };

// ---- what is taken of a page, and what is left ----

/** What kind of copy a page gives. */
export type CopyKind =
  /** A file the tab shows, such as a PDF: its bytes as the source sent them. */
  | "as_sent"
  /** A web page: one HTML file made by the tool from what the page was showing, its styles and pictures written into it.
   *  It is no copy of the bytes the source sent, and says so at its own head (`SAVED_PAGE_MARK`). */
  | "as_shown";

/** What the tool leaves out of a page it makes a copy of, each counted. */
export type LeftOutKind =
  /** Scripts, with whatever they hold, and every attribute that shows nothing. */
  | "scripts"
  /** What stands in a field, typed or filled in, whatever its kind: a password, a search, a choice. The field stays,
   *  empty. */
  | "field_entries"
  /** What the page holds and does not show, such as a closed menu or section, a hidden field or a comment. The member
   *  opens a section first to have it taken. */
  | "hidden"
  /** A frame of another site. */
  | "other_sites_frames"
  /** Sound and moving pictures. */
  | "media"
  /** A picture, style or drawing that the browser did not let the tool read, or that would pass the size limit. */
  | "parts_unread";

/** What was left out of one copy: each kind with how many, those with none not listed. Nothing of `as_sent`. */
export type LeftOut = readonly { readonly what: LeftOutKind; readonly count: number }[];

/** What the member is told is left, before they act: what a copy leaves out, and what the tool never reads at all: the
 *  browser's cookies, stored data and saved passwords; other tabs and windows; and what they visited before. */
export type NeverTaken = LeftOutKind | "cookies_and_passwords" | "other_tabs" | "history";
/** Every one, in the order shown. */
export declare const NEVER_TAKEN: readonly NeverTaken[];

/** What the member is told is taken, before they act. */
export type AlwaysTaken =
  /** The page's address, whole: some addresses hold a key to an account. */
  | "address"
  /** Everything the page shows, down to its end, their own name or messages included where the page shows them. For a
   *  file, the whole file. */
  | "everything_shown"
  /** The addresses its links lead to. */
  | "link_addresses";
/** Every one, in the order shown. */
export declare const ALWAYS_TAKEN: readonly AlwaysTaken[];

/** What acting costs the member, each shown before they act: fetch's costs of using one's own browser; and that the
 *  browser may ask the source again for the file, or for a picture or style of the page, as reloading would. */
// canon:qpt20g — A member may fetch a document from their own browser or network, by one act of theirs, and it enters as received material
// canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
export type GivingCost = OwnBrowserCost | "source_may_be_asked_again";
/** Every such cost, in the order shown. It holds all of fetch's `OWN_BROWSER_COSTS`. */
// canon:qpt20g — A member may fetch a document from their own browser or network, by one act of theirs, and it enters as received material
export declare const GIVING_COSTS: readonly GivingCost[];

/** The largest copy the tool passes on, in bytes: 100 MiB, since it is held in the browser's memory. A member brings
 *  a larger file by saving it, up to capture's own limits. */
// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
export declare const TOOL_LARGEST: 104_857_600;

/** The name of the `<meta>` element at the head of a page the tool made, its content the canonical JSON of
 *  `SavedPageStated`. It is a statement anyone could write, and evidence of nothing. */
export declare const SAVED_PAGE_MARK: "civicsmith-saved-page";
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
/** Leaves the mark, and answers what a first look tells. It reads nothing else, asks the source nothing and changes
 *  nothing the page can see. */
export declare const lookAtPage: (mark: LookMark) => PageSeen;

/** The document the member was shown is gone: the tab moved on, or its address changed. Nothing was taken. */
export type PageChanged = "page_changed";
/** The copy would be over the largest allowed. */
export type CopyTooLarge = "copy_too_large";
/** The file could not be read again as the tab shows it: the source refused, sent another type, or led elsewhere. */
export type FileNotRead = "file_not_read";

/** A copy made and waiting in the page: its kind, size, and what it leaves out. */
export type PageTaken = { readonly copy: CopyKind; readonly bytes: number; readonly left: LeftOut };
/** Takes the mark, the address the member was shown, the largest size and the head's other facts, and makes the copy,
 *  which it keeps in the tool's own world in the page. A web page's holds what the page shows and nothing of
 *  `LeftOutKind`: elements that are not shown are left whole, and of the others only the attributes that say how or
 *  what they show, or where a link leads. A file is asked for at its own address, from what the browser already holds
 *  where it can, and with the member's sign-in at that site, as the tab itself asked. */
// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
export declare const takePage: (order: {
  readonly mark: LookMark;
  readonly address: string;
  readonly largest: number;
  readonly takenAt: Instant;
  readonly tool: ToolVersion;
}) => Promise<Outcome<PageTaken, PageChanged | CopyTooLarge | FileNotRead>>;

/** The size of each piece of a copy but its last: 4 MiB. */
export declare const PIECE_BYTES: 4_194_304;
/** Takes the mark and a piece's place from 0, and answers that piece in base64; `null` where there is no such piece or
 *  no copy. A place of -1 lets the copy go, and answers `null`. */
export declare const pieceOfPage: (mark: LookMark, index: number) => string | null;

// ---- what the tool and the team's page say to each other ----

// Each says it by the browser's `postMessage` between two windows. The tool addresses every message to the one team's
// origin, so that the browser itself delivers it nowhere else, and hears only the window it opened, at that origin.
// The page hears only the window that opened it, and only where that is a browser tool. Whatever does not read as one
// of these is passed over in silence, whoever sent it.

/** The versions of this exchange the tool speaks, newest first. A team updates its Civicsmith when it chooses and a
 *  store updates the tool by itself, so the tool goes on speaking every version that a supported release speaks. */
export declare const TOOL_PROTOCOLS: readonly number[];
/** The oldest release of the tool this release of Civicsmith takes a copy from. It is raised when an older one is
 *  withdrawn for a fault. */
export declare const TOOL_OLDEST: ToolVersion;

/** What the tool states of the copy it offers: where it is from, the title or `null`, a file name made from them, its
 *  type, its kind and size, when it was taken by this device's clock, what it leaves out, and the tool's browser and
 *  release. All of it is what this browser says, as a saved file's facts would be. */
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
  /** It answers `here`, saying what it is and which versions it speaks. */
  | { readonly civicsmith: "hello"; readonly protocols: readonly number[]; readonly tool: ToolVersion }
  /** It offers a copy. Said only once the page is `ready`. */
  | { readonly civicsmith: "offer"; readonly protocol: number; readonly offered: Offered }
  /** A piece the page asked for. */
  | { readonly civicsmith: "piece"; readonly index: number; readonly bytes: Uint8Array }
  /** There is no more to come: the member stopped, or the source's tab is gone. */
  | { readonly civicsmith: "stopped" };

/** What the team's page says. Nothing in it tells who the member is. All but `here` is addressed to the browser tool
 *  that said `hello`, so that no website which opens the page learns whether a member is signed in on it. */
export type PageSays =
  /** It is there. Said to whatever window opened it, before anything is known of that window. */
  | { readonly civicsmith: "here" }
  /** A member has first to sign in on it. */
  | { readonly civicsmith: "sign_in" }
  /** A member is signed in on it, and it will take an offer in this version. */
  | { readonly civicsmith: "ready"; readonly protocol: number }
  /** It takes nothing from this release of the tool, or shares no version with it. */
  | { readonly civicsmith: "refused"; readonly why: "tool_too_old" | "no_shared_protocol" }
  /** It asks for a piece. */
  | { readonly civicsmith: "next"; readonly index: number }
  /** It has the whole copy. The member has still to file it. */
  | { readonly civicsmith: "have_it" }
  /** It takes no more of it. */
  | { readonly civicsmith: "stopped" };

/** The message is none of these, or not in this shape. */
export type NotOurs = "not_ours";
/** Reads what a window was sent, as the team's page reads the tool's. */
export declare const readToolSays: (value: unknown) => Outcome<ToolSays, NotOurs>;
/** Reads what a window was sent, as the tool reads the team's page's. */
export declare const readPageSays: (value: unknown) => Outcome<PageSays, NotOurs>;

// ---- the tool ----

/** Why nothing can be taken here. A member can still save the page or file themselves and drop it in. */
export type CannotTake =
  /** The browser lets no tool read this tab: one of its own pages, its store, or, in Firefox, a PDF. */
  | "closed_to_tools"
  /** It is no `http` or `https` address, such as a file on this device. */
  | "no_web_address"
  /** The window is a private one. */
  | "private_window";

/** Why a giving ended with nothing passed on, or not all of it. The copy in the team's page, if any, is dropped. */
export type GivingStopped =
  | PageChanged
  | CopyTooLarge
  | FileNotRead
  /** The tab the page was in was closed, or the browser took the access back. */
  | "page_gone"
  /** The browser did not let the tool open the team's page. */
  | "window_blocked"
  /** The team's page did not answer within a minute: no Civicsmith is there, or this browser parts the two windows. */
  | "team_silent"
  /** The member closed the team's page, or it left the team's origin. */
  | "window_gone"
  /** This release of the tool is one the team's Civicsmith no longer takes from. */
  | "tool_too_old"
  /** The team's Civicsmith is too old, or too new, to speak with this release. */
  | "no_shared_protocol"
  /** The team's page stopped taking it. */
  | "team_stopped"
  /** The member stopped it. */
  | "you_stopped";

/** What the member is shown before they act: the address, title and type of this page; what kind of copy it gives; what
 *  is taken and what is not; each cost; and the teams they keep. `chosen` is the only one where they keep one, and
 *  `null` where they keep several, so that a team is always picked and never assumed. The screen shows a team's origin
 *  beside its name. */
// canon:qpt20g — A member may fetch a document from their own browser or network, by one act of theirs, and it enters as received material
// canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
export type BeforeGiving = {
  readonly address: string;
  readonly title: string;
  readonly mediaType: string;
  readonly copy: CopyKind;
  readonly takes: readonly AlwaysTaken[];
  readonly leaves: readonly NeverTaken[];
  readonly costs: readonly GivingCost[];
  readonly teams: readonly TeamKept[];
  readonly chosen: TeamOrigin | null;
};

/** What the tool's page shows. */
export type ToolView =
  | { readonly at: "looking" }
  /** Pressed on a page that says it is a team's Civicsmith. The member keeps it by a press of its own, having been
   *  shown its origin and that any site can say so. `sameName` are teams kept under the same name at other origins;
   *  `kept` is whether this one is kept already, and may be forgotten here. */
  | {
      readonly at: "team_found";
      readonly origin: TeamOrigin;
      readonly name: string;
      readonly kept: boolean;
      readonly sameName: readonly TeamOrigin[];
    }
  /** Pressed on a page to give. With no team kept, the page says how to keep one, and nothing can be given yet. */
  | { readonly at: "before"; readonly before: BeforeGiving }
  | { readonly at: "cannot"; readonly why: CannotTake }
  /** The team's page was opened and has not answered, or waits for the member to sign in there. */
  | { readonly at: "waiting"; readonly team: TeamOrigin; readonly for: "team_page" | "sign_in" }
  | { readonly at: "giving"; readonly team: TeamOrigin; readonly passed: number; readonly bytes: number | null }
  /** The team's page has the copy. It is in no record until the member files it there. */
  | { readonly at: "given"; readonly team: TeamOrigin; readonly left: LeftOut }
  /** `savable`: a copy was made and is still here, and `saveCopy` writes it to this device to be dropped in by hand. */
  | { readonly at: "stopped"; readonly why: GivingStopped; readonly savable: boolean };

/** A window the tool opened on a team's page. */
export type TeamWindow = {
  /** Says something to it, addressed to that origin and to no other. */
  readonly say: (says: ToolSays, to: TeamOrigin) => void;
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
  ) => Promise<Outcome<T, "closed_to_tools" | "page_gone">>;
  /** Opens a tab at an address, keeping hold of its window, or answers `null` where the browser did not. It is called
   *  within the member's press, before anything is awaited. */
  readonly open: (address: string) => TeamWindow | null;
  /** Gives the listener each message that came from the window last opened, with the origin the browser says sent it. */
  readonly onSaid: (listener: (said: unknown, origin: string) => void) => void;
  /** The teams kept on this device as they were last written, `null` for none; and writing them, answering whether it
   *  could. */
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

/** The tool at work on one page. */
export type Tool = {
  /** Looks at the page, once, and shows what it is. It takes nothing, and no team's page is opened. */
  readonly look: () => Promise<void>;
  /** The member's one act for this page. Takes a team they keep; opens its page, makes the copy, and passes it on once
   *  a member is signed in there and it asks. It does nothing unless `before` is shown and the team is one of those in
   *  it, and is spent by being called: another copy, of this page or the next, takes another press of the tool. What is
   *  taken is of the document `before` spoke of, or nothing is (`page_changed`). */
  // canon:qpt20g — A member may fetch a document from their own browser or network, by one act of theirs, and it enters as received material
  // canon:ync1qf — No bearer token in a member's name reaches the ops; a member acts through their own signed-in session
  readonly give: (team: TeamOrigin) => void;
  /** Keeps the team `team_found` shows, or forgets one. Answers whether the device wrote it. Nothing keeps a team by
   *  itself. */
  readonly keepTeam: () => Promise<boolean>;
  readonly forgetTeam: (team: TeamOrigin) => Promise<boolean>;
  /** Writes the copy to this device, where `stopped` says it can. */
  readonly saveCopy: () => Promise<boolean>;
  /** Stops, lets the copy go and tells the team's page. Closing the tool's page does the same. */
  readonly stop: () => void;
};

/** Takes the host of one press and returns the tool for it. It begins nothing by itself, and nothing of a copy
 *  outlasts it. Never throws for what a page, a team's page or the device's storage holds. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export declare const startTool: (host: ToolHost) => Tool;

// ---- the team's page ----

/** Takes the origin the browser says a message came from, and answers whether it is a browser tool's: one no website
 *  can have. It does not tell Civicsmith's tool from another, since not every browser gives a tool one origin on every
 *  device. Another tool can so offer a member a file, which they see and file or not, as with this one. */
export declare const isToolOrigin: (origin: string) => boolean;

/** What the receiving side of the team's page is given: the window that opened it, `null` where none did, and what it
 *  says; and whether a member is signed in on this page now. */
export type ReceivingHost = {
  readonly opener: { readonly say: (says: PageSays, to: string) => void } | null;
  readonly onSaid: (listener: (said: unknown, origin: string) => void) => void;
  readonly signedIn: () => boolean;
  readonly show: (view: ReceivingView) => void;
};

/** A copy that came whole, in this page's memory and nowhere else: what the tool states of it, its bytes, and their
 *  digest and size as counted here. `means` and `came` are what the hand-over states of it: received material, whatever
 *  the tool says. */
// canon:w3w457 — What a member's own browser brings in never earns the grade of the system's own capture
// canon:52ezj9 — Material also enters the record by received routes, which earn no fetched grade
export type CopyReceived = {
  readonly offered: Offered;
  readonly bytes: Uint8Array;
  readonly sha256: Sha256Hex;
  readonly came: "own_browser";
  readonly means: Extract<HandOverMeans, "browser_tool">;
};

/** What the receiving side shows. */
export type ReceivingView =
  /** No browser tool opened this page. It offers the ordinary upload. */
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
  /** It ended without a copy: the tool stopped; its release is one no longer taken from; the two share no version; or
   *  what came was not what was offered, or over `TOOL_LARGEST`. */
  | {
      readonly at: "ended";
      readonly why: "tool_stopped" | "tool_too_old" | "no_shared_protocol" | "not_as_offered" | "copy_too_large";
    };

/** The receiving side at work. */
export type Receiving = {
  /** To be called when the member has signed in on this page. */
  readonly signedInNow: () => void;
  /** Drops what came, and tells the tool. */
  readonly stop: () => void;
};

/** Takes what the page gives it, tells the window that opened the page that it is here, and takes one copy from it. It
 *  hears only messages of an origin `isToolOrigin` accepts, and answers only the one it first heard. It takes no offer until a member is signed in, one only,
 *  and never files anything. Never throws for what a window sends. */
export declare const receiveCopy: (host: ReceivingHost) => Receiving;

// ---- its words ----

/** The keys of the words the tool's own page shows, a closed list: every code it can meet. The team's page is
 *  Civicsmith's own, and its words are bound with that page's. */
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
export type ToolWordKey =
  | `at.${ToolView["at"]}`
  | `waiting.${Extract<ToolView, { at: "waiting" }>["for"]}`
  | `copy.${CopyKind}`
  | `takes.${AlwaysTaken}`
  | `leaves.${NeverTaken}`
  | `left_out.${LeftOutKind}`
  | `cost.${GivingCost}`
  | `cannot.${CannotTake}`
  | `stopped.${GivingStopped}`
  | "team.keep"
  | "team.forget"
  | "team.none_kept"
  | "team.same_name"
  | "team.any_site_can_say"
  | "act.give"
  | "act.stop"
  | "act.save_copy"
  | "act.save_it_yourself";

/** The tool's words, a sentence for each key. The edge that builds the tool binds them, so a code without words does
 *  not compile. */
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
export type ToolWords = Readonly<Record<ToolWordKey, string>>;
