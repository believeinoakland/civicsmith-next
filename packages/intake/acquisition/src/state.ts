// The state, which the handle is: what the composition root gave, and the slots filled after startup. It holds nothing
// read from storage, so nothing outlives a request.
//
// Which one place answers each fact, for the whole package:
//
//   whether a document is in use, and since when          `useOf` of `intake/file-safety`; `out` of a row of work only
//                                                         says that the row waits to be told
//   whether stored bytes are those captured               `judgeBytes` and `soundSince` of `intake/file-safety`
//   what is held of a text, and what of it is missing     `textsHeld`, `pagesStand` and the like of `intake/text`
//   whether a document is a register's file               `register_rows` of `textsHeld`
//   what a document is, and what its reader found         `intake/interpretation`, kept with the text there
//   what work a document has, who asked for it and why,   its row in `WORK`
//     how far it has come and what holds it up
//   where the ladder stands, and what it is given         `SAVED`, beside that row
//   what holds up a document of which nothing is read     `landingReady` of `intake/text`
//     in this copy
//   how a step is tried, waits, and is given up           `trying.ts`, its figures; `waiting.ts`, what a run does by them
//   which work is next                                    `turns.ts`
//   whether a run still holds its work                    `inWork` of `work.ts`, asked in every commit
//   which calibration is live                             `CALIBRATION`, by the last recorded of an engine
//   how a calibration stands to an earlier one, and       `driftOf`, `foundWorse` and `seenResting` of `drift.ts`
//     which documents rest on one found worse
//   which engines are measured, and since when            `MEASURED`, `SIGNAL`; since when one is owed a measurement is
//                                                         worked out by `measuring.ts` as it is asked
//   why a text could be read better                       `repairs.ts`
//   which readings rest on which calibration              `RESTS`, counted for the reading that is told
//   whom to tell of a reading that ended, why, and how    `TOLD`; `telling.ts` says how the text stood
//     the text then stood
//   whether a later reading may open an encrypted file,   `LACKING`, by `lacking.ts`
//     or read a rest that was lost
//   where a document's text stands                        `standing.ts`, worked out of the above as it is asked
//   what a request would read, and why it is refused      `planning.ts`, `transcribing.ts`: for its cost, and again in
//                                                         the act
//   how long a step takes in this copy                    `PACE`, by `pace.ts`
//
// The states of a document's work, by its row in `WORK`. The contract's two tables say what is told of them; this one
// says what is written. "tries" is of the step that is next, and is set as that step is begun, so that a run which dies
// has counted it.
//
//   the row                     what happens                        what is written
//   (none)                      `released`, and nothing is read     `first`: since, next_at = now
//   (none)                      a member asks                       `whole`, `pages`, `pictures`, `transcription`: asked,
//                                                                   wants, next_at = now
//   waits: no claim             a run takes it (`take`)             claim, claimed_until; tries + 1
//   goes: a claim that ran out  a run takes it                      the same, and stalled = `reader-ended`
//   goes, no reading            it begins (`begin`)                 reading, began, the ladder saved
//   goes                        a step gives, and it goes on        the ladder saved; tries = 1; stalled = null
//   goes                        the run's time is over              the claim goes; tries = 0
//   goes                        a batch lands, more of the piece    tries = 1; the ladder stands at the same piece
//   goes                        a piece has landed                  the ladder saved, progress, moved; tries = 1
//   goes, asked by a member     a page was asked of an engine, or   turned = the last of all, turned_at = now; the claim
//                               a piece of the whole has landed     goes where another request waits
//   goes                        a step fails and may pass           stalled, next_at; the claim goes
//   goes                        and that was the last try, or       the ladder is told that it is given up; tries = 1
//                               tries has passed `STEP_TRIES`
//   goes, at a landing          the same                            the reading is given up (`giveUpBody`)
//   goes, at its end            the same                            it ends without its kind's reader; where even that
//                                                                   throws: next_at = a day from now
//   goes                        it fails by what a step before      the ladder is told so at once; tries = 1
//                               waited for in vain (`silent`)
//   goes, at a PDF not opened   that was the last try, and each     `Beside.pdf` = by-page; tries = 1
//                               ended the program
//   goes                        a worker said that its bytes are    stalled, judged_since, next_at; tries - 1. A run then
//                               others, and they are being judged   has them judged before it does anything else
//   goes                        they are the captured ones          as a step that fails and may pass
//   any                         it is out of use                    out = 1; the claim goes; tries = 0
//   out                         `released`                          out = 0, next_at = now
//   any                         the saved state does not read, or   `first`, `whole`, `pages`: reading = null and nothing
//                               the text answers `landing_over`     saved; `transcription`: told, (none)
//   goes, no reading            what was asked for can't be begun   an attempt that gave nothing; told, (none)
//                               any more, as with no OCR worker
//   (none), a copy put back     it left a landing of pages open     `left`: the reading, next_at = now
//   goes, `left`                a run takes it                      the reading is given up (`giveUpBody`), its kind read
//                                                                   anew; nobody is told, (none)
//   any                         its bytes were altered, by a        `first`: (none); `whole`, `pages`: `whole`, from its
//                               change that says so or, under       start; the others: told, (none)
//                               another hold, by `soundSince`
//   any                         it is a register's file             told, (none)
//   goes                        it ends                             told where it is to be, (none)
//
// Whatever ends an attempt that a run had begun gives it to the log in the same commit: `ending.ts` and `pictures.ts` one
// that came to its end, `stopping.ts` every other.
//
// The steps of a reading, by the ladder of `found/reading`. Between any two its state is saved, so a run that is cut
// short does again only the step it was at:
//
//   the step is                 who answers                         what else is written
//   format                      this program, from the file         what the bytes were told to be (`Beside.detected`)
//   piece, structure            this program, from the file         nothing
//   pages                       this program, from the file, a      how the PDF is read (`Beside.pdf`): `opens` once it
//                               copy without its pictures, or each  has opened; `by-page` where it can't be opened here,
//                               page cut out (`pdf.ts`)             which holds until the reading ends
//   pdf-worker, ocr-worker      the worker, given `objectForUse`    that the file was held to its digest (`checked`)
//                               (`workers.ts`)
//   transcriber                 the model, `sent` written before    sent = 0 with its answer
//   calibration                 `CALIBRATION`                       nothing
//   land                        `intake/text`, a batch a commit     what the document is judged to be (`judged`), what
//                                                                   its pages rest on, progress
//   nothing                     `ending.ts`                         the text ended, its kind landed, the digest, the
//                                                                   looks, whom to tell; the row and the state go
//
// A picture asked for beside a document's text, one of the `wants` of a row `pictures`, which has no ladder:
//
//   a picture                   what happens                        what is written
//   wanted                      it is first of the row, and a run   tries + 1, as of any step
//                               asks the OCR worker for it
//   wanted                      it gave words, or none, or was      `landPicture`; its words with `followPicture`; it
//                               refused                             leaves `wants`; its turn is over; tries = 0
//   wanted                      the worker fails and may pass       stalled, next_at; at the last try, and at once where
//                                                                   one was waited for in vain, it is landed as failed
//   wanted                      the bytes are being judged          stalled, judged_since, next_at; tries - 1
//   wanted                      its place is in the text no more    it leaves `wants`, as one that gave nothing
//   none is wanted              the last has gone                   with it: `endPictures`, the looks, told, (none)
//   wanted                      the bytes were altered, or it is    told as stopped short, (none)
//                               a register's file
//
// A page that a model is asked for, of a row `transcription`, whose ladder reads those pages alone:
//
//   a page                      what happens                        then
//   wanted                      its picture is about to go          sent = 1, in a commit of its own
//   sent                        the answer came                     kept beside the ladder's state (`transcribed`) until
//                                                                   the step's last call, sent = 0; landed as any
//   sent                        the call was cut off, by a claim    what the step's calls before it gave lands (`isCut`);
//                               that ran out with sent = 1          then the reading is given up: never asked again by
//                                                                   itself; told as stopped short, (none)
//   sent                        the model refused, and may not at   that call alone is made again; sent = 0
//                               another try
//   sent                        it refused for good, or at every    the ladder is given what the step's calls before it
//                               try                                 gave, or told that it failed; sent = 0
//   answered, not landed        the saved state no longer reads     the same as cut off: what had landed stands
//
// An engine's calibrations, and whether its measuring is on, by its rows in `CALIBRATION`, `MEASURED` and `SIGNAL`:
//
//   the engine                  what happens                        what is written
//   any                         a measurement is recorded           a calibration, naming the one it took the place of,
//                                                                   which is then live no more; its signals up to when it
//                                                                   was made go
//   not measured                the same, or it is turned on        since = now, with its version and probe
//   measured                    it is turned to another version     since = now
//   measured                    it is signalled                     a signal
//   measured                    it is turned off                    its row and its signals go
//   measured                    its time comes                      `KEPT`, that it was found; nothing of the engine
//
import { type Id, type Instant, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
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
import { accept, instantOf, must } from "./values.ts";

/** Who a write is attributed to that no call makes. */
const ITSELF = must(parseActor("acquisition"), "the package's own name as an actor");

export class State {
  readonly given: C.AcquisitionStart;
  order: C.WorkOrder | null = null;
  transcriber: C.Transcriber | null = null;
  constructor(given: C.AcquisitionStart) {
    this.given = given;
  }
  static of(handle: C.Acquiring): State {
    if (!((handle as object) instanceof State)) throw new TypeError("acquisition: not a handle of startAcquisition");
    return handle as object as State;
  }

  now(): Instant {
    return instantOf(this.given.clock.now());
  }
  /** Rows a read answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return must(read(this.given.store, statement), "a statement");
  }
  /** Runs the work as one transaction, attributed to the caller; a refusal it returns undoes it. */
  transact<T, K extends string>(ctx: CallContext | null, work: (tx: Transaction) => Outcome<T, K>): Outcome<T, K> {
    return transact(this.given.store, { producedBy: PRODUCED_BY, actor: ctx?.caller ?? ITSELF }, work);
  }
  kept(name: string): string | null {
    const [row] = this.rows(sql`SELECT value FROM ${KEPT} WHERE name = ${name}`);
    return row === undefined ? null : String(row.value);
  }
  /** Text nobody can guess: a claim's name. */
  drawn(): string {
    const bytes = new Uint8Array(16);
    this.given.randomness.fill(bytes);
    return sha256(bytes).slice(0, 32);
  }
  /** The secret that positions and costs shown are sealed under, drawn where none is held: at first, and in a copy put
   *  back. It is asked for outside any transaction. */
  secret(): string {
    const held = this.kept("secret");
    if (held !== null) return held;
    const made = this.drawn() + this.drawn();
    this.transact(null, (tx) => {
      keep(tx, "secret", made);
      return done;
    });
    return made;
  }
  serves(document: Id<string>): C.Serves {
    return this.order === null ? null : this.order(document);
  }
}

/** Runs a statement in a transaction. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => must(run(tx, statement), "a statement");
export const keep = (tx: Transaction, name: string, value: string | number): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${KEPT} (name, value) VALUES (${name}, ${String(value)}) ON CONFLICT (name) DO UPDATE SET value = excluded.value`,
  );
export const done = accept(true as const);
