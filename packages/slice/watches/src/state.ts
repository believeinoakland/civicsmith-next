// The state, which the handle is: what the composition root gave, and the slots filled at startup. It holds nothing read
// from storage, so nothing outlives a request.
//
// What goes through states here, and the one place that says so:
//
//   a link of a watch to a plan   open, due, answered, taken back   the table at `WatchLink`; `LINK_MOVES` (`links.ts`)
//   an answer carried out by the  none, carrying, then answered or  `CARRYING` below; what an unfinished one comes to,
//   owner of the watch            none again                        `answers.ts`
//   a flag for a second look      open, cleared                     the table of flags below; `flags.ts`
//   the note of a flag            held, taken out, in either        the same; the words are in `FLAG_NOTE` alone
//   an AI's look through a        at rest, laid out, being read     `READING` below; `judged.ts`
//   limited document
//
//   | An answer | From | By | To |
//   |---|---|---|---|
//   | none | the question is answered, of what another package must end or keep in a transaction of its own | carrying |
//   | carrying | the owner has acted | answered |
//   | carrying | the owner refuses | none |
//   | carrying, its claim run out | the watch shows that the owner acted: read as answered from then on | carrying |
//   | carrying, its claim run out | it shows that the owner didn't, and the question is answered again | carrying, anew |
//
//   | A limited document an AI looks through | From | By | To |
//   |---|---|---|---|
//   | at rest, or none kept | the round of the day finds questions to read beside it, a week after the last time | laid out |
//   | laid out | its turn comes, in a day with room | being read, under a claim |
//   | being read | an answer is kept, or passed over, and parts are left | being read, from its next place |
//   | being read | the last of them | at rest |
//   | being read | a refusal, an answer to what changed meanwhile, or a claim run out | being read, from the same place, later |
//   | any | it is opened, kept from AI, read anew, removed, held by nobody, or its holder wants no AI | none kept |
//
//   | A flag, or its note | From | By | To |
//   |---|---|---|---|
//   | a flag | none open on the item | `flagSecondLook` | open, its note held |
//   | a flag | open | `clearSecondLook` | cleared, for good; the item may be flagged again |
//   | a note | held, its flag open or cleared | `expungeSecondLookNotes` | taken out, for good |
//   | both | any | the document flagged is expunged | none, a tombstone in their place |
//
// Which one place answers each fact:
//
//   how a watch stands, and whether a call may see it      `watchOf` (`watched.ts`), of the watch's owner, each time
//   who may see a link, what of it, and who relies on it   `links.ts`
//   whether a question is due, since when, and who is asked  `links.ts`: `dueOf`, `askedOf`; never kept
//   what a link's question was answered                    `answersOf` (`answers.ts`)
//   whose meetings a document is about                     `namedOf` (`meetings.ts`), the last row of `MEETINGS`
//   when a look before a meeting is due                    `COMING`, made by `workOut` (`meetings.ts`), and read by
//                                                          `nextMeeting` and the clock of `slice/operations`
//   whether a call may see a thing marked, or its flags    `itemSeen` and `flagsAreSeen` (`marked.ts`), of the thing's
//                                                          owner, each time
//   what changed in a thing marked                         `changesOf` (`marked.ts`), worked out at each reading
//   whether limited material bears on a question           `wayOf` (`bearing.ts`), as `offers.ts` asks it, never kept
//   whose names tell of a question                         `tellingOf` (`bearing.ts`), likewise
//   what an AI judged of a document, and if it stands      `readNow` (`beside.ts`), from `BESIDE`, at each reading
//   what an AI is to look through, and from when           `READING`, made by the round of the day in `judged.ts`
//   whether an AI may look through what a member holds     `looksOf` (`beside.ts`), from `LOOKS_SAID`
//   whether an institution is a government                 `GovernmentReader`, as `offers.ts` asks it, never kept
//   which entities a limited document names                `NAMED`, made by the consumer in `named.ts`
//   what a member marked                                   `MARK`, read by `marks.ts`
//   the open flag of a thing, and its note                 `openFlagOf` (`flags.ts`)
//   until when a member is told of a duty                  `dutyTold` (`answers.ts`), from the answers on its links
//   today, in the zone the team's days are read in         `State.today`
import { dayRange, localDay } from "@civicsmith/found-civil-time";
import { type Id, type Instant, instantAt, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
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
import { fetchingPause, type PauseNow } from "@civicsmith/slice-standing-acts";
import type * as C from "../contract.ts";
import { PRODUCED_BY } from "./declare.ts";
import { KEPT } from "./tables.ts";
import { accept, must, refuse } from "./values.ts";

/** Who a write is attributed to that no call makes. */
const ITSELF = must(parseActor("slice-watches"), "the package's own name as an actor");

export class State {
  readonly given: C.WatchesStart;
  plans: C.PlanReader | null = null;
  questions: C.StandingQuestions | null = null;
  subjects: C.SubjectsReader | null = null;
  isGovernment: C.GovernmentReader | null = null;
  looker: C.LimitedLooker | null = null;
  readonly markable = new Map<string, C.MarkableReader>();
  constructor(given: C.WatchesStart) {
    this.given = given;
  }
  static of(handle: C.Watches | State): State {
    if (!(handle instanceof State)) throw new TypeError("watches: the handle was not made by startWatches");
    return handle;
  }

  instant(): Instant {
    return instantAt(this.given.clock.now(), "millisecond");
  }
  /** Today, in the zone the team's days are read in, and the instant it ends. */
  today(): { readonly day: string; readonly ends: Instant } {
    const zone = this.given.zone() ?? "UTC";
    const now = instantAt(this.given.clock.now(), "second");
    const day = localDay(now, zone);
    const range = typeof day === "string" ? dayRange(day, day, zone, now) : day;
    if (typeof day !== "string" || "refused" in range) throw new TypeError("watches: the team's zone gives no day");
    return { day, ends: instantAt(Date.parse(range.end), "millisecond") };
  }
  /** The day an instant falls on, in that zone. */
  dayOf(at: Instant): string {
    const day = localDay(instantAt(Date.parse(at), "second"), this.given.zone() ?? "UTC");
    if (typeof day !== "string") throw new TypeError("watches: the team's zone gives no day");
    return day;
  }
  /** How unattended fetching stands, which every page says. */
  paused(): PauseNow {
    const pause = fetchingPause(this.given.acts);
    return pause.ok ? pause.value : pause.code;
  }
  /** Rows a read answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return must(read(this.given.store, statement), "a statement");
  }
  /** Runs the work as one transaction, attributed to the caller; a refusal it returns undoes it. */
  transact<R extends Outcome<unknown, string, object>>(ctx: CallContext | null, work: (tx: Transaction) => R): R {
    return transact(this.given.store, { producedBy: PRODUCED_BY, actor: ctx?.caller ?? ITSELF }, work) as R;
  }
  /** Text that nobody can guess, for an id or a claim. */
  drawn(): string {
    const bytes = new Uint8Array(32);
    this.given.randomness.fill(bytes);
    return sha256(bytes);
  }
  /** The secret positions are sealed under, drawn where none is held: at the first start, and in a copy put back. */
  secret(): string {
    const [row] = this.rows(sql`SELECT value FROM ${KEPT} WHERE name = 'secret'`);
    if (row !== undefined) return String(row.value);
    const made = this.drawn();
    this.transact(null, (tx) => {
      runIn(tx, sql`INSERT INTO ${KEPT} (name, value) VALUES ('secret', ${made})`);
      return accept(true);
    });
    return made;
  }
}

/** Runs a statement in a transaction. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => must(run(tx, statement), "a statement");
export const textOrNull = (value: unknown): string | null =>
  value === null || value === undefined ? null : String(value);

// ---- who may do what ----

/** Why a call is no member's act: ops admit the class, and the package judges the session. */
export const sessionRefused = (ctx: CallContext): "not_a_session" | null =>
  ctx.class !== "interface" || ctx.session === null || ctx.away ? "not_a_session" : null;
export const contributeRefused = (state: State, ctx: CallContext): "not_a_session" | "capability_missing" | null =>
  sessionRefused(ctx) ?? (state.given.contribute(ctx) ? null : "capability_missing");
/** Whether the caller takes part in a project. An act asks for the position, never for the sight. */
// canon:9vkpjy — Every act on a project checks the actor's own position
export function hasJoined(state: State, ctx: CallContext, project: Id<string> | null): boolean {
  if (project === null) return true;
  const position = state.given.position(ctx, project);
  return position === "joined" || position === "owner";
}

// ---- positions of a page ----

/** An opaque position: the order of the last thing answered, sealed, so that it tells no count of what was passed over. */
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
): Outcome<number, "position_malformed"> {
  if (position === null) return accept(start);
  if (!/^[0-9a-f]{28}$/.test(position)) return refuse("position_malformed");
  const n = crossed(state.secret(), position.slice(0, 16), Number.parseInt(position.slice(16), 16));
  return positionAt(state, list, n) === position ? accept(n) : refuse("position_malformed");
}
/** The first of the rows that are wanted, as many as asked for at most; it judges no more of them than it must. */
export function firstOf<T>(rows: readonly T[], most: number, isWanted: (row: T) => boolean): readonly T[] {
  const found: T[] = [];
  for (const row of rows) {
    if (found.length === most) break;
    if (isWanted(row)) found.push(row);
  }
  return found;
}
/** A page of what the call may see, given newest first and passing nothing over in silence but what it may not. */
export function pageOf<T extends { readonly n: number }, S>(
  state: State,
  list: string,
  found: readonly T[],
  limit: number,
  shown: (one: T) => S,
): { readonly items: readonly S[]; readonly next: string | null; readonly paused: PauseNow } {
  const page = found.slice(0, limit);
  const last = page.at(-1);
  const next = found.length > limit && last !== undefined ? positionAt(state, list, last.n) : null;
  return { items: page.map(shown), next, paused: state.paused() };
}
