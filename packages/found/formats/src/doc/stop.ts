// How a reading of a Word file ends before its end, from however deep in its tables: by a refusal carried to the one
// place that answers it. Nothing here leaves the reader as an exception.

import type { DocumentRefusal, PartRefused } from "../../contract.ts";
import { MAIN_STREAM } from "./names.ts";

/** A refusal on its way to the reader's answer. */
class Stopped extends Error {
  readonly refusal: DocumentRefusal;
  constructor(refusal: DocumentRefusal) {
    super(refusal.code);
    this.refusal = refusal;
  }
}

/** Ends the reading with a refusal. */
export function stop(refusal: DocumentRefusal): never {
  throw new Stopped(refusal);
}

/** The answer of a reading, or the refusal it was ended with. */
export async function answered<T>(read: () => Promise<T>): Promise<T | DocumentRefusal> {
  try {
    return await read();
  } catch (e) {
    if (e instanceof Stopped) return e.refusal;
    throw e;
  }
}

/** A file its writer locked with a password. */
export const locked: PartRefused = Object.freeze({
  ok: false,
  code: "part-unreadable",
  part: MAIN_STREAM,
  detail: "member-encrypted",
});

/** A part whose bytes are not what its format allows. */
export const malformed = (part: string): PartRefused => ({ ok: false, code: "part-malformed", part, detail: null });
