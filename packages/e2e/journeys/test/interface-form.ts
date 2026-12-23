// The interface and the main program state the codes of the program's door each for itself, since neither may import the
// other's program. This package knows both, so here the two lists are one: this file doesn't compile where they differ.
import type { PlaneCode } from "@civicsmith/app-plane";
import type { ProgramCode } from "@civicsmith/ui-shell";

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : never) : never;

// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
export const doorCodesAreTheSame: Same<PlaneCode, ProgramCode> = true;
