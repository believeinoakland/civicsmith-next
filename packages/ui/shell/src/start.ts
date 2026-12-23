// The interface, running in a page: which screen is before the member, who they are, and everything around it.

import { say, type Translated } from "@civicsmith/edge-words";
import type { MemberFacts, ownFacts } from "@civicsmith/kernel-authority";
import type { signIn, signOut } from "@civicsmith/kernel-credentials";
import type { OpDescription } from "@civicsmith/kernel-ops";
import type { Address, Ask, Browser, Interface, InterfaceParts, RefusalCame, TeamShown } from "../contract.ts";
import { mapOf, type Opened, screenAddress } from "./address.ts";
import { Device, DOCK, SAID } from "./device.ts";
import { type Drawing, draw, textOf, wordsAlone } from "./drawn.ts";
import { type FrameState, framed, lockedOver, type Panelled } from "./frame.ts";
import { Instance, type Surroundings } from "./instance.ts";
import { empty, loading, refusal } from "./kit/states.ts";
import { ROOT, TIP_BOX } from "./page.ts";
import { patch } from "./patch.ts";
import { type Came, held, opRef, program as programAt, readingOf, saysSessionOver } from "./reach.ts";
import { heldScreen } from "./screen.ts";
import { term } from "./term.ts";
import { explain } from "./tips.ts";
import { type Content, contentOf, element, type Offers, type Phrase, sayIt, several } from "./view.ts";

/** The ops the shell itself asks, by their owners' types. */
export const SHELL_OPS = {
  ownFacts: opRef<typeof ownFacts>("own_facts"),
  signIn: opRef<typeof signIn>("sign_in"),
  signOut: opRef<typeof signOut>("sign_out"),
} as const;

const SECOND = 1_000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
// canon:cagrsg — Your team's page
const AWAY = { own: 30 * MINUTE, shared: 15 * MINUTE } as const;
const GONE = 12 * HOUR;
/** How often it is looked at whether the member is away; and the least time between two notes that they are not. */
const LOOKED = 10 * SECOND;
/** How often what is kept fresh is asked again, and what was not answered. */
const FRESH = 45 * SECOND;
const RETRIED = 30 * SECOND;
/** When a member is asked whether to keep explanations as they are. */
// canon:6214yv — Two levels of explanation: marks and names always, and guidance
const MONTH = 30 * 24 * HOUR;
const PHONE = "(max-width: 760px)";

const RETURN_TO = "civicsmith:return";
type Said = { readonly said?: unknown };

export async function startInterface(browser: Browser, parts: InterfaceParts): Promise<Interface> {
  const running = new Running(browser, parts);
  await running.begin();
  return { go: (address) => running.go(address), end: () => running.end() };
}

class Running {
  readonly #browser: Browser;
  readonly #window: Browser["window"];
  readonly #parts: InterfaceParts;
  readonly #map: ReturnType<typeof mapOf>;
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
  #here: Instance | null = null;
  #path = "";
  #panels: { assistant: Instance | null; guide: Instance | null } = { assistant: null, guide: null };
  #assistantOpen = false;
  #guideShown = false;
  #menuOpen = false;
  #ring: { readonly op: string; readonly again: boolean } | null = null;
  #onScreen: (screen: string) => void = () => {};
  #onAct: (op: string, answered: boolean) => void = () => {};
  #words: Translated | null = null;
  #unreached = false;
  #begun = false;
  #away: { since: number; password: string; busy: boolean; refused: RefusalCame | "unanswered" | null } | null = null;
  #retrying = false;
  #drawing = false;
  #noted = 0;
  #sounds: AudioContext | null = null;
  readonly #entered = new WeakSet<HTMLElement>();
  #ended = false;

