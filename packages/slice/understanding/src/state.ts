// The state, which the handle is: what the composition root gave, and the slots filled at startup. It holds nothing read
// from storage, so nothing outlives a request. Here too are who may do what, the positions of pages, and the one
// function by which an act is written and told.
//
// What goes through states is told by what was done, and is kept nowhere beside it.
//
//   a hypothesis   from       act                             to
//                  none       `held`                          held
//                  held       `revised`                       held, saying what that act said
//                  held       `withdrawn`                     withdrawn, for good
//                  held       its words expunged              held, with none until it is revised
//                  any        its project or question purged  seen by nobody, then removed
//   Whether it is kept to its project is asked of the project at each reading.
//
//   a judgment     from       act                                to
//   of bearing     none       `bearing`                          stands
//                  stands     the same member's next, same pair  replaced, or taken back where that says nothing
//   One made before the hypothesis last said something else is marked so, and stands. A leg and what it is on are one
//   pair, whatever becomes of the leg.
//
//   a private note: kept, revised in place, deleted; no earlier state is told.
//
//   What becomes of a proposal, and how a noticed finding stands: the tables in `contract.ts`, held as data once in
//   `proposals.ts` and `noticed.ts`.
//
// Which one place answers each fact:
//   who may see something named; what a purge or a removal does to it      `Look.sees` (`named.ts`)
//   whether words may still be shown, as their document stands             `Look.gone`, `restingOn` (`named.ts`)
//   whether words expunged in one place are still to go from another       `isLeft` (`hypotheses.ts`)
//   what an act wrote, by whom, and what is left of it                     `writtenIn` (`texts.ts`)
//   whether this call may see a hypothesis, and how it stands              `hypothesisFor` (`hypotheses.ts`)
//   whether this call may see a proposal, and what it may be told of it    `proposalFor` (`proposals.ts`)
//   what of an AI's words in a proposal a call is told, and whose they are   `free-words.ts`, asked by `Look.tells`
//   which leg a thing is, and whether the call may see that                `legsOf` (`bearings.ts`)
//   whether something is noticed now                                       `noticedNow` (`noticed.ts`)
//   what an act tells, and to whom it is news                              `TELLS` and `writeAct`, here
import type { RelationshipKindName } from "@civicsmith/kernel-dimension";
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
import type { DraftMark } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { PRODUCED_BY } from "./declare.ts";
import { ACT, CHANGED, KEPT, LAST, WORDS } from "./tables.ts";
import { accept, must, refuse, sealed, unsealed } from "./values.ts";

/** Who a write is attributed to that no call makes. */
const ITSELF = must(parseActor("understanding"), "the package's own name as an actor");

export class State {
  readonly given: C.UnderstandingStart;
  /** The name `kernel/dimension` gave the one kind of relationship, once it is registered. */
  hunch: RelationshipKindName | null = null;
  /** The reader of what was measured of an AI, once the package that runs the assistant gave it. */
  falseAlarms: C.FalseAlarmReader | null = null;
  /** The further sources of what was noticed, by the names packages above gave them. */
  readonly sources = new Map<string, C.NoticedReader>();
  constructor(given: C.UnderstandingStart) {
    this.given = given;
  }
  static of(handle: C.Understanding | State): State {
    if (!(handle instanceof State)) throw new TypeError("understanding: the handle was not made by startUnderstanding");
    return handle;
  }

  instant(): Instant {
    return instantAt(this.given.clock.now(), "millisecond");
  }
  year(): number {
    return new Date(this.given.clock.now()).getUTCFullYear();
  }
  /** Rows a read answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return must(read(this.given.store, statement), "a statement");
  }
  /** Runs the work as one transaction, attributed to the caller; a refusal it returns undoes it. */
  transact<R extends Outcome<unknown, string, object>>(ctx: CallContext | null, work: (tx: Transaction) => R): R {
    return transact(this.given.store, { producedBy: PRODUCED_BY, actor: ctx?.caller ?? ITSELF }, work) as R;
  }
  /** An act of a member's: its transaction, and then the alarm, since what it named is looked at again each day. */
  async act<R extends Outcome<unknown, string, object>>(ctx: CallContext, work: (tx: Transaction) => R): Promise<R> {
    const done = this.transact(ctx, work);
    if (done.ok) await arm(this.given.scheduler);
    return done;
  }

