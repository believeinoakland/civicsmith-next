// The state, which the handle is: what the composition root gave, and the slots filled at startup. It holds nothing read
// from storage, so nothing outlives a request.
//
// Which one place answers each fact. Everything else asks there.
//
//   what is asked                                            answered by
//   the question as it is held, and whether a call sees it   `heldQuestion` of `slice/question-keeping`
//   whether a call sees what a leg names                     `targetsSeen` of `slice/question-keeping`
//   to whom that is limited                                  `limitOf` (`now.ts`), over its `targetLimit`
//   how a thing named stands with its owner                  `nowOf` (`now.ts`)
//   what became of it since a leg was written                `raisedOn` (`now.ts`), by the table `CONDITIONS`
//   whether a calculation went stale since, for a call       `staleTold` (`now.ts`), asked in that call's own sight
//   whether a duty moved or is none since, for a call        `dutyTold` (`duties.ts`), the same
//   whether there is a duty still, for all alike             `dutyRead` (`duties.ts`), asked by who may read the finding
//   whether a connection derives still, for all alike        `nowOf` (`now.ts`), the same; and for a call `isUndoneTo`
//   what a leg on it earns                                   `earnsOf` (`earns.ts`)
//   whether a leg may rest there                             `judge.ts`, by `refusalNow`
//   the facts the grading method is given of a leg           `readLeg` (`legs.ts`)
//   which findings a finding comes to rest on                `walk` (`walk.ts`)
//   which legs are independent evidence beside each other    `independentWithin` (`origins.ts`)
//   whether sets of reasons share an origin                  `originsWithin` (`origins.ts`)
//   the mark of both, read at once                           `originsMark` (`marks.ts`)
//   a chain, and what of it a call may see                   `chainRead` (`chain.ts`)
//   the strength a call is given of a chain                  `strengthShown` (`strength.ts`)
//   which findings and legs of a chain a call may see        `sightOf` (`show.ts`)
//   what of a leg a call is shown                            `basisShown` (`show.ts`)
//   what the call is told went of what a leg is read by      `Gone` (`gone.ts`); of all a walk read, `goneIn` (`show.ts`)
//   what is said of a question in a list and on its page     `listed`, `questionRun` (`listed.ts`)
//   a page of what a call may see, over a read of all        `pageThrough` (`listed.ts`)
//   what was done to a question, and to its documents        `historyRun` (`history.ts`)
//   when the live basis was last written, and by whom        `basisWritten` (`history.ts`)
//   which legs the call may see on a thing                   `legsOn` (`resting.ts`)
//   which legs an event under the flag reaches               `isReached` (`flag.ts`)
//   the words of others that legs give                       `wordsCited` (`words-cited.ts`)
//   the letters kept for a search                            `lettersKept` (`letters.ts`), worked out by `walk`
//
// What goes through states here. A question's, a version's and a hunch's are `slice/question-keeping`'s.
//
//   the letters kept for a search   what moves them                                      they stand then
//   none                            the question is asked; a copy is put back            owed
//   stood                           it changes or is flagged, or what it rests on does   owed; the old are answered
//   owed                            the consumer works them out                          stood; what rests on it is owed
//                                                                                          its own, a page at a time
//   any                             the question is purged                               none
//
//   a condition of a leg            what moves it                                        it is told
//   none                            its owner tells the move, or no longer answers for   yes, beside every strength
//                                     the thing (`gone`), and the leg's `compared`
//                                     doesn't have it
//   told                            a member's act writes the leg anew (`citableStill`)  no: `compared` has it now
//   told                            its owner tells the move no longer                   no
//   none, or told                   a later move of its kind                             yes, as another move
//   That a calculation went stale is told to each from the day on which it did for them, where that is after
//   the leg cited it: it is worked out for the call, and `compared` has only when that was (`known`). So is that a duty
//   stands otherwise, or is none; `compared` has besides how it stood where that was so to all its readers. A connection
//   undone to some of them alone is told to each of those, by a move of its own that `compared` never has.
import { type Instant, instantAt, type JsonValue, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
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
import { accept, must, refuse } from "./values.ts";

/** Who the writes of this package are attributed to: no member makes one. */
const ITSELF = must(parseActor("question-reading"), "the package's own name as an actor");

export class State {
  readonly given: C.QuestionReadingStart;
  accepted: C.AcceptedFindingReader | null = null;
  suggested: C.SuggestedVersionReader | null = null;
  constructor(given: C.QuestionReadingStart) {
    this.given = given;
  }
  static of(handle: C.QuestionReading | State): State {
    if (!(handle instanceof State)) throw new TypeError("question-reading: the handle is not this package's");
    return handle;
  }
  /** The context every fact is read under, so that the letters of a question are the same whoever asks. */
  get whole(): CallContext {
    return this.given.whole();
  }
  instant(): Instant {
    return instantAt(this.given.clock.now(), "millisecond");
  }
  /** The present to the second, as `substrate/obligations` takes an instant. */
  second(): string {
    return `${this.instant().slice(0, 19)}Z`;
  }

  /** Rows a read answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return must(read(this.given.store, statement), "a statement");
  }
  /** Runs the work as one transaction of the package's own; a refusal it returns undoes it. */
  transact<R extends Outcome<unknown, string, object>>(work: (tx: Transaction) => R): R {
    return transact(this.given.store, { producedBy: PRODUCED_BY, actor: ITSELF }, work) as R;
  }
  kept(name: string): string | null {
    const [row] = this.rows(sql`SELECT value FROM ${KEPT} WHERE name = ${name}`);
    return row === undefined ? null : String(row.value);
  }
  /** The secret positions are sealed under, drawn where none is held: at the first asking, and in a copy put back. */
  secret(): string {
    const held = this.kept("secret");
    if (held !== null) return held;
    const bytes = new Uint8Array(32);
    this.given.randomness.fill(bytes);
    const made = sha256(bytes);
    this.transact((tx) => accept(keep(tx, "secret", made)));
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

// ---- a page of a read, and its positions ----

/** How many items a page holds of those asked for. */
export const pageOf = (limit: number, most: number): number =>
  Number.isInteger(limit) && limit > 0 ? Math.min(limit, most) : 1;

const toHex = (bytes: Uint8Array): string => [...bytes].map((one) => one.toString(16).padStart(2, "0")).join("");
const fromHex = (text: string): Uint8Array =>
  Uint8Array.from(text.match(/../g) ?? [], (pair) => Number.parseInt(pair, 16));
/** Bytes crossed with a stream that only the secret and the mark give, the same way there and back. */
function crossed(secret: string, mark: string, bytes: Uint8Array): Uint8Array {
  const out = new Uint8Array(bytes.length);
  for (let at = 0; at < bytes.length; at += 32) {
    const stream = fromHex(sha256(JSON.stringify([secret, mark, at])));
    for (const [place, byte] of bytes.subarray(at, at + 32).entries()) out[at + place] = byte ^ (stream[place] ?? 0);
  }
  return out;
}
const markOf = (secret: string, list: string, said: string): string =>
  sha256(JSON.stringify([secret, list, said])).slice(0, 32);
/** JSON in ASCII alone, so that each character is one byte. */
const ascii = (place: JsonValue): string =>
  JSON.stringify(place).replace(/[^ -~]/g, (one) => `\\u${one.charCodeAt(0).toString(16).padStart(4, "0")}`);
/** What a position seals is filled up to a multiple of this many characters: it holds a row's own number, whose length
 *  would tell how many rows there are. */
// canon:m3nb22 — A count is a disclosure
const SEALED = 256;
/** An opaque position in a list: where to read on after, sealed, so that it tells nothing of what was passed over. */
export function positionAt(state: State, list: string, place: JsonValue): string {
  const plain = ascii(place);
  const said = plain.padEnd(Math.ceil(plain.length / SEALED) * SEALED);
  const secret = state.secret();
  const mark = markOf(secret, list, said);
  return `${mark}${toHex(
    crossed(
      secret,
      mark,
      Uint8Array.from(said, (one) => one.charCodeAt(0)),
    ),
  )}`;
}
/** What a position of this list was made of, or a refusal of one it never gave; `null` for the start. */
export function placeAfter(
  state: State,
  list: string,
  position: string | null,
): Outcome<JsonValue | null, C.PositionMalformed> {
  if (position === null) return accept(null);
  if (!/^[0-9a-f]{34,4096}$/.test(position) || position.length % 2 === 1) return refuse("position_malformed");
  const secret = state.secret();
  const mark = position.slice(0, 32);
  const said = String.fromCharCode(...crossed(secret, mark, fromHex(position.slice(32))));
  return markOf(secret, list, said) === mark ? accept(JSON.parse(said) as JsonValue) : refuse("position_malformed");
}
