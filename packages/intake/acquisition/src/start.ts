// Starting: what is registered with other packages, and the handle made; and the slots, filled after it.
import { registerAbove } from "@civicsmith/intake-interpretation";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import { registerFrontierSource } from "@civicsmith/slice-looks";
import type * as C from "../contract.ts";
import { liveRow } from "./calibrations.ts";
import { heldFrontier } from "./log.ts";
import { State } from "./state.ts";
import { askedConsumer, readingConsumer } from "./turns.ts";
import { accept, refuse } from "./values.ts";

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };

export const startAcquisition: typeof C.startAcquisition = (start) => {
  const state = new State(start);
  const above = {
    measured: (engine: string, version: string) => liveRow(state, engine, version) !== null,
    serves: (document: Parameters<State["serves"]>[0]) => state.serves(document),
  };
  const registrations: readonly (readonly [string, () => Registered])[] = [
    ["intake/interpretation", () => registerAbove(start.kinds, above)],
    ["slice/looks", () => registerFrontierSource(start.looks, "content", "held", heldFrontier(state))],
    ["kernel/scheduler", () => registerConsumer(start.scheduler, askedConsumer(state))],
    ["kernel/scheduler", () => registerConsumer(start.scheduler, readingConsumer(state))],
  ];
  for (const [name, register] of registrations) {
    const done = register();
    if (!done.ok) return refuse("registration_refused", { package: name, packageCode: done.code });
  }
  return accept(state as object as C.Acquiring);
};

export const registerWorkOrder: typeof C.registerWorkOrder = (acquiring, order) => {
  const state = State.of(acquiring);
  if (state.order !== null) return refuse("work_order_registered");
  state.order = order;
  return accept(true);
};
