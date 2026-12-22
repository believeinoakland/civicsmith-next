// The service's state: what it was started with, and reading and writing its tables. It keeps nothing read from
// storage, so nothing outlives a request.
import type { PassMarks } from "@civicsmith/found-ai-gate";
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import {
  type Actor,
  append,
  bindPackage,
  type Clock,
  openStore,
  type PackageDeclaration,
  type PackageStore,
  parseActor,
  parsePackageName,
  parseStoreName,
  type Randomness,
  type Row,
  read,
  run,
  type Statement,
  type TableDeclaration,
  transact,
} from "@civicsmith/kernel-store";
import type { Day, ListedStanding } from "@civicsmith/slice-ai-accounts";
import type { Entry, Trigger } from "../contract.ts";
import { accept, must, refuse } from "./outcome.ts";
import type { ListKey } from "./sign.ts";
import { TABLES } from "./tables.ts";

export const HOUR_MS = 3_600_000;
export const DAY_MS = 24 * HOUR_MS;

/** Where the signed list and sealed results are kept, as an R2 bucket is used here. */
export type Files = {
  readonly get: (key: string) => Promise<{ text(): Promise<string> } | null>;
  readonly put: (key: string, text: string) => Promise<unknown>;
  readonly delete: (key: string) => Promise<unknown>;
};

/** Who keeps the list: Bob; whoever holds the keeper's credential; or the standing rule. */
export type Maker = "bob" | "keeper" | "rule";

/** A mark as Bob is told of it. */
export type Told = {
  readonly of: Entry["of"];
  readonly id: string;
  readonly standing: Exclude<ListedStanding["standing"], "listed">;
  readonly because: Trigger;
  readonly at: Instant;
};

/** What the service starts with: its storage; the files; the list key, or why there is none; the keys
 *  this release's copies accept a list by; the pass marks
 *  in force; what tells Bob, answering whether he was told; the digests of the two credentials, `null`
 *  for one that is not configured; the clock and randomness. */
export type ServiceStart = {
  readonly storage: unknown;
  readonly files: Files;
  readonly key: ListKey | "list_key_absent" | "list_key_malformed";
  readonly shippedKeys: readonly string[];
  readonly marks: PassMarks;
  readonly tellBob: (told: Told) => Promise<boolean>;
  readonly credentials: { readonly bob: string | null; readonly keeper: string | null };
  readonly clock: Clock;
  readonly randomness: Randomness;
};

const NAME = must(parsePackageName("@civicsmith/dist-ai-list"), "the package's name");
const DECLARATION: PackageDeclaration<"head"> = {
  name: NAME,
  scope: "head",
  tables: TABLES,
  idKinds: [],
  dependsOn: [],
};
const ACTORS: { readonly [M in Maker]: Actor } = {
  bob: must(parseActor("bob"), "an actor"),
  keeper: must(parseActor("keeper"), "an actor"),
  rule: must(parseActor("machine:dist-ai-list"), "an actor"),
};

/** What a transaction's work writes through. */
export type Put = {
  (statement: Statement): void;
  readonly add: (table: TableDeclaration, row: Row) => void;
};

export class ServiceState {
  readonly given: ServiceStart;
  readonly #store: PackageStore;

  constructor(given: ServiceStart) {
    this.given = given;
    const name = must(parseStoreName("ai-list"), "the store's name");
    const store = must(openStore(given.storage, name, given.clock, given.randomness), "the storage");
    this.#store = must(bindPackage(store, DECLARATION), "the package's binding");
  }

  nowMs(): number {
    return this.given.clock.now();
  }
  now(): Instant {
    return instantOf(this.nowMs());
  }
  today(): Day {
    return dayOf(this.nowMs());
  }

  rows(statement: Statement): readonly Row[] {
    return must(read(this.#store, statement), "a read");
  }
  row(statement: Statement): Row | null {
    return this.rows(statement)[0] ?? null;
  }

  /** Runs the work as one transaction, whole or not at all. The work judges nothing: its caller judged, with nothing
   *  awaited between. */
  write(maker: Maker, work: (put: Put) => void): void {
    this.writeIf(maker, work, () => true);
  }

  /** Runs the work as `write` does, and undoes all of it where what is then held does not stand. Answers whether it
   *  stands. */
  writeIf(maker: Maker, work: (put: Put) => void, stands: () => boolean): boolean {
    const producedBy = { component: NAME, version: "1" };
    const done = transact(this.#store, { producedBy, actor: ACTORS[maker] }, (tx) => {
      const put = (statement: Statement): void => {
        must(run(tx, statement), "a write");
      };
      const add = (table: TableDeclaration, row: Row): void => {
        must(append(tx, table, row), `a row of ${table.name}`);
      };
      work(Object.assign(put, { add }));
      return stands() ? accept(null) : refuse("undone");
    });
    return done.ok;
  }
}

export const instantOf = (ms: number): Instant => instantAt(ms, "millisecond");
export const dayOf = (ms: number): Day => new Date(ms).toISOString().slice(0, 10) as Day;
export const json = <T>(value: unknown): T => JSON.parse(String(value)) as T;
