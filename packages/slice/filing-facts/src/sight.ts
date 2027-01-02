// What one call sees of one action and of what it names, who may act on what is prepared of an action, and what everybody
// who reads that may see. An action is seen as `slice/action` alone judges.
import { INFORMATION_ID } from "@civicsmith/intake-capture";
import { type Id, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible, wholeRestriction } from "@civicsmith/kernel-record";
import { type ActionHeld, actionOf, ENTRY_ID, placeOf, sightOf } from "@civicsmith/slice-action";
import { OBSERVATION_ID } from "@civicsmith/slice-content";
import { IMPORTED_EDITION_ID } from "@civicsmith/slice-import";
import { gate, openToAll, tellsOfSource, thingsSeen } from "@civicsmith/slice-project-stances";
import type * as C from "../contract.ts";
import { State, sessionRefused } from "./state.ts";
import { accept, refuse } from "./values.ts";

/** An action as a call sees it, `null` for none. */
export function actionSeen(facts: C.FilingFacts | State, ctx: CallContext, action: unknown): ActionHeld | null {
  if (typeof action !== "string") return null;
  const state = State.of(facts);
  return state.once(ctx, `action ${action}`, () => {
    const held = actionOf(state.given.actions, ctx, action);
    return held.ok ? held.value : null;
  });
}

/** What each call is told in its own way and `withheld` says nothing of: what was removed, and what moved since; and the
 *  cures, which are records of their own. */
const APART: ReadonlySet<string> = new Set(["removed", "removedSince", "changed", "stirred", "curedBy", "cures"]);
const sayingsOf = (read: unknown): string => JSON.stringify(read, (key, one) => (APART.has(key) ? undefined : one));

/** What a call sees through, made once a call for one action, or for words that are of none. Everything
 *  shown goes by it, so that what is left out is told of (`withheld`) and never passed over in silence. */
export class Eyes implements C.Sight {
  readonly state: State;
  readonly ctx: CallContext;
  /** `null` for words of no action. */
  readonly action: ActionHeld | null;
  /** Whether a published case alone lets the call in, from whom what would tell of a source is kept. */
  private readonly opened: boolean;
  /** Whether anything asked for was kept from the call. */
  withheld = false;
  private constructor(state: State, ctx: CallContext, action: ActionHeld | null, opened: boolean) {
    this.state = state;
    this.ctx = ctx;
    this.action = action;
    this.opened = opened;
  }
  /** What a sight holds, which was made here. */
  static of(sight: C.Sight): Eyes {
    if (!(sight instanceof Eyes)) throw new TypeError("filing-facts: a sight was not made by sightOn or sightOnNone");
    return sight;
  }
  /** Those by which a call sees an action and its texts, or `null` where it may not, or none is held. */
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  static on(state: State, ctx: CallContext, action: unknown): Eyes | null {
    const { actions } = state.given;
    const seen = actionSeen(state, ctx, action);
    if (seen === null) return null;
    const sight = state.once(ctx, `sight ${seen.action}`, () => sightOf(actions, ctx, seen.action));
    return new Eyes(state, ctx, seen, sight !== "sees");
  }
  static onNone(state: State, ctx: CallContext): Eyes {
    return new Eyes(state, ctx, null, false);
  }

  /** Whether the call takes part in the action's project, and not only sees it; in one of no project whoever sees it
   *  does. */
  takesPart(): boolean {
    const project = this.action?.project ?? null;
    if (project === null) return true;
    const place = gate(this.state.given.stances, this.ctx, project);
    return place.ok && place.value.reads === "part";
  }
  /** Whether an act's words, or a thing the record holds, would tell this call of a source that a published case
   *  withholds. */
  // canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
  tells(what: string): boolean {
    const project = this.action?.project ?? null;
    if (!this.opened || project === null || !tellsOfSource(this.state.given.stances, project, what, [])) return false;
    this.withheld = true;
    return true;
  }
  /** Whether the call may see a thing the record holds; said to be withheld where it may not. What an exhibit is a piece
   *  of, a document or a member's observation, is kept from nobody once it is held no more (`went`). */
  sees(thing: Id<string>): boolean {
    if (heldAndVisible(this.state.given.record, this.ctx, thing).ok) return !this.tells(thing);
    if (this.went(thing) === null) this.withheld = true;
    return false;
  }
  /** How a document or an observation is held no more: `gone` as the call could see it until then and may be told so,
   *  `untold` where nobody can say any more who could, as after a purge. `null` for one that is held, or that the call
   *  could not see; and for anything else a text rests on, since what that would have to say can't be told once it is
   *  gone, so it counts as withheld. */
  went(thing: Id<string>): "gone" | "untold" | null {
    if (!parseId(INFORMATION_ID, thing).ok && !parseId(OBSERVATION_ID, thing).ok) return null;
    const stands = thingsSeen(this.state.given.stances, this.ctx, [thing])[0];
    return (stands === "gone" || stands === "untold") && !this.tells(thing) ? stands : null;
  }
  /** Whether a record that says something of it is withheld keeps that from this call, by the call's read of it and the
   *  whole record's. What a purge took is in neither, so it is kept from nobody; whatever else is kept shows, since the
   *  whole record's has it. One whom a published case let in goes on being told, as `went` has it. */
  keeps(mine: unknown, whole: unknown): boolean {
    return this.opened || sayingsOf(mine) !== sayingsOf(whole);
  }
}