  constructor(browser: Browser, parts: InterfaceParts) {
    this.#browser = browser;
    this.#window = browser.window;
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
      pace: () => this.#device.get("pace"),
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
    if (this.#device.get("firstSeen") === 0) this.#device.set("firstSeen", this.#browser.now());
    this.#dress();
    this.#listen();
    this.#redraw();
    await this.#readWords();
    await this.#whoIsHere();
    this.#open();
    this.#parts.guide?.begin({
      onScreen: (told) => {
        this.#onScreen = told;
      },
      onAct: (told) => {
        this.#onAct = told;
      },
      show: (shown) => {
        this.#guideShown = shown;
        this.#redraw();
      },
      ring: (op, again = false) => this.#ringed(op, again),
    });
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
    window.addEventListener("popstate", () => this.#open(), { signal });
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

  // ---- who is here ----

  async #whoIsHere(tried = false): Promise<void> {
    const [offered, facts] = await Promise.all([
      this.#program.offered(),
      this.#program.ask({ to: "op", op: SHELL_OPS.ownFacts.name, args: {} }),
    ]);
    if (this.#ended) return;
    this.#unreached = offered.is === "unreached" || facts.is === "unreached";
    if (this.#unreached) {
      this.#later(() => void this.#whoIsHere().then(() => this.#open()), RETRIED);
      return;
    }
    if (facts.is === "refused" && saysSessionOver(facts.refusal.code) && !tried) return this.#whoIsHere(true);
    this.#begun = true;
    this.#offers =
      offered.is === "read" && Array.isArray(offered.value)
        ? new Map((offered.value as readonly OpDescription[]).map((op) => [op.name as string, op]))
        : new Map();
    this.#me = facts.is === "read" ? (facts.value as MemberFacts) : null;
    if (this.#me !== null && this.#isAway()) {
      // The page was opened again after its member had been away too long.
      await this.#signOutThere();
      this.#me = null;
      this.#offers = null;
      return this.#whoIsHere();
    }
    if (this.#me !== null) this.#active(true);
    this.#frameAsks();
  }

  /** Asks what the frame shows on every screen. */
  #frameAsks(): void {
    const { team, zone, openItems, test, assistant, guide } = this.#parts;
    void this.#learn("team", team);
    if (test !== null) void this.#learn("test", test);
    if (this.#me === null) return;
    void this.#learn("zone", zone);
    if (openItems !== null) void this.#learn("open", openItems);
    if (assistant !== null) void this.#learn("assistant", assistant.serves);
    const nowhere: Address = { subject: null, within: null };
    if (assistant !== null)
      this.#panels.assistant ??= this.#instance({ screen: heldScreen(assistant.screen), address: nowhere });
    if (guide !== null) this.#panels.guide ??= this.#instance({ screen: heldScreen(guide.screen), address: nowhere });
  }

  async #learn(name: string, ask: Ask<unknown>): Promise<void> {
    const asked = held(ask);
    const reading = readingOf(asked, await this.#program.ask(asked.request), this.#offers ?? new Map());
    if (this.#ended || reading.is !== "read") return;
    this.#known.set(name, reading.value);
    this.#redraw();
  }

  #forget(): void {
    this.#me = null;
    this.#offers = null;
    this.#menuOpen = false;
    this.#assistantOpen = false;
    this.#guideShown = false;
    this.#away = null;
    for (const name of ["open", "assistant"]) this.#known.delete(name);
    this.#here?.end();
    this.#here = null;
    this.#panels.assistant?.end();
    this.#panels.guide?.end();
    this.#panels = { assistant: null, guide: null };
  }

  /** The session is over: nothing of the member's stays in the page, and they come back to where they were. */
  async #over(): Promise<void> {
    if (this.#me !== null) this.#keepReturn();
    this.#forget();
    this.#redraw();
    await this.#whoIsHere();
    this.#open();
  }

  async #signOutThere(): Promise<Came> {
    return this.#program.send(SHELL_OPS.signOut.name, {}, null);
  }
  async #signOut(): Promise<void> {
    const came = await this.#signOutThere();
    // Said as it is: a session that could not be ended still stands, so the member is not shown as signed out.
    if (came.is === "unreached") {
      this.#unreached = true;
      this.#later(() => void this.#whoIsHere().then(() => this.#open()), RETRIED);
      return this.#redraw();
    }
    this.#device.tell("out", this.#browser.now());
    this.#window.sessionStorage.removeItem(RETURN_TO);
    this.#forget();
    this.#replace("/");
    await this.#whoIsHere();
    this.#open();
  }

