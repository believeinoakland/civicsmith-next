// One call at a time to a sign-in: the call that holds it, until it lets go or its time is over.

import { CALL_MINUTES } from "../bounds.ts";
import type { Storage } from "./kept.ts";

/** Longer than a call takes, so that a sign-in is free again even where the call that held it was cut off. */
const CLAIM_MS = (CALL_MINUTES + 1) * 60_000;
const CLAIM = "claim";
type Held = { readonly call: string; readonly until: number };

// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
export class Claim {
  readonly #storage: Storage;
  readonly #now: () => number;

  constructor({ storage, now }: { readonly storage: Storage; readonly now: () => number }) {
    this.#storage = storage;
    this.#now = now;
  }

  /** Holds the sign-in for a call, and answers whether it was free. */
  async take(call: string): Promise<boolean> {
    const held = await this.#storage.get<Held>(CLAIM);
    if (held !== undefined && held.call !== call && held.until > this.#now()) return false;
    const until = this.#now() + CLAIM_MS;
    await this.#storage.put(CLAIM, { call, until } satisfies Held);
    await this.#storage.setAlarm(until);
    return true;
  }

  async letGo(call: string): Promise<void> {
    if ((await this.#storage.get<Held>(CLAIM))?.call !== call) return;
    await this.#storage.delete(CLAIM);
    await this.#storage.deleteAlarm();
  }

  /** Drops a claim whose time is over, and answers when that of one still held is, or `null`. */
  async tend(): Promise<number | null> {
    const held = await this.#storage.get<Held>(CLAIM);
    if (held === undefined) return null;
    if (held.until > this.#now()) return held.until;
    await this.#storage.delete(CLAIM);
    return null;
  }
}
