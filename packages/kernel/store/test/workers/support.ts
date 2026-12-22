// Helpers shared by the cases run in workerd: a store over the case's own object with a clock and randomness the case
// controls, and the names and attributions most cases use.
import assert from "node:assert/strict";
import { declareIdKind, type IdKind, type Outcome } from "@civicsmith/kernel-grammar";
import {
  type Attribution,
  type Clock,
  declareTable,
  openStore,
  type PackageName,
  parseActor,
  parsePackageName,
  parseStoreName,
  type Randomness,
  type Store,
  sql as sqlOf,
  type TableDeclaration,
} from "../../contract.ts";

export function value<T, C extends string, D extends object>(outcome: Outcome<T, C, D>): T {
  if (!outcome.ok) assert.fail(`refused with ${outcome.code}`);
  return outcome.value;
}

export function refusedWith<T, C extends string, D extends object>(
  outcome: Outcome<T, C, D>,
  code: C,
  label?: string,
): void {
  assert.deepEqual(outcome.ok ? { ok: true } : { ok: false, code: outcome.code }, { ok: false, code }, label);
}

/** A clock that stands still until a case moves it. */
export type TestClock = Clock & { advance(milliseconds: number): void };

export function testClock(start = Date.UTC(2026, 11, 21, 9, 30)): TestClock {
  let now = start;
  return {
    now: () => now,
    advance(milliseconds) {
      now += milliseconds;
    },
  };
}

/** Randomness that gives the bytes a case queues first, then bytes from the runtime's own source. */
export type TestRandomness = Randomness & { queue(bytes: readonly number[]): void };

export function testRandomness(): TestRandomness {
  const queued: number[] = [];
  return {
    fill(bytes) {
      crypto.getRandomValues(bytes);
      for (let i = 0; i < bytes.length && queued.length > 0; i++) bytes[i] = queued.shift() ?? 0;
    },
    queue(bytes) {
      queued.push(...bytes);
    },
  };
}

export const STORE_NAME = value(parseStoreName("oakland-team"));

/** A store over the case's own object, with the clock and randomness given. */
export function storeOver(
  state: DurableObjectState,
  clock: Clock = testClock(),
  randomness: Randomness = testRandomness(),
): Store {
  return value(openStore(state.storage, STORE_NAME, clock, randomness));
}

export const pkg = (name: string): PackageName => value(parsePackageName(`@civicsmith/${name}`));

export const actor = (name: string) => value(parseActor(name));

export function attribution(component = "kernel-test", who = "member-a"): Attribution {
  return { producedBy: { component: pkg(component), version: "1.4.2" }, actor: actor(who) };
}

export const kind = <P extends string>(prefix: P, form: "sequential" | "opaque", slugged = false): IdKind<P> =>
  value(declareIdKind(prefix, form, null, slugged));

/** A mutable table `notes (id TEXT PRIMARY KEY, body TEXT, bundle TEXT)`, keyed by id, cleared by purge, keyed to a
 *  bundle. */
export function notesTable(name = "notes"): TableDeclaration {
  return value(
    declareTable({
      name,
      mode: "mutable",
      key: ["id"],
      purge: "clear",
      exportClass: "exported",
      bundleColumn: "bundle",
      migrations: [
        {
          step: 1,
          statements: (t) => [sqlOf`CREATE TABLE ${t} (id TEXT PRIMARY KEY, body TEXT, bundle TEXT)`],
        },
      ],
    }),
  );
}

/** An append-only table `entries (bundle TEXT, entry TEXT, body TEXT, note TEXT DEFAULT 'none')`, keyed by bundle and
 *  entry, cleared by purge and keyed to a bundle. */
export function entriesTable(name = "entries"): TableDeclaration {
  return value(
    declareTable({
      name,
      mode: "append-only",
      key: ["bundle", "entry"],
      purge: "clear",
      exportClass: "exported",
      bundleColumn: "bundle",
      migrations: [
        {
          step: 1,
          statements: (t) => [sqlOf`CREATE TABLE ${t} (bundle TEXT, entry TEXT, body TEXT, note TEXT DEFAULT 'none')`],
        },
      ],
    }),
  );
}

/** The rows of a raw query on the object's own SQLite, for a case to see what the store kept. */
export const raw = (state: DurableObjectState, query: string, ...bindings: (string | number | null)[]) =>
  state.storage.sql.exec(query, ...bindings).toArray();
