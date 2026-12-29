// What a call that sees an action may see of what it names and of what was written in it. One of these is made for one
// action and one call, and tells at the end whether anything was withheld: that something was, never what or how many.
import { localDay } from "@civicsmith/found-civil-time";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import type { DeterminationHeld, DeterminationId, NormShown } from "@civicsmith/slice-determinations";
import { gate, tellsOfSource, thingsSeen } from "@civicsmith/slice-project-stances";
import { stepOf } from "@civicsmith/slice-steps";
import { type SuccessId, successOf } from "@civicsmith/slice-success-records";
import { type EntityId, entitySeen } from "@civicsmith/substrate-entities";
import { holderOf } from "@civicsmith/substrate-organisations";
import type * as C from "../contract.ts";
import { leavesNormsOut } from "./basis.ts";
import { type HeldAction, placeHeld, restsHeld } from "./held.ts";
import { judgedSeen } from "./once.ts";
import { type ActionParts, isQuoted, isSlot, type Quoted, type Slot } from "./parts.ts";
import { type State, sightInto } from "./state.ts";
import { isObject } from "./values.ts";

export class Eyes {
  readonly state: State;
  readonly ctx: CallContext;
  readonly held: HeldAction;
  readonly sight: "sees" | "opened";
  /** Whether anything asked for so far was withheld. */
  withheld = false;
  readonly #told = new Map<string, boolean>();
  #determined: ReturnType<typeof judgedSeen> | null = null;
  private constructor(state: State, ctx: CallContext, held: HeldAction, sight: "sees" | "opened") {
    this.state = state;
    this.ctx = ctx;
    this.held = held;
    this.sight = sight;
  }
  /** The eyes of a call on an action, or `null` where it may not see it. */
  static on(state: State, ctx: CallContext, held: HeldAction): Eyes | null {
    const sight = sightInto(state, ctx, held.project);
    return sight === null ? null : new Eyes(state, ctx, held, sight);
  }

