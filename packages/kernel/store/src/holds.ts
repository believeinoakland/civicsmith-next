// The litigation hold's check: registered once, asked by a purge and by an expunging.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type {
  HoldAnswer,
  HoldAsking,
  HoldCheck,
  HoldCheckRegistered,
  HoldFound,
  LockAsked,
  LockJudge,
  LockJudged,
  LocksRegistered,
  OneBundle,
  PackageStore,
  RemovalSaid,
  Store,
  WholeStore,
} from "../contract.ts";
import { type Asked, askedOf, lockAskedOf, overOf } from "./locks.ts";
import { accept, refuse } from "./outcome.ts";
import { Handle, StoreState } from "./state.ts";

// canon:6v3f9w — Nothing named in a litigation hold is purged
export function registerHoldCheck(store: Store, check: HoldCheck): Outcome<true, HoldCheckRegistered> {
  const state = StoreState.of(store);
  if (state.holdCheck !== null) return refuse("hold_check_registered");
  state.holdCheck = check;
  return accept(true);
}

// The rows ever written in the storage object, by whichever store over it, since it was opened.
const written = (state: StoreState): number => Number(state.exec("SELECT total_changes() AS n")[0]?.n);

// How many times the check is asked while the storage object keeps changing under it.
const ASKS = 5;

/** Asks, and runs the work with the answer in the same turn. An answer is used only when nothing was written in the
 *  storage object since it was asked for, since what was written may be a hold; else it is asked again, and past `ASKS`
 *  times the answer is `none`. */
async function inOneTurn<A, T>(state: StoreState, ask: () => Promise<A>, none: A, work: (answer: A) => T): Promise<T> {
  for (let asks = 0; asks < ASKS; asks++) {
    const before = written(state);
    const answer = await ask();
    if (written(state) === before) return work(answer);
  }
  return work(none);
}

/** Asks the registered check and runs the work with its answer in the same turn: `null` for no check, a check that
 *  fails, or any answer but a boolean, and where the storage object keeps changing meanwhile. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:6v3f9w — Nothing named in a litigation hold is purged
export const onAnswer = <T>(
  state: StoreState,
  target: WholeStore | OneBundle,
  work: (stands: boolean | null) => T,
): Promise<T> => inOneTurn(state, () => ask(state, target), null, work);

async function ask(state: StoreState, target: WholeStore | OneBundle): Promise<boolean | null> {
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
export const askHold = <T>(
  store: PackageStore,
  over: WholeStore | OneBundle,
  work: (hold: HoldAnswer) => T,
): Promise<T> => askHoldOf(store, { over }, work);

// Where no locks are registered, what an asking says beside what it is over changes nothing.
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export async function askHoldOf<T>(
  store: PackageStore,
  given: HoldAsking | (() => HoldAsking),
  work: (hold: HoldAnswer, isJudged: boolean) => T,
): Promise<T> {
  const { store: state, project } = Handle.of(store);
  // Read before anything is waited for, and kept with this asking, so that another call's answer can't take its place.
  const said = state.lockJudge === null ? null : (state.removalSaid?.() ?? null);
  const say = (): readonly [HoldAsking, WholeStore | OneBundle] => {
    const asking = typeof given === "function" ? given() : given;
    return [asking, targetOf(asking.over)];
  };
  let [asking, target] = say();
  const answering = (stands: boolean | null, asked: Asked | null): T => {
    const answer = new Answer(state, target, stands);
    state.asked = asked;
    try {
      return work(answer as unknown as HoldAnswer, asked !== null);
    } finally {
      state.asked = null;
      answer.spend();
    }
  };
  if (state.lockJudge === null) return onAnswer(state, target, (stands) => answering(stands, null));
  return inOneTurn(
    state,
    () => {
      // Said in the turn in which it is asked, so that the answer is to what stands then.
      [asking, target] = say();
      return judged(state, lockAskedOf(asking, target, project));
    },
    "unknown",
    (answer) => {
      const asked = askedOf(state, asking, overOf(target, project), answer, said);
      // What follows a removal waits for nothing: it goes, or is locked.
      if (asking.follows !== undefined) return answering(false, asked);
      return answering(answer === "unknown" ? null : answer === "covered", asked);
    },
  );
}

const ANSWERS: ReadonlySet<unknown> = new Set<LockJudged>(["no_hold", "free", "locked", "covered", "unknown"]);

async function judged(state: StoreState, asked: LockAsked): Promise<LockJudged> {
  try {
    const answer = await state.lockJudge?.(asked);
    return answer !== undefined && ANSWERS.has(answer) ? answer : "unknown";
  } catch {
    return "unknown";
  }
}

export function registerLocks(store: Store, judge: LockJudge): Outcome<true, LocksRegistered> {
  const state = StoreState.of(store);
  if (state.lockJudge !== null) return refuse("locks_registered");
  state.lockJudge = judge;
  return accept(true);
}

export function registerRemovalSaid(store: Store, said: () => RemovalSaid | null): void {
  const state = StoreState.of(store);
  if (state.removalSaid !== null) throw new Error("a reader of what was answered of a removal is already registered");
  state.removalSaid = said;
}

/** What a purge or an expunging is over, by its own fields alone; any other value is a defect and throws. */
export function targetOf(given: WholeStore | OneBundle): WholeStore | OneBundle {
  if (given.form === "whole") return Object.freeze({ form: "whole" });
  if (given.form !== "bundle" || typeof given.bundle !== "string" || (given.bundle as string) === "") {
    throw new TypeError("what a hold is asked of, or a purge clears, is the whole store or one bundle");
  }
  return Object.freeze({ form: "bundle", bundle: given.bundle });
}
