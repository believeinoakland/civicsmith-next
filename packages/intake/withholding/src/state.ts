// The state, which the handle is: what the composition root gave, and the slots filled at startup. It holds nothing read
// from storage, so nothing outlives a request.
//
// What goes through states, each with one table of them; the code follows these.
//
// 1. What is kept beside a removal (`remains.ts`): its row of `REMAINS`, and its rows of `HELD`, or of `HELD_CONFIDED`
//    where it was removed as confidential. The removal itself, in `REMOVED`, has no states, and nothing changes it.
//      none               -> kept       a document is expunged (`remove`) whose bytes another document or a waiting copy
//                                       holds, or of which a file waits outside the record; or a passage goes, on any
//                                       ground but the confidential, from one whose bytes another document holds
//      kept               -> kept       one that held them is expunged or purged, and its rows go; or a waiting copy is
//                                       approved, and its row names the document it became (`copyFiled`)
//      kept               -> kept       a passage goes from one that held them, whose file gives way: its rows go, and
//                                       provenance names it no more
//      kept               -> none       `withholding-clear` finds that nothing named there holds them, and no file waits
//      kept               -> partly     the team's copy is put back: `REMAINS` and `HELD_CONFIDED` stayed behind
//      partly             -> none       as from kept
//      any                -> none       the removed document is purged: what is left goes at the next round
//
// 2. A redaction, in `REDACTION.state`.
//      none               -> waiting    `redactDocument`; its file is named as a waiting copy of the original
//      waiting            -> approved   `approveRedaction`; the copy is filed as a document, `APPROVAL` names it, and the
//                                       name of the waiting copy is let go
//      approved           -> gone       the document it became is expunged, with `APPROVAL`; what was removed, why and by
//                                       whom stays with the original, less what says what the copy held, and is told no
//                                       more; one it became that was purged has no `APPROVAL`, and is told no more either
//      any                -> none       the original is expunged; a waiting copy's file is let go, and the `APPROVAL` of a
//                                       copy that is a document stays with that
//      waiting            -> none       a passage goes from the original, which stays (`removePassage`): the file is let go;
//                                       one approved or gone stays as it is
//
// 3. A flagged place, in `CANDIDATE.state`.
//      none               -> open       `flagForRedaction`: none at a place that stands open by a member or this caller,
//                                       nor, by a machine, at one that a member took, or passed over for that kind
//      open               -> taken      `redactDocument` removes that very place
//      passed             -> taken      the same
//      open               -> passed     `passOverCandidates`, of each kind that the member was shown at that place, where
//                                       they are told of the flag
//      none               -> looked_at  the same, of a place told alone, once for each kind of the flags there that are kept
//                                       from the member: it says that they looked, to them alone, and stops nobody
//      any                -> the same   a machine's reason goes (`forgetFlagWords`), and the place stays
//      any                -> none       the document is expunged, or a passage goes from it
//
// 4. A member's last try to have a copy made here, in `COPY_REFUSED`.
//      any                -> none       a try to have a copy made here begins, whatever becomes of it; a copy so asked for is
//                                       made; the document is expunged; or a passage goes from it
//      any                -> refused    the redactor refuses; it takes the place of an earlier one
//
// 5. The round of `withholding-clear` (`clearing.ts`), in `KEPT`. It is due while a removal is `kept` or `partly`.
//      resting            -> claimed    a day after `looked`, or at once where nothing was looked at yet; `until` is written
//      claimed            -> claimed    `until` is past, so the run was cut off: another takes it up, from `reached`
//      claimed            -> resting    every removal was looked at: `looked` is written, `reached` and `until` go
//      claimed            -> under way  a run's share was looked at: `reached` is written and `until` goes
//      under way          -> claimed    at the next firing
//
// 6. A passage of an expunged document in a letter that was sent, which stays, in `PASSAGE` (`passages.ts`).
//      none               -> gone       `removePassage`: the file of the letter gives way to a copy
//      gone               -> gone       it is asked for again: nothing changes, and the day stays
//      gone               -> gone       more of the same document goes (`again`), where the words aren't the copy's: one row
//                                       more, and each place keeps its own day
//      gone               -> none       the letter is expunged or purged
//
// 7. A letter's file, and what is kept of one that went. The first is known on by its digest, in `intake/capture`, the
//    register, its receipts and the head of each copy, until the letter goes; a copy, in `COPY_WENT` (`remains.ts`).
//      as it came         -> a copy     a passage goes: the digest and the size of what came stay
//      a copy             -> covered    nothing was sent after all (`forgetAsItCame`): the copy is made anew without the digest,
//                                       of which `intake/capture` keeps a mark alone; noted as below while something holds it
//      covered            -> covered    another goes: a mark stays a mark, also once a sending is recorded anew
//      a copy             -> a copy     another goes, and nothing else holds the copy that gives way: nothing of it stays
//      a copy             -> a copy     another goes, and something else holds it: noted
//      noted              -> none       `withholding-clear` finds that nothing holds it; or the letter is expunged or purged,
//                                       or a team's copy is put back
//      any                -> none       the letter is expunged: the digest it came by goes too
//
// Which one place answers each fact:
//   what was removed, on what ground, by whom and when, and its place in the feeds   `REMOVED`, by `gone.ts`
//   why it was removed                                                              the record's own word of the deletion
//   whether a call could see a removed document, and what such a call is told          `expungedSeen`, `wholeExpunging` of `kernel/record`
//   which documents hold a removed one's bytes yet                                   `holdersYet` (`remains.ts`)
//   which of them are homes of the bytes                                             `removalHolders` of `kernel/provenance`
//   which documents name a file now                                                  `namingOf` of `intake/captured-files`
//   whether a file waits outside the record                                          `waitsOutside` of `intake/captured-files`
//   which places in public carried a removed document                                `PUBLISHED_IN`
//   whom a document is limited to, and who holds it                                  `holdingOf` of `intake/capture`
//   whether a document may be opened, and whom to ask                                `mayOpen` (`confiding.ts`)
//   which files an archive holds, and so what goes with it                           `filesInArchive` of `intake/gathering`
//   what a document was cut or made from, and what from it                           `arrivalsOf`, `madeFrom` of `intake/capture`
//   which redaction made which copy, whether it is approved, and what it became      `REDACTION`, `APPROVAL`
//   whether a document is a letter that the team sent                                the reader of `registerSentLetters`
//   how a document came whose file gave way, and what it holds                       `cameAs`, `capturesOf` of `intake/capture`
//   of which files that went from it nobody was told                                `untoldOf` (`remains.ts`)
//   when a file gave way, and by which act                                          `originalsOf` of `kernel/record`
//   when a passage of which document was taken out of another                       `PASSAGE`
//   what a redacted copy says of itself                                              `documentsSeen` of `intake/capture`
//   whether a waiting copy is in use                                                 `whyOutOfUse` of `intake/captured-files`
//   at which address an arrival came                                                 `addressOf` (`cutting.ts`)
//   whether the call sees a document                                                 the record (`isSeen`)
import { addressSaid, documentFacts } from "@civicsmith/intake-capture";
import { type Id, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import {
  type Actor,
  type PackageName,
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
import { KEPT, NUMBERED } from "./tables.ts";
import { must } from "./values.ts";

/** Who a write is attributed to that no call makes. */
const ITSELF = must(parseActor("withholding"), "the package's own name as an actor");

export class State {
  readonly given: C.WithholdingStart;
  readonly forgetters = new Map<PackageName, C.DocumentForgetter>();
  readonly resting = new Map<PackageName, C.RestingReader>();
  published: C.PublishedReader | null = null;
  sentLetters: C.SentLetterReader | null = null;
  places: C.PlaceJudge | null = null;
  constructor(given: C.WithholdingStart) {
    this.given = given;
  }
  static of(handle: C.WithholdingActs | State): State {
    if (!(handle instanceof State)) throw new TypeError("withholding: the handle was not made by startWithholding");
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
    return this.transactAs(ctx?.caller ?? ITSELF, work);
  }
  /** The same, attributed to the member whose act it follows. */
  transactAs<R extends Outcome<unknown, string, object>>(actor: Actor, work: (tx: Transaction) => R): R {
    return transact(this.given.store, { producedBy: PRODUCED_BY, actor }, work) as R;
  }
  kept(name: string): string | null {
    const [row] = this.rows(sql`SELECT value FROM ${KEPT} WHERE name = ${name}`);
    return row === undefined ? null : String(row.value);
  }
}

/** Runs a statement in a transaction. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => must(run(tx, statement), "a statement");
/** Keeps a value under a name, or with `null` drops it. */
export const keep = (tx: Transaction, name: string, value: string | number | null): void =>
  void runIn(
    tx,
    value === null
      ? sql`DELETE FROM ${KEPT} WHERE name = ${name}`
      : sql`INSERT INTO ${KEPT} (name, value) VALUES (${name}, ${String(value)}) ON CONFLICT (name) DO UPDATE SET value = excluded.value`,
  );
/** The next number for the rows of a table that numbers them, which no other row is ever given. */
export function nextNumber(tx: Transaction, name: string): number {
  runIn(
    tx,
    sql`INSERT INTO ${NUMBERED} (name, last) VALUES (${name}, 1) ON CONFLICT (name) DO UPDATE SET last = last + 1`,
  );
  return Number(runIn(tx, sql`SELECT last FROM ${NUMBERED} WHERE name = ${name}`)[0]?.last);
}

// ---- who may do what, and see what ----

/** Whether a member is there in their own session, as ops, which admit the class, don't judge. */
export const isSession = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null && !ctx.away;
/** Why a call may not make an act that a member who holds contribute makes. */
export function actRefused(state: State, ctx: CallContext): "not_a_session" | "capability_missing" | null {
  if (!isSession(ctx)) return "not_a_session";
  return state.given.contribute(ctx) ? null : "capability_missing";
}

type Facts = ReturnType<typeof documentFacts>[number];
const FACTS_MAX = 200;
/** What capture tells of any number of documents, with no sight applied. */
export function factsOf(state: State, documents: readonly string[]): readonly Facts[] {
  const found: Facts[] = [];
  for (let at = 0; at < documents.length; at += FACTS_MAX)
    found.push(...documentFacts(state.given.capturing, documents.slice(at, at + FACTS_MAX) as Id<string>[]));
  return found;
}
/** Whether the call sees a document. Asked of the record at every read, and never kept. */
export const isSeen = (state: State, ctx: CallContext, document: string): boolean =>
  factsOf(state, [document])[0] !== null && heldAndVisible(state.given.record, ctx, document as Id<string>).ok;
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
