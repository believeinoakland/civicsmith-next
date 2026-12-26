// What the packages above ask, over the handle they are given: a judgment, and acts that join their transaction.
import type * as C from "../contract.ts";
import { judgeAddressee as judgeAddresseeIn } from "./addressees.ts";
import { linkMatter as linkMatterIn } from "./linking.ts";
import { State } from "./state.ts";
import { createFor as createForIn, judgeStated as judgeStatedIn } from "./stated.ts";

export const judgeAddressee: typeof C.judgeAddressee = (actions, ctx, to) =>
  judgeAddresseeIn(State.of(actions), ctx, to);
export const judgeStated: typeof C.judgeStated = (actions, ctx, states) =>
  judgeStatedIn(State.of(actions), ctx, states);
export const createFor: typeof C.createFor = (actions, tx, ctx, states, from) =>
  createForIn(State.of(actions), tx, ctx, states, from);
export const linkMatter: typeof C.linkMatter = (actions, tx, ctx, entry, matter) =>
  linkMatterIn(State.of(actions), tx, ctx, entry, matter);
