// The state, which the handle is: what the composition root gave. It holds nothing read from storage, so nothing outlives
// a request.
//
// Four things here go through states. Each table stands in code once, where it says.
//
//   A cause (`causes.ts` for what tells of each, `reading.ts` for whether it stands)
//     from        by                                                       to
//     none        what is read says so                                     standing
//     standing    what is read says so no longer                           none
//     standing    a member's re-evaluation (`closed`)                      closed, for the team
//     closed      the thing moves again                                    closed, and another cause standing
//   No row says that a cause stands. `closed` says that it was answered, and `met` since when it is known.
//
//   The record's flag on a question (`events.ts`)
//     none        an event                                                 standing
//     standing    another event                                            standing, with one more to answer
//     standing    the act that answers the last event (`settleFlag`)       none
//     standing    the same act, where another event came meanwhile         standing, and the act stands
//     An event that nobody may be told of any more has nothing to answer (`nobodys`).
//
//   A strength (`strengths.ts`), its last letter seen and how many times it fell (`fall`)
//     as cited or frozen, or stronger   it reads weaker                    fallen, one more
//     fallen      it reads weaker still                                    fallen, one more
//     fallen      it reads stronger, and not yet as it was                 fallen, the same
//     fallen      it reads as it was, or stronger                          as cited or frozen
//
//   A note (`note`)
//     held        `expungeFromReevaluations`; its document is expunged     gone, a tombstone left
//     held        the same, confidential, while a hold stands              held, and answered to nobody (`leaving`)
//
// Which one place answers each fact, for every part:
//   what moved under a question, for this call                 `lookAt` (`reading.ts`), filtered by `isTold` once
//   whether a cause was closed, by whom and with what note     `closed`, read by `closed.ts` alone
//   whether an event under the flag was answered               `answered`, the same
//   which published editions speak for a finding now           `editionsNow` (`editions.ts`)
//   how many falls a strength had                              `fallNow` (`strengths.ts`)
//   which conflicts a published finding doesn't disclose       `undisclosedIn` (`conflicts.ts`)
//   which filings contest an edition                           `contestsOf` (`heard.ts`): `contesting`, and the feed since
//   which questions something reaches                          `questionsOn` (`rests.ts`)
//   when a finding was last looked at whole                    `looked`
//   where a finding lies in the lists                          `listed`, by its last look; `looked` says what moved since
//   when a member last acted on a basis or a conclusion        `looked.acted`, and the questions' feed since
import { type Instant, instantAt, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  parseActor,
  type Row,
  read,
  run,
  type Statement,
  sql,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { PRODUCED_BY } from "./declare.ts";
import { KEPT } from "./tables.ts";
import { accept, must } from "./values.ts";

/** Who a write is attributed to that no call makes. */
const ITSELF = must(parseActor("slice-reevaluation"), "the package's own name as an actor");

export class State {
  readonly given: C.ReevaluationStart;
  constructor(given: C.ReevaluationStart) {
    this.given = given;
  }
  static of(handle: C.Reevaluating | State): State {
    if (!(handle instanceof State)) throw new TypeError("reevaluation: the handle was not made by startReevaluation");
    return handle;
  }

  instant(): Instant {
    return instantAt(this.given.clock.now(), "millisecond");
  }
  /** Rows a read answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return must(read(this.given.store, statement), "a statement");
  }
  /** Runs the work as one transaction, attributed to the caller; a refusal it returns undoes it. */
  transact<R extends Outcome<unknown, string, object>>(ctx: CallContext | null, work: (tx: Transaction) => R): R {
    return transact(this.given.store, { producedBy: PRODUCED_BY, actor: ctx?.caller ?? ITSELF }, work) as R;
  }
  kept(name: string): string | null {
    const [row] = this.rows(sql`SELECT value FROM ${KEPT} WHERE name = ${name}`);
    return row === undefined ? null : String(row.value);
  }
  /** The secret positions are sealed under, drawn where none is held: at the first start, and in a copy put back. */
  secret(): string {
    const held = this.kept("secret");
    if (held !== null) return held;
    const bytes = new Uint8Array(32);
    this.given.randomness.fill(bytes);
    const made = sha256(bytes);
    this.transact(null, (tx) => accept(keep(tx, "secret", made)));
    return made;
  }
}

/** Runs a statement in a transaction. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => must(run(tx, statement), "a statement");
export const keep = (tx: Transaction, name: string, value: string | number): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${KEPT} (name, value) VALUES (${name}, ${String(value)}) ON CONFLICT (name) DO UPDATE SET value = excluded.value`,
  );
