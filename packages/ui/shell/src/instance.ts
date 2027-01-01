// One screen, or one panel of the dock, as it is before the member: what it asked, what it remembers, what was typed on
// it and where its acts stand.

import type { MemberFacts } from "@civicsmith/kernel-authority";
import type { ActNeeds } from "@civicsmith/kernel-ops";
import type { Address, Ask, DeviceKnown, Liking, Reading, ScreenView } from "../contract.ts";
import { type ActDesk, Acts, type AlsoAnswered } from "./acts.ts";
import { GivenHere } from "./given.ts";
import { keptFor } from "./kept.ts";
import type { Picture } from "./kit/lines.ts";
import {
  type Came,
  type HeldAsk,
  held,
  mayPass,
  needs,
  onlyReads,
  type Program,
  readingOf,
  sameAs,
  saysSessionOver,
} from "./reach.ts";
import type { HeldScreen } from "./screen.ts";
import { type Content, contentOf, type Offers, type Sizes } from "./view.ts";
import { mayGoUnsaid } from "./weight.ts";

/** One thing asked: the ask as last drawn, which drawing that was, the how manieth of all that was asked here it was the
 *  last time, or was told by an act's answer, what came of it, and whether that time it was not answered, so that it is
 *  to be asked again; and, of a value from before the member's last act, whether it is being read again or could not be
 *  (`again`). */
type Asked = {
  ask: HeldAsk;
  same: string;
  turn: number;
  nth: number;
  drawn: number;
  came: Came | null;
  owed: boolean;
  again: "no" | "asked" | "missed";
};
/** What the member did, by which everything is read again: an act, a part of one that was then not done, or a look. */
export type Did = "act" | "part" | "look";

/** What an instance needs of the interface it stands in. */
export type Surroundings = {
  readonly window: Window & typeof globalThis;
  readonly now: () => number;
  readonly program: Program;
  readonly offers: () => Offers | null;
  readonly me: () => MemberFacts | null;
  readonly redraw: () => void;
  readonly go: (address: string) => void;
  readonly print: () => void;
  readonly sessionOver: () => void;
  readonly liking: () => Liking;
  readonly choose: (some: Partial<Liking>) => void;
  readonly device: () => DeviceKnown;
  readonly team: () => string | null;
  /** Whether what stands here is before the member now. */
  readonly isBefore: () => boolean;
  /** Something was not answered that may be later: it is to be asked again. */
  readonly again: () => void;
  readonly acting: Pick<ActDesk, "phone" | "moment" | "signedIn" | "signedOut" | "pressed" | "sound" | "later"> & {
    readonly settled: (did: Did) => void;
  };
};

const WAITING: Reading<never> = { is: "waiting" };
const NEEDS = "needs ";
/** Before the name of what is asked of an answer. */
const EACH = "each ";
/** How many pictures are kept, those drawn last. */
const PICTURES_MOST = 8;

export class Instance {
  readonly screen: HeldScreen;
  /** What it is about; of a panel, what the screen beside it is about. */
  address: Address;
  /** Of a panel, the screen it stands beside. */
  beside: string | null = null;
  readonly given: GivenHere;
  readonly acts: Acts;
  /** The parts and folds of this visit, each open or closed as the member left it. */
  readonly folds = new Map<string, boolean>();
  readonly #pictures = new Map<string, Picture>();
  readonly #at: Surroundings;
  readonly #asked = new Map<string, Asked>();
  #memory: object;
  #drawing = 0;
  #asks = 0;
  /** What an act's own answer has just given, while everything else is asked again. */
  #answered: readonly Asked[] = [];
  #ended = false;
  readonly #ends: () => void;

