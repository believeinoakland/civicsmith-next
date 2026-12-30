// The state, which the handle is: what the composition root gave, and the slots filled at startup. It holds nothing read
// from storage, so nothing outlives a request.
//
// What goes through states, each with one table of them; the code follows these.
//
// 1. Whether a document is set aside (`aside.ts`). A document whose latest `ASIDE_ACT` is `set_aside` is; any other is
//    not. Only one at `collected` moves, so one that is released was never left aside.
//      not aside -> aside      `setAsideDocuments`
//      aside     -> not aside  `restoreDocuments`
//      any       -> gone       the document is expunged (`forgetReviewed`)
//
// 2. A suggestion (`suggesting.ts`), in `SUGGESTION.state`.
//      none               -> standing   `suggestHeldCapture`, where the run has none standing for the pair, and something
//                                       is named that none of the pair that ended was made for, or none has ended
//      standing           -> taken      `answerSuggestion`; one more is counted as `taken` in `ANSWERED`
//      standing           -> dismissed  `answerSuggestion`; one more is counted as `dismissed`
//      dismissed          -> taken      `answerSuggestion`, with those of the pair dismissed that name nothing more; one
//                                       more is counted as `taken`, and one fewer as `dismissed` for each act that
//                                       dismissed them, once nothing it ended is dismissed still; who dismissed each
//                                       stays kept
//      standing           -> the same   another of the pair is answered, and nothing this one names is new beside
//                                       that and those that ended before; not counted
//      any                -> gone       the document is expunged; what was counted stays
//    A run is answered the one it has standing for the pair, and never another run's, by `run`. Otherwise, with nothing
//    new named, the latest that ended governs, by `ended`, whoever made it: a taken one is answered, as taken up; a
//    dismissed one refuses. Of several standing for a pair, one that names nothing an earlier one doesn't is left out of
//    the list.
//
// 3. What is made of a document (`making.ts`, `derive.ts`), in `MAKING.state`. The feed `documentsDue` of
//    `intake/capture` says what is due; reading it only moves rows to `due`, in the transaction that keeps its position.
//      none, or any       -> due        the feed names the document, or its address was cut back, or the store lost its
//                                       copy (`dueAnew`); `tries` goes back to 0
//      due                -> claimed    a run takes it up until `until`; `tries` + 1
//      claimed            -> claimed    `until` is past, so its run was cut off: another takes it up; `tries` + 1
//      claimed            -> made       everything of it is written, and this last; `tries` 0
//      claimed            -> withheld   it is out of use, or held no more; nothing is tried until it is due again
//      claimed            -> unmade     it can't be made, and `why`: `page_over_bound`, or `page_unreadable`, the latter
//                                       too where three claims in a row were cut off
//      claimed            -> due        the files didn't answer, or the page isn't read for its parts yet: from `until`,
//                                       `tries` 0, since this claim was not cut off
//      any                -> gone       the document is expunged
//    A claim whose document falls due meanwhile is `due` again, and what it then finishes is not marked `made`. What a
//    reader is told rests not on the state but on `made_of` (`standsMade`): a page's copy and links hold as long as they
//    are made of the parts that are held now, so a second sighting takes nothing away, and makes nothing anew.
//
// 4. A derived file (`files.ts`), by `DERIVED_FILE` and `COMPANION`.
//      none               -> noted      its row is written, before the file is put in the store
//      noted              -> named      a `COMPANION` names its digest
//      named              -> noted      no `COMPANION` names it any more: made anew, cut back, or its page expunged
//      noted              -> removing   at the consumer's next run, once no claim that could be putting it stands
//      removing           -> none       the file is out of the store
//      removing           -> removing   the store didn't answer, or the run was cut off: another takes it up from `until`
//      removing           -> noted      the same bytes are made again after `until`; before it, whoever makes them waits
//
// 5. The folder a document came from (`folders.ts`), in `FOLDER.state`.
//      none               -> to_read    the document is made, and the system fetched it unsigned
//      to_read, partly    -> claimed    a run reads it until `until`; `tries` + 1
//      claimed            -> claimed    `until` is past, so its run was cut off
//      claimed            -> read       the archives' index was read whole, and is never read again
//      claimed            -> partly     it was read in part, or can't be asked now: read on from `until`, twice as long
//                                       after each try
//      claimed            -> refused    no act in force lets it be read
//      refused            -> to_read    the document is due again, so another act may have met it
//      any                -> gone       the document is expunged, or its address cut back (`cutReviewed`)
//
// 6. What is to be judged anew (`judging.ts`), in `TO_JUDGE`: a page's links, or those that lead to an address. A row
//    stands from when it falls due until its last is judged; a step judges some, and moves it on in the same
//    transaction.
//
// 7. A match of a document in hand with a posted copy (`matches.ts`), by its edge `matches_posted` in the record.
//      none, or severed   -> confirmed  `corroborateCopy`; one more `matched` in `MATCH_ACT`
//      confirmed          -> the same   `corroborateCopy` again: nothing is written
//      confirmed          -> severed    `withdrawMatch`; one more `withdrawn` in `MATCH_ACT`
//      any                -> gone       the document in hand is expunged, and its acts with it
//      any                -> untold     the posted copy is expunged: the edge and the acts stay with the document in
//                                       hand, and name what nobody sees
//    The edge alone says whether a match stands, and `MATCH_ACT` alone who recorded or withdrew it, when and why. Both
//    are written in one transaction, so the acts of a pair take turns, and a recording that no withdrawal follows stands.
//
// A verdict on a link has no states: each is added, and the latest that the call may see governs. One stays with its page
// whatever becomes of what it rests on; one that names a document expunged since, or names none any more, nobody sees.
//
// Nor has a reason for which a document was brought in: each is added, and the latest given governs. Whether one is asked
// for is no state either, but is worked out as it is read, for the call that asks.
//
// Which one place answers each fact:
//   whether a document is set aside, by whom and why                    `asideOf` (`aside.ts`)
//   which document one repeats, and what repeats it                     `Repeats` (`repeats.ts`), from `DIGEST`
//   which documents are newer at an address, and an address's versions  `versions.ts`, from `addressServings`
//   the whole view of a document                                        `heldSeen` (`seen.ts`)
//   whether a page's copy and links are made, or why not                `standsMade` (`making.ts`)
//   which document is held for a link                                   `targetOf` (`judging.ts`), over `addressServings`
//   what verdicts a link has                                            `verdictsOf` (`judging.ts`)
//   whether a page's edge may name a document                           `mayName` (`judging.ts`)
//   whether a link is the site's furniture                              `PageFurniture` (`furniture.ts`)
//   where a page's references lead from                                 `placing.ts`
//   how whole a page is                                                 `wholenessOf` of `intake/gathering`
//   what stands in the way of a release, and what a reviewer was shown  `reviewed` (`releasing.ts`)
//   whether a question or a project may be seen as a purpose            `documentsBrought` of `intake/capture`
//   a document's origin system                                          `originOf` (`origins.ts`)
//   for which reason a document was brought in, by whom and when        `reasonsOf` (`brought.ts`), from `BROUGHT_IN`
//   whether how it came in is its reason                                `reasonOfComing` (`brought.ts`), from its receipts
//   which documents hold its data in a later or more final state        the slot `registerLaterHeld`
//   whether one of those was held as it came in, and whether anybody    `wasHeldBefore` and `isMadeHere` (`brought.ts`),
//   brought it in at all                                                from what capture tells of each
//   which copies a member matched, and whether a match stands           `matchesOf` (`matches.ts`), from the record
//   who recorded or withdrew a match, when and why                      `recordingsOf` (`matches.ts`), from `MATCH_ACT`
//   when one came in, its state, its limits                             `documentFacts` of `intake/capture`
//   whether the call sees one                                           the record (`isSeen`)
import { addressSaid, documentFacts, type PositionMalformed, WORDS_MAX } from "@civicsmith/intake-capture";
import { type Id, type Instant, instantAt, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type EdgeKind, heldAndVisible } from "@civicsmith/kernel-record";
import {
  append,
  joinTransaction,
  parseActor,
  type Row,
  read,
  run,
  type Statement,
  sql,
  type TableDeclaration,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { PRODUCED_BY } from "./declare.ts";
import { KEPT } from "./tables.ts";
import { accept, isWords, must, refuse } from "./values.ts";

/** Who a write is attributed to that no call makes. */
const ITSELF = must(parseActor("review"), "the package's own name as an actor");

export class State {
  readonly given: C.ReviewStart;
  /** The edge from a document in hand to the posted copy a member matched it with. */
  readonly matches: EdgeKind;
  contested: C.ContestedReader | null = null;
  watched: C.WatchedReader | null = null;
  laterHeld: C.LaterHeldReader | null = null;
  constructor(given: C.ReviewStart, matches: EdgeKind) {
    this.given = given;
    this.matches = matches;
  }
  static of(handle: C.Reviewing | State): State {
    if (!(handle instanceof State)) throw new TypeError("review: the handle was not made by startReview");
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
  /** The transaction of another package, joined with this one's handle: only so are this package's tables reached. */
  join(open: Transaction): Transaction {
    return joinTransaction(open, this.given.store);
  }
  kept(name: string): string | null {
    const [row] = this.rows(sql`SELECT value FROM ${KEPT} WHERE name = ${name}`);
    return row === undefined ? null : String(row.value);
  }
  /** The secret that positions and what a reviewer saw are sealed under, drawn at the start (`startReview`). */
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
/** The number of a document's next row in a table. */
function nextOf(tx: Transaction, table: TableDeclaration, document: string): number {
  const [last] = runIn(tx, sql`SELECT max(n) AS n FROM ${table} WHERE document = ${document}`);
  return Number(last?.n ?? 0) + 1;
}
/** Adds a row to a table of what is only added to, as the next of its document. */
export function add(tx: Transaction, table: TableDeclaration, document: string, row: Row): number {
  const n = nextOf(tx, table, document);
  must(append(tx, table, { document, n, ...row }), `a row of ${table.name}`);
  return n;
}
/** Many values bound as one, to be read in a statement by `json_each`. */
export const among = (values: readonly string[]): string => JSON.stringify(values);

// ---- who may do what, and see what ----

/** Whether a member is there in their own session, as ops, which admit the class, don't judge. */
export const isSession = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null && !ctx.away;
/** Why a call may not make an act that adds to the record. */
export function actRefused(state: State, ctx: CallContext): "not_a_session" | "capability_missing" | null {
  if (!isSession(ctx)) return "not_a_session";
  return state.given.contribute(ctx) ? null : "capability_missing";
}
/** Whether the call sees a document. Asked of the record at every read, and never kept. */
export const isSeen = (state: State, ctx: CallContext, document: string): boolean =>
  factsOf(state, [document])[0] !== null && heldAndVisible(state.given.record, ctx, document as Id<string>).ok;

export type Facts = ReturnType<typeof documentFacts>[number];
const FACTS_MAX = 200;
/** What capture tells of any number of documents, with no sight applied. */
export function factsOf(state: State, documents: readonly string[]): readonly Facts[] {
  const found: Facts[] = [];
  for (let at = 0; at < documents.length; at += FACTS_MAX)
    found.push(...documentFacts(state.given.capturing, documents.slice(at, at + FACTS_MAX) as Id<string>[]));
  return found;
}
/** Whether everybody who sees a document limited as the second is also sees one limited as the first. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const isWithin = (limits: readonly string[] | null, of: readonly string[] | null): boolean =>
  limits === null || (of !== null && of.every((project) => limits.includes(project)));

// ---- positions of a page ----

const crossed = (secret: string, mark: string, bytes: Uint8Array): Uint8Array => {
  let block = "";
  return bytes.map((byte, at) => {
    if ((at & 31) === 0) block = sha256(`${secret}\n${mark}\n${at >> 5}`);
    return byte ^ Number.parseInt(block.slice((at & 31) * 2, (at & 31) * 2 + 2), 16);
  });
};
const markOf = (secret: string, list: string, plain: string): string =>
  sha256(`${secret}\n${list}\n${plain}`).slice(0, 16);
/** An opaque position in one list: what the list goes on from, sealed, so that it tells nothing of what was passed
 *  over and is good for that list alone. What it goes on from is ids, instants and positions, all in ASCII. */
export function positionAt(state: State, list: string, plain: string): string {
  const secret = state.secret();
  const mark = markOf(secret, list, plain);
  const sealed = crossed(
    secret,
    mark,
    Uint8Array.from(plain, (letter) => letter.charCodeAt(0)),
  );
  return mark + [...sealed].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}
/** What a list goes on from, `null` for its start. */
export function positionRead(
  state: State,
  list: string,
  position: string | null,
): Outcome<string | null, PositionMalformed> {
  if (position === null) return accept(null);
  if (!/^[0-9a-f]{16}(?:[0-9a-f]{2})*$/.test(position)) return refuse("position_malformed");
  const mark = position.slice(0, 16);
  const sealed = Uint8Array.from(position.slice(16).match(/../g) ?? [], (pair) => Number.parseInt(pair, 16));
  const plain = new TextDecoder().decode(crossed(state.secret(), mark, sealed));
  return markOf(state.secret(), list, plain) === mark ? accept(plain) : refuse("position_malformed");
}
/** Whether words given with a document are its own address, begin with one cut back, or are another's address
 *  (`addressSaid` of `intake/capture`). An address can be cut later where this package cuts the words of an act, so
 *  only an act whose words it never cuts asks for one; what may have been cut off is reached by no cut, so each asks for it. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const addressIn = (
  state: State,
  ctx: CallContext,
  document: string,
  words: string,
): ReturnType<typeof addressSaid> => addressSaid(state.given.captureHold, ctx, document as Id<string>, words);
/** Whether words can be kept with a document as the reason of an act on it that a later cut reaches: they say something,
 *  are not too long, and go on from no address of it that was cut back. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const mayBeSaid = (state: State, ctx: CallContext, document: string, words: string): boolean =>
  isWords(words, WORDS_MAX) && addressIn(state, ctx, document, words) !== "cut";
