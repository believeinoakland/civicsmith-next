// Starting: the consumers registered and the handle made; the hold, the arming, and the slot for a file's use.
import { arm, registerConsumer } from "@civicsmith/kernel-scheduler";
import { fileKindOf } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { clearConsumer } from "./clear.ts";
import { readBackConsumer } from "./read-back.ts";
import { Hold, State } from "./state.ts";
import { accept, refuse } from "./values.ts";

export const startCapturedFiles: typeof C.startCapturedFiles = (start) => {
  if (fileKindOf(start.files) !== "captured") return refuse("files_unstartable");
  const state = new State(start);
  for (const consumer of [readBackConsumer(state), clearConsumer(state)]) {
    const done = registerConsumer(start.scheduler, consumer);
    if (!done.ok) return refuse("files_unstartable", { schedulerCode: done.code });
  }
  return accept(state as object as C.FileKeeping);
};

export const fileHold: typeof C.fileHold = (keeping) => new Hold(State.of(keeping)) as object as C.FileHold;

export const armFiles: typeof C.armFiles = async (hold) => {
  await arm(Hold.of(hold).given.scheduler);
};

export const registerFileUse: typeof C.registerFileUse = (keeping, reader) => {
  const state = State.of(keeping);
  if (state.use !== null) return refuse("use_reader_registered");
  state.use = reader;
  return accept(true);
};
