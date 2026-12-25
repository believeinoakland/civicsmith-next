// What each thing goes through, and the state, which the handle is.
//
// The tables below are the one statement of each: the code follows them, and is changed after them. "Counted" is what is
// kept so that a piece of work that is cut off is not taken up for ever; "put back" is when that count is none again.
// Every count but a request's own two stands in `begun`, is written before the work it counts, and goes as it ends.
//
// A REQUEST (`request`). Its states, and what moves it, are the comment on `RequestState` of the contract. Beside them:
//   | what is kept            | counted, or set                                      | put back                               |
//   | `failures`              | the source failed, and refused nothing               | an answer; an act that takes it up     |
//   | `stops`                 | one more as it goes to `working`: a call that is cut | that one, as a call ends that only     |
//   |                         | off has counted itself                               | waited; all, by an answer, a failure   |
//   |                         |                                                      | of the source, a call that got on, or  |
//   |                         |                                                      | an act that takes it up                |
//   | `until` while `waiting` | a host's or a browser's instant; else an hour after  | as it goes to `working`                |
//   |                         | the first of either count and a day after the second |                                        |
//   | `until` while `working` | when the claim of the call at it ends, which the row | as that call ends; past it, the call   |
//   |                         | is                                                   | was cut off, and the request waits     |
//   | `expires`               | a run's, a day after it asked; one whose file came   | a day anew, as its run takes it up     |
//   |                         | whole is filed first, by the call at it or the turn  | from `refused`                         |
//   |                         | it has by then                                       |                                        |
//   | `browser`               | what the browser said, where the request waits for   | as it goes on, and at every end but    |
//   |                         | that; of its page's parts, `begun` says it (`wait`)  | `expired`                              |
//   | `ended`                 | a run's or an act's request comes to the first of    | a run takes it up from `refused`       |
//   |                         | `captured`, `refused`, `expired`, `withdrawn`        |                                        |
//   At the third of either count it reads `refused`; at the first, where it was asked signed in. One whose document is in
//   counts neither: a call that is cut off at its page leaves it as it was. A request brings in what
//   is to come of the page it names while it is none of `refused`, `expired` and `withdrawn`, and its address wasn't cut
//   back. Whatever of them needs a sign-in, or another member to take it over, for the parts of its page comes to
//   `captured` once none is to come, or the document or its address is gone.
//
// A PAGE (`page`, `plan`).
//   | from       | to           | as                                          | counted, in `begun`                         |
//   | (none)     | `read`       | it is filed, its file read before that      |                                             |
//   | (none)     | `unread`     | it is filed unread, as a pulled file is     |                                             |
//   | (none)     | `unreadable` | it is filed, and nothing can read it        |                                             |
//   | `unread`   | `read`       | `capture-continue` read it, or it came again| `read`, as each reading begins; put back at |
//   |            |              |                                             | its end                                     |
//   | `unread`   | `unreadable` | nothing can read it, or the third reading   |                                             |
//   |            |              | was cut off                                 |                                             |
//   | `unreadable`| `read`      | it came again, and could be read            |                                             |
//   The row in `begun` is the reading call's claim: `until` is when it ends by itself, or, where the team's files could
//   not be reached and nothing is counted, when they are asked again. In a copy put back a page that is `read` has no
//   plan: it is as one not read until its plan is made again, by a reading of the same kind that changes no part. There
//   a page, `unread` ones too, is read only once `documentsDue` has told of its document and that is in use.
//
// A PART (`part`).
//   | from       | to           | as                                                                                       |
//   | (none)     | to come      | its page, or a stylesheet that names it, was read; neither `capture` nor `why`           |
//   | (none)     | held, lacking| the page came with it as it was rendered, or it is never asked for                       |
//   | to come    | held         | the source gave it, or an earlier copy stood in: `capture`                               |
//   | to come    | lacking      | `why`: the source refused or failed, or a bound was reached; `capture_stopped` or        |
//   |            |              | `browser_stopped`, as its third taking up was cut off or stopped; `address_cut_back`, as |
//   |            |              | its address was, or its page's; and `deferred`, as the last request that brings it in    |
//   |            |              | ends, or no act stands any more behind any that does                                     |
//   Counted in `begun` as `part:<n>`, one more as each is taken up; put back as anything is answered to it, a wait for a
//   host or the browser too. One to come that no request brings in is told as lacking, `deferred`, and not settled: a
//   request that meets its page brings it in. Held and lacking are for good.
//   One call at a time is at a page: its claim is `parts` in `begun`, `until` when that ends by itself, and it counts
//   the calls that were cut off before they came to a part, none again as one does; at the fourth all that is to come
//   reads `capture_stopped`. `wait` says until when the page waits, for whoever brings its parts in unasked. `visit`
//   counts how often its page, asked for again for a new leave, failed: it waits an hour, then a day, and at the third
//   all that is to come reads `fetch_failed`.
//
// AN UPLOAD (`upload`).
//   | from       | to           | as                                                                                       |
//   | (none)     | `open`       | `beginUpload`                                                                            |
//   | `open`     | `open`       | a part came: `touched` anew; the last again changes nothing, then or once it is `whole`  |
//   | `open`     | `whole`      | every part has come and their whole is kept, named by the upload as work                 |
//   | either     | (gone)       | filed or spent; abandoned; nothing new for seven days; or its bytes are held no more, or |
//   |            |              | refused as over a limit or as other bytes                                                |
//   Nothing is counted: only its member's calls work on it. How many parts are held is `keptFiles`' to say.
//
// AN ARCHIVE (`archive`).
//   | from       | to           | as                                                                                       |
//   | (none)     | `waiting`    | it is filed: `not_opened`. Its turn comes once its file was given as sound               |
//   | `waiting`  | `waiting`    | it needs more memory: `needs_memory`, asked again by itself; `no_archive_worker`, until  |
//   |            |              | there is one; its bytes are unsound: `file_unsound`, until they come again: `not_opened`;|
//   |            |              | its bytes can't be reached, or its third taking up began: `stopped_here`                 |
//   | `waiting`  | `listed`     | its files are listed; or, where they were before, they are being cut again               |
//   | `waiting`  | `refused`    | it is refused whole                                                                      |
//   | `waiting`  | (gone)       | its bytes, read for the first time, are no archive's                                     |
//   | `listed`   | `waiting`    | as files of it are still to be cut, the archive worker must cut them and doesn't answer  |
//   |            |              | or isn't there, its bytes prove unsound or can't be reached, or each such file is passed |
//   |            |              | over (`stopped_here`); its entries then stand beside `waits`                             |
//   | `listed`   | `refused`    | the first of its files can't be filed, as lying too deep                                 |
//   Counted in `begun` as `open`, one more as a call takes the archive up; put back as its files are listed or begin to be
//   cut, as the archive worker or the team's files don't answer, and as that call ends. The row is the call's claim:
//   `until` is when it ends by itself, or until when the archive waits: an hour for the archive worker, or for the team's
//   files. From the third call cut off on, it is taken up a day later, then two, and so on: nothing tells why a call was
//   cut off, so the archive is neither refused for it nor said to be at fault. `since` is when it began to wait for the
//   same, which a call that settles no file of it leaves as it was. `sound` says which archives' files
//   `intake/captured-files` gave as sound (`filesTaken`), and hasn't given otherwise since; what a call read of one whose
//   bytes proved unsound meanwhile is written nowhere.
//
// AN ENTRY (`entry`).
//   | from       | to           | as                                                                                       |
//   | (none)     | `waiting`    | the archive was listed, and its file can be cut                                          |
//   | (none)     | `no_file`, `not_filed` | the listing says that it holds none, or that it can't be cut, and why          |
//   | `waiting`  | `filed`, `already_held`, `not_filed` | in the transaction that files its file; or as cutting it fails   |
//   Counted in `begun` as `cut:<place>`, as the cutting of it begins; put back as it ends, but not where the archive worker
//   broke off at it, or gave other bytes than it stated. From the third time that it was cut off or broken off on, it is
//   passed over for a day, then two, and so on, and the others are cut. `held` is told only while that document is held and
//   the call may see it.
//
// WHO ANSWERS EACH FACT. Where a request stands, and what it is for: `request`. Which requests bring a page's parts in:
// `isBrought` over `request`, asked anew each time. How whole a page is, and what is to come of it: `wholeness` of
// `pages.ts`, over `page` and `part`, and no count of either is kept. What to ask next for a page: `plan`, which says
// nothing of what came: that is `part`'s. Which of an archive's files stand how: `entry`. Whether a document is held, seen
// or limited, its address and its letter: `intake/capture`. Whether a file is held, and who names it:
// `intake/captured-files`. What asking a source came to: `intake/fetch`. Why a member brings a document in: `request` or
// `upload`, until its filing hands that on (`handOn` of `later.ts`), and `intake/review` from then on.
import type { PositionMalformed } from "@civicsmith/intake-capture";
import type { CapabilityMissing, NotASession } from "@civicsmith/kernel-authority";
import { type Instant, instantAt, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type Actor,
  joinTransaction,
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
import { PACKAGE_NAME, PRODUCED_BY } from "./declare.ts";
import { BEGUN, KEPT, NUMBERS, REQUEST } from "./tables.ts";
import { accept, must, refuse } from "./values.ts";

/** Who a write is attributed to that no call makes. */
const ITSELF = must(parseActor(PACKAGE_NAME), "the package's own name as an actor");

/** Runs a statement and answers its rows: over the store, or within an open transaction. */
export type Rows = (statement: Statement) => readonly Row[];

/** The state: what the composition root gave, and the slots filled at startup. It holds nothing read from storage, so
 *  nothing outlives a request. */
export class State {
  readonly given: C.GatheringStart;
  named: C.NamedRequestReaders | null = null;
  runs: C.RunReader | null = null;
  heldLater: C.HeldLaterReader | null = null;
  reasonKept: C.ReasonKeeper | null = null;
  constructor(given: C.GatheringStart) {
    this.given = given;
  }
  static of(handle: C.Gathering | State): State {
    if (!(handle instanceof State)) throw new TypeError("gathering: the handle was not made by startGathering");
    return handle;
  }

  now(): number {
    return this.given.clock.now();
  }
  instant(): Instant {
    return instantAt(this.now(), "millisecond");
  }
  /** Rows a read answers; a statement the store refuses is a defect here. */
  readonly rows: Rows = (statement) => must(read(this.given.store, statement), "a statement");
  /** Runs the work as one transaction, attributed to the caller; a refusal it returns undoes it. */
  transact<R extends Outcome<unknown, string, object>>(ctx: CallContext | null, work: (tx: Transaction) => R): R {
    const actor: Actor = ctx?.caller ?? ITSELF;
    return transact(this.given.store, { producedBy: PRODUCED_BY, actor }, work) as R;
  }
  /** The transaction of another package, joined with this one's handle. */
  join(tx: Transaction): Transaction {
    return joinTransaction(tx, this.given.store);
  }
  /** An instant so many milliseconds from now, which may lie before it. */
  from(milliseconds: number): Instant {
    return instantAt(this.now() + milliseconds, "millisecond");
  }
  /** Text drawn at random, of so many bytes in hexadecimal. */
  drawn(bytes: number): string {
    const all = new Uint8Array(bytes);
    this.given.randomness.fill(all);
    return [...all].map((one) => one.toString(16).padStart(2, "0")).join("");
  }
  kept(name: string): string | null {
    const [row] = this.rows(sql`SELECT value FROM ${KEPT} WHERE name = ${name}`);
    return row === undefined ? null : String(row.value);
  }
  /** The secret positions are sealed under, drawn where none is held: at the first start, and in a copy put back. */
  secret(): string {
    const held = this.kept("secret");
    if (held !== null) return held;
    const made = sha256(this.drawn(32));
    this.transact(null, (tx) => accept(keep(tx, "secret", made)));
    return made;
  }
}

/** Runs a statement in a transaction. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => must(run(tx, statement), "a statement");
export const rowsIn =
  (tx: Transaction): Rows =>
  (statement) =>
    runIn(tx, statement);
export const orNull = (value: unknown): string | null => (value === null || value === undefined ? null : String(value));

export const keep = (tx: Transaction, name: string, value: string | number): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${KEPT} (name, value) VALUES (${name}, ${String(value)}) ON CONFLICT (name) DO UPDATE SET value = excluded.value`,
  );

/** The next number of a list, never given twice. */
// canon:dcw5xt — An id carries no count and is never issued again
export function nextNumber(tx: Transaction, list: "requests" | "ended"): number {
  const [row] = runIn(
    tx,
    sql`INSERT INTO ${NUMBERS} (list, last) VALUES (${list}, 1) ON CONFLICT (list) DO UPDATE SET last = last + 1 RETURNING last`,
  );
  return Number(row?.last);
}

// ---- work begun and cut off ----

/** Counts a piece of work of a document as begun, answering how often it now was with no end. Called in a transaction
 *  that commits before the work does anything. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export function begin(tx: Transaction, document: string, work: string): number {
  const [row] = runIn(
    tx,
    sql`INSERT INTO ${BEGUN} (document, work, times) VALUES (${document}, ${work}, 1) ON CONFLICT (document, work) DO UPDATE SET times = times + 1 RETURNING times`,
  );
  return Number(row?.times);
}
/** Sets until when a piece of work waits, or its claim runs, with nothing counted of it as cut off. */
export const holdOff = (tx: Transaction, document: string, work: string, until: Instant): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${BEGUN} (document, work, times, until) VALUES (${document}, ${work}, 0, ${until}) ON CONFLICT (document, work) DO UPDATE SET times = 0, until = excluded.until`,
  );
export const ended = (tx: Transaction, document: string, work: string): void =>
  void runIn(tx, sql`DELETE FROM ${BEGUN} WHERE document = ${document} AND work = ${work}`);

// ---- who may do what ----

/** Why a call is no act of a member's own session: ops admit the class, and the package judges the rest. */
export const sessionRefused = (ctx: CallContext): NotASession | null =>
  ctx.class !== "interface" || ctx.session === null || ctx.away ? "not_a_session" : null;
export const actRefused = (state: State, ctx: CallContext): NotASession | CapabilityMissing | null =>
  sessionRefused(ctx) ?? (state.given.contribute(ctx) ? null : "capability_missing");

/** Whether a request that hasn't ended names this page, and so brings in what is to come of it. One whose address was
 *  cut back asks for nothing more. */
export const isBrought = (rows: Rows, document: string): boolean =>
  rows(
    sql`SELECT 1 FROM ${REQUEST} WHERE document = ${document} AND address_cut = 0 AND state NOT IN ('refused', 'expired', 'withdrawn') LIMIT 1`,
  ).length > 0;

// ---- positions of a page ----

/** An opaque position: the order of the last thing answered, sealed, so that it tells no count of what was passed over
 *  and is read back only by the list that gave it. */
const crossed = (secret: string, mark: string, n: number): number =>
  Number(BigInt(n) ^ BigInt(`0x${sha256(`${secret}\n${mark}`).slice(0, 12)}`));
export function positionAt(state: State, list: string, n: number): string {
  const mark = sha256(`${state.secret()}\n${list}\n${n}`).slice(0, 16);
  return `${mark}${crossed(state.secret(), mark, n).toString(16).padStart(12, "0")}`;
}
export function orderAfter(
  state: State,
  list: string,
  position: string | null,
  start: number,
): Outcome<number, PositionMalformed> {
  if (position === null) return accept(start);
  if (!/^[0-9a-f]{28}$/.test(position)) return refuse("position_malformed");
  const n = crossed(state.secret(), position.slice(0, 16), Number.parseInt(position.slice(16), 16));
  return positionAt(state, list, n) === position ? accept(n) : refuse("position_malformed");
}
