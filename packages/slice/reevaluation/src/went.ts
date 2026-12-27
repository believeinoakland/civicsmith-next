// What a call is told went with a letter's old file of a calculation that a cause is about. The causes are worked out from
// everything, by the scheduler too, so that is asked again in the reader's own sight as the cause is told, and is kept
// nowhere.
import type { Id } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import { readCalculation, type StalePosition, staleSince } from "@civicsmith/substrate-analysis";
import type * as C from "../contract.ts";
import type { State } from "./state.ts";
import { must, PAGE_MAX } from "./values.ts";

type Notes = readonly RemovedNote[];
type Page = Extract<ReturnType<typeof staleSince>, { readonly ok: true }>["value"];

/** What one call is told; it ends with the call. */
// canon:tnxf4b — The removal of cited material is never silent
export class Went {
  readonly #state: State;
  readonly #ctx: CallContext;
  #gone: ReadonlyMap<string, Notes> | null = null;
  constructor(state: State, ctx: CallContext) {
    this.#state = state;
    this.#ctx = ctx;
  }

  /** The causes, each with what is told of its calculation. */
  async beside(causes: readonly C.Cause[]): Promise<readonly C.Cause[]> {
    const told: C.Cause[] = [];
    for (const cause of causes) {
      const removed = await this.#of(cause);
      told.push(removed.length === 0 ? cause : { ...cause, removed });
    }
    return told;
  }

  async #of({ why, target }: C.Cause): Promise<Notes> {
    if (target?.kind !== "calculation") return [];
    const calculation = target.calculation as Id<"CALC">;
    if (why === "gone") return this.#ofGone().get(calculation) ?? [];
    if (why !== "calculation_stale") return [];
    const read = await call(this.#state.given.ops, this.#ctx, readCalculation, { calculation });
    if (!read.ok) return [];
    const { targetRemoved = [], figuresRemoved = [] } = read.value;
    const last = new Map<string, RemovedNote>();
    for (const note of [...targetRemoved, ...figuresRemoved])
      if ((last.get(note.document)?.on ?? "") < note.on) last.set(note.document, note);
    return [...last.values()].sort((a, b) => (a.document < b.document ? -1 : 1));
  }
  /** Of each calculation that went, as its owner's feed tells this call. */
  #ofGone(): ReadonlyMap<string, Notes> {
    if (this.#gone !== null) return this.#gone;
    const gone = new Map<string, Notes>();
    for (let after: StalePosition | null = null; ; ) {
      const page: Page = must(
        staleSince(this.#state.given.analysis, this.#ctx, after, PAGE_MAX),
        "the calculations gone stale",
      );
      for (const { calculation, removed } of page.items) if (removed.length > 0) gone.set(calculation, removed);
      if (page.items.length < PAGE_MAX || page.next === null) break;
      after = page.next;
    }
    this.#gone = gone;
    return gone;
  }
}
