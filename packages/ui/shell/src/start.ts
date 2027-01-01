// The interface, running in a page: which screen is before the member, who they are, and everything around it.

import { bringWords, say, type Translated, withWords } from "@civicsmith/edge-words";
import type { MemberFacts, MemberSettings, ownFacts, ownSettings, setOwnSettings } from "@civicsmith/kernel-authority";
import type { signIn, signOut } from "@civicsmith/kernel-credentials";
import type { OpDescription } from "@civicsmith/kernel-ops";
import { GIVE_PATH, TEAM_MARK } from "@civicsmith/tool-browser-capture";
import type {
  About,
  Address,
  Ask,
  Browser,
  Interface,
  InterfaceParts,
  Liking,
  OpenItems,
  PressOptions,
  Reading,
  RefusalCame,
  Rung,
  SignsIn,
  TeamShown,
} from "../contract.ts";
import type { Did } from "./acts.ts";
import { mapOf, type Opened, screenAddress, secretIn } from "./address.ts";
import { broughtIn } from "./brought.ts";
import { daysBetween } from "./days.ts";
import { Device, DOCK, SAID } from "./device.ts";
import { type Drawing, draw, textOf, wordsAlone } from "./drawn.ts";
import { calledOutside, type FrameState, framed, leaveAsked, lockedOver, type Panelled } from "./frame.ts";
import { Instance, type Surroundings } from "./instance.ts";
import { couldNotRead, empty, loading, refusal } from "./kit/states.ts";
import { ROOT, TIP_BOX } from "./page.ts";
import { keyOf, patch } from "./patch.ts";
import {
  type Came,
  type HeldAsk,
  held,
  onlyReads,
  opRef,
  program as programAt,
  RETRIED,
  readingOf,
  saysSessionOver,
  wasHeard,
} from "./reach.ts";
import { heldScreen } from "./screen.ts";
import { term } from "./term.ts";
import { explain } from "./tips.ts";
import {
  type Content,
  contentOf,
  type Element as Drawn,
  element,
  guidance,
  icon,
  type Offers,
  type Phrase,
  parts,
  sayIt,
  several,
} from "./view.ts";

/** The ops the shell itself asks, by their owners' types. */
export const SHELL_OPS = {
  ownFacts: opRef<typeof ownFacts>("own_facts"),
  ownSettings: opRef<typeof ownSettings>("own_settings"),
  setOwnSettings: opRef<typeof setOwnSettings>("set_own_settings"),
  signIn: opRef<typeof signIn>("sign_in"),
  signOut: opRef<typeof signOut>("sign_out"),
} as const;

const SECOND = 1_000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
// canon:cagrsg — Your team's page
const AWAY = { own: 30 * MINUTE, shared: 15 * MINUTE } as const;
const GONE = 12 * HOUR;
/** What stands for the number of open items where it couldn't be had. */
const UNCOUNTED: OpenItems = { count: 0, whole: false };
/** How often it is looked at whether the member is away; and the least time between two notes that they are not. */
const LOOKED = 10 * SECOND;
/** How often what is kept fresh is asked again. */
const FRESH = 45 * SECOND;
/** How long what is read again after an act may take before the page says so, in milliseconds. */
const NOTICED = 400;
/** When a member is asked whether to keep explanations as they are. */
// canon:6214yv — Two levels of explanation: marks and names always, and guidance
const MONTH = 30 * DAY;
const PHONE = "(max-width: 760px)";

type Said = { readonly said?: unknown };
/** What the page is to hold, and its title, or `null` where that stays. */
type Page = { readonly drawn: ReturnType<typeof draw>; readonly title: string | null };
type Unread = Extract<Reading<unknown>, { readonly is: "refused" | "unreached" }>;

/** The member is away and the page is locked: for whom, and since when; whether the page as it was is kept, or was
 *  closed meanwhile; what is known of their session; and the password being given. */
type Away = {
  readonly member: string;
  readonly since: number;
  readonly kept: boolean;
  session: "ended" | "standing" | "asked";
  password: string;
  busy: boolean;
  refused: RefusalCame | "unanswered" | null;
};

export async function startInterface(browser: Browser, parts: InterfaceParts): Promise<Interface> {
  const running = new Running(browser, parts);
  await running.begin();
  return { go: (address) => running.go(address), end: () => running.end() };
}

class Running {
  readonly #browser: Browser;
  readonly #window: Browser["window"];
  /** What the interface is put together from, as far as it has come, and its screens by their addresses. */
  #parts: InterfaceParts;
  #map: ReturnType<typeof mapOf>;
  readonly #device: Device;
  readonly #program: ReturnType<typeof programAt>;
  readonly #root: HTMLElement;
  readonly #tips: ReturnType<typeof explain>;
  readonly #timers = new Set<number>();
  readonly #listening = new AbortController();
  readonly #narrow: MediaQueryList;
  /** The parts of the frame that are asked: what each last answered, by name. */
  readonly #known = new Map<string, unknown>();

  #offers: Offers | null = null;
  #me: MemberFacts | null = null;
  /** How often it was asked again what the member may do: the answer to the last time alone counts. */
  #askedMe = 0;
  #here: Instance | null = null;
  #path = "";
  /** Whether this page was loaded as the one the browser tool hands a copy to, which alone keeps its link to the window
   *  that opened it: that window's site could steer this tab for as long as the page stands, so any other address is
   *  loaded anew, which cuts the link. */
  readonly #linked: boolean;
  /** The secret of a link that opened an address, until the address's screen takes it. */
  #secret: { readonly path: string; readonly value: string } | null = null;
  /** What the program that keeps keys sent the browser back with, until somebody is signed in to finish it. */
  #brought: string | null = null;
  /** How the last session ended since the page was opened. */
  #left: "signed_out" | "ended" | null = null;
  /** What the member likes, on a device that is not their own: it goes with them. On their own the device keeps it. */
  #mine: Partial<Liking> = {};
  /** How often a member has chosen since the page was opened. */
  #chosen = 0;
  #panels: { assistant: Instance | null; guide: Instance | null } = { assistant: null, guide: null };
  #assistantOpen = false;
  #guideShown = false;
  /** Whether the assistant's panel stands before the guide's where both are open: the last to be opened does. */
  #assistantFirst = false;
  #guideBegun = false;
  #menuOpen = false;
  #ring: { readonly rungs: readonly Rung[]; readonly again: boolean } | null = null;
  /** Which of the acts that may be rung the page last made holds, by their place among them, and the one of them that is
   *  rung; `null` where what opens one is rung in its place. */
  readonly #actsThere = new Set<number>();
  #rungAt: number | null = 0;
  #onScreen: (screen: string, about: About) => void = () => {};
  #onAct: (op: string, answered: boolean, key?: string) => void = () => {};
  #words: Translated | null = null;
  /** Why who is here is not known: the program was not reached, or could not say. */
  #unknown: Unread | null = null;
  #begun = false;
  /** The parts that had not come, on their way. */
  #bringing: Promise<boolean> | null = null;
  /** What the last drawing asked for among the words that have not come: nothing, no more than a refusal's, which is
   *  then said by its code, or something that nothing can stand for. */
  #lacks: "nothing" | "a_refusal" | "more" = "nothing";
  /** Whether those words are being brought in, for as long as it takes. */
  #bringingWords = false;
  /** How often in a row the rest of the parts, and the words, could not be had. */
  readonly #missed = { rest: 0, words: 0 };
  /** Whether a screen has just opened, and the reader is still to be brought to its head. */
  #arriving = false;
  #away: Away | null = null;
  /** What the member did last by which the page is read again, and whether that has taken long enough to say so. */
  #reread: { readonly did: Did; isLate: boolean } | null = null;
  /** The question asked of a member who is leaving: how they leave, and where the keyboard was. */
  #asking: { readonly leave: () => void; readonly from: Element | null } | null = null;
  /** Whether the page is being left on the member's word or by the shell itself, so that nothing asks of it again. */
  #isLeaving = false;
  #retrying = false;
  #askingWho = false;
  #drawing = false;
  #noted = 0;
  #sounds: AudioContext | null = null;
  readonly #entered = new WeakSet<HTMLElement>();
  /** By the key of which control each form was opened that came in the control's place. */
  readonly #openedBy = new WeakMap<Element, string>();
  #ended = false;

