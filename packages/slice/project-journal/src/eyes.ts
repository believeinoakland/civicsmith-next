// What a call may read, once the gate has let it in: how each thing the project's work names stands to it, and which
// words it is shown. Every read, flag, item and refusal here begins with `eyesOf` or `actingIn`, since the bundles are
// read by the scheduler's own context, which sees everything.

import type { CapabilityMissing, NotASession } from "@civicsmith/kernel-authority";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type ActId,
  gate,
  type ProjectGate,
  tellsOfSource,
  thingsSeen,
  type Written,
} from "@civicsmith/slice-project-stances";
import type { Act, StepKept, Waited } from "./acts.ts";
import type { State } from "./state.ts";
import { accept, must, refuse, type Text } from "./values.ts";

type NotForYou = Extract<ReturnType<typeof gate>, { readonly ok: false }>["code"];

/** How a thing stands to a call here: `gone` is shown, and said to be gone; `withheld` is left out and said to be; and
 *  `source` too, where it would tell of a source that a published case withholds. */
export type Stands = "seen" | "gone" | "withheld" | "source";

export class Eyes {
  readonly state: State;
  readonly ctx: CallContext;
  readonly gate: ProjectGate;
  readonly #stands = new Map<string, Stands | "untold">();
  constructor(state: State, ctx: CallContext, opened: ProjectGate) {
    this.state = state;
    this.ctx = ctx;
    this.gate = opened;
  }
  get project(): Id<string> {
    return this.gate.project;
  }
  /** Whether what the caller reads is kept from telling of a source: they are let in by a published case alone. */
  #isOutside(): boolean {
    return this.gate.reads === "opened";
  }

  /** How each of these stands to the call, asked once for each. */
  // canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
  look(things: readonly Id<string>[]): void {
    const asked = [...new Set(things)].filter((thing) => !this.#stands.has(thing));
    const seen = thingsSeen(this.state.given.stances, this.ctx, asked);
    asked.forEach((thing, i) => {
      const stands = seen[i] ?? "withheld";
      const isTold = stands === "seen" || stands === "gone";
      const tells = isTold && this.#isOutside() && tellsOfSource(this.state.given.stances, this.project, thing, []);
      this.#stands.set(thing, tells ? "source" : stands);
    });
  }
  /** How a thing stands, and `untold` for one that nobody can be told of. */
  told(thing: Id<string>): Stands | "untold" {
    this.look([thing]);
    return this.#stands.get(thing) ?? "withheld";
  }
  /** How a thing stands, one that nobody can be told of being left out for everybody as what is withheld from some. */
  of(thing: Id<string>): Stands {
    const stands = this.told(thing);
    return stands === "untold" ? "withheld" : stands;
  }
  shows(thing: Id<string>): boolean {
    const stands = this.of(thing);
    return stands === "seen" || stands === "gone";
  }

  /** How a step named here stands: as any thing does, but that one deleted since is `gone` to whoever could see it where
   *  it was taken, and withheld from everybody else. The record keeps nothing of a row, so its owner tells of it no
   *  more, and only its place, kept beside it, can say who saw it. */
  step({ step, place }: StepKept): Stands {
    const stands = this.told(step);
    if (stands !== "untold") return stands;
    if (place.on === "team") return "gone";
    if (place.on === "questions") return place.questions.some((one) => this.shows(one)) ? "gone" : "withheld";
    const there = place.project === this.project ? accept(this.gate) : gateOf(this.state, this.ctx, place.project);
    return there.ok && there.value.reads !== "opened" ? "gone" : "withheld";
  }

  /** How something a milestone waits for, or waited for, stands. */
  waited(item: Waited): Stands {
    return "question" in item ? this.of(item.question) : this.step(item);
  }

  /** The words of an act as the call reads them: expunged before all else, then withdrawn, then kept back since they
   *  would tell of a source. */
  written({ act }: Pick<Act, "act">, text: Text, isWithdrawn = false): Written {
    const drafted = text.drafted;
    if (text.words === null) return { act, drafted, words: null, gone: "expunged" };
    if (isWithdrawn) return { act, drafted, words: null, gone: "withdrawn" };
    if (this.tellsOfSource(act)) return { act, drafted, words: null, gone: "source" };
    return { act, drafted, words: text.words, gone: null };
  }
  tellsOfSource(act: ActId): boolean {
    return this.#isOutside() && tellsOfSource(this.state.given.stances, this.project, act, []);
  }
}

/** The one question put to the gate. */
export const gateOf = (state: State, ctx: CallContext, project: unknown): Outcome<ProjectGate, NotForYou> => {
  const opened = gate(state.given.stances, ctx, project);
  return opened.ok ? accept(opened.value) : refuse(opened.code);
};
export function eyesOf(state: State, ctx: CallContext, project: unknown): Outcome<Eyes, NotForYou> {
  const opened = gateOf(state, ctx, project);
  return opened.ok ? accept(new Eyes(state, ctx, opened.value)) : opened;
}
/** The scheduler's own eyes, from which nothing is withheld: what they are told nothing of, nobody can be told of. What
 *  is read with them reaches no member. */
// canon:fsz981 — The scheduler sees every project, to do the team's own housekeeping
export const everything = (state: State, project: Id<string>): Eyes =>
  must(eyesOf(state, state.given.whole(), project), "the reading of a project for its housekeeping");
/** What an act begins with that any member of the project may do, before it waits for anything and again in the
 *  transaction that writes. */
// canon:9vkpjy — Every act on a project checks the actor's own position
export function takingPart(state: State, ctx: CallContext, project: unknown): Outcome<Eyes, NotForYou | NotASession> {
  const eyes = eyesOf(state, ctx, project);
  if (!eyes.ok) return eyes;
  const { acts } = eyes.value.gate;
  return acts.may ? eyes : refuse(acts.why);
}
/** The same, for an act that asks the capability to contribute. */
export function actingIn(
  state: State,
  ctx: CallContext,
  project: unknown,
): Outcome<Eyes, NotForYou | NotASession | CapabilityMissing> {
  const eyes = takingPart(state, ctx, project);
  return !eyes.ok || state.given.contribute(ctx) ? eyes : refuse("capability_missing");
}

/** Whether something is left out of what a call reads, as every page says it. */
export type LeftOut = { readonly withheld: boolean; readonly sourceWithheld: boolean };
export class Left {
  withheld = false;
  sourceWithheld = false;
  /** Takes note of how a thing stands, and answers whether it is shown. */
  shows(stands: Stands): boolean {
    if (stands === "withheld") this.withheld = true;
    if (stands === "source") this.sourceWithheld = true;
    return stands === "seen" || stands === "gone";
  }
  /** Whether anything is left out, for an answer that says only that. */
  get any(): boolean {
    return this.withheld || this.sourceWithheld;
  }
  add(other: LeftOut): void {
    this.withheld ||= other.withheld;
    this.sourceWithheld ||= other.sourceWithheld;
  }
  said(): LeftOut {
    return { withheld: this.withheld, sourceWithheld: this.sourceWithheld };
  }
}
