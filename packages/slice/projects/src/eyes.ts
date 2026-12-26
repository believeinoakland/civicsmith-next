// Whose reading a read is. Who may read the project and act in it is `gate`'s to say, and how each thing named stands to
// the caller `thingsSeen`'s, both of `slice/project-stances`; every read and act here begins with one of these.
import { type Id, type Outcome, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type ActId,
  gate,
  type NotForYou,
  type ProjectGate,
  tellsOfSource,
  thingsSeen,
  type Written,
} from "@civicsmith/slice-project-stances";
import { ENTITY_ID, entitySeen } from "@civicsmith/substrate-entities";
import type { State } from "./state.ts";
import { accept, refuse, type Text } from "./values.ts";

/** How a thing stands to the reader: as `ThingSeen` has it, one that nobody may be told of being withheld from them
 *  too; or `source`, for a reader let in by a published case alone, to whom it would tell of a source. */
export type Sight = "seen" | "gone" | "withheld" | "source";

export class Eyes {
  readonly state: State;
  readonly ctx: CallContext;
  readonly project: Id<string>;
  readonly gate: ProjectGate;
  readonly #known = new Map<Id<string>, Sight>();
  /** What of the answer was left out, for the page to say. */
  readonly left = { withheld: false, sourceWithheld: false };

  constructor(state: State, ctx: CallContext, gate: ProjectGate) {
    this.state = state;
    this.ctx = ctx;
    this.project = gate.project;
    this.gate = gate;
  }
  /** The same reader, for another answer: nothing left out of it yet. */
  anew(): Eyes {
    return new Eyes(this.state, this.ctx, this.gate);
  }
  #tells(what: string): boolean {
    return this.gate.reads === "opened" && tellsOfSource(this.state.given.stances, this.project, what, []);
  }
  /** How a thing stands to the reader. */
  of(thing: Id<string>): Sight {
    const known = this.#known.get(thing);
    if (known !== undefined) return known;
    const { stances, entities } = this.state.given;
    // The record answers every call that an entity is held: who may be told that somebody looked into one, which is what a
    // project's work tells, its own package says.
    const [seen = "withheld"] = parseId(ENTITY_ID, thing).ok
      ? [entitySeen(entities, this.ctx, thing) ? ("seen" as const) : ("withheld" as const)]
      : thingsSeen(stances, this.ctx, [thing]);
    const sight = seen === "untold" ? "withheld" : seen === "withheld" ? seen : this.#tells(thing) ? "source" : seen;
    this.#known.set(thing, sight);
    return sight;
  }
  /** Whether all of these may be shown. Where not, the answer says that something was left out. */
  shows(things: readonly Id<string>[]): boolean {
    const kept = things.map((thing) => this.of(thing)).filter((sight) => sight === "withheld" || sight === "source");
    if (kept.includes("withheld")) this.left.withheld = true;
    if (kept.includes("source")) this.left.sourceWithheld = true;
    return kept.length === 0;
  }
  /** Whether nobody may be told of a thing any more, whatever they see: what the record keeps nothing of, and an entity
   *  that nothing held names now. */
  isUntold(thing: Id<string>): boolean {
    const { stances, entities } = this.state.given;
    const whole = this.state.whole();
    if (parseId(ENTITY_ID, thing).ok) return !entitySeen(entities, whole, thing);
    return thingsSeen(stances, whole, [thing])[0] === "untold";
  }
  /** Whether what was read in the reader's own call may be told them. Nothing in it is hidden from them, so this asks
   *  only whether it would tell one whom a published case let in of a source. */
  tells(read: readonly Id<string>[]): boolean {
    return this.gate.reads !== "opened" || this.shows(read);
  }
  /** Words a member wrote, as the reader is given them (rule: words that are gone, of `slice/project-stances`). */
  written(act: ActId, { words, drafted }: Text): Written {
    if (words === null) return { act, drafted, words: null, gone: "expunged" };
    return this.#tells(act) ? { act, drafted, words: null, gone: "source" } : { act, drafted, words, gone: null };
  }
  writtenOrNone(act: ActId, text: Text | null): Written | null {
    return text === null ? null : this.written(act, text);
  }
}

/** The reader of a project's thinking, or why the caller is none. */
export function eyesOf(state: State, ctx: CallContext, project: string): Outcome<Eyes, NotForYou> {
  const entry = gate(state.given.stances, ctx, project);
  return entry.ok ? accept(new Eyes(state, ctx, entry.value)) : entry;
}

/** The member who acts in a project, or why they may not. Asked again in the transaction that writes. */
// canon:9vkpjy — Every act on a project checks the actor's own position
export function actingIn(state: State, ctx: CallContext, project: string) {
  const eyes = eyesOf(state, ctx, project);
  if (!eyes.ok) return eyes;
  const { acts } = eyes.value.gate;
  if (!acts.may) return refuse(acts.why);
  return state.given.contribute(ctx) ? eyes : refuse("capability_missing");
}
/** The owner who acts on a project's life. Ownership is enough. */
// canon:y7gep2 — Authority over a project belongs to its owners
export function owningOf(state: State, ctx: CallContext, project: string) {
  const eyes = eyesOf(state, ctx, project);
  if (!eyes.ok) return eyes;
  const { acts } = eyes.value.gate;
  if (!acts.may) return refuse(acts.why);
  return acts.owns ? eyes : refuse("not_an_owner");
}
