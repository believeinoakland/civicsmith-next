// What a call may see of actions and of what they name. One is made for each call, and remembers what it asked of other
// packages, since a page names the same few things again and again.
import type { InformationId } from "@civicsmith/intake-capture";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { sql } from "@civicsmith/kernel-store";
import { type DeterminationShown, determinationOf } from "@civicsmith/slice-determinations";
import { questionOf } from "@civicsmith/slice-inquiry";
import type { ActId } from "@civicsmith/slice-projects";
import type { Written } from "../contract.ts";
import { type Action, actionHeld, type Ref } from "./action.ts";
import { type ActionState, isSession, knowsProject, seesProject } from "./state.ts";
import { ENTRY, PRESSURE } from "./tables.ts";
import { wordsAt } from "./words.ts";

export class Eyes {
  readonly state: ActionState;
  readonly ctx: CallContext;
  readonly #things = new Map<string, boolean>();
  readonly #known = new Map<string, boolean>();
  readonly #opened = new Map<string, ((what: string) => boolean) | null>();
  readonly #judged = new Map<string, DeterminationShown | null>();

  constructor(state: ActionState, ctx: CallContext) {
    this.state = state;
    this.ctx = ctx;
  }

  /** Whether the record holds a thing that the call may see. */
  thing(id: string): boolean {
    return remembered(this.#things, id, () => heldAndVisible(this.state.given.record, this.ctx, id as Id<string>).ok);
  }
  question(id: string): boolean {
    return remembered(this.#things, id, () => questionOf(this.state.given.inquiries, this.ctx, id).ok);
  }
  /** A document's id where the call may see it, `null` else. */
  document(id: string | null): InformationId | null {
    return id !== null && this.thing(id) ? (id as InformationId) : null;
  }
  /** Whether the call may learn of a project. */
  project(id: string): boolean {
    return remembered(this.#known, id, () => knowsProject(this.state, this.ctx, id));
  }
  determination(id: string): DeterminationShown | null {
    return remembered(this.#judged, id, () => {
      const read = determinationOf(this.state.given.determinations, this.ctx, id);
      return read.ok ? read.value : null;
    });
  }

  /** How a project's actions are read by a call that does not see its thinking: what tells of a source the published case
   *  withholds, where the case opened the rest to the team; `null` where it opened nothing. */
  // canon:hcfewr — Publishing a case opens what it carries; the rest of a hidden project's thinking is the publisher's choice
  // canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
  // canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
  opened(project: Id<string>): ((what: string) => boolean) | null {
    return remembered(this.#opened, project, () => {
      const { opened, given } = this.state;
      if (opened === null || !isSession(this.ctx) || given.counselMatter(project)) return null;
      const read = opened(project);
      if (read === null || read.to === "closed") return null;
      return (what) => read.tellsOfSource(what as ActId, []);
    });
  }

  /** Whether the call may see what was made in a project, or in none. */
  // canon:p61btm — Action's records live in a team-wide scope, each naming its project, and who sees the project sees them
  within(project: Id<string> | null): boolean {
    if (this.ctx.class === "stranger") return false;
    return project === null || seesProject(this.ctx, project) || this.opened(project) !== null;
  }
  /** The action of an id, `null` where none is held that the call may see. */
  action(id: string): Action | null {
    const action = actionHeld(this.state, id);
    return action !== null && this.within(action.project) ? action : null;
  }

  /** Whether the call may see an entry, or pressure recorded outside any action. */
  entry(id: string): boolean {
    const row = this.state.row(sql`SELECT action FROM ${ENTRY} WHERE entry = ${id}`);
    return row !== null && this.action(String(row.action)) !== null;
  }
  pressure(id: string): boolean {
    const row = this.state.row(sql`SELECT bundle FROM ${PRESSURE} WHERE pressure = ${id}`);
    return row !== null && this.within(row.bundle === null ? null : (String(row.bundle) as Id<string>));
  }
}

/** What a call sees of one thing's texts and of what it names, noting whether any of it was withheld. */
export class Sight {
  readonly eyes: Eyes;
  withheld = false;
  readonly #tells: ((what: string) => boolean) | null;

  constructor(eyes: Eyes, project: Id<string> | null) {
    this.eyes = eyes;
    this.#tells = project === null || seesProject(eyes.ctx, project) ? null : eyes.opened(project);
  }

  /** Whether something named may be told. */
  tells(id: string): boolean {
    const may = this.#tells?.(id) !== true;
    if (!may) this.withheld = true;
    return may;
  }
  /** Something named, where the call may see it; that it may not is noted. */
  seen<T>(id: string, value: T, isSeen: boolean): T | null {
    if (isSeen && this.tells(id)) return value;
    this.withheld = true;
    return null;
  }
  text(ref: Ref): Written {
    if (this.tells(ref[0])) return wordsAt(this.eyes.state, ref);
    return { act: ref[0], words: null, drafted: null };
  }
  textOrNone(ref: Ref | null): Written | null {
    return ref === null ? null : this.text(ref);
  }
}

function remembered<T>(held: Map<string, T>, key: string, ask: () => T): T {
  const known = held.get(key);
  if (known !== undefined) return known;
  const found = ask();
  held.set(key, found);
  return found;
}
