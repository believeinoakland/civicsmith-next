// What the scorer starts with, and reading and writing its tables. It keeps nothing read from storage, so nothing
// outlives a request.
import type { ListActs } from "@civicsmith/dist-ai-list";
import type { AiTester } from "@civicsmith/fleet-ai-tester";
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import {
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
  transact,
} from "@civicsmith/kernel-store";
import type { ResultsKeyAbsent, ResultsKeyMalformed } from "../contract.ts";
import type { ResultsKey } from "./open.ts";
import { accept, must } from "./outcome.ts";
import { TABLES } from "./tables.ts";

export const DAY_MS = 86_400_000;

/** What the scorer starts with: its storage; the list's service, by the keeper's credential; the tester; the key that
 *  opens results, or why there is none; its own build; the digest of its credential, `null` with none; the clock and
 *  randomness. */
export type ScorerStart = {
  readonly storage: unknown;
  readonly list: Pick<
    ListActs,
    "state" | "statedFacts" | "waitingResults" | "takeSealed" | "recordResult" | "discardSealed"
  >;
  readonly tester: AiTester;
  readonly key: ResultsKey | ResultsKeyAbsent | ResultsKeyMalformed;
  readonly build: string | null;
  readonly credential: string | null;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

const NAME = must(parsePackageName("@civicsmith/dist-ai-scorer"), "the package's name");
const DECLARATION: PackageDeclaration<"head"> = {
  name: NAME,
  scope: "head",
  tables: TABLES,
  idKinds: [],
  dependsOn: [],
};
const ACTOR = must(parseActor("machine:dist-ai-scorer"), "an actor");

export class ScorerState {
  readonly given: ScorerStart;
  readonly #store: PackageStore;

  constructor(given: ScorerStart) {
    this.given = given;
    const name = must(parseStoreName("ai-scorer"), "the store's name");
    const store = must(openStore(given.storage, name, given.clock, given.randomness), "the storage");
    this.#store = must(bindPackage(store, DECLARATION), "the package's binding");
  }

  nowMs(): number {
    return this.given.clock.now();
  }
  today(): string {
    return instantOf(this.nowMs()).slice(0, 10);
  }

  rows(statement: Statement): readonly Row[] {
    return must(read(this.#store, statement), "a read");
  }
  row(statement: Statement): Row | null {
    return this.rows(statement)[0] ?? null;
  }
  /** Writes the statements as one transaction. */
  write(...statements: readonly Statement[]): void {
    const producedBy = { component: NAME, version: "1" };
    must(
      transact(this.#store, { producedBy, actor: ACTOR }, (tx) => {
        for (const statement of statements) must(run(tx, statement), "a write");
        return accept(null);
      }),
      "a transaction",
    );
  }
}

export const instantOf = (ms: number): Instant => instantAt(ms, "millisecond");
export const json = <T>(value: unknown): T => JSON.parse(String(value)) as T;