export const sightOn: typeof C.sightOn = (facts, ctx, action) => Eyes.on(State.of(facts), ctx, action);
export const sightOnNone: typeof C.sightOnNone = (facts, ctx) => Eyes.onNone(State.of(facts), ctx);

/** Why a member's place lets them make no act on the texts of an action they see. */
export function placeRefused(facts: C.FilingFacts | State, ctx: CallContext, action: ActionHeld) {
  const state = State.of(facts);
  if (action.project !== null) {
    const place = gate(state.given.stances, ctx, action.project);
    if (!place.ok) return place.code;
    if (!place.value.acts.may) return place.value.acts.why;
  }
  // What a published case opened is read, and acted on by nobody it let in.
  return sightOf(state.given.actions, ctx, action.action) === "sees" ? null : ("not_joined" as const);
}
/** The same rule for everybody else, who are in no session here: whoever contributes and has joined the project, or of an
 *  action of none, whoever contributes. */
export const othersWhoAct: typeof C.othersWhoAct = (sight) => {
  const { state, ctx, action } = Eyes.of(sight);
  const { team } = state.given;
  if (action === null || team === undefined) return null;
  const { project } = action;
  return team
    .members()
    .filter((one) => one !== ctx.caller && team.contributes(one) && (project === null || team.joined(project, one)));
};
const partRefused = (state: State, ctx: CallContext, action: ActionHeld) =>
  state.given.contribute(ctx) ? placeRefused(state, ctx, action) : ("capability_missing" as const);
/** The eyes of a member who may act on an action's texts, or why they may not, what they can't see being refused as
 *  `unknown` before anything else is said of it. An act asks it before it judges and once more as it writes. */
export function actOnAction<K extends string>(
  facts: C.FilingFacts | State,
  ctx: CallContext,
  action: unknown,
  unknown: K,
) {
  const state = State.of(facts);
  const session = sessionRefused(ctx);
  if (session !== null) return refuse(session);
  const eyes = Eyes.on(state, ctx, action);
  if (eyes?.action === undefined || eyes.action === null) return refuse(unknown);
  const refused = partRefused(state, ctx, eyes.action);
  return refused === null ? accept(eyes) : refuse(refused);
}
/** Whether everybody who sees the texts of a project's actions, or of those of none, sees a thing: what is open to the
 *  team, what is limited to that project and to no other besides, and what the project's own actions keep. What can't be
 *  told is no. It is the one judge of what a text's bundle names by an edge, and of what the record fills a blank from by
 *  itself. */
// canon:0c0fxw — Preparing and sending: choose the act, fill from the record, check, approve, send, record
export function openToReaders(facts: C.FilingFacts | State, project: Id<string> | null, thing: Id<string>): boolean {
  const state = State.of(facts);
  const { actions, record, stances } = state.given;
  if (parseId(ENTRY_ID, thing).ok) {
    const place = placeOf(actions, thing);
    return place !== null && place.project === project;
  }
  // Every member sees an imported edition (`startImportKeeping`).
  if (parseId(IMPORTED_EDITION_ID, thing).ok) return heldAndVisible(record, state.given.whole(), thing).ok;
  if (openToAll(stances, thing)) return true;
  const limited = wholeRestriction(record, thing);
  return project !== null && limited !== null && limited.length === 1 && limited[0] === project;
}
