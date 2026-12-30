// How one step of the work can end.
import type { StopCode, Without, Working } from "../../contract.ts";
import type { Failed } from "../cloudflare/call.ts";

/** `done` now, or `already`, since all of it was found in place; `without` what it is about, the work going on;
 *  `working`, for longer than one request; or the work stopped. */
export type Ended =
  | { readonly is: "done" | "already" }
  | { readonly is: "without"; readonly why: Without["why"] }
  | { readonly is: "working"; readonly progress: Working }
  | Stop
  | Failed;
export type Stop = { readonly is: "stop"; readonly code: StopCode; readonly detail: string | null };

export const FINISHED: Ended = Object.freeze({ is: "done" });
export const stop = (code: StopCode, detail: string | null = null): Stop => ({ is: "stop", code, detail });

/** Something has the name given, and isn't known to be this copy's. It is left as it is. */
// canon:hcz2z9 — No install overwrites another instance's fleet
export const taken = (name: string): Stop => stop("name_taken", name);

/** What was read back isn't what was put there: `what` names it, and is never what was read. */
// canon:zpfv0m — A deploy verified is not a build serving: each step is read back, not believed
export const differs = (what: string): Stop => stop("read_back_differs", what);
