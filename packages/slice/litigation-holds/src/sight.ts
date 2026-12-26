// Who sees a hold, who may act on one, and what each reads of it: by what it is on, and never a copy of that answer. To
// any other call a hold is not there. Here too are what a call sees of pressure, and the words of an act.
import { type Id, type Instant, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type { DraftMark } from "@civicsmith/kernel-work";
import { type ActionActId, entryOf, type HeldAs, placeOf, sightOf, type Written } from "@civicsmith/slice-action";
import { filingFor, pressureOf } from "@civicsmith/slice-docket";
import { gate, tellsOfSource, thingsSeen } from "@civicsmith/slice-project-stances";
import type * as C from "../contract.ts";
import { HOLD_ID } from "./declare.ts";
import { type HeldHold, type HeldPressure, holdsHeld, marksOf, type Origin, pressureHeld } from "./held.ts";
import type { Slot, State } from "./state.ts";
import { WORDS, WROTE } from "./tables.ts";

/** What a call asks to do with a thing: only look; or act on it, which one let in by a published case alone may not. */
export type Doing = "look" | "act";
type Sight = "sees" | "opened" | null;

/** How a call sees the thinking of a project; everybody of the team sees what is of none. */
function sightInto(state: State, ctx: CallContext, project: Id<string> | null): Sight {
  if (project === null)
    return ctx.class === "interface" || ctx.class === "assistant" || ctx.class === "scheduler" ? "sees" : null;
  const let_in = gate(state.given.stances, ctx, project);
  if (!let_in.ok) return null;
  return let_in.value.reads === "opened" ? "opened" : "sees";
}
const lets = (sight: Sight, doing: Doing): boolean => sight === "sees" || (sight === "opened" && doing === "look");

/** Whether a call may look at, or act on, what a hold is on. Whoever sees a case may hold it: a published one is
 *  everybody's to see. */
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function onAllowed(state: State, ctx: CallContext, on: C.HoldOn, doing: Doing): boolean {
  const { given } = state;
  if ("entry" in on) return lets(sightOf(given.actions, ctx, on.entry), doing);
  if ("action" in on) return lets(sightOf(given.actions, ctx, on.action), doing);
  if ("case" in on) return given.cases(ctx, on.project, on.case) !== null;
  return lets(sightInto(state, ctx, on.project), doing);
}
/** The one way to a hold for a call, by an id from outside: one it may not see, or not act on, is not there for it. */
export function holdFor(state: State, ctx: CallContext, id: unknown, doing: Doing): HeldHold | null {
  const read = parseId(HOLD_ID, id);
  const [hold] = read.ok ? holdsHeld(state, { hold: read.value }) : [];
  return hold !== undefined && onAllowed(state, ctx, hold.on, doing) ? hold : null;
}

/** Pressure recorded here, for a call that may do this with it: one that sees its project's thinking, or, of none, any of
 *  the team. */
export function pressureSeenHere(
  state: State,
  ctx: CallContext,
  id: string,
  doing: Doing = "look",
): HeldPressure | null {
  const held = pressureHeld(state, id);
  return held !== null && lets(sightInto(state, ctx, held.project), doing) ? held : null;
}

/** Pressure as it stands where it was marked: where it came, whose project it is of, and the mark that stands now,
 *  `null` where it is marked as none, or its reply or filing was taken back. */
export type Threatened = {
  readonly origin: Origin;
  readonly project: Id<string> | null;
  readonly mark: { readonly kind: string; readonly by: Actor; readonly at: Instant } | null;
};
/** Pressure for a call, by where it came: `null` for what it may not see, and what names nothing. */
// canon:756rbf — Pressure against the team or its supporters is recorded as evidence wherever it arrives
export function pressureFor(state: State, ctx: CallContext, from: C.HoldFromAsked, doing: Doing): Threatened | null {
  const { given } = state;
  const marked = (
    mark: { readonly kind: string | null; readonly by: Actor; readonly at: Instant } | null | undefined,
  ) =>
    mark === null || mark === undefined || mark.kind === null ? null : { kind: mark.kind, by: mark.by, at: mark.at };
  if ("entry" in from) {
    const entry = entryOf(given.actions, ctx, from.entry);
    if (!entry.ok || !lets(sightOf(given.actions, ctx, from.entry), doing)) return null;
    const { action, stands, pressure } = entry.value;
    const project = placeOf(given.actions, action)?.project ?? null;
    return { origin: { entry: entry.value.entry, action }, project, mark: stands ? marked(pressure) : null };
  }
  if ("filing" in from) {
    const filing = filingFor(given.docket, ctx, from.filing);
    const pressure = pressureOf(given.docket, ctx, from.filing);
    if (!filing.ok || !pressure.ok) return null;
    const stands = filing.value.stands.is !== "taken_back";
    const origin = { filing: filing.value.filing, case: filing.value.case };
    return { origin, project: filing.value.project, mark: stands ? marked(pressure.value.marks[0]) : null };
  }
  const held = pressureSeenHere(state, ctx, from.pressure, doing);
  return held === null ? null : { origin: { pressure: held.pressure }, project: held.project, mark: marked(held.mark) };
}

/** What one call reads of the things of one project, `null` for none. It tells at the end whether anything was withheld:
 *  that something was, and never what or how many. */
export class Eyes {
  readonly #state: State;
  readonly #ctx: CallContext;
  readonly #project: Id<string> | null;
  /** Whether the call sees the project's thinking by itself. From any other, whom a published case let in or who sees no
   *  more than such a case, what tells of a source is kept. */
  readonly #sees: boolean;
  withheld = false;
  constructor(state: State, ctx: CallContext, project: Id<string> | null) {
    this.#state = state;
    this.#ctx = ctx;
    this.#project = project;
    this.#sees = sightInto(state, ctx, project) === "sees";
  }
  // canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
  #tells(what: string): boolean {
    return !this.#sees && this.#project !== null && tellsOfSource(this.#state.given.stances, this.#project, what, []);
  }
  #unless<T>(hidden: boolean, value: T): T | null {
    if (hidden) this.withheld = true;
    return hidden ? null : value;
  }
  /** What an act wrote in a slot. */
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  written(act: ActionActId, slot: Slot): Written {
    const [row] = this.#state.rows(
      sql`SELECT a.drafted, w.words FROM ${WROTE} a LEFT JOIN ${WORDS} w ON w.act = a.act AND w.slot = a.slot WHERE a.act = ${act} AND a.slot = ${slot}`,
    );
    if (row === undefined) throw new TypeError(`litigation-holds: ${act} wrote no ${slot}`);
    const words = row.words === null ? null : String(row.words);
    return {
      act,
      words: words === null ? null : this.#unless(this.#tells(act), words),
      drafted: row.drafted === null ? null : (JSON.parse(String(row.drafted)) as DraftMark),
    };
  }
  /** How something is held: by a document, `null` where the call may not see it, or in the account an act wrote. */
  heldAs(act: ActionActId, document: Id<string> | null): HeldAs {
    if (document === null) return { account: this.written(act, "account") };
    const [seen] = thingsSeen(this.#state.given.stances, this.#ctx, [document]);
    const hidden = (seen !== "seen" && seen !== "gone") || this.#tells(document);
    return { document: this.#unless(hidden, document) } as HeldAs;
  }
  /** Where what prompted a hold came, `null` where the call may not see that. */
  origin(origin: Origin): C.PressureAt | null {
    const { given } = this.#state;
    if ("entry" in origin) {
      const seen = sightOf(given.actions, this.#ctx, origin.entry) !== null && !this.#tells(origin.entry);
      return this.#unless(!seen, origin);
    }
    if ("filing" in origin) return this.#unless(!filingFor(given.docket, this.#ctx, origin.filing).ok, origin);
    const held = pressureSeenHere(this.#state, this.#ctx, origin.pressure);
    if (held === null) return this.#unless(true, null);
    const its = new Eyes(this.#state, this.#ctx, held.project);
    const shown = { pressure: held.pressure, held: its.heldAs(recordedBy(this.#state, held.pressure), held.document) };
    if (its.withheld) this.withheld = true;
    return shown;
  }
}
/** The act by which pressure was recorded here. */
export function recordedBy(state: State, pressure: C.PressureId): ActionActId {
  const first = marksOf(state, pressure).at(-1);
  if (first === undefined) throw new TypeError("litigation-holds: pressure that nobody recorded");
  return first.act;
}

/** A hold as a call that sees it reads it. */
export function holdShown(state: State, ctx: CallContext, held: HeldHold): C.LitigationHold {
  const eyes = new Eyes(state, ctx, held.project);
  const { placed, released } = held;
  const shown = {
    hold: held.hold,
    on: held.on,
    why: eyes.written(placed.act, "why"),
    by: placed.by,
    at: placed.at,
    from: held.from === null ? null : eyes.origin(held.from),
    noticesSent: held.notices.map(({ act, by, on, document }) => ({ by, on, held: eyes.heldAs(act, document) })),
    released: released === null ? null : { by: released.by, at: released.at, why: eyes.written(released.act, "why") },
  };
  return { ...shown, withheld: eyes.withheld };
}