  constructor(browser: Browser, parts: InterfaceParts) {
    this.#browser = browser;
    this.#window = browser.window;
    this.#linked = browser.window.location.pathname === GIVE_PATH;
    this.#parts = parts;
    this.#map = mapOf(parts.screens);
    this.#device = new Device(browser);
    this.#program = programAt((...given) => browser.window.fetch(...given));
    this.#narrow = browser.window.matchMedia(PHONE);
    const { document } = browser.window;
    const [root, box] = [document.getElementById(ROOT), document.getElementById(TIP_BOX)];
    if (root === null || box === null) throw new Error("the page is not the interface's");
    this.#root = root;
    this.#tips = explain(root, box, {
      window: browser.window,
      pace: () => this.#likes.pace,
      scale: () => {
        if (this.#device.get("scaleSaid")) return null;
        this.#device.set("scaleSaid", true);
        return this.#say(term("mark.dots.means"));
      },
    });
  }

  // ---- beginning and ending ----

  async begin(): Promise<void> {
    this.#root.replaceChildren();
    this.#takeSecret();
    this.#takeBrought();
    if (this.#device.get("firstSeen") === 0) this.#device.set("firstSeen", this.#browser.now());
    this.#dress();
    this.#listen();
    this.#redraw();
    await this.#readWords();
    await this.#whoIsHere();
    this.#open();
    this.#beginGuide();
  }
  #beginGuide(): void {
    const { guide } = this.#parts;
    if (guide === null || this.#guideBegun) return;
    this.#guideBegun = true;
    guide.begin({
      onScreen: (told) => {
        this.#onScreen = told;
      },
      onAct: (told) => {
        this.#onAct = told;
      },
      show: (shown) => {
        this.#guideShown = shown;
        if (shown) this.#assistantFirst = false;
        this.#redraw();
      },
      open: (id, about) => {
        const screen = this.#map.screens.find((one) => one.id === id);
        if (screen !== undefined) this.go(screenAddress(screen.at, about));
      },
      ring: (rungs, again = false) => this.#ringed(rungs, again),
      me: () => this.#me,
    });
    // The page the interface was opened at stood before the guide began.
    this.#tellScreen();
  }

  end(): void {
    this.#ended = true;
    this.#listening.abort();
    for (const timer of this.#timers) this.#window.clearTimeout(timer);
    this.#here?.end();
    this.#panels.assistant?.end();
    this.#panels.guide?.end();
    this.#tips.end();
    this.#root.replaceChildren();
  }

  #later(run: () => void, after: number): void {
    const timer = this.#window.setTimeout(() => {
      this.#timers.delete(timer);
      if (!this.#ended) run();
    }, after);
    this.#timers.add(timer);
  }
  #every(run: () => void, after: number): void {
    this.#later(() => {
      run();
      this.#every(run, after);
    }, after);
  }

  #listen(): void {
    const { signal } = this.#listening;
    const window = this.#window;
    const { document } = window;
    const active = (): void => this.#active();
    for (const type of ["pointerdown", "keydown", "input", "wheel", "touchstart"])
      document.addEventListener(type, active, { signal, passive: true, capture: true });
    document.addEventListener("click", (event) => this.#followed(event), { signal });
    document.addEventListener("keydown", (event) => this.#keyed(event), { signal });
    document.addEventListener("visibilitychange", () => this.#lookAway(), { signal });
    window.addEventListener(
      "popstate",
      () => {
        // First of all, whatever stands on the page: a secret is never left in an address.
        this.#takeSecret();
        this.#wentElsewhere();
      },
      { signal },
    );
    // The browser asks in its own words, of a reload, of closing and of what it opens by itself.
    window.addEventListener(
      "beforeunload",
      (event) => {
        if (!this.#isLeaving && this.#losing(true).length > 0) event.preventDefault();
      },
      { signal },
    );
    // A page that was left may be come back to as it stood.
    window.addEventListener(
      "pageshow",
      () => {
        this.#isLeaving = false;
      },
      { signal },
    );
    window.addEventListener("storage", (event) => this.#toldByAnother(event), { signal });
    this.#narrow.addEventListener("change", () => this.#redraw(), { signal });
    window.addEventListener("resize", () => this.#redraw(), { signal });
    this.#every(() => this.#lookAway(), LOOKED);
    this.#every(() => {
      // canon:y353p0 — Alive means live: what changes shows promptly, unless the update would disrupt the member
      if (document.visibilityState === "visible" && this.#away === null && !this.#typing()) this.#refresh("live");
    }, FRESH);
  }

  /** Whether the member is in the middle of something that a change beneath them would disturb. */
  #typing(): boolean {
    const at = this.#window.document.activeElement;
    return (
      this.#here?.acts.underway === true ||
      (at !== null && this.#root.contains(at) && at.matches("input, textarea, select"))
    );
  }

  // ---- what has not come ----

  /** Brings in all the parts that have not come, and answers whether all are here. */
  async #whole(): Promise<boolean> {
    while (this.#parts.rest !== undefined) if (!(await this.#more())) return false;
    return true;
  }
  /** Brings in what comes next of them, and answers whether it is here. */
  #more(): Promise<boolean> {
    const { rest } = this.#parts;
    if (rest === undefined) return Promise.resolve(true);
    this.#bringing ??= rest()
      .then(
        async (parts) => {
          this.#missed.rest = 0;
          this.#map = mapOf(parts.screens);
          this.#parts = parts;
          await this.#readWords();
          if (!this.#ended) this.#beginGuide();
          return true;
        },
        async () => {
          this.#missed.rest += 1;
          if (this.#missed.rest > 1) await this.#loadAnew(() => true);
          return false;
        },
      )
      .finally(() => {
        this.#bringing = null;
      });
    return this.#bringing;
  }

  /** Brings the words that have not come, and draws again once they are here. Tries again for as long as they can't be had
   *  and what is drawn asks for them. */
  async #bringWords(): Promise<void> {
    if (this.#bringingWords) return;
    this.#bringingWords = true;
    while (!this.#ended && this.#lacks !== "nothing") {
      const isHere = await bringWords().then(
        () => true,
        () => false,
      );
      this.#missed.words = isHere ? 0 : this.#missed.words + 1;
      this.#redraw();
      if (isHere) break;
      // A refusal said by its code can be read: the page, and what was typed in it, isn't given up for its words.
      if (this.#missed.words > 1) await this.#loadAnew(() => this.#lacks === "more");
      await new Promise<void>((resolve) => this.#later(resolve, RETRIED));
    }
    this.#bringingWords = false;
    this.#missed.words = 0;
  }

  /** A file of the interface's own could not be had, and again could not. Where the program answers, the page is of a
   *  release that the team has replaced meanwhile, whose files are gone: it is loaded anew, as the one that stands. */
  async #loadAnew(isNeeded: () => boolean): Promise<void> {
    const came = await this.#program.ask({ to: "op", op: SHELL_OPS.ownFacts.name, args: {} });
    // Whatever would be lost by it is waited for: whoever asked for this tries again.
    if (!this.#ended && came.is !== "unreached" && isNeeded() && this.#losing(true).length === 0)
      this.#window.location.reload();
  }

  // ---- who is here ----

  async #whoIsHere(tried = false): Promise<void> {
    const [offered, facts] = await Promise.all([
      this.#program.offered(),
      this.#program.ask({ to: "op", op: SHELL_OPS.ownFacts.name, args: {} }),
    ]);
    if (this.#ended) return;
    const over = [offered, facts].some((came) => came.is === "refused" && saysSessionOver(came.refusal.code));
    if (over && !tried) return this.#whoIsHere(true);
    // A program that can't say who is asking has not said that nobody is.
    // canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
    if (!wasHeard(facts)) return this.#askWhoLater(facts);
    if (!wasHeard(offered)) return this.#askWhoLater(offered);
    // Whoever is signed in is met by the whole interface, and by nothing less: not even their way back is known to a part.
    if (facts.is === "read" && !(await this.#whole())) return this.#askWhoLater({ is: "unreached" });
    if (this.#ended) return;
    this.#unknown = null;
    const ops =
      offered.is === "read" && Array.isArray(offered.value) ? (offered.value as readonly OpDescription[]) : [];
    this.#offers = new Map(ops.map((op) => [op.name as string, op]));
    this.#me = facts.is === "read" ? (facts.value as MemberFacts) : null;
    if (this.#me !== null && this.#isAway()) return this.#foundAway(this.#me.member);
    this.#begun = true;
    if (this.#me !== null) {
      this.#active(true);
      void this.#readLiking(this.#me.member);
    }
    this.#frameAsks();
  }

  /** Asks again what the member may do, since an act of theirs or of somebody else's can change it while the page is open.
   *  Whoever steps down has the frame and the screens of a member from then on, and the other way round. */
  // canon:4vtfh4 — A capability not held is absent from the interface and refused by the operation
  async #readMe(): Promise<void> {
    if (this.#me === null) return;
    this.#askedMe += 1;
    const asked = this.#askedMe;
    const came = await this.#program.ask({ to: "op", op: SHELL_OPS.ownFacts.name, args: {} });
    if (this.#ended || asked !== this.#askedMe || came.is !== "read") return;
    const facts = came.value as MemberFacts;
    // Somebody else signed in from another tab is met as that tab says so.
    if (this.#me?.member !== facts.member) return;
    this.#me = facts;
    this.#redraw();
  }

  /** The page was opened again after its member had been away too long: their session is ended before anything of theirs
   *  is read, and on their own device the page is locked for them. */
  async #foundAway(member: string): Promise<void> {
    this.#me = null;
    this.#offers = null;
    this.#device.unsent = null;
    if (this.#device.get("kind") === "own") this.#noteLocked(member, this.#device.get("active") + AWAY.own);
    const came = await this.#signOutThere();
    if (this.#ended) return;
    if (!wasHeard(came)) return this.#askWhoLater(came);
    this.#left = "ended";
    this.#device.set("active", 0);
    return this.#whoIsHere();
  }

  /** Says that it is not known who is here, and asks again after a while. */
  #askWhoLater(came: Came): void {
    this.#unknown = came.is === "refused" ? { is: "refused", refusal: came.refusal, op: null } : { is: "unreached" };
    this.#redraw();
    if (this.#askingWho) return;
    this.#askingWho = true;
    this.#later(() => {
      this.#askingWho = false;
      if (this.#away === null) void this.#whoIsHere().then(() => this.#open());
    }, RETRIED);
  }

  /** Asks what the frame shows on every screen. */
  #frameAsks(): void {
    const { team, zone, openItems, test, assistant, guide } = this.#parts;
    void this.#learn("team", team);
    if (test !== null) void this.#learn("test", test);
    if (this.#me === null) return;
    void this.#learn("zone", zone);
    if (openItems !== null) void this.#learn("open", openItems, UNCOUNTED);
    if (assistant !== null) void this.#learn("assistant", assistant.serves);
    const nowhere: Address = { subject: null, within: null, secret: null };
    if (assistant !== null)
      this.#panels.assistant ??= this.#instance({ screen: heldScreen(assistant.screen), address: nowhere });
    if (guide !== null) this.#panels.guide ??= this.#instance({ screen: heldScreen(guide.screen), address: nowhere });
    this.#standPanels();
  }

  /** Tells the dock's panels which screen they stand beside. */
  // canon:5em39g — The assistant is docked beside the screen it serves, and some of the work always stays visible
  #standPanels(): void {
    for (const panel of [this.#panels.assistant, this.#panels.guide]) {
      if (panel === null) continue;
      panel.beside = this.#here?.screen.id ?? null;
      panel.address = this.#here?.address ?? { subject: null, within: null, secret: null };
    }
  }

  /** Asks for something the frame shows. Where it can't be had, what was known stays, or `failing` stands in its place. */
  async #learn(name: string, ask: Ask<unknown>, failing?: unknown): Promise<void> {
    const asked = held(ask);
    onlyReads(asked, this.#offers);
    const reading = await this.#readOnce(asked);
    if (this.#ended || (reading.is !== "read" && failing === undefined)) return;
    this.#known.set(name, reading.is === "read" ? reading.value : failing);
    this.#redraw();
  }

  /** Asks something once, with whatever is asked of its answer. */
  async #readOnce(asked: HeldAsk): Promise<Reading<unknown>> {
    const came = await this.#program.ask(asked.request);
    const offers = this.#offers ?? new Map();
    const then: Ask<unknown>[] = [];
    readingOf(asked, came, offers, (one) => {
      then.push(one);
      return { is: "waiting" };
    });
    const read = await Promise.all(then.map((one) => this.#readOnce(held(one))));
    return readingOf(asked, came, offers, () => read.shift() ?? { is: "unreached" });
  }

  #forget(): void {
    this.#asking = null;
    this.#me = null;
    this.#offers = null;
    this.#menuOpen = false;
    this.#assistantOpen = false;
    this.#guideShown = false;
    this.#away = null;
    this.#tips.close();
    for (const name of ["open", "assistant"]) this.#known.delete(name);
    this.#here?.end();
    this.#here = null;
    this.#panels.assistant?.end();
    this.#panels.guide?.end();
    this.#panels = { assistant: null, guide: null };
    this.#mine = {};
    this.#device.unsent = null;
    void this.#readWords().then(() => this.#dress());
  }

  /** The session is over: nothing of the member's stays in the page, and they come back to where they were. A page that is
   *  locked already holds nothing to take away, and is kept for its password. */
  async #over(): Promise<void> {
    if (this.#away !== null) return;
    if (this.#me !== null) {
      this.#device.returnsTo = this.#window.location.pathname;
      this.#left = "ended";
    }
    await this.#startAgain();
  }
  async #startAgain(): Promise<void> {
    this.#forget();
    this.#redraw();
    await this.#whoIsHere();
    this.#open();
  }

  async #signOutThere(): Promise<Came> {
    return this.#program.send(SHELL_OPS.signOut.name, {}, null);
  }
  async #signOut(left: "signed_out" | "ended"): Promise<void> {
    const came = await this.#signOutThere();
    // Said as it is: a session that could not be ended still stands, so the member is not shown as signed out.
    if (!wasHeard(came)) return this.#askWhoLater(came);
    await this.#hasLeft(left);
  }
  async #hasLeft(left: "signed_out" | "ended"): Promise<void> {
    this.#left = left;
    await this.#leave();
  }

  async #signedIn(device: SignsIn, opens: string | null): Promise<void> {
    this.#left = null;
    this.#device.set("kind", device === "own_device" ? "own" : "shared");
    // Noted before it is known who they are: whoever was here last may have been away for long.
    this.#device.set("active", this.#browser.now());
    this.#noteUnlocked();
    this.#device.tell("back", this.#browser.now());
    this.#forget();
    await this.#whoIsHere();
    if (this.#me !== null) {
      const going = this.#takeReturn();
      this.#replace(opens ?? going);
    } else if (this.#unknown !== null) {
      // Who they are is not known yet, or not all of the interface is here: they are led on from `/` once it is, on a page
      // that is loaded anew meanwhile too.
      const isThere = opens === this.#window.location.pathname;
      if (opens !== null) this.#device.returnsTo = isThere ? null : opens;
      if (!isThere) this.#replace("/");
    }
    this.#open();
  }

  #takeReturn(): string {
    const kept = this.#device.returnsTo;
    this.#device.returnsTo = null;
    return kept !== null && this.#map.open(kept) !== null ? kept : "/";
  }

  // ---- away from the device ----

  /** Notes that the member did something, for every tab of this browser. */
  #active(now = false): void {
    const at = this.#browser.now();
    if (this.#me === null || this.#away !== null || (!now && at - this.#noted < LOOKED)) return;
    this.#noted = at;
    this.#device.set("active", at);
  }
  #isAway(): boolean {
    const last = this.#device.get("active");
    return last > 0 && this.#browser.now() - last >= AWAY[this.#device.get("kind")];
  }

  /** The lock is noted on a member's own device, so that a page opened anew finds it locked. */
  // canon:cagrsg — Your team's page
  #noteLocked(member: string, since: number): void {
    this.#device.set("lockedFor", member);
    this.#device.set("lockedSince", since);
  }
  #noteUnlocked(): void {
    this.#device.set("lockedFor", "");
    this.#device.set("lockedSince", 0);
  }

  #lookAway(): void {
    if (this.#away !== null) {
      if (this.#browser.now() - this.#away.since < GONE) return;
      this.#left = "ended";
      void this.#leave();
      return;
    }
    if (this.#me === null || this.#unknown !== null || !this.#isAway()) return;
    if (this.#device.get("kind") === "shared") return void this.#signOut("ended");
    this.#noteLocked(this.#me.member, this.#browser.now());
    this.#lock(this.#me.member);
    this.#device.tell("away", this.#browser.now());
    if (this.#away !== null) void this.#endSession(this.#away);
  }
  /** Takes the screen away and keeps what stood on it in the page's memory, passwords left out. */
  #lock(member: string): void {
    for (const one of [this.#here, this.#panels.assistant, this.#panels.guide]) {
      one?.given.forgetSecrets();
      one?.acts.forgetSecrets();
    }
    this.#asking = null;
    this.#menuOpen = false;
    this.#tips.close();
    this.#away = {
      member,
      since: this.#browser.now(),
      kept: true,
      session: "asked",
      password: "",
      busy: false,
      refused: null,
    };
    this.#redraw();
  }
  /** Ends the session of a page that was locked, and tries again for as long as it can't be. */
  async #endSession(away: Away): Promise<void> {
    const came = await this.#signOutThere();
    if (this.#away !== away) return;
    away.session = wasHeard(came) ? "ended" : "standing";
    this.#redraw();
    if (away.session === "standing")
      this.#later(() => {
        if (this.#away === away && !away.busy) void this.#endSession(away);
      }, RETRIED);
  }
  /** Locks a page opened while its member's own device is locked, since nobody but them may go on. */
  #lockedMeanwhile(): boolean {
    const [member, since] = [this.#device.get("lockedFor"), this.#device.get("lockedSince")];
    if (member === "" || this.#device.get("kind") !== "own") return false;
    if (this.#browser.now() - since >= GONE) {
      this.#noteUnlocked();
      return false;
    }
    this.#away = { member, since, kept: false, session: "ended", password: "", busy: false, refused: null };
    this.#redraw();
    return true;
  }
  async #unlock(): Promise<void> {
    const away = this.#away;
    if (away === null || away.busy) return;
    away.busy = true;
    this.#redraw();
    const came = await this.#program.send(
      SHELL_OPS.signIn.name,
      { handle: away.member, password: away.password, computer: "own" },
      null,
    );
    if (this.#away !== away) return;
    away.busy = false;
    away.password = "";
    if (came.is !== "read") {
      away.refused = came.is === "refused" ? came.refusal : "unanswered";
      if (away.session === "standing") void this.#endSession(away);
      return this.#redraw();
    }
    this.#noteUnlocked();
    this.#device.set("active", this.#browser.now());
    this.#device.tell("back", this.#browser.now());
    if (away.kept) this.#back();
    else await this.#startAgain();
  }
  #back(): void {
    this.#away = null;
    this.#active(true);
    this.#refresh("all");
    this.#redraw();
  }
  async #leave(): Promise<void> {
    this.#brought = null;
    this.#device.returnsTo = null;
    this.#noteUnlocked();
    this.#device.tell("out", this.#browser.now());
    this.#forget();
    this.#replace("/");
    this.#redraw();
    await this.#whoIsHere();
    this.#open();
  }

  #toldByAnother(event: StorageEvent): void {
    if (event.key === null || event.newValue === null) return;
    if (event.key !== SAID) return void this.#readWords().then(() => this.#dress());
    let told: Said = {};
    try {
      told = JSON.parse(event.newValue) as Said;
    } catch {
      return;
    }
    if (told.said === "away" && this.#me !== null && this.#away === null) this.#lock(this.#me.member);
    if (told.said === "back" && this.#away !== null) {
      // Whoever signed in elsewhere may be somebody else: what stands here is shown only to the member it was drawn for.
      const { member: before, kept } = this.#away;
      void this.#program.ask({ to: "op", op: SHELL_OPS.ownFacts.name, args: {} }).then((came) => {
        if (this.#ended || this.#away === null) return;
        if (came.is === "read" && (came.value as MemberFacts).member === before && kept) this.#back();
        else void this.#startAgain();
      });
    } else if (told.said === "out") void this.#startAgain();
    else if (told.said === "back") void this.#over();
  }

  // ---- addresses ----

  go(address: string): void {
    // By the page's own address: the browser's may be another, where it went back or forward while the page was locked.
    if (address === this.#path || !this.#asks(() => this.#goes(address))) this.#goes(address);
  }
  #goes(address: string): void {
    const { location, history } = this.#window;
    if (address !== location.pathname) {
      if (this.#linked) {
        this.#isLeaving = true;
        return location.assign(address);
      }
      history.pushState(null, "", address);
    }
    this.#open();
  }
  #replace(address: string): void {
    const { location, history } = this.#window;
    if (this.#linked && address !== location.pathname) {
      this.#isLeaving = true;
      location.replace(address);
    } else history.replaceState(null, "", address);
  }

  // ---- leaving what would be lost ----

  /** What would be lost if the member left the screen before them, as it is said to them: a text shown only now, or words
   *  of theirs. Where the whole page goes (`isWhole`), the dock's panels go with it, which stay as a screen is left for
   *  another. Of a page that was taken away for safety, or whose member is not known to be there still, nothing is. */
  #losing(isWhole = this.#linked): readonly Phrase[] {
    if (this.#away !== null || this.#unknown !== null) return [];
    const going = isWhole ? [this.#here, this.#panels.assistant, this.#panels.guide] : [this.#here];
    return [
      ...(going.some((one) => one?.given.holdsOnce) ? (["screen.shell.leave-once"] as const) : []),
      ...(going.some((one) => one?.holdsWords) ? (["screen.shell.leave-typed"] as const) : []),
    ];
  }
  /** Asks a member whether to leave, where something would be lost, and answers whether they are asked. */
  #asks(leave: () => void): boolean {
    if (this.#losing().length === 0) return false;
    this.#tips.close();
    this.#menuOpen = false;
    this.#asking = { leave, from: this.#asking?.from ?? this.#window.document.activeElement };
    this.#redraw();
    return true;
  }
  #stays(): void {
    const from = this.#asking?.from;
    this.#asking = null;
    this.#drawNow();
    if (from?.isConnected === true) (from as HTMLElement).focus({ preventScroll: true });
  }
  #leaves(): void {
    const asking = this.#asking;
    this.#asking = null;
    this.#redraw();
    asking?.leave();
  }
  /** The browser has gone to another address, back or forward or by a link pasted in. Where the member is asked first, the
   *  page's own address is put back before the question, and the secret of the other is held by the question alone. */
  #wentElsewhere(): void {
    const { location, history } = this.#window;
    const [secret, isElsewhere] = [this.#secret, location.pathname !== this.#path];
    if (this.#isLeaving || (!isElsewhere && secret === null)) {
      this.#isLeaving = false;
      return this.#open();
    }
    const isAsked = this.#asks(() => {
      this.#secret = secret;
      if (!isElsewhere) return this.#open();
      this.#isLeaving = true;
      history.back();
    });
    if (!isAsked) return this.#open();
    this.#secret = null;
    if (isElsewhere) history.pushState(null, "", this.#path);
  }

  /** Takes a link's secret out of the browser's address, so that neither its history nor whoever looks on has it. */
  // canon:f726xp — A used or leaked invitation link reveals nothing
  #takeSecret(): void {
    const { hash, pathname } = this.#window.location;
    const value = secretIn(hash);
    if (value === null) return;
    this.#secret = { path: pathname, value };
    this.#replace(pathname);
  }

  /** Takes what the program that keeps keys sent the browser back with out of its address, for the one screen that finishes
   *  what was begun. It is held in this page alone, so that neither the history nor the device has it. */
  // canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
  #takeBrought(): void {
    const { pathname, search } = this.#window.location;
    const brought = pathname === "/" ? broughtIn(search) : null;
    if (brought === null) return;
    this.#brought = brought;
    this.#replace("/");
  }

  #instance({ screen, address }: Opened): Instance {
    let made: Instance | null = null;
    const at: Surroundings = {
      window: this.#window,
      now: () => this.#browser.now(),
      program: this.#program,
      offers: () => this.#offers,
      me: () => this.#me,
      redraw: () => this.#redraw(),
      go: (to) => this.go(to),
      print: () => this.#window.print(),
      liking: () => this.#likes,
      choose: (some) => this.#choose(some),
      device: () => ({ own: this.#device.get("kind") === "own", left: this.#left }),
      team: () => calledOutside(this.#teamShown()),
      isBefore: () => made !== null && this.#isBefore(made),
      sessionOver: () => void this.#over(),
      again: () => this.#askAgain(),
      acting: {
        phone: () => this.#narrow.matches,
        moment: (moment) => this.#moment(moment),
        signedIn: (device, opens) => void this.#signedIn(device, opens),
        signedOut: () => void this.#hasLeft("signed_out"),
        pressed: (op, answered, key) => {
          if (answered && this.#ring?.rungs.some((one) => isRungBy(one, op, key)) === true) this.#ring = null;
          // An act that ends after its page was left is no act of the page that stands there now, nor is the assistant's.
          if (made === this.#here || made === this.#panels.guide) this.#onAct(op, answered, key);
        },
        sound: (kind) => this.#sound(kind),
        later: (run, after) => this.#later(run, after),
        settled: (did) => {
          if (did !== "look") this.#notes(did);
          this.#refresh("all", did !== "look");
          this.#frameAsks();
        },
      },
    };
    made = new Instance(screen, address, at);
    return made;
  }

  #isBefore(instance: Instance): boolean {
    if (this.#away !== null || this.#window.document.visibilityState !== "visible") return false;
    return instance === this.#here || instance === this.#docked();
  }
  /** What stands in the dock now. Closing the one before the other shows that other again. */
  // canon:00kyqw — The wizard's guide rings the real control, and a labeled draft has a dashed edge
  #docked(): Instance | null {
    if (this.#me === null) return null;
    const guide = this.#guideShown ? this.#panels.guide : null;
    const assistant = this.#assistantOpen && this.#servesAssistant ? this.#panels.assistant : null;
    return this.#assistantFirst ? (assistant ?? guide) : (guide ?? assistant);
  }
  /** Whether the assistant's panel is open and in sight, and not behind a wizard's guide. */
  get #assistantSeen(): boolean {
    return this.#assistantOpen && (this.#assistantFirst || !this.#guideShown || this.#panels.guide === null);
  }
  #showAssistant(shown: boolean): void {
    this.#set(() => {
      this.#assistantOpen = shown;
      this.#assistantFirst = shown;
    });
  }
  /** Whether the assistant is there for the member: an account serves them, and they are offered what its panel uses. */
  // canon:78xxc3 — Where no account reaches a member, the assistant is absent, and settings say "not connected"
  get #servesAssistant(): boolean {
    const uses = this.#parts.assistant?.uses ?? [];
    return this.#known.get("assistant") === true && uses.every(({ name }) => this.#offers?.has(name) === true);
  }

  #open(): void {
    if (this.#ended || !this.#begun || this.#away !== null || this.#unknown !== null) return this.#redraw();
    if (this.#brought !== null && this.#me !== null) {
      const { taking } = this.#map;
      if (taking !== null) {
        const at = screenAddress(taking.at);
        this.#secret = { path: at, value: this.#brought };
        this.#device.returnsTo = null;
        this.#replace(at);
      }
      this.#brought = null;
    }
    const path = this.#window.location.pathname;
    if (path === "/" && this.#me !== null) {
      const going = this.#takeReturn();
      const home = this.#map.leading("home");
      if (going !== "/") this.#replace(going);
      else if (home !== null) this.#replace(`/${home.at.join("/")}`);
    }
    let opened = this.#map.open(this.#window.location.pathname);
    if (this.#me === null && (path === "/" || opened?.screen.frame === "working") && this.#lockedMeanwhile()) return;
    if (opened !== null && opened.screen.frame === "working" && this.#me === null) {
      this.#device.returnsTo = this.#window.location.pathname;
      this.#replace("/");
      opened = this.#map.open("/");
    }
    if (opened === null && this.#parts.rest !== undefined) {
      this.#here?.end();
      this.#here = null;
      void this.#more().then((isHere) => {
        if (this.#ended) return;
        if (isHere) this.#open();
        else this.#askWhoLater({ is: "unreached" });
      });
      return this.#redraw();
    }
    const now = this.#window.location.pathname;
    const secret = this.#secret?.path === now ? this.#secret.value : null;
    this.#secret = null;
    if (now === this.#path && this.#here !== null && opened !== null && secret === null) return this.#redraw();
    if (opened !== null) this.#missed.rest = 0;
    this.#path = now;
    this.#here?.end();
    this.#here = opened === null ? null : this.#instance({ ...opened, address: { ...opened.address, secret } });
    this.#standPanels();
    this.#asking = null;
    this.#menuOpen = false;
    this.#ring = null;
    this.#tips.close();
    this.#arriving = true;
    this.#redraw();
    this.#drawNow();
    this.#tellScreen();
  }
  /** Tells the wizard's guide which screen is before the member, and what it is about. */
  #tellScreen(): void {
    if (this.#here === null) return;
    const { subject, within } = this.#here.address;
    this.#onScreen(this.#here.screen.id, { subject, within });
  }

  #followed(event: MouseEvent): void {
    const { target } = event;
    if (!(target instanceof this.#window.Element)) return;
    if (this.#menuOpen && target.closest(".mk-menuwrap") === null) {
      this.#menuOpen = false;
      this.#redraw();
    }
    const link = target.closest("a[href]");
    if (link === null || event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.hasAttribute("download")) return;
    // One that opens beside the page leaves what stands on it.
    if (link.getAttribute("target") === "_blank") return;
    const to = new URL(link.getAttribute("href") ?? "", this.#window.location.href);
    if (to.origin !== this.#window.location.origin || to.search !== "") return;
    if (to.hash !== "") {
      // A link to a field of the same screen brings the reader to it, and the address stays as it is.
      const field = this.#root.querySelector<HTMLElement>(`#${this.#window.CSS.escape(to.hash.slice(1))}`);
      if (field === null || to.pathname !== this.#window.location.pathname) return;
      event.preventDefault();
      field.scrollIntoView({ block: "center" });
      return field.focus({ preventScroll: true });
    }
    // The browser itself follows a link to what none of the screens here opens, and loads the page that does.
    if (this.#map.open(to.pathname) === null) return;
    event.preventDefault();
    this.go(to.pathname);
  }

  #keyed(event: KeyboardEvent): void {
    if (event.key === "Escape" && this.#menuOpen) {
      this.#menuOpen = false;
      this.#redraw();
    }
    if (!event.altKey || !event.shiftKey || this.#me === null || this.#away !== null) return;
    // canon:6214yv — Two levels of explanation: marks and names always, and guidance
    if (event.code === "KeyI") this.#choose({ pace: this.#likes.pace === "longer" ? "promptly" : "longer" });
    // canon:00kyqw — The wizard's guide rings the real control, and a labeled draft has a dashed edge
    else if (event.code === "KeyW" && this.#ring !== null) this.#ringed(this.#ring.rungs, true);
    else return;
    event.preventDefault();
  }

  // ---- asking again ----

  #refresh(which: "all" | "live", isAct = false): void {
    void this.#readMe();
    for (const one of [this.#here, this.#panels.assistant, this.#panels.guide]) one?.refresh(which, isAct);
    if (which === "live") this.#frameAsks();
    this.#redraw();
  }
  /** Notes that the member did something, and says that the page is read again where that takes long. */
  #notes(did: Did): void {
    const reread = { did, isLate: false };
    this.#reread = reread;
    this.#later(() => {
      reread.isLate = true;
      this.#redraw();
    }, NOTICED);
  }
  /** What is said at the foot of the page while what stands on it is from before that. */
  #rereadSaid(): Phrase | null {
    const again = this.#here?.again ?? "no";
    if (this.#reread?.isLate !== true || again === "no") return null;
    if (again === "missed") return "screen.shell.reread-part";
    return this.#reread.did === "act" ? "screen.shell.reread-done" : "screen.shell.reread";
  }
  #askAgain(): void {
    if (this.#retrying) return;
    this.#retrying = true;
    this.#later(() => {
      this.#retrying = false;
      // Nothing is asked for a locked page: its session is over, and all of it is asked anew once it is brought back.
      if (this.#away !== null) return;
      for (const one of [this.#here, this.#panels.assistant, this.#panels.guide]) one?.refresh("unanswered");
    }, RETRIED);
  }

  // ---- how it looks and sounds ----

  #dress(): void {
    const html = this.#window.document.documentElement;
    const theme = this.#likes.theme;
    // canon:va8h7j — Member screens follow the device's light or dark setting, with a choice in settings; the public case follows the reader's
    if (theme === "device") html.removeAttribute("data-theme");
    else html.setAttribute("data-theme", theme);
    this.#redraw();
  }
  get #likes(): Liking {
    return {
      theme: this.#device.get("theme"),
      pace: this.#device.get("pace"),
      sounds: this.#device.get("sounds"),
      language: this.#device.get("language"),
      ...this.#mine,
    };
  }
  /** Changes what the member likes, here and, for one who is signed in, on every device they use: what they changed is
   *  sent alone, so that another device's change stands. */
  #choose(some: Partial<Liking>): void {
    this.#chosen += 1;
    if (some.pace !== undefined) this.#device.set("paceAsked", true);
    this.#like(some);
    if (this.#me !== null) void this.#sendLiking({ ...this.#device.unsent, ...some });
  }
  /** Until it is answered it is kept, to be sent again should the page be opened anew before then. */
  async #sendLiking(some: Partial<Liking>): Promise<void> {
    this.#device.unsent = some;
    const chosen = this.#chosen;
    const came = await this.#program.send(SHELL_OPS.setOwnSettings.name, some, null);
    if (wasHeard(came) && this.#chosen === chosen) this.#device.unsent = null;
  }
  #like(some: Partial<Liking>): void {
    const { language } = this.#likes;
    if (this.#me !== null && this.#device.get("kind") === "shared") this.#mine = { ...this.#mine, ...some };
    else {
      if (some.theme !== undefined) this.#device.set("theme", some.theme);
      if (some.pace !== undefined) this.#device.set("pace", some.pace);
      if (some.sounds !== undefined) this.#device.set("sounds", some.sounds);
      if (some.language !== undefined) this.#device.set("language", some.language);
    }
    this.#dress();
    if (this.#likes.language !== language) void this.#readWords().then(() => this.#redraw());
  }
  /** Reads what the member chose, on whatever device. A choice they make meanwhile is the later one, and stands. */
  async #readLiking(member: string): Promise<void> {
    const { unsent } = this.#device;
    if (unsent !== null) this.#choose(unsent);
    const chosen = this.#chosen;
    const came = await this.#program.ask({ to: "op", op: SHELL_OPS.ownSettings.name, args: {} });
    if (this.#ended || came.is !== "read" || this.#me?.member !== member || this.#chosen !== chosen) return;
    const { language, ...rest } = came.value as MemberSettings;
    this.#like({ ...rest, ...(language !== null && { language }), ...unsent });
  }
  async #readWords(): Promise<void> {
    const language = this.#likes.language;
    const words =
      language === "en" || this.#parts.language === null
        ? null
        : await this.#parts.language(language).catch(() => null);
    if (this.#ended || language !== this.#likes.language) return;
    this.#window.document.documentElement.lang = words === null ? "en" : language;
    this.#words = words === null ? null : (key) => (Object.hasOwn(words, key) ? (words[key] ?? null) : null);
  }

  // canon:4v1g1z — Sounds are each member's own choice and are off to start
  #sound(kind: "press" | "refused"): void {
    if (!this.#likes.sounds) return;
    this.#sounds ??= new this.#window.AudioContext();
    const at = this.#sounds;
    const [tone, volume] = [at.createOscillator(), at.createGain()];
    const lasts = kind === "press" ? 0.03 : 0.18;
    tone.frequency.value = kind === "press" ? 660 : 196;
    volume.gain.setValueAtTime(0.05, at.currentTime);
    volume.gain.exponentialRampToValueAtTime(0.0001, at.currentTime + lasts);
    tone.connect(volume).connect(at.destination);
    tone.start();
    tone.stop(at.currentTime + lasts);
  }

  /** Rings the first of some acts' buttons that is on the screen, or what opens one where none is there, or no longer, and
   *  says whether either is there; `again` brings the member to it. */
  #ringed(rungs: readonly Rung[] | null, again: boolean): boolean {
    this.#ring = null;
    this.#drawNow();
    if (rungs === null) return false;
    // The ring is drawn once as it appears, so to draw it again the page first has to be without it.
    void this.#root.offsetWidth;
    this.#ring = { rungs, again };
    this.#drawNow();
    const escape = (text: string): string => this.#window.CSS.escape(text);
    const control = [
      ...rungs.map(
        ({ op, key }) => `main [data-act="${escape(op)}"]${key === undefined ? "" : `[data-key="${escape(key)}"]`}`,
      ),
      ...rungs.map(({ op }) => `main [data-leads~="${escape(op)}"]`),
    ]
      .map((one) => this.#root.querySelector<HTMLElement>(one))
      .find((one) => one !== null);
    if (control === undefined) return false;
    if (!again) return true;
    // Nothing in a closed fold can be seen or take the focus.
    for (let one = control.closest("details"); one !== null; one = one.parentElement?.closest("details") ?? null)
      one.open = true;
    control.scrollIntoView({ block: "center" });
    control.focus({ preventScroll: true });
    return true;
  }

  // ---- drawing ----

  #say = (said: Phrase): string => say(said, this.#words);
  #moment = (at: string): string => {
    const zone = this.#known.get("zone");
    const when = new Date(at);
    if (Number.isNaN(when.getTime())) return at;
    const stated = typeof zone === "string";
    return (
      when.toLocaleString(this.#language, {
        dateStyle: "long",
        timeStyle: "short",
        timeZone: stated ? zone : "UTC",
      }) + (stated ? "" : " UTC")
    );
  };
  #hour = (at: string): string => {
    const zone = this.#known.get("zone");
    return new Date(at).toLocaleTimeString(this.#language, {
      hour: "numeric",
      timeZone: typeof zone === "string" ? zone : "UTC",
    });
  };
  #age = (at: string): string => {
    const zone = this.#known.get("zone");
    const days = daysBetween(at, this.#browser.now(), typeof zone === "string" ? zone : "UTC");
    if (Number.isNaN(days)) return at;
    if (days < 1) return this.#say("screen.shell.age-today");
    return days === 1
      ? this.#say("screen.shell.age-day")
      : this.#say({ key: "screen.shell.age-days", values: { days } });
  };
  get #language(): string {
    const language = this.#likes.language;
    return language === "en" ? "en-US" : language;
  }

  #draws(instance: Instance): Drawing {
    return {
      phone: this.#narrow.matches,
      say: this.#say,
      figure: (value) => value.toLocaleString(this.#language),
      day: (value) => {
        if (/^\d{4}$/.test(value)) return value;
        const month = /^\d{4}-\d\d$/.test(value);
        const when = new Date(`${value}${month ? "-01" : ""}T00:00:00Z`);
        if (Number.isNaN(when.getTime())) return value;
        const shown = month ? ({ year: "numeric", month: "long" } as const) : ({ dateStyle: "long" } as const);
        return when.toLocaleDateString(this.#language, { ...shown, timeZone: "UTC" });
      },
      moment: this.#moment,
      hour: this.#hour,
      age: this.#age,
      place: "",
      kept: instance.kept,
      folded: (element, place) => this.#folded(instance, element, place),
      made: (content, place) => {
        switch (content.is) {
          case "act":
            return this.#ringing(
              instance,
              content.op,
              content.options.key,
              instance.acts.draw(content.op, content.options, place),
            );
          case "field":
            return instance.given.field(content.options);
          case "table":
            return instance.given.table(content.options, this.#narrow.matches);
          case "rows":
            return instance.given.rows(content.options);
          case "press":
            return this.#leading(instance, content.options, instance.given.press(content.options, place));
          case "headed":
            return this.#headed(instance, content.heading);
          case "keep":
            return instance.given.keep(content.given);
          case "assistant":
            return this.#opensAssistant(content.beside);
          case "thing": {
            const screen = this.#map.opening(content.kind);
            const lines = { tip: content.card };
            return screen === null
              ? element("span", { class: "cs-card" }, [content.name], lines)
              : element(
                  "a",
                  { class: "cs-ref", href: screenAddress(screen.at, { subject: content.id }) },
                  [content.name],
                  {
                    tip: { ...content.card, lines: [...content.card.lines, sayIt("screen.shell.opens")] },
                  },
                );
          }
        }
      },
    };
  }

  /** A screen's heading, with the wizard's mark beside it where a wizard walks through the screen. */
  // canon:126044 — The wizard mark is a walked path, never a gear
  #headed(instance: Instance, heading: Content): Content {
    const walks = instance === this.#here ? this.#parts.guide?.walks : undefined;
    const names = walks?.through(instance.screen.id) ?? [];
    if (walks === undefined || names.length === 0) return heading;
    return element("div", { class: "mk-titlerow" }, [
      heading,
      element(
        "button",
        { type: "button", class: "cs-wizmark" },
        [
          icon("wizard"),
          sayIt(
            names.length === 1
              ? "screen.shell.show-me-how"
              : { key: "screen.shell.show-me-how-several", values: { count: names.length } },
          ),
        ],
        {
          key: "wizard",
          tip: guidance(...names.map(contentOf), sayIt("screen.shell.show-me-how-means")),
          on: { click: () => walks.offer(instance.screen.id) },
        },
      ),
    ]);
  }

  /** A button that opens the assistant's panel, and the page of a thing with it where that isn't before the member; none
   *  where the assistant isn't there for them, or stands open beside that page already. */
  // canon:78xxc3 — Where no account reaches a member, the assistant is absent, and settings say "not connected"
  #opensAssistant(beside: { readonly kind: string; readonly id: string } | null): Content {
    if (!this.#servesAssistant) return several();
    const screen = beside === null ? null : this.#map.opening(beside.kind);
    const at = screen === null || beside === null ? null : screenAddress(screen.at, { subject: beside.id });
    const isHere = at === null || (this.#here?.screen.id === screen?.id && this.#here?.address.subject === beside?.id);
    if (isHere && this.#assistantSeen) return several();
    return element(
      "button",
      { type: "button", class: "cs-btn", "data-tone": "quiet" },
      [icon("machine"), sayIt("screen.shell.open-assistant")],
      {
        key: "open-assistant",
        tip: guidance(sayIt("screen.shell.open-assistant-means")),
        on: {
          click: () => {
            this.#showAssistant(true);
            if (!isHere && at !== null) this.go(at);
          },
        },
      },
    );
  }

  #ringing(instance: Instance, op: string, key: string | undefined, act: Content): Content {
    const nth = this.#ring?.rungs.findIndex((one) => isRungBy(one, op, key)) ?? -1;
    if (nth < 0 || act.is !== "element") return act;
    const [button, ...others] = act.children;
    if (button?.is !== "element") return act;
    // Where the act can't be taken now, what stands in its place says why, and is no button.
    if (instance === this.#here && "data-act" in button.attributes) this.#actsThere.add(nth);
    if (instance === this.#here && nth !== this.#rungAt) return act;
    return { ...act, children: [this.#rung(button), ...others] };
  }
  /** What opens the act that is looked for is rung in its place, while the act itself isn't on the page. */
  #leading(instance: Instance, { opens }: PressOptions, button: Content): Content {
    const isRung =
      this.#rungAt === null &&
      instance === this.#here &&
      opens?.some(({ name }) => this.#ring?.rungs.some(({ op }) => op === name));
    return isRung && button.is === "element" ? this.#rung(button) : button;
  }
  #rung(button: Drawn): Content {
    const again = this.#ring?.again === true ? " again" : "";
    return { ...button, attributes: { ...button.attributes, class: `${button.attributes.class} cs-target${again}` } };
  }

  #redraw(): void {
    if (this.#drawing || this.#ended) return;
    this.#drawing = true;
    this.#window.queueMicrotask(() => {
      this.#drawing = false;
      this.#drawNow();
    });
  }

  #drawNow(): void {
    if (this.#ended) return;
    const { document } = this.#window;
    const was = document.activeElement;
    const kept = was !== null && was !== this.#root && this.#root.contains(was) ? placeOf(was as HTMLElement) : null;
    const made = this.#madeRung();
    if (made === null) return;
    const { drawn, title } = made;
    patch(document, this.#root, drawn);
    if (this.#away !== null) return this.#focus(kept);
    if (title !== null) document.title = title;
    this.#mark();
    this.#here?.given.settle(this.#root.querySelector("main") ?? this.#root, this.#window);
    const dock = this.#root.querySelector<HTMLElement>(".cs-dock");
    if (dock !== null)
      this.#panels[dock.dataset.panel === "guide" ? "guide" : "assistant"]?.given.settle(dock, this.#window);
    this.#focus(kept);
    if (!this.#arriving) return;
    this.#arriving = false;
    const main = this.#root.querySelector("main");
    main?.scrollTo(0, 0);
    main?.focus({ preventScroll: true });
  }

  /** What the page is to hold now, with the ring where it belongs. Which of the acts that are looked for are on the page is
   *  known only once the page is made, so where that has changed it is made once more. */
  #madeRung(): Page | null {
    this.#actsThere.clear();
    const made = this.#madeWhole();
    const first = this.#actsThere.size === 0 ? null : Math.min(...this.#actsThere);
    if (this.#ring === null || made === null || this.#rungAt === first) return made;
    this.#rungAt = first;
    return this.#madeWhole();
  }

  /** What the page is to hold now, with every word of it; or `null` where some are on their way, and what was drawn
   *  stands until they are here. Once they could not be had, a refusal without its words is said by its code, and
   *  whatever else lacks one is said to be unread. */
  #madeWhole(): Page | null {
    const whole = withWords(() => this.#made());
    if (whole !== null) {
      this.#lacks = "nothing";
      return whole.read;
    }
    const byCode = withWords(() => this.#made(), true);
    this.#lacks = byCode === null ? "more" : "a_refusal";
    void this.#bringWords();
    if (this.#missed.words === 0) return null;
    return (byCode ?? withWords(() => this.#made(true), true))?.read ?? null;
  }

  /** What the page is to hold now; with nothing of the screen, where that can't be read for want of its words. */
  #made(isUnread = false): Page {
    // What an instance made of its view is drawn with that instance's own acts and fields, inside the one frame.
    const inner = (
      instance: Instance | null,
    ): { readonly content: Content; readonly view: Instance["view"] | null } => {
      if (instance === null) return { content: several(), view: null };
      const view = instance.view;
      return { content: this.#settledIn(instance, instance.draw(view)), view };
    };
    if (this.#away !== null)
      return { drawn: draw(this.#lockedContent(this.#away), wordsAlone(this.#say)), title: null };
    const unread = this.#unknown ?? (isUnread ? ({ is: "unreached" } as const) : null);
    const here = isUnread ? null : this.#here;
    const { content, view } = inner(here);
    const screen = here?.screen ?? null;
    const body =
      unread !== null
        ? contentOf(couldNotRead("screen.shell.could-not-read", unread))
        : !this.#begun || this.#bringing !== null
          ? contentOf(loading)
          : here === null
            ? this.#nothingThere()
            : content;
    // Said as it is now: an act under way may have taken the words meanwhile, and then nothing is asked any more.
    const says = this.#asking === null ? [] : this.#losing();
    if (says.length === 0) this.#asking = null;
    const called = view === null ? null : (screen?.named?.(view) ?? null);
    const title = screen === null ? null : called === null ? sayIt(screen.title) : contentOf(called);
    const panel = this.#panel();
    const state: FrameState = {
      frame: screen?.frame ?? (this.#me === null ? "public" : "working"),
      body,
      screen: screen?.id ?? null,
      me: this.#me,
      team: this.#teamShown(),
      place: screen?.place ?? null,
      leads: screen?.opensPlace === true,
      landmark: screen?.landmark ?? null,
      head: screen?.head ?? null,
      atFront: screen !== null && screen.at.length === 0,
      path: view === null ? [] : (screen?.path?.(view) ?? []),
      title,
      band: view === null ? null : (screen?.band?.(view) ?? null),
      foot: view === null || !screen?.foot ? null : several(...parts(screen.foot(view))),
      openItems: (this.#known.get("open") as OpenItems | undefined) ?? null,
      test: this.#known.get("test") === true,
      placeAddress: (place) => {
        const leading = this.#map.leading(place);
        return leading === null ? null : screenAddress(leading.at);
      },
      landmarkAddress: (mark) => {
        const found = this.#map.landmark(mark);
        return found === null ? null : screenAddress(found.at);
      },
      assistant: this.#servesAssistant ? { open: this.#assistantSeen } : null,
      panel,
      menuOpen: this.#menuOpen,
      askPace:
        screen?.opensPlace === true &&
        screen.place === "home" &&
        !this.#device.get("paceAsked") &&
        this.#browser.now() - this.#device.get("firstSeen") >= MONTH,
      reread: this.#rereadSaid(),
      under: this.#asking !== null,
      look: {
        theme: this.#likes.theme,
        pace: this.#likes.pace,
        rail: this.#device.get("rail"),
        // canon:weh7q9 — Every working screen has the same anatomy: masthead, band, rail, the work and the dock
        dock: this.#ring === null ? this.#device.get("dock") : Math.min(this.#device.get("dock"), DOCK.usual),
        dockSide: this.#device.get("dockSide"),
      },
      phone: this.#narrow.matches,
      does: {
        menu: () => this.#set(() => (this.#menuOpen = !this.#menuOpen)),
        theme: (theme) => this.#choose({ theme }),
        pace: (pace) => this.#choose({ pace }),
        assistant: () => this.#showAssistant(!this.#assistantSeen),
        rail: (width) => this.#set(() => this.#device.set("rail", width)),
        dock: (width) => this.#set(() => this.#device.set("dock", width)),
        dockSide: () =>
          this.#set(() => this.#device.set("dockSide", this.#device.get("dockSide") === "right" ? "left" : "right")),
        signOut: () => void this.#signOut("signed_out"),
      },
    };
    const drawn = draw(
      several(
        framed(state, this.#window.innerWidth),
        ...(this.#asking === null
          ? []
          : [leaveAsked({ says, stay: () => this.#stays(), leave: () => this.#leaves() })]),
      ),
      wordsAlone(this.#say, (value) => value.toLocaleString(this.#language)),
    );
    const team = state.team?.name ?? null;
    const named = title === null ? null : textOf(draw(title, wordsAlone(this.#say)));
    return {
      drawn,
      title:
        named === null
          ? (team ?? this.#say("screen.shell.civicsmith"))
          : team === null
            ? named
            : this.#say({ key: "screen.shell.tab-title", values: { screen: named, team } }),
    };
  }

  /** States at the head of the page whose Civicsmith it is, once that is known. The browser tool finds a team by it. */
  #mark(): void {
    const team = this.#known.get("team") as TeamShown | undefined;
    const stated = calledOutside(team ?? null);
    if (stated === null) return;
    const { head } = this.#window.document;
    const mark =
      head.querySelector<HTMLMetaElement>(`meta[name="${TEAM_MARK}"]`) ??
      head.appendChild(this.#window.document.createElement("meta"));
    mark.name = TEAM_MARK;
    mark.content = stated;
  }

  /** Draws what belongs to an instance (its acts, fields, tables and names) into what the frame then holds. */
  #settledIn(instance: Instance, content: Content): Content {
    return { is: "drawn", drawn: draw(content, this.#draws(instance)) };
  }
  /** A part or a fold, open or closed as the member left it; one that frames a screen stands open on a first visit. */
  // canon:0ggwx5 — An explanation that frames a screen folds to one line
  #folded(instance: Instance, content: Drawn, place: string): Drawn {
    const { "data-first-visit": name, ...attributes } = content.attributes;
    const kept = `${place}/${content.key ?? ""}`;
    let open = instance.folds.get(kept);
    if (open === undefined) {
      open = attributes["data-opens"] === true;
      if (typeof name === "string") {
        const id = `${instance.screen.id}.${name}`;
        const seen = this.#device.get("folds");
        open = !seen.includes(id) && this.#likes.pace !== "longer";
        if (!seen.includes(id)) this.#device.set("folds", [...seen, id]);
      }
      instance.folds.set(kept, open);
    }
    const toggle = (_: Event, at: HTMLElement): void => {
      instance.folds.set(kept, (at as HTMLDetailsElement).open);
      instance.given.center(at);
    };
    return { ...content, attributes: { ...attributes, "data-opens": open }, on: { ...content.on, toggle } };
  }

  #teamShown(): TeamShown | null {
    return (this.#known.get("team") as TeamShown | undefined) ?? null;
  }

  #set(change: () => void): void {
    change();
    this.#redraw();
  }

  #panel(): Panelled | null {
    const docked = this.#docked();
    if (docked === null) return null;
    const drawn = (which: Panelled["which"], instance: Instance): Panelled => {
      const content = instance.draw(instance.view);
      const settled = (one: Content): Content => this.#settledIn(instance, one);
      if (content.is !== "docked") return { which, beside: several(), body: settled(content), foot: null };
      const { beside, body, foot } = content;
      return { which, beside: settled(beside), body: settled(body), foot: foot === null ? null : settled(foot) };
    };
    return drawn(docked === this.#panels.guide ? "guide" : "assistant", docked);
  }

  // canon:ch7f9n — Can't open this
  #nothingThere(): Content {
    return several(
      element("h1", { class: "t-title" }, [sayIt("screen.shell.nowhere")]),
      contentOf(empty("screen.shell.nowhere-says")),
      element("p", {}, [
        element("a", { class: "cs-btn", "data-tone": "quiet", href: "/" }, [sayIt("screen.shell.nowhere-home")]),
      ]),
    );
  }

  #lockedContent(away: Away): Content {
    const { refused } = away;
    return lockedOver({
      handle: away.member,
      team: this.#teamShown(),
      kept: away.kept,
      session: away.session,
      busy: away.busy,
      refused:
        refused === null
          ? null
          : refused === "unanswered"
            ? element("p", { class: "cs-state", "data-state": "failed", role: "alert" }, [
                sayIt("screen.shell.act-unanswered"),
              ])
            : contentOf(refusal({ refusal: refused, op: null })),
      typed: (_, field) => {
        away.password = (field as HTMLInputElement).value;
      },
      unlock: () => void this.#unlock(),
      leave: () => void this.#leave(),
    });
  }

  /** Puts the member in the first field of what has just opened, once; else, where what held the keyboard's focus was
   *  taken away, at what it had been opened from, or what stands there for it anew; in the form that came, or whatever
   *  stands in its place now; at what followed it, or came before it; or at the start of the work. What was only moved
   *  holds the focus again. The page scrolls there only where what held it was in sight. */
  // canon:n7xh77 — Every member screen, and the published case as page, print and file, meets WCAG 2.2 at level AA
  #focus(kept: Place | null): void {
    const { document } = this.#window;
    const opened = [...this.#root.querySelectorAll<HTMLElement>("[data-first]")].filter(
      (one) => !this.#entered.has(one),
    );
    for (const one of opened) this.#entered.add(one);
    if (opened[0] !== undefined) {
      if (opened[0] !== document.activeElement) opened[0].focus();
      return;
    }
    if (kept === null || this.#away !== null) return;
    const { was, around, whole, forms, preventScroll } = kept;
    const at = document.activeElement;
    if (at !== null && at !== document.body && !(at === was && at.matches(":disabled"))) return;
    /** Whether this holds the focus now: what isn't shown, or takes none, doesn't. */
    const takes = (one: HTMLElement | null | undefined): boolean => {
      one?.focus({ preventScroll });
      return one != null && document.activeElement === one && !one.matches(":disabled");
    };
    if (was.isConnected && takes(was)) return;
    const holder = around.find((one) => one.isConnected && one.matches(HOLDERS));
    if (takes(holder?.querySelector<HTMLElement>("[data-home]:not(:disabled)"))) return;
    const docked = whole.isConnected ? undefined : (whole as HTMLElement).dataset.panel;
    if (takes(this.#root.querySelector<HTMLElement>(`[data-docks="${docked}"]`))) return;
    const near = around.slice(0, around.indexOf(whole) + 1).find((one) => one.isConnected);
    if (near !== undefined) {
      const now = controlsIn(near);
      const came = near === whole ? undefined : [...near.querySelectorAll("form")].find((one) => !forms.has(one));
      const [last, next] = [
        kept.before.findLast((one) => now.includes(one)),
        kept.after.find((one) => now.includes(one)),
      ];
      const until = next === undefined ? now.length : now.indexOf(next);
      const instead = now.slice(last === undefined ? 0 : now.indexOf(last) + 1, until);
      const gone = around.find((one) => !one.isConnected && this.#openedBy.has(one));
      const opener = gone && instead.find((one) => keyOf(one) === this.#openedBy.get(gone));
      const all = [
        ...(came === undefined ? [] : controlsIn(came)),
        opener,
        ...instead,
        next,
        near === whole ? null : last,
      ];
      const taken = all.find(takes);
      const form = taken?.closest("form");
      const key = keyOf(was);
      if (form != null && key !== undefined && !forms.has(form)) this.#openedBy.set(form, key);
      if (taken !== undefined) return;
    }
    this.#root.querySelector<HTMLElement>("main")?.focus({ preventScroll: true });
  }
}

/** What a member can go on with by keyboard, in the order of the page. */
const controlsIn = (within: Element): readonly HTMLElement[] => [
  ...within.querySelectorAll<HTMLElement>(
    ':is(input, textarea, select, button, summary, a[href], [tabindex="0"]):not(:disabled, [tabindex="-1"])',
  ),
];
/** Whether an act, by its op and the key its screen gave it, is one that is to be rung. */
const isRungBy = ({ op, key }: Rung, pressed: string, its: string | undefined): boolean =>
  op === pressed && (key === undefined || key === its);
/** What opens and closes something of its own, and holds the control that did, marked `data-home`. */
const HOLDERS = ".mk-actwrap, .mk-menuwrap, .cs-field";

/** Where the keyboard's focus is before a page is drawn anew. */
type Place = {
  readonly was: HTMLElement;
  /** All it stands in, from the inside out. */
  readonly around: readonly Element[];
  /** The part of the page it is in: the work, or what is docked beside it. */
  readonly whole: Element;
  readonly forms: ReadonlySet<Element>;
  /** The controls of that part that come before it, and those after. */
  readonly before: readonly HTMLElement[];
  readonly after: readonly HTMLElement[];
  readonly preventScroll: boolean;
};
function placeOf(was: HTMLElement): Place {
  const around: Element[] = [];
  for (let one = was.parentElement; one !== null; one = one.parentElement) around.push(one);
  const whole = was.closest("main, .cs-dock") ?? was;
  const all = controlsIn(whole).filter((one) => one !== was);
  const isAfter = (one: Element): boolean => (was.compareDocumentPosition(one) & was.DOCUMENT_POSITION_FOLLOWING) !== 0;
  const { top, bottom } = was.getBoundingClientRect();
  return {
    was,
    around,
    whole,
    forms: new Set(whole.querySelectorAll("form")),
    before: all.filter((one) => !isAfter(one)),
    after: all.filter(isAfter),
    preventScroll: bottom < 0 || top > was.ownerDocument.documentElement.clientHeight,
  };
}