  /** An opaque name drawn at random, of an act or of what a question was made from. */
  drawn(): string {
    const bytes = new Uint8Array(16);
    this.given.randomness.fill(bytes);
    return [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  }
  kept(name: string): string | null {
    const [row] = this.rows(sql`SELECT value FROM ${KEPT} WHERE name = ${name}`);
    return row === undefined ? null : String(row.value);
  }
  /** The secret positions are sealed under, drawn where none is held: at the first page, and in a copy put back. */
  secret(): string {
    const held = this.kept("secret");
    if (held !== null) return held;
    const made = sha256(`${this.drawn()}${this.drawn()}`);
    this.transact(null, (tx) => accept(keep(tx, "secret", made)));
    return made;
  }
  /** The position after something in one list, which gives a position back to that list alone. */
  positionAt(list: string, place: string | number): string {
    return sealed(this.secret(), list, String(place));
  }
  placeAfter(list: string, position: string | null): Outcome<string | null, C.PositionMalformed> {
    if (position === null) return accept(null);
    const place = unsealed(this.secret(), list, position);
    return place === null ? refuse("position_malformed") : accept(place);
  }
}

/** Runs a statement in a transaction. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => must(run(tx, statement), "a statement");
export const keep = (tx: Transaction, name: string, value: string | number): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${KEPT} (name, value) VALUES (${name}, ${String(value)}) ON CONFLICT (name) DO UPDATE SET value = excluded.value`,
  );
/** The next position of a feed, past every one it gave, whatever was cleared since. */
export function nextPosition(tx: Transaction, feed: "changed" | "expunged"): number {
  const [row] = runIn(
    tx,
    sql`INSERT INTO ${LAST} (feed, position) VALUES (${feed}, 1) ON CONFLICT (feed) DO UPDATE SET position = position + 1 RETURNING position`,
  );
  return Number(row?.position);
}

// ---- who may do what ----

/** Why a call is not made in a member's own session, or `null`. */
export const sessionRefused = (ctx: CallContext): "not_a_session" | null =>
  ctx.class !== "interface" || ctx.session === null || ctx.away ? "not_a_session" : null;
/** Why a call may not make a member's act: ops admit the class, and the package judges the session and the capability. */
export const actRefused = (state: State, ctx: CallContext): "not_a_session" | "capability_missing" | null =>
  sessionRefused(ctx) ?? (state.given.contribute(ctx) ? null : "capability_missing");
/** Why the caller doesn't take part in a project they name. It is told by their place in it, never by their sight. */
export function positionRefused(
  state: State,
  ctx: CallContext,
  project: string | null,
): "project_absent" | "not_a_participant" | "not_joined" | null {
  if (project === null) return null;
  const position = state.given.position(ctx, project as Id<string>);
  if (position === null) return "project_absent";
  if (position === "uninvited") return "not_a_participant";
  return position === "invited" ? "not_joined" : null;
}
/** Whether what was made in a project, or for one, may be shown to the call: in one that is hidden now, only to
 *  whoever sees its thinking. A project that is no more is fenced from everybody. */
// canon:wtjztg — The evidence stays shared, with named exceptions
export const projectOpen = (state: State, ctx: CallContext, project: string | null): boolean =>
  project === null || state.given.fence(ctx, project as Id<string>) === "open";
/** The project something is kept to because that is hidden now, or `null`. */
export const keptTo = (state: State, project: string | null): Id<string> | null =>
  project !== null && state.given.hidden(project as Id<string>)?.hidden !== false ? (project as Id<string>) : null;

// ---- an act, and what it tells ----

/** What an act did, and what the feed tells of it. An item is worked out at each reading, so none is begun or ended by
 *  hand: one about something noticed goes and comes back by the last `decided` of its side, and one about a proposal
 *  goes once it is decided, which is told as the hypothesis that came of it, or not at all. */
export type Did = "held" | "revised" | "withdrawn" | "bearing" | "decided";
const TELLS: Readonly<Record<Did, C.UnderstandingChanged["did"]>> = {
  held: "hypothesis_changed",
  revised: "hypothesis_changed",
  withdrawn: "hypothesis_changed",
  bearing: "bearing_said",
  decided: "noticed_decided",
};
/** A text of an act: `statement`, what a hypothesis says; `why`, any other. */
export type Part = "statement" | "why";
/** A text judged fit to keep, with the mark of a machine's draft of it. */
export type Kept = { readonly words: string; readonly drafted: DraftMark | null };

/** Writes a member's act: that it was done, its words, and what the feed tells of it. It is the one place where any of
 *  the three is written. */
export function writeAct(
  state: State,
  tx: Transaction,
  by: Actor,
  act: {
    readonly did: Did;
    readonly project: string | null;
    readonly question: string | null;
    readonly hypothesis: string | null;
    /** What a hypothesis is from this act on, for one that says it. */
    readonly kind?: C.HypothesisKind;
    readonly texts: Readonly<Partial<Record<Part, Kept | null>>>;
  },
): { readonly act: C.ActId; readonly at: Instant } {
  const id = state.drawn() as C.ActId;
  const at = state.instant();
  const { did, hypothesis, project, question } = act;
  // What one side decided goes with its project; all else is held on a question, and goes with that.
  const bundle = did === "decided" ? project : question;
  const texts = Object.entries(act.texts).flatMap(([part, kept]) => (kept === null ? [] : [[part, kept] as const]));
  const wrote = JSON.stringify(Object.fromEntries(texts.map(([part, { drafted }]) => [part, drafted])));
  runIn(
    tx,
    sql`INSERT INTO ${ACT} (act, did, bundle, hypothesis, kind, by_actor, at, wrote) VALUES (${id}, ${did}, ${bundle}, ${hypothesis}, ${act.kind ?? null}, ${by}, ${at}, ${wrote})`,
  );
  for (const [part, { words }] of texts)
    runIn(tx, sql`INSERT INTO ${WORDS} (owner, part, words, bundle) VALUES (${id}, ${part}, ${words}, ${bundle})`);
  runIn(
    tx,
    sql`INSERT INTO ${CHANGED} (position, did, by_actor, at, project, question, hypothesis, bundle) VALUES (${nextPosition(tx, "changed")}, ${TELLS[did]}, ${by}, ${at}, ${project}, ${question}, ${hypothesis}, ${bundle})`,
  );
  return { act: id, at };
}
