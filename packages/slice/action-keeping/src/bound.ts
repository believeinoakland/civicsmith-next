// The contract's functions over the hold they are given: an id from outside is read here, and nothing else is judged.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { determinationShown as basisShownOf } from "./basis.ts";
import { expungeHeldWords as expungeIn } from "./expunge.ts";
import { Eyes } from "./eyes.ts";
import * as forOffice from "./for-office.ts";
import { heldAction, lettersOf, placeHeld } from "./held.ts";
import * as history from "./history.ts";
import * as judged from "./judged.ts";
import { kindNow as kindIn } from "./kinds.ts";
import { correspondenceShown, entryShown } from "./letters.ts";
import { actionsHeld as listed } from "./lists.ts";
import { mayStandOutside as standsOutside } from "./outside.ts";
import { actionShown } from "./shown.ts";
import { State, sightInto } from "./state.ts";
import { DEED } from "./tables.ts";
import { accept, refuse } from "./values.ts";
import { openAction as openIn, writeAction as writeIn } from "./write.ts";

/** The place of an id from outside that names an action or an entry the call may see. */
const placeSeen = (state: State, ctx: CallContext, id: unknown): ReturnType<typeof placeHeld> => {
  const place = typeof id === "string" ? placeHeld(state, id) : null;
  return place !== null && sightInto(state, ctx, place.project) !== null ? place : null;
};
/** The eyes of a call on the action of that id, or `null`. */
const eyesOn = (state: State, ctx: CallContext, action: unknown): Eyes | null => {
  const held = typeof action === "string" ? heldAction(state, action) : null;
  return held === null ? null : Eyes.on(state, ctx, held);
};

export const kindNow: typeof C.kindNow = (held, kind) => kindIn(State.of(held), kind);
export const ruleForOffice: typeof C.ruleForOffice = (held, ctx, kind, to, rule) =>
  forOffice.ruleForOffice(State.of(held), ctx, kind, to, rule);
export const kindForOffice: typeof C.kindForOffice = (held, ctx, kind, to) =>
  forOffice.kindForOffice(State.of(held), ctx, kind, to);

export const sightOf: typeof C.sightOf = (held, ctx, id) => {
  const state = State.of(held);
  const place = typeof id === "string" ? placeHeld(state, id) : null;
  return place === null ? null : sightInto(state, ctx, place.project);
};
export const actionOf: typeof C.actionOf = (held, ctx, id) => {
  const eyes = eyesOn(State.of(held), ctx, id);
  return eyes === null ? refuse("action_unknown") : accept(actionShown(eyes));
};
export const entryOf: typeof C.entryOf = (held, ctx, id): Outcome<C.EntryShown, C.EntryUnknown> => {
  const state = State.of(held);
  const eyes = eyesOn(state, ctx, placeSeen(state, ctx, id)?.action);
  const entry = eyes?.held.entries.find((one) => one.entry === id);
  if (eyes === null || entry === undefined) return refuse("entry_unknown");
  return accept(entryShown(eyes, entry, lettersOf(eyes.held)));
};
export const entriesOf: typeof C.entriesOf = (held, ctx, action) => {
  const eyes = eyesOn(State.of(held), ctx, action);
  return eyes === null ? refuse("action_unknown") : accept(correspondenceShown(eyes));
};
export const actionsHeld: typeof C.actionsHeld = (held, ctx, by, after, limit) =>
  listed(State.of(held), ctx, by, after, limit);
export const actionsNaming: typeof C.actionsNaming = (held, document) => judged.actionsNaming(State.of(held), document);
export const placeOf: typeof C.placeOf = (held, id) => placeHeld(State.of(held), id);
export const actionOfAct: typeof C.actionOfAct = (held, ctx, act) => {
  const state = State.of(held);
  if (typeof act !== "string") return null;
  const [row] = state.rows(sql`SELECT action FROM ${DEED} WHERE act = ${act}`);
  const place = placeSeen(state, ctx, row?.action);
  return place === null ? null : { act: act as C.ActionActId, action: place.action };
};
export const linkedTo: typeof C.linkedTo = (held, project: Id<string>) => judged.linkedTo(State.of(held), project);
export const claimStands: typeof C.claimStands = (held, action) => judged.claimStands(State.of(held), action);
export const statementsCarried: typeof C.statementsCarried = (held, action, within) =>
  judged.statementsCarried(State.of(held), action, within ?? null);
export const caseStating: typeof C.caseStating = (held, of, within) =>
  judged.caseStating(State.of(held), of, within ?? null);
export const determinationShown: typeof C.determinationShown = (held, ctx, id) => basisShownOf(State.of(held), ctx, id);
export const mayStandOutside: typeof C.mayStandOutside = (held, document) => standsOutside(State.of(held), document);
export const mayGoOut: typeof C.mayGoOut = (held, action) => judged.mayGoOut(State.of(held), action);
export const toldOfAction: typeof C.toldOfAction = (held, action) => judged.toldOfAction(State.of(held), action);

export const openAction: typeof C.openAction = (writing, tx, ctx, opening) =>
  openIn(State.writing(writing), tx, ctx, opening);
export const writeAction: typeof C.writeAction = (writing, tx, ctx, action, write) =>
  writeIn(State.writing(writing), tx, ctx, action, write);
export const expungeHeldWords: typeof C.expungeHeldWords = (writing, tx, ctx, asked, hold) =>
  expungeIn(State.writing(writing), tx, ctx, asked, hold);

export const deedsOf: typeof C.deedsOf = (held, ctx, action, before, limit) =>
  history.deedsOf(State.of(held), ctx, action, before, limit);
export const actionsChangedAfter: typeof C.actionsChangedAfter = (held, after, limit) =>
  history.actionsChangedAfter(State.of(held), after, limit);
export const responsesAfter: typeof C.responsesAfter = (held, after, limit) =>
  history.responsesAfter(State.of(held), after, limit);
export const repliesMarked: typeof C.repliesMarked = (held, after, limit) =>
  history.repliesMarked(State.of(held), after, limit);
export const responseOf: typeof C.responseOf = (held, entry) => history.responseOf(State.of(held), entry);
export const actionsExpungedUnderHold: typeof C.actionsExpungedUnderHold = (held, after, limit) =>
  history.actionsExpungedUnderHold(State.of(held), after, limit);