  async #signedIn(device: "own_device" | "shared_device"): Promise<void> {
    this.#device.set("kind", device === "own_device" ? "own" : "shared");
    this.#active(true);
    this.#device.tell("back", this.#browser.now());
    this.#forget();
    await this.#whoIsHere();
    if (this.#me !== null) this.#replace(this.#takeReturn());
    this.#open();
  }

  #keepReturn(): void {
    this.#window.sessionStorage.setItem(RETURN_TO, this.#window.location.pathname);
  }
  #takeReturn(): string {
    const kept = this.#window.sessionStorage.getItem(RETURN_TO);
    this.#window.sessionStorage.removeItem(RETURN_TO);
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

  #lookAway(): void {
    if (this.#away !== null) {
      if (this.#browser.now() - this.#away.since >= GONE) void this.#leave();
      return;
    }
    if (this.#me === null || !this.#isAway()) return;
    if (this.#device.get("kind") === "shared") return void this.#signOut();
    this.#lock();
    void this.#signOutThere();
    this.#device.tell("away", this.#browser.now());
  }
  /** Takes the screen away and keeps what stood on it in the page's memory, passwords left out. */
  #lock(): void {
    for (const one of [this.#here, this.#panels.assistant, this.#panels.guide]) {
      one?.given.forgetSecrets();
      one?.acts.forgetSecrets();
    }
    this.#menuOpen = false;
    this.#tips.close();
    this.#away = { since: this.#browser.now(), password: "", busy: false, refused: null };
    this.#redraw();
  }
  async #unlock(): Promise<void> {
    const away = this.#away;
    if (away === null || away.busy || this.#me === null) return;
    away.busy = true;
    this.#redraw();
    const came = await this.#program.send(
      SHELL_OPS.signIn.name,
      { handle: this.#me.member, password: away.password },
      null,
    );
    if (this.#away !== away) return;
    away.busy = false;
    away.password = "";
    if (came.is !== "read") {
      away.refused = came.is === "refused" ? came.refusal : "unanswered";
      return this.#redraw();
    }
    this.#device.tell("back", this.#browser.now());
    this.#back();
  }
  #back(): void {
    this.#away = null;
    this.#active(true);
    this.#refresh("all");
    this.#redraw();
  }
  async #leave(): Promise<void> {
    this.#window.sessionStorage.removeItem(RETURN_TO);
    this.#device.tell("out", this.#browser.now());
    this.#forget();
    this.#replace("/");
    this.#redraw();
    await this.#whoIsHere();
    this.#open();
  }

  #toldByAnother(event: StorageEvent): void {
    if (event.key === null || event.newValue === null) return;
    if (event.key !== SAID) return this.#dress();
    let told: Said = {};
    try {
      told = JSON.parse(event.newValue) as Said;
    } catch {
      return;
    }
    if (told.said === "away" && this.#me !== null && this.#away === null) this.#lock();
    if (told.said === "back" && this.#away !== null) {
      // Whoever signed in elsewhere may be somebody else: what stands here is shown only to the member it was drawn for.
      const before = this.#me?.member;
      void this.#program.ask({ to: "op", op: SHELL_OPS.ownFacts.name, args: {} }).then((came) => {
        if (this.#ended || this.#away === null) return;
        if (came.is === "read" && (came.value as MemberFacts).member === before) this.#back();
        else void this.#over();
      });
    } else if (told.said === "back" || told.said === "out") void this.#over();
  }

  // ---- addresses ----

  go(address: string): void {
    if (address !== this.#window.location.pathname) this.#window.history.pushState(null, "", address);
    this.#open();
  }
  #replace(address: string): void {
    this.#window.history.replaceState(null, "", address);
  }

  #instance({ screen, address }: Opened): Instance {
    const at: Surroundings = {
      program: this.#program,
      offers: () => this.#offers,
      me: () => this.#me,
      redraw: () => this.#redraw(),
      go: (to) => this.go(to),
      print: () => this.#window.print(),
      sessionOver: () => void this.#over(),
      again: () => this.#askAgain(),
      acting: {
        phone: () => this.#narrow.matches,
        moment: (moment) => this.#moment(moment),
        signedIn: (device) => void this.#signedIn(device),
        pressed: (op, answered) => {
          if (this.#ring?.op === op) this.#ring = null;
          this.#onAct(op, answered);
        },
        sound: (kind) => this.#sound(kind),
        later: (run, after) => this.#later(run, after),
        settled: () => {
          this.#refresh("all");
          this.#frameAsks();
        },
      },
    };
    return new Instance(screen, address, at);
  }

  #open(): void {
    if (this.#ended || !this.#begun || this.#away !== null) return this.#redraw();
    const path = this.#window.location.pathname;
    const home = this.#map.leading("home");
    if (path === "/" && this.#me !== null && home !== null) this.#replace(`/${home.at.join("/")}`);
    let opened = this.#map.open(this.#window.location.pathname);
    if (opened !== null && opened.screen.frame === "working" && this.#me === null) {
      this.#keepReturn();
      this.#replace("/");
      opened = this.#map.open("/");
    }
    const now = this.#window.location.pathname;
    if (now === this.#path && this.#here !== null && opened !== null) return this.#redraw();
    this.#path = now;
    this.#here?.end();
    this.#here = opened === null ? null : this.#instance(opened);
    this.#menuOpen = false;
    this.#ring = null;
    this.#tips.close();
    this.#redraw();
    this.#drawNow();
    const main = this.#root.querySelector("main");
    main?.scrollTo(0, 0);
    main?.focus({ preventScroll: true });
    if (opened !== null) this.#onScreen(opened.screen.id);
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
    const to = new URL(link.getAttribute("href") ?? "", this.#window.location.href);
    if (to.origin !== this.#window.location.origin || to.search !== "" || to.hash !== "") return;
    if (to.pathname !== "/" && this.#map.open(to.pathname) === null) return;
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
    if (event.code === "KeyI") this.#setPace(this.#device.get("pace") === "longer" ? "promptly" : "longer");
    // canon:00kyqw — The wizard's guide rings the real control, and a labeled draft has a dashed edge
    else if (event.code === "KeyW" && this.#ring !== null) this.#ringed(this.#ring.op, true);
    else return;
    event.preventDefault();
  }

  // ---- asking again ----

  #refresh(which: "all" | "live"): void {
    for (const one of [this.#here, this.#panels.assistant, this.#panels.guide]) one?.refresh(which);
    if (which === "live") this.#frameAsks();
    this.#redraw();
  }
  #askAgain(): void {
    if (this.#retrying) return;
    this.#retrying = true;
    this.#later(() => {
      this.#retrying = false;
      for (const one of [this.#here, this.#panels.assistant, this.#panels.guide]) one?.refresh("unanswered");
    }, RETRIED);
  }

  // ---- how it looks and sounds ----

  #dress(): void {
    const html = this.#window.document.documentElement;
    const theme = this.#device.get("theme");
    // canon:va8h7j — Member screens follow the device's light or dark setting, with a choice in settings; the public case follows the reader's
    if (theme === "device") html.removeAttribute("data-theme");
    else html.setAttribute("data-theme", theme);
    this.#redraw();
  }
  #setPace(pace: "promptly" | "longer"): void {
    this.#device.set("pace", pace);
    this.#device.set("paceAsked", true);
    this.#redraw();
  }
  async #readWords(): Promise<void> {
    const language = this.#device.get("language");
    if (language === "en" || this.#parts.language === null) return;
    const words = await this.#parts.language(language).catch(() => null);
    if (words === null || this.#ended) return;
    this.#window.document.documentElement.lang = language;
    this.#words = (key) => (Object.hasOwn(words, key) ? (words[key] ?? null) : null);
  }

  // canon:4v1g1z — Sounds are each member's own choice and are off to start
  #sound(kind: "press" | "refused"): void {
    if (!this.#device.get("sounds")) return;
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

  /** Rings the button of an act on the screen, or no longer; `again` brings the member to it. */
  #ringed(op: string | null, again: boolean): void {
    this.#ring = null;
    this.#drawNow();
    if (op === null) return;
    // The ring is drawn once as it appears, so to draw it again the page first has to be without it.
    void this.#root.offsetWidth;
    this.#ring = { op, again };
    this.#drawNow();
    if (!again) return;
    const control = this.#root.querySelector<HTMLElement>(`main [data-act="${this.#window.CSS.escape(op)}"]`);
    control?.scrollIntoView({ block: "center" });
    control?.focus({ preventScroll: true });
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
  get #language(): string {
    const language = this.#device.get("language");
    return language === "en" ? "en-US" : language;
  }

  #draws(instance: Instance): Drawing {
    return {
      phone: this.#narrow.matches,
      say: this.#say,
      figure: (value) => value.toLocaleString(this.#language),
      day: (value) => {
        const when = new Date(`${value}T00:00:00Z`);
        return Number.isNaN(when.getTime())
          ? value
          : when.toLocaleDateString(this.#language, { dateStyle: "long", timeZone: "UTC" });
      },
      moment: this.#moment,
      made: (content) => {
        switch (content.is) {
          case "act":
            return this.#ringing(content.op, instance.acts.draw(content.op, content.options));
          case "field":
            return instance.given.field(content.options);
          case "table":
            return instance.given.table(content.options, this.#narrow.matches);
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

  #ringing(op: string, act: Content): Content {
    if (this.#ring?.op !== op || act.is !== "element") return act;
    const [button, ...others] = act.children;
    if (button?.is !== "element") return act;
    const rung = {
      ...button.attributes,
      class: `${button.attributes.class} cs-target${this.#ring.again ? " again" : ""}`,
    };
    return { ...act, children: [{ ...button, attributes: rung }, ...others] };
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
    // What an instance made of its view is drawn with that instance's own acts and fields, inside the one frame.
    const inner = (
      instance: Instance | null,
    ): { readonly content: Content; readonly view: Instance["view"] | null } => {
      if (instance === null) return { content: several(), view: null };
      const view = instance.view;
      return { content: this.#settledIn(instance, instance.draw(view)), view };
    };
    if (this.#away !== null && this.#me !== null) {
      patch(document, this.#root, draw(this.#lockedContent(this.#me.member), wordsAlone(this.#say)));
      this.#focusFirst();
      return;
    }
    const here = this.#here;
    const { content, view } = inner(here);
    const screen = here?.screen ?? null;
    const body = this.#unreached
      ? element("p", { class: "cs-state", "data-state": "failed", role: "alert" }, [sayIt("screen.shell.no-answer")])
      : !this.#begun
        ? contentOf(loading)
        : here === null
          ? this.#nothingThere()
          : content;
    const title = screen === null ? null : sayIt(screen.title);
    const panel = this.#panel(inner);
    const state: FrameState = {
      frame: screen?.frame ?? (this.#me === null ? "public" : "working"),
      body,
      screen: screen?.id ?? null,
      me: this.#me,
      team: (this.#known.get("team") as TeamShown | undefined) ?? null,
      place: screen?.place ?? null,
      path: view === null ? [] : (screen?.path?.(view) ?? []),
      title,
      band: view === null ? null : (screen?.band?.(view) ?? null),
      openItems: (this.#known.get("open") as number | undefined) ?? null,
      test: this.#known.get("test") === true,
      placeAddress: (place) => {
        const leading = this.#map.leading(place);
        return leading === null ? null : screenAddress(leading.at);
      },
      screenAddress: (id) => {
        const found = this.#map.screens.find((one) => one.id === id);
        return found === undefined ? null : screenAddress(found.at);
      },
      assistant: this.#known.get("assistant") === true ? { open: this.#assistantOpen } : null,
      panel,
      menuOpen: this.#menuOpen,
      askPace:
        screen?.opensPlace === true &&
        screen.place === "home" &&
        !this.#device.get("paceAsked") &&
        this.#browser.now() - this.#device.get("firstSeen") >= MONTH,
      look: {
        theme: this.#device.get("theme"),
        pace: this.#device.get("pace"),
        rail: this.#device.get("rail"),
        // canon:weh7q9 — Every working screen has the same anatomy: masthead, band, rail, the work and the dock
        dock: this.#ring === null ? this.#device.get("dock") : Math.min(this.#device.get("dock"), DOCK.usual),
        dockSide: this.#device.get("dockSide"),
      },
      phone: this.#narrow.matches,
      does: {
        menu: () => this.#set(() => (this.#menuOpen = !this.#menuOpen)),
        theme: (theme) => {
          this.#device.set("theme", theme);
          this.#dress();
        },
        pace: (pace) => this.#setPace(pace),
        assistant: () => this.#set(() => (this.#assistantOpen = !this.#assistantOpen)),
        rail: (width) => this.#set(() => this.#device.set("rail", width)),
        dock: (width) => this.#set(() => this.#device.set("dock", width)),
        dockSide: () =>
          this.#set(() => this.#device.set("dockSide", this.#device.get("dockSide") === "right" ? "left" : "right")),
        signOut: () => void this.#signOut(),
      },
    };
    patch(
      document,
      this.#root,
      draw(
        framed(state, this.#window.innerWidth),
        wordsAlone(this.#say, (value) => value.toLocaleString(this.#language)),
      ),
    );
    const team = state.team?.name ?? null;
    const named = title === null ? null : textOf(draw(title, wordsAlone(this.#say)));
    document.title =
      named === null
        ? (team ?? this.#say("screen.shell.civicsmith"))
        : team === null
          ? named
          : this.#say({ key: "screen.shell.tab-title", values: { screen: named, team } });
    this.#focusFirst();
  }

  /** Draws what belongs to an instance (its acts, fields, tables and names) into what the frame then holds. */
  #settledIn(instance: Instance, content: Content): Content {
    return { is: "drawn", drawn: draw(this.#folded(instance, content), this.#draws(instance)) };
  }
  /** A fold that stands open on a first visit, for as long as this visit lasts. */
  // canon:0ggwx5 — An explanation that frames a screen folds to one line
  #folded(instance: Instance, content: Content): Content {
    if (content.is === "several") return { ...content, parts: content.parts.map((one) => this.#folded(instance, one)) };
    if (content.is !== "element") return content;
    const children = content.children.map((one) => this.#folded(instance, one));
    const name = content.attributes["data-first-visit"];
    if (typeof name !== "string") return { ...content, children };
    const id = `${instance.screen.id}.${name}`;
    let open = instance.folds.get(id);
    if (open === undefined) {
      const seen = this.#device.get("folds");
      open = !seen.includes(id) && this.#device.get("pace") !== "longer";
      instance.folds.set(id, open);
      if (!seen.includes(id)) this.#device.set("folds", [...seen, id]);
    }
    const { "data-first-visit": _, ...attributes } = content.attributes;
    return { ...content, attributes: { ...attributes, "data-opens": open }, children };
  }

  #set(change: () => void): void {
    change();
    this.#redraw();
  }

  #panel(inner: (instance: Instance | null) => { readonly content: Content }): Panelled | null {
    if (this.#me === null) return null;
    if (this.#guideShown && this.#panels.guide !== null)
      return { which: "guide", body: inner(this.#panels.guide).content };
    if (this.#assistantOpen && this.#known.get("assistant") === true && this.#panels.assistant !== null)
      return { which: "assistant", body: inner(this.#panels.assistant).content };
    return null;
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

  #lockedContent(handle: string): Content {
    const away = this.#away;
    const refused = away?.refused ?? null;
    return lockedOver({
      handle,
      busy: away?.busy === true,
      refused:
        refused === null
          ? null
          : refused === "unanswered"
            ? element("p", { class: "cs-state", "data-state": "failed", role: "alert" }, [
                sayIt("screen.shell.no-answer"),
              ])
            : contentOf(refusal({ refusal: refused, op: null })),
      typed: (_, field) => {
        if (away !== null) away.password = (field as HTMLInputElement).value;
      },
      unlock: () => void this.#unlock(),
      leave: () => void this.#leave(),
    });
  }

  /** Puts the member in the first field of what has just opened, once. */
  #focusFirst(): void {
    const { document } = this.#window;
    const first = this.#root.querySelector<HTMLElement>("[data-first]");
    if (first === null || this.#entered.has(first)) return;
    this.#entered.add(first);
    if (first !== document.activeElement) first.focus();
  }
}