  /** What is answered, or `null` where the call may not see it, which is then kept in mind. */
  #unless<T>(hidden: boolean, value: T): T | null {
    if (hidden) this.withheld = true;
    return hidden ? null : value;
  }
  /** A part that says of itself whether anything of it was withheld (`withheld`). */
  apart<T extends object>(read: () => T): T & { readonly withheld: boolean } {
    const before = this.withheld;
    this.withheld = false;
    const part = { ...read(), withheld: this.withheld };
    this.withheld ||= before;
    return part;
  }
  /** Asked once for each thing: whether an act's words, or a thing, may be shown to a call a published case let in. */
  // canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
  tells(what: string): boolean {
    const { project } = this.held;
    if (this.sight === "sees" || project === null) return false;
    return this.#once(`tells ${what}`, () => tellsOfSource(this.state.given.stances, project, what, []));
  }
  #once(key: string, ask: () => boolean): boolean {
    const known = this.#told.get(key);
    if (known !== undefined) return known;
    const told = ask();
    this.#told.set(key, told);
    return told;
  }

  // ---- what an action names ----

  /** A thing the record holds, by its id: one that is gone, and that the call could see as it went, is still named. */
  thing<T extends Id<string>>(id: T): T | null {
    const hidden = this.#once(`hidden ${id}`, () => {
      const [stands] = thingsSeen(this.state.given.stances, this.ctx, [id]);
      return (stands !== "seen" && stands !== "gone") || this.tells(id);
    });
    return this.#unless(hidden, id);
  }
  /** A determination that the action rests on or advances, as the call sees it. */
  determination(id: DeterminationId): DeterminationHeld | null {
    const judged = this.#judged().find((one) => one?.determination === id) ?? null;
    return this.#unless(judged === null || this.tells(id), judged);
  }
  /** A determination that the action doesn't name itself: that of a later act by which a breach it rests on was cured. */
  curedBy(id: DeterminationId): DeterminationHeld | null {
    const [judged = null] = judgedSeen(this.state, this.ctx, [id]);
    return this.#unless(judged === null || this.tells(id), judged);
  }
  /** Asked once for this one reading of the action, also where nothing is kept for the call, as for the scheduler's. */
  #judged() {
    this.#determined ??= judgedSeen(this.state, this.ctx, this.#determinations());
    return this.#determined;
  }
  #determinations(): readonly DeterminationId[] {
    return restsHeld(this.held).flatMap(({ on }) => ("determination" in on ? [on.determination] : []));
  }
  /** One norm of a determination that the call sees, whose answers it may see too: what it reads is then so. */
  isTold({ norm, withheld }: NormShown): boolean {
    return this.#unless(withheld || this.thing(norm) === null, true) ?? false;
  }
  /** Whether the call is told how every norm of a determination that it sees reads. */
  isToldWhole(judged: DeterminationHeld): boolean {
    const isEach = judged.norms.map((one) => this.isTold(one)).every(Boolean);
    return isEach && (this.#unless(leavesNormsOut(this.state, this.ctx, judged), true) ?? false);
  }
  success(id: SuccessId): SuccessId | null {
    const hidden = this.#once(
      `hidden ${id}`,
      () => !successOf(this.state.given.successes, this.ctx, id).ok || this.tells(id),
    );
    return this.#unless(hidden, id);
  }
  /** Whether another action, or an entry of one, may be told of, which is its own project's to show. */
  mayTell(id: C.ActionId | C.EntryId): boolean {
    const at = placeHeld(this.state, id);
    return at !== null && sightInto(this.state, this.ctx, at.project) !== null && !this.tells(id);
  }
  action(id: C.ActionId): C.ActionId | null {
    return this.#unless(!this.mayTell(id), id);
  }
  entry(id: C.EntryId): C.EntryId | null {
    return this.#unless(!this.mayTell(id), id);
  }
  step(id: Exclude<C.ActionHeld["step"], null>): typeof id | null {
    return this.#unless(!stepOf(this.state.given.steps, this.ctx, id).ok || this.tells(id), id);
  }
  /** An entity that a member named beside the addressee. The registry is everybody's, so an addressee itself, an office
   *  or an outlet, is always shown; but that somebody looked into another is told only to who could know of it. */
  entity(id: EntityId): EntityId | null {
    return this.#unless(!entitySeen(this.state.given.entities, this.ctx, id) || this.tells(id), id);
  }
  /** Another project, a hidden one answering as none. */
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  project(id: Id<string>): Id<string> | null {
    const at = gate(this.state.given.stances, this.ctx, id);
    return this.#unless((!at.ok && at.code === "project_absent") || this.tells(id), id);
  }

  // ---- what was written ----

  /** Something kept, as it is read: each slot with its words, `null` once they are expunged or where the call may not
   *  read them, and each quotation in the same way. */
  read<T>(value: T): T extends Quoted | null ? string | null : Read<T> {
    return this.#read(value) as T extends Quoted | null ? string | null : Read<T>;
  }
  #read(value: unknown): unknown {
    if (isSlot(value)) return this.#written(value);
    if (isQuoted(value)) return this.#words(value.act, value.quoted);
    if (Array.isArray(value)) return value.map((one) => this.#read(one));
    if (!isObject(value)) return value;
    return Object.fromEntries(Object.entries(value).map(([key, one]) => [key, this.#read(one)]));
  }
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  #words(act: string, slot: string): string | null {
    const words = this.held.words(act, slot);
    return words === null ? null : this.#unless(this.tells(act), words);
  }
  #written({ act, slot, drafted }: Slot): C.Written {
    return { act, words: this.#words(act, slot), drafted };
  }

  // ---- the addressee ----

  addressee(to: ActionParts["to"]): C.Addressee {
    if (to.is === "office") {
      const { holder, removed } = holderToday(this.state, this.ctx, to.office);
      return {
        ...to,
        heldBy: holder === null ? null : this.#unless(this.tells(holder), holder),
        holderRemoved: removed.filter(({ document }) => !this.tells(document)),
      };
    }
    return this.read(to) as C.Addressee;
  }
}

/** Who holds an office today, by the team's own day; `null` where the record names nobody, or nobody the call may see;
 *  and what the call is told went of who held it. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:mfvt1j — Offices are addressed by their role, showing who holds the office that day, never a person
export function holderToday(
  state: State,
  ctx: CallContext,
  office: EntityId,
): { readonly holder: EntityId | null; readonly removed: readonly RemovedNote[] } {
  const untold = { holder: null, removed: [] };
  const { view } = state.given.profiles();
  const zone = isObject(view.time_zone) ? view.time_zone.value : null;
  if (typeof zone !== "string") return untold;
  const now = `${state.instant().slice(0, 19)}Z`;
  const value = localDay(now, zone);
  if (typeof value !== "string") return untold;
  const holds = holderOf(state.given.organisations, ctx, office, { value, precision: "day", zone });
  return holds.ok ? { holder: holds.value.holder, removed: holds.value.removed } : untold;
}

/** A kept shape as it is read. */
export type Read<T> = T extends Slot
  ? C.Written
  : T extends Quoted
    ? string | null
    : T extends string | number | boolean | null
      ? T
      : T extends readonly (infer Each)[]
        ? readonly Read<Each>[]
        : { readonly [Part in keyof T]: Read<T[Part]> };
