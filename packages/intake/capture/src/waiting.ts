// The files that wait outside the record, and the alarm armed after a commit.
import { armAttestations } from "@civicsmith/intake-attestations";
import { armFiles, keptFiles, letFilesGo } from "@civicsmith/intake-captured-files";
import type * as C from "../contract.ts";
import { Hold, State } from "./state.ts";
import { accept } from "./values.ts";

// canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
/** Leaves the alarm armed at what the consumers want of the packages beneath, and of those of the family above. */
export async function arm(state: State): Promise<void> {
  await armFiles(state.given.fileHold);
  await armAttestations(state.given.attesting);
  for (const wake of state.wakes.values()) await wake();
}
export const armCapture: typeof C.armCapture = (capturing) => arm(State.of(capturing));
export const registerWake: typeof C.registerWake = (hold, owner, wake) => {
  const { wakes } = Hold.of(hold);
  if (wakes.has(owner)) throw new TypeError(`capture: ${owner} registered its wake already`);
  wakes.set(owner, wake);
};

// canon:kdt899 — What arrives at the doorbell is material, never an act
export const waitingFiles: typeof C.waitingFiles = (capturing) => {
  const state = State.of(capturing);
  const { fileHold } = state.given;
  return Object.freeze<C.WaitingFiles>({
    put: async (digest, bytes) => {
      const kept = await keptFiles(fileHold).keepOutside(bytes, digest);
      return kept.ok ? accept(true) : kept;
    },
    drop: async (digest) => {
      state.transact(null, (tx) => {
        letFilesGo(fileHold, tx, "outside", [digest]);
        return accept(true);
      });
      await arm(state);
      return accept(true);
    },
  });
};
