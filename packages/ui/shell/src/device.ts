// What this device keeps for its member: how they like the interface, and when something was last done. Nothing of the
// record, and nothing that says who somebody is but, while a member's own device is locked, whom it is locked for.

import type { Browser, Liking } from "../contract.ts";

/** Light or dark, or as the device is set. */
export type Theme = "device" | "light" | "dark";
/** How soon explanations open. */
// canon:75ds8y — On a longer pause, guidance waits a second and a half instead of hiding
export type Pace = "promptly" | "longer";
/** Whose device this is, as whoever signed in said. */
export type Kind = "own" | "shared";

type Kept = {
  readonly theme: Theme;
  readonly pace: Pace;
  readonly paceAsked: boolean;
  readonly sounds: boolean;
  readonly language: string;
  readonly rail: number;
  readonly dock: number;
  readonly dockSide: "right" | "left";
  readonly kind: Kind;
  readonly active: number;
  readonly firstSeen: number;
  readonly scaleSaid: boolean;
  readonly folds: readonly string[];
  /** The member this device is locked for, whom the locked page names, and since when; blank while it is not. */
  readonly lockedFor: string;
  readonly lockedSince: number;
};

export const RAIL = { least: 64, usual: 184, most: 320, icons: 120 } as const;
export const DOCK = { least: 280, usual: 380 } as const;

const BEGINNING: Kept = {
  theme: "device",
  pace: "promptly",
  paceAsked: false,
  // canon:4v1g1z — Sounds are each member's own choice and are off to start
  sounds: false,
  language: "en",
  rail: RAIL.usual,
  dock: DOCK.usual,
  dockSide: "right",
  kind: "shared",
  active: 0,
  firstSeen: 0,
  scaleSaid: false,
  folds: [],
  lockedFor: "",
  lockedSince: 0,
};
const PREFIX = "civicsmith:";
const RETURN_TO = `${PREFIX}return`;
const UNSENT = `${PREFIX}unsent`;
/** What the other tabs are told by. */
export const SAID = `${PREFIX}said`;

const fits = (value: unknown, like: unknown): boolean =>
  Array.isArray(like)
    ? Array.isArray(value) && value.every((one) => typeof one === "string")
    : typeof value === typeof like;

/** The device's memory. A browser that keeps nothing (a private window, storage refused) keeps it for the page. */
export class Device {
  readonly #storage: Storage | null;
  readonly #tab: Storage | null;
  readonly #here = new Map<string, unknown>();
  #returnsTo: string | null = null;

  constructor({ window }: Browser) {
    const allowed = (storage: () => Storage): Storage | null => {
      try {
        return storage();
      } catch {
        // Storage refused by the browser's settings: the page remembers for itself.
        return null;
      }
    };
    this.#storage = allowed(() => window.localStorage);
    this.#tab = allowed(() => window.sessionStorage);
  }

  /** The address this tab's member comes back to once signed in, or none. */
  get returnsTo(): string | null {
    try {
      return this.#tab?.getItem(RETURN_TO) ?? this.#returnsTo;
    } catch {
      return this.#returnsTo;
    }
  }
  set returnsTo(address: string | null) {
    this.#returnsTo = address;
    try {
      if (address === null) this.#tab?.removeItem(RETURN_TO);
      else this.#tab?.setItem(RETURN_TO, address);
    } catch {
      // Full, or refused: the page remembers for itself.
    }
  }

  /** What the member chose of how they like the interface and the program has not answered yet, kept for this tab: a page
   *  opened again at once would otherwise be told the old choice. */
  get unsent(): Partial<Liking> | null {
    try {
      return JSON.parse(this.#tab?.getItem(UNSENT) ?? "null") as Partial<Liking> | null;
    } catch {
      return null;
    }
  }
  set unsent(some: Partial<Liking> | null) {
    try {
      if (some === null) this.#tab?.removeItem(UNSENT);
      else this.#tab?.setItem(UNSENT, JSON.stringify(some));
    } catch {
      // Full, or refused: a page opened again then has what the program answers.
    }
  }

  get<K extends keyof Kept>(name: K): Kept[K] {
    const usual = BEGINNING[name];
    try {
      const text = this.#storage?.getItem(PREFIX + name);
      const value: unknown = typeof text === "string" ? JSON.parse(text) : this.#here.get(name);
      return fits(value, usual) ? (value as Kept[K]) : usual;
    } catch {
      return usual;
    }
  }

  set<K extends keyof Kept>(name: K, value: Kept[K]): void {
    this.#here.set(name, value);
    try {
      this.#storage?.setItem(PREFIX + name, JSON.stringify(value));
    } catch {
      // Full, or refused: the page remembers for itself.
    }
  }

  /** Tells the browser's other tabs that the session was taken away or given back. */
  tell(said: "away" | "back" | "out", now: number): void {
    try {
      this.#storage?.setItem(SAID, JSON.stringify({ said, now }));
    } catch {
      // They find out by themselves when they next ask anything.
    }
  }
}
