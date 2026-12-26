// The state, which the handle is: what the composition root gave, and which placings are under hand. It holds nothing
// read from storage, so nothing outlives a request. Here too stands what goes through states in this package, each as data once.
//
// How a placing stands, and the file it carried, are the contract's tables (rules: how a placing stands, the file a
// placing carried); `PLACING_MOVES` and `FILE_MOVES` are these. Of `going_on` two are told apart, for a transaction can't
// span the public docket and this package: `public` is one that the public docket has already. It is kept nowhere:
// whether it is so is asked of the public docket each time.
//
// What an owner says, that a document may be let in again or what was published of a case's or a finding's numbers, is
// kept with its reason before the package below is told, and the same again goes on after a stop:
//
// | It stands | By | It ends by |
// |---|---|---|
// | `said` | the owner's act, in a commit of its own | the package below having it, in the commit after; or that package's refusing it, when what was kept goes again. A letting in that another owner's call left is told below first, as theirs |
// | `let_in`, `settled` | the package below having it | nothing; a later statement about the same numbers governs in its place |
//
// Which one place answers each fact:
//
// | The fact | Where it is |
// |---|---|
// | what an entry says, its number, whether it was taken back, and whether the copy it carried was deleted | the public docket |
// | whether an entry is public | the public docket; `placed` is only that this package has followed it |
// | how a placing stands | the table it is in: `placed`; or `under_way`, and there its `state` |
// | who signed an entry, and its mark of a draft | `under_way` while it isn't placed, then `placed` |
// | the session that delivered it | `under_way`, then `sessions` |
// | what a disclosure answered of what was owed | `under_way`, then `answered` |
// | which file is still to be given up | `carried` |
// | how a filing stands, and whether something may be published | the docket, asked anew each time |
// | what a filing states | the docket; a copy of the words is in `under_way` while its entry is being placed |
// | when what a deletion took was destroyed | `slice/publication` |
// | whether a deletion's refusal is lifted, and how a case's numbers stand | the public docket; `let_in` and `numbers` are who said it and when |
// | why an owner said so | `reasons`, or, once that was expunged, that it was, `expunged` and its tombstone |
// | how a conflict stood, and since when | `conflicts`, and the feed of `slice/contradiction` past what was read of it |
// | whether an edition discloses a conflict, and what the docket owes | nowhere: it is worked out at each reading |
// | of which document the copy is that an entry carries | nowhere: the public docket keeps it (`documentBroughtBy`) |
// | what an entry lists or answered of which a copy put back tells nothing | nowhere: what it may be is worked out at each reading (`unnamed.ts`) |
// | how a cited passage stands in a newer copy, and whether a place still carries what was removed | nowhere: it is worked out at each reading |
import { localDay } from "@civicsmith/found-civil-time";
import { type Id, type Instant, instantAt, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import {
  type Actor,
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
import { KEPT, REASONS } from "./tables.ts";
import { accept, must } from "./values.ts";

// ---- what goes through states ----

/** Where a placing stands before it is one, and once it is one no more: it was refused, and none is shown. */
export type PlacingAt = "none" | "going_on" | "public" | "placed" | "stopped";
/** What moves a placing: its text was judged and it is kept; the call that signed it was refused; the public docket has
 *  its entry; this package has followed that; or it was stopped. */
export type PlacingEvent = "kept" | "refused" | "entered" | "followed" | "stopped";
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export const PLACING_MOVES: Readonly<Record<PlacingAt, Readonly<Partial<Record<PlacingEvent, PlacingAt>>>>> =
  Object.freeze({
    none: { kept: "going_on", refused: "none" },
    going_on: { entered: "public", refused: "none", stopped: "stopped" },
    public: { followed: "placed" },
    placed: {},
    stopped: {},
  });

/** Where the file of a placing stands: there is none to do anything about; it is being put, or was, while its placing goes
 *  on; or it is to be given up. */
export type FileAt = "none" | "carrying" | "to_drop";
/** What moves it: its placing was kept, or was placed; it was refused or stopped; the store was asked and either gave the
 *  file up, had none, or keeps it for something published; another placing here still carries it, which ends it
 *  later; or the store didn't answer. */
export type FileEvent = "kept" | "placed" | "ended" | "given_up" | "carried_by_another" | "no_answer";
export const FILE_MOVES: Readonly<Record<FileAt, Readonly<Partial<Record<FileEvent, FileAt>>>>> = Object.freeze({
  none: { kept: "carrying" },
  carrying: { placed: "none", ended: "to_drop" },
  to_drop: { given_up: "none", carried_by_another: "none", no_answer: "to_drop" },
});

export type SaidAt = "none" | "said" | "taken";
export type SaidEvent = "kept" | "has_it" | "refused";
/** What an owner says of a deletion's refusal or of numbers. `taken` is written as each table names it. */
export const SAID_MOVES: Readonly<Record<SaidAt, Readonly<Partial<Record<SaidEvent, SaidAt>>>>> = Object.freeze({
  none: { kept: "said" },
  said: { has_it: "taken", refused: "none" },
  taken: {},
});

/** Where a move leads; one that its table doesn't have is a defect and throws. */
export function moved<At extends string, Event extends string>(
  moves: Readonly<Record<At, Readonly<Partial<Record<Event, At>>>>>,
  from: At,
  by: Event,
): At {
  const to = moves[from][by];
  if (to === undefined) throw new TypeError(`docket-signing: nothing that stands ${from} is moved by ${by}`);
  return to;
}

// ---- the state ----

/** Who a write is attributed to that no call makes. */
const ITSELF = must(parseActor("docket-signing"), "the package's own name as an actor");

export class State {
  readonly given: C.DocketSigningStart;
  /** The placings that a call, or `docket-placing`, is at work on now, each with that work, so that no two put one file or
   *  place one entry at once. It is of this instance alone: once that is stopped so is the work, and nothing here says
   *  otherwise. */
  readonly underHand = new Map<C.PlacingId, Promise<unknown>>();
  /** What tells of late disclosures, `null` until the package that has them registers it. */
  lateDisclosures: C.LateDisclosures | null = null;
  constructor(given: C.DocketSigningStart) {
    this.given = given;
  }
  static of(handle: C.DocketSigning | State): State {
    if (!(handle instanceof State)) throw new TypeError("docket-signing: the handle was not made by its start");
    return handle;
  }

  instant(): Instant {
    return instantAt(this.given.clock.now(), "millisecond");
  }
  /** The zone the team's days are counted in. */
  // canon:sqnf2v — No jurisdiction in the product's code
  zone(): string {
    const zone: unknown = this.given.jurisdiction().view.time_zone;
    const value = typeof zone === "object" && zone !== null && "value" in zone ? zone.value : null;
    return typeof value === "string" ? value : "UTC";
  }
  /** The local day of an instant where the team is. */
  dayOf(at: Instant): string {
    const day = localDay(instantAt(Date.parse(at), "second"), this.zone());
    return typeof day === "string" ? day : at.slice(0, 10);
  }
  /** Rows a read answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return must(read(this.given.store, statement), "a statement");
  }
  /** Runs the work as one transaction, attributed to the caller; a refusal it returns undoes it. The work awaits
   *  nothing. */
  transact<R extends Outcome<unknown, string, object>>(ctx: CallContext | null, work: (tx: Transaction) => R): R {
    return transact(this.given.store, { producedBy: PRODUCED_BY, actor: ctx?.caller ?? ITSELF }, work) as R;
  }
  kept(name: string): string | null {
    const [row] = this.rows(sql`SELECT value FROM ${KEPT} WHERE name = ${name}`);
    return row === undefined ? null : String(row.value);
  }
  /** The package's own secret, drawn where none is held: at the first start, and in a copy put back. */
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

export const forget = (tx: Transaction, name: string): void =>
  void runIn(tx, sql`DELETE FROM ${KEPT} WHERE name = ${name}`);

/** Has the alarm set for what this package's consumers want now. */
export const armed = async (state: State): Promise<void> => void (await arm(state.given.scheduler));

/** Whose reason it is: what was said, by its name, and the project it is about. */
export type ReasonAt = {
  readonly kind: "let_in" | "numbers";
  readonly which: string;
  readonly project: string;
};
/** Keeps why an owner said something, in place of what they gave before where a stopped call left that. */
export const giveReason = (tx: Transaction, { kind, which, project }: ReasonAt, words: string): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${REASONS} (kind, which, project, words) VALUES (${kind}, ${which}, ${project}, ${words}) ON CONFLICT (kind, which) DO UPDATE SET words = excluded.words`,
  );
/** Takes back a reason of something the package below refused. */
export const takeReason = (tx: Transaction, kind: ReasonAt["kind"], which: string): void =>
  void runIn(tx, sql`DELETE FROM ${REASONS} WHERE kind = ${kind} AND which = ${which}`);

// ---- who may do what ----

export const sees = ({ sight }: CallContext, project: Id<string>): boolean =>
  sight.projects === "all" || sight.projects.includes(project);

/** Whether a call is a member's own, by a session they signed in to. */
export const isSession = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null && !ctx.away;
/** Whether a member owns a project now. Asked at every use, and never kept. */
// canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
export const owns = (state: State, member: Actor, project: string): boolean =>
  state.given.owners(project as Parameters<C.DocketSigningStart["owners"]>[0])?.owners.includes(member) === true;
