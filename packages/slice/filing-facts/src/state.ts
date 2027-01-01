// The state, which the handle is: what the composition root gave. What is read of other packages is held for one moment
// (`once`), so nothing outlives a request, and a caller that writes has it read anew (`readAnew`). Here too is which call is
// a member's own. Which place answers each fact is told in `CLAUDE.md`.
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";

export class State {
  readonly given: C.FilingFactsStart;
  constructor(given: C.FilingFactsStart) {
    this.given = given;
  }
  /** What a handle holds, within the moment that stands. */
  static of(handle: C.FilingFacts | State): State {
    if (!((handle as unknown) instanceof State))
      throw new TypeError("filing-facts: the handle was not made by startFilingFacts");
    return handle as State;
  }
  /** The same for a caller that may have written since something was last read, and doesn't say so. */
  static anew(handle: C.FilingFacts | State): State {
    const state = State.of(handle);
    state.moved();
    return state;
  }

  private moment = new Map<CallContext | null, Map<string, unknown>>();
  /** What was read is read anew. */
  moved(): void {
    this.moment = new Map();
  }
  /** What another package answers to a call, or to nobody (`null`), asked once in a moment: until anything is waited
   *  for, or it is read anew. An action is asked for by each part of a page, and with it everything it rests on. */
  once<T>(ctx: CallContext | null, name: string, read: () => T): T {
    if (this.moment.size === 0) void Promise.resolve().then(() => this.moved());
    const held = this.moment.get(ctx) ?? new Map<string, unknown>();
    this.moment.set(ctx, held);
    if (!held.has(name)) held.set(name, read());
    return held.get(name) as T;
  }

  instant(): Instant {
    return instantAt(this.given.clock.now(), "millisecond");
  }
}
export const readAnew: typeof C.readAnew = (facts) => State.of(facts).moved();

/** Ops admit the class, and the package judges the session and the capability. */
export const sessionRefused: typeof C.sessionRefused = (ctx) =>
  ctx.class !== "interface" || ctx.session === null || ctx.away ? "not_a_session" : null;
