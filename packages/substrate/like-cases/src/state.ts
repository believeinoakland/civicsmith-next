// Like-cases' state, which its handle is: what it was given at startup. It holds nothing read, so nothing outlives a
// request.
import type { LikeCases, LikeCasesStart } from "../contract.ts";

export class LikeCasesState {
  readonly given: LikeCasesStart;

  constructor(given: LikeCasesStart) {
    this.given = given;
  }

  static of(value: LikeCases): LikeCasesState {
    const held: unknown = value;
    if (!(held instanceof LikeCasesState)) throw new TypeError("like-cases: the handle was not made by startLikeCases");
    return held;
  }

  /** The zone the jurisdiction holds, or `UTC` where it holds none. */
  zone(): string {
    const zone = this.given.jurisdiction().view.time_zone;
    if (typeof zone !== "object" || zone === null || Array.isArray(zone)) return "UTC";
    const { value } = zone as { readonly value?: unknown };
    return typeof value === "string" ? value : "UTC";
  }
}
