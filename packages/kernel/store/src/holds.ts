// The litigation hold's check: registered once, asked by a purge and by an expunging.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type {
  HoldAnswer,
  HoldCheck,
  HoldCheckRegistered,
  HoldFound,
  OneBundle,
  PackageStore,
  Store,
  WholeStore,
} from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { Handle, StoreState } from "./state.ts";

// canon:6v3f9w — Nothing named in a litigation hold is purged
export function registerHoldCheck(store: Store, check: HoldCheck): Outcome<true, HoldCheckRegistered> {
  const state = StoreState.of(store);
  if (state.holdCheck !== null) return refuse("hold_check_registered");
  state.holdCheck = check;
  return accept(true);
}

/** Asks the registered check, answering `null` for no check, a check that fails, or any answer but a boolean. */
export async function holdStands(state: StoreState, target: WholeStore | OneBundle): Promise<boolean | null> {
  if (state.holdCheck === null) return null;
  try {
    const answer = await state.holdCheck(target);
    return typeof answer === "boolean" ? answer : null;
  } catch {
    return null;
  }
}

/** The answer an act was given, over one store, spent when the act's work returns. */
export class Answer {
  readonly #store: StoreState;
  readonly over: WholeStore | OneBundle;
  readonly stands: boolean | null;
  #isOpen = true;

  constructor(store: StoreState, over: WholeStore | OneBundle, stands: boolean | null) {
    this.#store = store;
    this.over = over;
    this.stands = stands;
    Object.freeze(this);
  }

  /** Returns the answer given, which must be one still open, asked over that store; any other is a defect. */
  static of(value: HoldAnswer, store: StoreState): Answer {
    if (typeof value !== "object" || value === null || !(#store in value)) throw new TypeError("not a hold's answer");
    const answer = value as unknown as Answer;
    if (answer.#store !== store) throw new TypeError("the hold was asked over another store");
    if (!answer.#isOpen) throw new Error("the hold's answer is spent");
    return answer;
  }

  /** The answer as a tombstone keeps it. */
  found(): HoldFound {
    return Object.freeze({ over: this.over, stands: this.stands });
  }

  spend(): void {
    this.#isOpen = false;
  }
}

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export async function askHold<T>(
  store: PackageStore,
  over: WholeStore | OneBundle,
  work: (hold: HoldAnswer) => T,
): Promise<T> {
  const state = Handle.of(store).store;
  const target = targetOf(over);
  const answer = new Answer(state, target, await holdStands(state, target));
  try {
    return work(answer as unknown as HoldAnswer);
  } finally {
    answer.spend();
  }
}

/** What a purge or an expunging is over, by its own fields alone; any other value is a defect and throws. */
export function targetOf(given: WholeStore | OneBundle): WholeStore | OneBundle {
  if (given.form === "whole") return Object.freeze({ form: "whole" });
  if (given.form !== "bundle" || typeof given.bundle !== "string" || (given.bundle as string) === "") {
    throw new TypeError("what a hold is asked of, or a purge clears, is the whole store or one bundle");
  }
  return Object.freeze({ form: "bundle", bundle: given.bundle });
}
