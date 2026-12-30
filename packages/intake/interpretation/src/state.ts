// The state, which the handle and the hold are: what the composition root gave, and the slots filled at startup. It
// holds nothing read from storage, so nothing outlives a request.
//
// Which one place answers each fact:
//
//   what a document's reader found, whether it was given all of the text, its kind and version     FOUND, `found.ts`
//   whether anything of a document may be told in a call, and why not                              `textStands`, here
//   which reading is held, and what of its text is missing                                         `intake/text`
//   what a document is judged to be                                                                `intake/text`, as `judgeKind` had it
//   which words and keys find a name, read or stated                                               NAME_WORDS, `names.ts`
//   what is no part of a thing named: telephone numbers, streets                                   `contacts.ts`
//   how a part stands, whose turn it is, how often it was tried                                    PART_KIND
//   why a part is interpreted, and whether its dates were given for that reason                    PART_REASON
//   what was drawn from a part or a stated name, where it is held, and so whether a name resolved  DRAWN
//   which files an agenda's links lead to, for the parts that wait for one                         AGENDA_LINK
//   how the cells of a range stand                                                                 the file, each time
//   whether a proposal is open, who decided it, and how                                            PROPOSAL
//   what a name earns, and the cap of what is proposed                                             `gradeOf`, `capAt` of `proposed.ts`, each time
//   whether what is proposed or stated may be held                                                 `judgeProposed`, `judgeNames` of `proposed.ts`
//   whose request for work a proposal answers                                                      READING_ASK
//   what a member stated, how they took it up, and whether it was withdrawn                        STATED
//   what stood behind it as they did                                                               STATED, `stands`
//   whether its words still stand                                                                  `stillStands` of `stated.ts`, each time
//   which data of which documents is said to be of one measure and period                          DATA_SAID, `measured.ts`
//   how settled a document says its data is, and which state of the same data is the later         `states.ts`, each time
//   whom a subject's name stands for, and which of two documents is the later                      the slot `dimensions`
//   whether a stated name is still to be resolved                                                  STATED_OWED
//   whether a program is measured, and what reading a document serves                              the slot `above`
//
// What goes through states. What a document's reader found:
//
//   from      what happens                                                     to
//   nothing   a text is newly the one read (`landKind`)                        found, with its words
//   found     another text takes its place, or some of its pages are others    found, the new in place of the old, whole
//   found     a picture's words land; the document goes out of use             found, and not told while out of use
//   found     the bytes are altered, then sound again                          found, and never told (`textStands`)
//   found     its text is cleared (`voidKind`)                                 nothing
//   any       the document is expunged                                         nothing, a tombstone left
//   any       a team's copy is put back                                        as it was; its words are made again
//
// One kind of interpretation of a part (PART_KIND), as the table before `PART_ASK_ID` of the contract has it: `stands`
// is `waiting`, `done` or `not_done`; `tries` counts what that table counts, and goes back to none with each new
// `waiting`, but where it says that no try is counted; `taken_until` is the claim of the run at it, by which that run is
// known: what is written after that instant, under another claim, or of another reading than the one held, is not kept.
// Between them the parts of the code move a row so, and nobody else does:
//
//   opened, cited, asked for, accepted    `keepPart`, as the contract's table says; the turn is `asked`
//   the document is not in use or read    a consumer whose turn it was: it is `parked`, and wakes nobody
//   taken, its try counted                `taken` of the two consumers, before anything is waited for
//   done, not_done                        `Run.end`, in the commit that finds all it rests on as it was
//   the run finds something else held     `interpret`: free again, the try taken back
//   the run died, or a package refused    nobody: its claim runs out; at the third try `interpret` or `taken`: not_done
//   its dates were owed alone             it stays `done`: tried again as the claim runs out, and once a day after
//                                         three tries, or as somebody asks once more
//   the text is another, or was cleared   `landKind`, `voidKind`: done and not_done to waiting, the turn `again`; its
//                                         dates are owed anew to each reason; none is `parked`
//   a picture's words land                `followPicture`: likewise, of `agenda_files`, and of `no_text` at its place
//   a file at a link comes into use       the consumer `part-again`: likewise, of `agenda_files`
//   the document comes into use           the same: its kinds are `parked` no more
//
// The dates of a part that is `done` are owed to a request or a finding made since (PART_REASON, `dates_given`): a run
// gives them, and the part is `done` throughout.
//
// A proposal (PROPOSAL), and a stated reading (STATED). Nothing that becomes of the document's text moves either on:
//
//   from      what happens                                                     to
//   nothing   `proposeReading` holds it                                        open
//   open      `acceptReading`, with what it makes, in one commit               taken, for good
//   open      `declineReading`                                                 set_aside
//   set_aside `acceptReading`, as of one open; that it was set aside stays     taken, for good
//   open      either is refused; the document is read again, or out of use     as it was; not listed while it is out of
//    or set_aside                                                              use
//   nothing   `stateReading`, or `acceptReading` of anything but parts         stated, its names found and owed
//   stated    `withdrawStated`                                                 withdrawn, for good: found and owed no more,
//                                                                              and its data counted no more
//   any       the document is expunged                                         nothing, a tombstone left
//   any       a team's copy is put back                                        no proposal; a stated reading as it was, and
//                                                                              its names, where it wasn't withdrawn, owed
//
// Data is told of by a stated reading alone, and only while the document has all its words (`states.ts`).
//
// Neither is told while the document is out of use, nor, once its altered bytes are sound again, before it is read anew
// (`isTold`).
//
// The names of a stated reading (STATED_OWED), which `resolveStated` alone moves on once they are owed:
//
//   owed      the document is out of use or not read as their turn comes       owed, `parked` until one of the two changes
//   owed      a run takes them, its try counted                                owed, `taken_until` its claim's end
//   owed      the run dies, or `substrate/entities` refuses                    owed; tried again as the claim ends, and
//                                                                              after three tries once a day
//   owed      the document goes out of use meanwhile                           owed, the try taken back
//   owed      they were given to `substrate/entities`, in the commit that
//             keeps what each was resolved to                                  no row
//   owed      the same, but some stand at a place without words now            owed for those alone, `parked` until the
//                                                                              text, a picture's words or its use changes
import type { Extent } from "@civicsmith/found-passages";
import { type DocumentNotInUse, type DocumentUnknown, documentFacts, type Purpose } from "@civicsmith/intake-capture";
import { soundSince, useOf } from "@civicsmith/intake-file-safety";
import { type NoText, passageParts, type TextHeld, textsHeld } from "@civicsmith/intake-text";
import { type Id, type Instant, instantAt, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import {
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
import { PRODUCED_BY } from "./declare.ts";
import type { UnitGiven } from "./given.ts";
import { KEPT } from "./tables.ts";
import { accept, must, refuse } from "./values.ts";

/** Who a write is attributed to that no call makes. */
const ITSELF = must(parseActor("intake-interpretation"), "the package's own name as an actor");

export class State {
  readonly given: C.InterpretationStart;
  above: C.AboveInterpretation | null = null;
  purposeWords: C.PurposeWordsReader | null = null;
  dimensions: Parameters<typeof C.registerDimensions>[1] | null = null;
  /** The hold by which what a kind's reader finds is landed: another object than the handle, so that who has the one
   *  can't do what the other lets. */
  readonly landing: Landing;
  constructor(given: C.InterpretationStart) {
    this.given = given;
    this.landing = new Landing(this);
  }
  static of(handle: C.Interpreting | State): State {
    if (!(handle instanceof State))
      throw new TypeError("interpretation: the handle was not made by startInterpretation");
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
  /** The secret positions are sealed under, drawn where none is held: at the first page, and in a copy put back. */
  secret(): string {
    const held = this.kept("secret");
    if (held !== null) return held;
    const bytes = new Uint8Array(32);
    this.given.randomness.fill(bytes);
    const made = sha256(bytes);
    this.transact(null, (tx) => accept(keep(tx, "secret", made)));
    return made;
  }
  /** Joins another package's open transaction with this package's tables. */
  join(open: Transaction): Transaction {
    return joinTransaction(open, this.given.store);
  }
}

/** `KindLanding`: the state, for the functions that land. */
export class Landing {
  readonly state: State;
  constructor(state: State) {
    this.state = state;
  }
  static of(kinds: C.KindLanding | Landing): State {
    if (!(kinds instanceof Landing))
      throw new TypeError("interpretation: the hold was not made by startInterpretation");
    return kinds.state;
  }
}

/** Runs a statement in a transaction. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => must(run(tx, statement), "a statement");

export const keep = (tx: Transaction, name: string, value: string): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${KEPT} (name, value) VALUES (${name}, ${value}) ON CONFLICT (name) DO UPDATE SET value = excluded.value`,
  );

/** When a document entered the record, as names are ordered by it; one that is not held is a defect here. */
export function enteredAt(state: State, document: string): number {
  const [facts] = documentFacts(state.given.capturing, [document as Id<string>]);
  if (facts === null || facts === undefined) throw new TypeError("interpretation: the document is not held");
  return Date.parse(facts.entered);
}

/** Whether the call sees a document: held, and in its sight. */
export const seesDocument = (state: State, ctx: CallContext, document: string): boolean =>
  heldAndVisible(state.given.record, ctx, document as Id<string>).ok;

/** Whether the call sees all of what something is for: the question and the project both, each where there is one. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export const seesPurpose = (state: State, ctx: CallContext, { question, project }: Purpose): boolean =>
  (question === null || heldAndVisible(state.given.record, ctx, question).ok) &&
  (project === null ||
    ctx.sight.projects === "all" ||
    (ctx.sight.projects as readonly string[]).includes(project as string));

/** Whether what was drawn from a document at an instant may be told of it: not what was drawn before its bytes, found
 *  altered, were found to be those captured again, since it came from nobody knows which bytes. */
export function soundAt(state: State, document: string, drawn: string): boolean {
  const sound = soundSince(state.given.safety, document as Id<string>, null);
  return sound === null || Date.parse(drawn) > Date.parse(sound);
}

/** Whether something said of a document at an instant, a proposal or a stated reading, may be told in a call: not while
 *  the document is out of use; nor, where its bytes were altered and are sound again since, before it is read anew,
 *  since its words are quoted from nobody knows which bytes. */
export function isTold(state: State, ctx: CallContext, document: string, said: string): boolean {
  const text = textStands(state, ctx, document);
  if (text.ok) return true;
  return text.code !== "document_unknown" && text.code !== "document_not_in_use" && soundAt(state, document, said);
}

type TextRefused = DocumentUnknown | DocumentNotInUse | NoText;
/** What is held of a document's text for a call, or why this package tells nothing of the document: the one judge of
 *  it, asked anew at each call. A document whose first reading is still coming in has a text here (`landing`); whoever
 *  needs the whole of it looks at `stands`. */
export function textStands(
  state: State,
  ctx: CallContext,
  document: string,
): Outcome<TextHeld, TextRefused, { readonly items?: readonly Id<string>[]; readonly heldFor?: string }> {
  const [held] = textsHeld(state.given.text, ctx, [document as Id<string>]);
  if (held === null || held === undefined) return refuse("document_unknown");
  if (typeof held !== "string") return held.stands === "refused" ? refuse("text_not_read") : accept(held);
  if (held === "waiting") return refuse("text_waiting");
  if (held === "register_rows") return refuse("text_not_read");
  if (held === "no_capture") return refuse("nothing_captured");
  const use = useOf(state.given.safety, ctx, document as Id<string>, null);
  const items = [document as Id<string>];
  return use.ok && use.value.use === "held"
    ? refuse("document_not_in_use", { items, heldFor: use.value.why })
    : refuse("document_not_in_use", { items });
}

/** The units of the text held that stand at a place, in the document's order, the words of a picture beside the text at
 *  that picture's own place alone; `null` where the call may be told of none. They are walked at once, with nothing
 *  waited for between them, since the document may be read again meanwhile. */
export function unitsAt(state: State, ctx: CallContext, document: string, place: Extent): Iterable<UnitGiven> | null {
  const found = passageParts(state.given.text, ctx, document as Id<string>, place);
  // A place in an answer is an extent as JSON has it.
  return found.ok ? (found.value as Iterable<unknown> as Iterable<UnitGiven>) : null;
}
/** All of a document but the pictures beside its text. A place without a form that a person can read is none. */
export const WHOLE: Extent = Object.freeze({ kind: "document", ref: "the whole document" });
