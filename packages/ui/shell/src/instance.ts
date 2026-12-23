// One screen, or one panel of the dock, as it is before the member: what it asked, what it remembers, what was typed on
// it and where its acts stand.

import type { MemberFacts } from "@civicsmith/kernel-authority";
import type { ActNeeds } from "@civicsmith/kernel-ops";
import type { Address, Ask, Reading, ScreenView } from "../contract.ts";
import { type ActDesk, Acts } from "./acts.ts";
import { GivenHere } from "./given.ts";
import { type HeldAsk, held, mayPass, needs, type Program, readingOf, sameAs, saysSessionOver } from "./reach.ts";
import type { HeldScreen } from "./screen.ts";
import { type Content, contentOf, type Offers } from "./view.ts";

type Asked = { ask: HeldAsk; same: string; turn: number; reading: Reading<unknown> };

/** What an instance needs of the interface it stands in. */
export type Surroundings = {
  readonly program: Program;
  readonly offers: () => Offers | null;
  readonly me: () => MemberFacts | null;
  readonly redraw: () => void;
  readonly go: (address: string) => void;
  readonly print: () => void;
  readonly sessionOver: () => void;
  /** Something was not answered that may be later: it is to be asked again. */
  readonly again: () => void;
  readonly acting: Pick<ActDesk, "phone" | "moment" | "signedIn" | "pressed" | "sound" | "later"> & {
    readonly settled: (op: string) => void;
  };
};

const WAITING: Reading<never> = { is: "waiting" };
const NEEDS = "needs ";

export class Instance {
  readonly screen: HeldScreen;
  readonly address: Address;
  readonly given: GivenHere;
  readonly acts: Acts;
  /** The folds that stand open on this visit, since this device had not drawn them before. */
  readonly folds = new Map<string, boolean>();
  readonly #at: Surroundings;
  readonly #asked = new Map<string, Asked>();
  #memory: object;
  #ended = false;

  constructor(screen: HeldScreen, address: Address, at: Surroundings) {
    this.screen = screen;
    this.address = address;
    this.#at = at;
    this.#memory = screen.memory;
    const redraw = (): void => {
      if (!this.#ended) at.redraw();
    };
    this.given = new GivenHere(redraw);
    this.acts = new Acts({
      ...at.acting,
      program: at.program,
      offers: at.offers,
      redraw,
      sessionOver: at.sessionOver,
      given: (own) => this.given.given(own),
      needsOf: (target) =>
        this.#reading(`${NEEDS}${target.kind} ${target.id}`, needs(target)) as Reading<readonly ActNeeds[]>,
      settled: (op) => {
        this.given.forgetSecrets();
        at.acting.settled(op);
      },
    });
  }

  /** Ends it: whatever comes back for it later is dropped. */
  end(): void {
    this.#ended = true;
  }

  get view(): ScreenView<Record<string, unknown>, object> {
    const me = this.#at.me();
    const asks = Object.entries(this.screen.asks(this.address, this.#memory, me));
    return {
      address: this.address,
      me,
      readings: Object.fromEntries(asks.map(([name, ask]) => [name, this.#reading(name, ask)])),
      memory: this.#memory,
      remember: (some) => {
        this.#memory = { ...this.#memory, ...some };
        if (!this.#ended) this.#at.redraw();
      },
      offers: ({ name }) => this.#at.offers()?.has(name) === true,
      go: this.#at.go,
      print: this.#at.print,
    };
  }

  draw(view: ScreenView<Record<string, unknown>, object>): Content {
    return contentOf(this.screen.draw(view));
  }

  /** What was asked under a name, asking it where it is new or no longer the same. */
  #reading(name: string, given: Ask<unknown>): Reading<unknown> {
    const ask = held(given);
    const same = sameAs(ask);
    const before = this.#asked.get(name);
    if (before?.same === same) {
      before.ask = ask;
      return before.reading;
    }
    const asked: Asked = { ask, same, turn: 0, reading: WAITING };
    this.#asked.set(name, asked);
    void this.#ask(asked);
    return asked.reading;
  }

  async #ask(asked: Asked): Promise<void> {
    asked.turn += 1;
    const { turn } = asked;
    const came = await this.#at.program.ask(asked.ask.request);
    if (this.#ended || asked.turn !== turn) return;
    if (came.is === "refused" && saysSessionOver(came.refusal.code)) return this.#at.sessionOver();
    if (mayPass(came)) this.#at.again();
    const reading = readingOf(asked.ask, came, this.#at.offers() ?? new Map());
    // A value already shown stands while the program can't be reached: it was true, and it is asked again.
    if (reading.is === "unreached" && asked.reading.is === "read") return;
    asked.reading = reading;
    this.#at.redraw();
  }

  /** Asks again: everything; what is kept fresh; or what was not answered. */
  refresh(which: "all" | "live" | "unanswered"): void {
    for (const [name, asked] of this.#asked) {
      const { reading, ask } = asked;
      if (which === "live" && !ask.live) continue;
      if (which === "unanswered" && reading.is !== "unreached" && !(reading.is === "refused" && isPassing(reading)))
        continue;
      // What an object's acts need is asked as they are drawn: those no longer drawn are let go.
      if (which === "all" && name.startsWith(NEEDS)) {
        this.#asked.delete(name);
        continue;
      }
      void this.#ask(asked);
    }
  }
}

const isPassing = (reading: Extract<Reading<unknown>, { readonly is: "refused" }>): boolean =>
  mayPass({ is: "refused", refusal: reading.refusal });
