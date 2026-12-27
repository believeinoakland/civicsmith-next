// The state, which both handles are: what the composition root gave, and the slots filled at startup. It holds nothing
// read from storage, so nothing outlives a request.
//
// What goes through states here, and the rows that say which it is in. What moves a text or a page on is said by the two
// tables at the head of the contract's landing; no row holds a state's name.
//
//   a document's text       its rows
//   nothing                 no text of its is told (`told`): none is there, or none begun since its bytes were sound
//   landing                 the one told is in the `waiting` tables
//   landing, one beside     another there, not told, is the landing's (`LANDING.body`)
//   read                    the one told is in the `held` tables, and its account has no `why`
//   read, one beside        one in the `waiting` tables is the landing's
//   read, pages again       the landing's text is the one held; it is of the landing's reading from the first words on
//   refused                 the one told is in the `held` tables, without a unit, and its account has its `why`
//   cleared up              a text neither told nor the landing's is nobody's: `ending.ts` takes it away
//
//   a page of a text        its rows
//   not come to             no row in `PAGE`
//   half landed             `PAGE.half` is 1, and its account is of what landed
//   read, or in part        its account has no `unread`; `missing.ts` says what it lacks beside
//   unread                  its account has one
//   stated unread, waiting   no row in `PAGE`; `SAYS` keeps it as `stated` until the reading of some pages that
//                           states it gives its first word, and it is `unread` from then on
//
//   a landing               its row
//   begun                   `piece` and `given` are 0
//   between two pieces      `given` is 0
//   in a piece              `given` counts the units of `piece` that landed
//   over                    none; or one that no longer holds (`landingOf`)
//
//   a reading's account     its row in `READING`
//   landing                 `n` is `null`
//   current                 it is the reading of the text told, and has an `n`
//   of pages, no word yet   it is the landing's, among those of the held, and its `n` is `null`
//   past, or an attempt     any other with an `n`; an attempt has its `why`, as has one refused whole
//
//   a picture beside a text its rows
//   unread                  no unit in the text at its place whose `kind` is `picture-words`
//   read                    one, and `UNIT.try` names the request that gave its words
//   tried since             a later row in `PICTURE_TRY` for the place
//
// Which place answers each fact, and no other:
//
//   which text is told, and whether it may be given       `State.told`
//   whether a call may be given it, or land in it         `outOfUse` (`gate.ts`)
//   what of it is kept from a call that is no member's    `keptFor` (`asking.ts`)
//   what an expunged document was tied to                `GONE_LINE`, read by `Line` alone
//   which documents may hold another's text, or a file's  `Line` (`line.ts`)
//   whether a landing goes on                             `landingOf` (`gate.ts`)
//   whether a document is a register's file               `State.isRegisterFile`
//   why no text can be given, sight and use apart         `textKnown` (`cited.ts`)
//   whether more of a text is to land                     `isLanding` (`reading.ts`)
//   the file a reading was made of                        `READING.capture`
//   what text is missing, and so how whole a text is,
//   or a place in it, and what is beside it               `missing.ts`
//   whether a machine read a page's words                 `machineRead` (`held.ts`), from the chain
//   how a landing would end                               `judgeEnd` (`ending.ts`), for `bodyText` and `endBody` alike
//   which pages two texts differ on                       `pagesDiffer` (`ending.ts`)
//   what a text is compared by with another              `toCompare` (`held.ts`)
//   what a page was before it was read again in place     `PAGE_PAST`, of the reading before
//   which pictures stand beside a text, and where         `picturesBeside` (`picture-places.ts`)
//   whether a place lies in its document                  `outsideOf` (`cited.ts`)
//   which words stand at a place                          `partsAt` (`passages.ts`)
//   the order of a document's readings                    `READING.n`
//   the numbers given                                     `NUMBERED` and `COUNT`

