// A file made ready to be filed, and the slot after a filing.
import { keptFiles, waitsOutside } from "@civicsmith/intake-captured-files";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type * as C from "../contract.ts";
import { Hold, type State } from "./state.ts";
import { accept, refuse } from "./values.ts";

/** A file ready: made here alone and held in memory alone, so that none outlives the call that made it. */
export class Ready {
  readonly file: C.FileReady["file"];
  readonly came: "read" | "waited";
  readonly given: JsonValue | null;
  constructor(file: C.FileReady["file"], came: "read" | "waited", given: JsonValue | null) {
    this.file = file;
    this.came = came;
    this.given = given;
  }
  static of(file: C.FileReady): Ready {
    if (!(file instanceof Ready)) throw new TypeError("capture: the file was not made ready here");
    return file as unknown as Ready;
  }
}
const asReady = (ready: Ready): C.FileReady => ready as unknown as C.FileReady;

/** What follows a filing; while nothing does, nothing is filed. */
export function followsOf(state: State): C.FollowsFiling {
  if (state.follows === null) throw new TypeError("capture: nothing follows a filing yet, so none is made");
  return state.follows;
}
export const registerFollowsFiling: typeof C.registerFollowsFiling = (hold, follows) => {
  const state = Hold.of(hold);
  if (state.follows !== null) return refuse("follows_filing_registered");
  state.follows = follows;
  return accept(true);
};

export const readyFile: typeof C.readyFile = async (hold, file, told) => {
  const read = await followsOf(Hold.of(hold)).ready(file, told);
  return read === null ? refuse("files_unavailable") : accept(asReady(new Ready(file, "read", read.ready)));
};
// canon:t9mq2k — Pulling admits a knock's material as a held capture and commits the member to nothing more
export const waitingReady: typeof C.waitingReady = (hold, capture) => {
  const { fileHold } = Hold.of(hold).given;
  const file = waitsOutside(fileHold, capture) ? keptFiles(fileHold).known(capture) : null;
  return file === null ? null : asReady(new Ready(file, "waited", null));
};