  constructor(screen: HeldScreen, address: Address, at: Surroundings) {
    this.screen = screen;
    this.address = address;
    this.#at = at;
    this.#memory = screen.memory;
    const redraw = (): void => {
      if (!this.#ended) at.redraw();
    };
    this.given = new GivenHere(redraw, () => this.acts.givenMore());
    this.acts = new Acts({
      ...at.acting,
      program: at.program,
      screen: screen.id,
      offers: at.offers,
      redraw,
      sessionOver: at.sessionOver,
      given: (own) => this.given.given(own),
      needsOf: (target) =>
        this.#reading(`${NEEDS}${target.kind} ${target.id}`, needs(target)) as Reading<readonly ActNeeds[]>,
      took: (words) => this.given.took(words),
      settled: (also, isLook) => {
        this.given.forgetSecrets();
        this.#answered = also === null ? [] : this.#take(also);
        try {
          at.acting.settled(isLook ? "look" : "act");
        } finally {
          this.#answered = [];
        }
      },
      asks: () => this.#asks,
      reread: () => at.acting.settled("part"),
    });
    const me = at.me();
    this.#ends =
      screen.begins?.({
        window: at.window,
        me,
        remember: (some) => this.#remember(some),
        ask: async (given) => {
          const ask = held(given);
          onlyReads(ask, at.offers());
          return readingOf(ask, await at.program.ask(ask.request), at.offers() ?? new Map()) as Reading<never>;
        },
        tell: async (told, args) => {
          const { name } = told as unknown as { readonly name: string };
          const op = at.offers()?.get(name) ?? null;
          if (op !== null && !mayGoUnsaid(op)) throw new Error(`${name} is a member's act, and never told by a page`);
          const came = await at.program.send(name, args, null);
          return (came.is === "refused" ? { ...came, op } : came) as Reading<never>;
        },
        isBefore: () => !this.#ended && at.isBefore(),
        // What a member said to the assistant is theirs, and a shared device is not.
        kept: me === null || !at.device().own ? null : keptFor(at.window, me.member, screen.id),
        now: at.now,
      }) ?? (() => {});
  }

  #remember(some: object): void {
    this.#memory = { ...this.#memory, ...some };
    if (!this.#ended && !this.acts.isJudging) this.#at.redraw();
  }

  /** Ends it: whatever comes back for it later is dropped. */
  end(): void {
    if (!this.#ended) this.#ends();
    this.#ended = true;
  }

  get view(): ScreenView<Record<string, unknown>, object> {
    const me = this.#at.me();
    const asks = Object.entries(this.screen.asks(this.address, this.#memory, me, this.beside, this.#at.now));
    return {
      address: this.address,
      beside: this.beside,
      me,
      readings: Object.fromEntries(asks.map(([name, ask]) => [name, this.#reading(name, ask)])),
      memory: this.#memory,
      remember: (some) => this.#remember(some),
      offers: ({ name }) => this.#at.offers()?.has(name) === true,
      go: this.#at.go,
      print: this.#at.print,
      liking: this.#at.liking(),
      choose: this.#at.choose,
      device: this.#at.device(),
      team: this.#at.team(),
      now: this.#at.now,
    };
  }

  /** Where everything in a picture stands, worked out once for as long as what it turns on is the same. */
  readonly kept: Sizes["kept"] = (by, work) => {
    const picture = this.#pictures.get(by) ?? work();
    this.#pictures.delete(by);
    this.#pictures.set(by, picture);
    const [oldest] = this.#pictures.keys();
    if (this.#pictures.size > PICTURES_MOST && oldest !== undefined) this.#pictures.delete(oldest);
    return picture;
  };

  draw(view: ScreenView<Record<string, unknown>, object>): Content {
    this.#drawing += 1;
    this.given.begin();
    this.acts.begin();
    return contentOf(this.screen.draw(view));
  }

  /** What was asked under a name, asking it where it is new or no longer the same. */
  #reading(name: string, given: Ask<unknown>): Reading<unknown> {
    const ask = held(given);
    onlyReads(ask, this.#at.offers());
    const same = sameAs(ask);
    let asked = this.#asked.get(name);
    if (asked?.same !== same) {
      asked = { ask, same, turn: 0, nth: 0, drawn: 0, came: null, owed: false, again: "no" };
      this.#asked.set(name, asked);
      void this.#ask(asked);
    }
    asked.ask = ask;
    asked.drawn = this.#drawing;
    // Made of the answer at each drawing, since what the screen makes of it may turn on its memory.
    return asked.came === null
      ? WAITING
      : readingOf(
          ask,
          asked.came,
          this.#at.offers() ?? new Map(),
          (one) => this.#reading(`${EACH}${name} ${sameAs(held(one))}`, one),
          asked.again !== "no",
        );
  }

  async #ask(asked: Asked): Promise<void> {
    asked.turn += 1;
    this.#asks += 1;
    asked.nth = this.#asks;
    const { turn } = asked;
    const came = await this.#at.program.ask(asked.ask.request);
    if (this.#ended || asked.turn !== turn) return;
    if (came.is === "refused" && saysSessionOver(came.refusal.code)) return this.#at.sessionOver();
    asked.owed = mayPass(came);
    if (asked.owed) this.#at.again();
    // A value already shown stands while the program can't be reached: it was true, and it is asked again.
    if (came.is === "unreached" && asked.came?.is === "read") {
      if (asked.again === "no") return;
      asked.again = "missed";
      return this.#at.redraw();
    }
    asked.again = "no";
    asked.came = came;
    this.#at.redraw();
  }

  /** Puts what an act answered in the place of what the screen asked, and answers which that is. What was asked again,
   *  or answered so by another act, since this one was sent is left alone: that one may tell of more. */
  #take({ ask, answer, since }: AlsoAnswered): readonly Asked[] {
    const same = sameAs(held(ask));
    const its = [...this.#asked.values()].filter((one) => one.same === same && one.nth <= since);
    for (const asked of its) {
      // What still comes of the time before is dropped.
      asked.turn += 1;
      this.#asks += 1;
      asked.nth = this.#asks;
      asked.owed = false;
      asked.again = "no";
      asked.came = { is: "read", value: answer };
    }
    return its;
  }

  /** Whether anything drawn here is from before the member's last act: none is; some is being read again; or some of it
   *  could not be. */
  get again(): Asked["again"] {
    const here = [...this.#asked.values()].filter(({ drawn }) => drawn >= this.#drawing - 1).map(({ again }) => again);
    return here.includes("missed") ? "missed" : here.includes("asked") ? "asked" : "no";
  }

  /** Whether the member has written something here that no act has taken. */
  get holdsWords(): boolean {
    return this.given.holdsWords || this.acts.holdsReason;
  }

  /** Asks again: everything; what is kept fresh; or what was not answered. What is known stands until the answer comes,
   *  marked where it is asked because the member did something (`isAct`). */
  refresh(which: "all" | "live" | "unanswered", isAct = false): void {
    for (const [name, asked] of this.#asked) {
      if (which === "live" && !asked.ask.live) continue;
      if (which === "unanswered" && !asked.owed) continue;
      if (this.#answered.includes(asked)) continue;
      // What an object's acts need is asked as they are drawn: those no longer drawn are let go.
      // What a screen asks is read just before it is drawn, and so counts as of the drawing before.
      const last = name.startsWith(NEEDS) ? this.#drawing : name.startsWith(EACH) ? this.#drawing - 1 : asked.drawn;
      if (asked.drawn < last) this.#asked.delete(name);
      else {
        if (isAct && asked.came?.is === "read") asked.again = "asked";
        void this.#ask(asked);
      }
    }
  }
}
