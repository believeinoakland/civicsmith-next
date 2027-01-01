// The contract's functions over the handle they are given.
import { joinTransaction, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { citesOutside, judgeBasis } from "./basis.ts";
import { Eyes } from "./eyes.ts";
import { sentIn } from "./letters.ts";
import { addSource, outwardMoved, readOutward, seesOutward } from "./outward.ts";
import * as page from "./page.ts";
import * as readers from "./readers.ts";
import { isUnfound } from "./stands.ts";
import { State } from "./state.ts";
import { accept, refuse } from "./values.ts";

export const judgeClockBasis: typeof C.judgeClockBasis = (dates, ctx, asked) => {
  const eyes = new Eyes(State.of(dates), ctx);
  const judged = judgeBasis(eyes, asked);
  return (judged.ok ? citesOutside(eyes, judged.value) : null) ?? judged;
};
export const isDateUnfound: typeof C.isDateUnfound = (dates, ctx, basis, was) =>
  isUnfound(State.of(dates), ctx, basis, was);
export const actionWhole: typeof C.actionWhole = (dates, ctx, id) => page.actionWhole(State.of(dates), ctx, id);
export const clockOf: typeof C.clockOf = (dates, ctx, id) => page.clockOf(State.of(dates), ctx, id);
export const courseOf: typeof C.courseOf = (dates, ctx, action) => page.courseOf(State.of(dates), ctx, action);

export const registerReplyFollower: typeof C.registerReplyFollower = (dates, follower) => {
  const state = State.of(dates);
  if (state.follower !== null) return refuse("slot_filled");
  state.follower = follower;
  return accept(true);
};

export const registerDayReader: typeof C.registerDayReader = (dates, reader) => {
  const state = State.of(dates);
  if (state.days !== null) return refuse("slot_filled");
  state.days = reader;
  return accept(true);
};

export const registerDaysMissing: typeof C.registerDaysMissing = (dates, reader) => {
  const state = State.of(dates);
  if (state.missing !== null) return refuse("slot_filled");
  state.missing = reader;
  return accept(true);
};

/** A package above's open transaction, as this package writes in it. */
const joined = (dates: C.ActionDates, tx: Transaction): Transaction => joinTransaction(tx, State.of(dates).given.store);
export const recordSentFor: typeof C.recordSentFor = (dates, tx, ctx, states) => {
  const sent = sentIn(State.of(dates), joined(dates, tx), ctx, states);
  return sent.ok ? accept(sent.value.entry) : sent;
};
export const takeReminder: typeof C.takeReminder = (dates, tx, asked) =>
  readers.takeReminder(State.of(dates), joined(dates, tx), asked);
export const datesChangedAfter: typeof C.datesChangedAfter = (dates, after, limit) =>
  readers.datesChangedAfter(State.of(dates), after, limit);
export const datesExpungedUnderHold: typeof C.datesExpungedUnderHold = (dates, after, limit) =>
  readers.datesExpungedUnderHold(State.of(dates), after, limit);

export const registerOutwardActSource: typeof C.registerOutwardActSource = (dates, name, source) =>
  addSource(State.of(dates), name, source) ? accept(true) : refuse("source_taken");
export const outwardActs: typeof C.outwardActs = (dates) => {
  const state = State.of(dates);
  return {
    read: (ctx, project) => readOutward(state, ctx, project),
    sees: (ctx, project, acts) => seesOutward(state, ctx, project, acts),
    movedAfter: (project, _of, after) => outwardMoved(state, project, after),
  };
};
export const openRequestsFor: typeof C.openRequestsFor = (dates, ctx, findings) =>
  readers.openRequestsFor(State.of(dates), ctx, findings);
export const actionReader: typeof C.actionReader = (dates) => readers.actionReader(State.of(dates));
export const actionDeadlines: typeof C.actionDeadlines = (dates) => readers.actionDeadlines(State.of(dates));
export const markableActions: typeof C.markableActions = (dates) => readers.markableActions(State.of(dates));
export const datesResting: typeof C.datesResting = (dates) => readers.datesResting(State.of(dates));
