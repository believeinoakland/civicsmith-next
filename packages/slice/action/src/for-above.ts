// What the packages above ask, over the handle they are given: a judgment, and acts that join their transaction.
import { expungeHeldWords } from "@civicsmith/slice-action-keeping";
import type * as C from "../contract.ts";
import { judgeAddressee as judgeAddresseeIn } from "./addressees.ts";
import { changeIn as changeInIn } from "./changing.ts";
import { curesOutside as curesOutsideIn, isCuredApart as isCuredApartIn } from "./cured.ts";
import { kindKeys } from "./kinds.ts";
import { armActions as armActionsIn, entryIn as entryInIn, receivedIn as receivedInIn } from "./letters.ts";
import { linkMatter as linkMatterIn } from "./linking.ts";
import { copiesEmptied as copiesEmptiedIn } from "./removing.ts";
import { State } from "./state.ts";
import { createFor as createForIn, judgeStated as judgeStatedIn } from "./stated.ts";

export const judgeAddressee: typeof C.judgeAddressee = (actions, ctx, to) =>
  judgeAddresseeIn(State.of(actions), ctx, to);
export const judgeStated: typeof C.judgeStated = (actions, ctx, states) =>
  judgeStatedIn(State.of(actions), ctx, states);
export const curesOutside: typeof C.curesOutside = (actions, ctx, of) => curesOutsideIn(State.of(actions), ctx, of);
export const isCuredApart: typeof C.isCuredApart = (actions, ctx, of) => isCuredApartIn(State.of(actions), ctx, of);
export const createFor: typeof C.createFor = (actions, tx, ctx, states, from) =>
  createForIn(State.of(actions), tx, ctx, states, from);
export const linkMatter: typeof C.linkMatter = (actions, tx, ctx, entry, matter) =>
  linkMatterIn(State.of(actions), tx, ctx, entry, matter);
export const entryIn: typeof C.entryIn = (actions, tx, ctx, states) => entryInIn(State.of(actions), tx, ctx, states);
export const receivedIn: typeof C.receivedIn = (actions, tx, ctx, states) =>
  receivedInIn(State.of(actions), tx, ctx, states);
export const armActions: typeof C.armActions = (actions) => armActionsIn(State.of(actions));
export const changeIn: typeof C.changeIn = (actions, tx, ctx, asked) => changeInIn(State.of(actions), tx, ctx, asked);
export const copiesEmptied: typeof C.copiesEmptied = (actions, ctx, asked) =>
  copiesEmptiedIn(State.of(actions), ctx, asked);
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const expungeActionWords: typeof C.expungeActionWords = (actions, tx, ctx, asked, hold) =>
  expungeHeldWords(State.of(actions).given.writing, tx, ctx, asked, hold);

// canon:d8jx0s — The product's own kinds of action are only records request, request for comment and other
export const actionKindReader: typeof C.actionKindReader = (actions) => {
  const state = State.of(actions);
  return () => kindKeys(state);
};
