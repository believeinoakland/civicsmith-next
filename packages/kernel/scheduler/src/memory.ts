// What the scheduler remembers between firings, as the one value the store keeps beside the alarm, and how it is
// re-derived from that value at the start of every run.
import { canonicalJson, type JsonValue } from "@civicsmith/kernel-grammar";
import type { SchedulerMemory } from "@civicsmith/kernel-store";

/** The remembered state, every instant in milliseconds since the epoch: the held consumers with the wake each was held
 *  at (`null` for none); the consumers whose call was in flight with the instant it began; the consumer the next
 *  firing begins at; the instant each consumer's work last began; the instant the last firing completed; and the last
 *  instants the watchdog ran, oldest first. */
export type Remembered = {
  held: Record<string, number | null>;
  inFlight: Record<string, number>;
  next: string | null;
  began: Record<string, number>;
  lastCompleted: number | null;
  watchdog: number[];
};

/** How many of the watchdog's runs are kept: enough for two intervals, so one doubled call cannot pass for its cycle. */
const WATCHDOG_RUNS_KEPT = 3;

const isInstant = (value: unknown): value is number => typeof value === "number" && Number.isSafeInteger(value);

function instants<T>(value: unknown, keep: (entry: unknown) => entry is T): Record<string, T> {
  const out: Record<string, T> = {};
  if (typeof value !== "object" || value === null || Array.isArray(value)) return out;
  for (const [name, entry] of Object.entries(value)) if (keep(entry)) out[name] = entry;
  return out;
}

/** Re-derives the state from the stored value, which enters as `unknown`: anything not of the remembered shape is
 *  read as nothing remembered, field by field, so a value from an older shape or a damaged one never stops a run. */
// canon:8eyzpk — What the scheduler remembers between firings is re-derived from storage at every run
export function rederive(stored: unknown): Remembered {
  const value = typeof stored === "object" && stored !== null && !Array.isArray(stored) ? stored : {};
  const field = (name: string): unknown => (value as Record<string, unknown>)[name];
  const next = field("next");
  const lastCompleted = field("lastCompleted");
  const watchdog = field("watchdog");
  return {
    held: instants(field("held"), (entry): entry is number | null => entry === null || isInstant(entry)),
    inFlight: instants(field("inFlight"), isInstant),
    next: typeof next === "string" ? next : null,
    began: instants(field("began"), isInstant),
    lastCompleted: isInstant(lastCompleted) ? lastCompleted : null,
    watchdog: Array.isArray(watchdog) ? watchdog.filter(isInstant).slice(-WATCHDOG_RUNS_KEPT) : [],
  };
}

const asJson = (state: Remembered): JsonValue => ({
  held: state.held,
  inFlight: state.inFlight,
  next: state.next,
  began: state.began,
  lastCompleted: state.lastCompleted,
  watchdog: state.watchdog.slice(-WATCHDOG_RUNS_KEPT),
});

/** The remembered state as read at the start of a run, and the means to write it back only when it changed, so an
 *  idle instance writes nothing. */
export class Recollection {
  readonly state: Remembered;
  readonly #memory: SchedulerMemory;
  readonly #read: string;

  private constructor(memory: SchedulerMemory, state: Remembered) {
    this.#memory = memory;
    this.state = state;
    this.#read = canonicalJson(asJson(state));
  }

  // canon:8eyzpk — What the scheduler remembers between firings is re-derived from storage at every run
  static async read(memory: SchedulerMemory): Promise<Recollection> {
    return new Recollection(memory, rederive(await memory.read()));
  }

  /** Writes the state back when it differs from what was read. */
  async keep(): Promise<void> {
    const value = asJson(this.state);
    if (canonicalJson(value) !== this.#read) await this.#memory.write(value);
  }
}
