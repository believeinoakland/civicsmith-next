// What was read out of a file that gave way while its document stays: the record says when each did, and a thing made up
// to the last such instant was made of a file that is gone. Instants are compared as times, since two texts may name one.
import type { Instant } from "@civicsmith/kernel-grammar";
import { originalsOf } from "@civicsmith/kernel-record";
import type * as C from "../contract.ts";

// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export const readBefore: typeof C.readBefore = (hold, document, at: Instant) => {
  const last = originalsOf(hold, document).gone.at(-1);
  return last !== undefined && Date.parse(at) <= Date.parse(last.at);
};

// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export const passageStands: typeof C.passageStands = (hold, { document, extent }, at) =>
  extent !== undefined && !readBefore(hold, document, at);