import { documentFacts } from "@civicsmith/intake-capture";
import { soundSince } from "@civicsmith/intake-file-safety";
import { type Id, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import {
  type Actor,
  type ExpungeGround,
  expunge,
  type HoldAnswer,
  joinTransaction,
  type Row,
  read,
  run,
  type Statement,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { BODY, COUNT, READING, type Side } from "./tables.ts";
import { must } from "./values.ts";

/** One text of a document, as its row says (`BODY`), with the file its reading was made of. */
export type Body = {
  readonly side: Side;
  readonly body: number;
  readonly document: Id<string>;
  readonly told: boolean;
  readonly reading: C.ReadingId;
  readonly capture: C.BodyBegun["capture"];
  readonly begun: Instant;
  readonly title: string | null;
  readonly pages: number | null;
  readonly read: number;
  readonly reach: number;
};

const bodyOf = (side: Side, row: Row): Body => ({ ...row, side, told: row.told === 1 }) as unknown as Body;

export class State {
  readonly given: C.TextStart;
  index: C.TextIndex | null = null;
  listener: C.ReadingListener | null = null;
  registers: C.RegisterFiles | null = null;
  read: C.FilesRead | null = null;
  kept: C.KeptTexts | null = null;
  constructor(given: C.TextStart) {
    this.given = given;
  }
  static of(handle: C.TextKeeping | State): State {
    if (!(handle instanceof State)) throw new TypeError("text: the handle was not made by startText");
    return handle;
  }

  instant(): Instant {
    return instantAt(this.given.clock.now(), "millisecond");
  }
  /** Rows a read answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return must(read(this.given.store, statement), "a statement");
  }
  isHeld(document: Id<string>): boolean {
    return documentFacts(this.given.capturing, [document])[0] !== null;
  }
  isRegisterFile(document: Id<string>): boolean {
    return this.registers?.(document) ?? false;
  }
  /** Whether what was read since an instant may be of other bytes than the document's own. */
  isUnsound(document: Id<string>, begun: Instant): boolean {
    const since = soundSince(this.given.safety, document, null);
    return since !== null && Date.parse(begun) < Date.parse(since);
  }

  bodiesOf(document: Id<string>): readonly Body[] {
    return (["held", "waiting"] as const).flatMap((side) =>
      this.rows(
        sql`SELECT b.*, r.capture FROM ${BODY[side]} b JOIN ${READING[side]} r ON r.reading = b.reading WHERE b.document = ${document} ORDER BY b.body`,
      ).map((row) => bodyOf(side, row)),
    );
  }
  /** The document's text that may be given, where any may: the one held, or what has landed of a first one. */
  told(document: Id<string>): Body | null {
    if (this.isRegisterFile(document)) return null;
    const told = this.bodiesOf(document).filter((one) => one.told && !this.isUnsound(document, one.begun));
    return told[0] ?? null;
  }
}

/** The hold on landing: the same state, under a handle of its own, which nobody makes of the other. */
export class LandingHold {
  readonly state: State;
  constructor(state: State) {
    this.state = state;
  }
  static of(hold: C.TextLanding | LandingHold): State {
    if (!(hold instanceof LandingHold)) throw new TypeError("text: the hold was not made by startText");
    return hold.state;
  }
}

/** One call's writing: in the caller's transaction, by this package's own handle. */
export class Writing {
  readonly state: State;
  /** The caller's own transaction, which the index and the listener are given. */
  readonly theirs: Transaction;
  readonly document: Id<string>;
  readonly at: Instant;
  private readonly tx: Transaction;
  constructor(state: State, tx: Transaction, document: Id<string>) {
    this.state = state;
    this.theirs = tx;
    this.document = document;
    this.at = state.instant();
    this.tx = joinTransaction(tx, state.given.store);
  }
  run(statement: Statement): readonly Row[] {
    return must(run(this.tx, statement), "a statement");
  }
  /** Removes a table's rows of a document for good, leaving a tombstone. */
  expunge(table: TableDeclaration, key: Row, ...act: [ExpungeGround, Actor, HoldAnswer]): ReturnType<typeof expunge> {
    return expunge(this.tx, table, key, ...act);
  }
  get index(): C.TextIndex {
    if (this.state.index === null) throw new Error("text: no text index is registered");
    return this.state.index;
  }
  get listener(): C.ReadingListener {
    if (this.state.listener === null) throw new Error("text: no reading listener is registered");
    return this.state.listener;
  }
  /** The next number of a count, never given again. */
  next(name: "body" | "ended"): number {
    const [row] = this.run(
      sql`INSERT INTO ${COUNT} (name, last) VALUES (${name}, 1) ON CONFLICT (name) DO UPDATE SET last = last + 1 RETURNING last`,
    );
    return Number(row?.last);
  }
}
