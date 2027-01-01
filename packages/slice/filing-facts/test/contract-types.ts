// What the contract's types must refuse. The compiler is the test: a line below that starts to compile fails the
// type-check, and so does one that must compile and stops to.

import type { Exhibit, FaultShown, StatedAs } from "../contract.ts";

/** One that this check doesn't read is said to be unread, and never passes as borne out. */
// canon:33kt9c — Every filing and communication gets the sentence-by-sentence check a case's account gets
export const unread: FaultShown["code"] = "language_unread";
/** What the team itself is doing is stated as that, and needs no evidence. */
// canon:ens6rx — Claims about a body rest on published, held or accepted findings, or on the team's own dated correspondence
export const ownDoing: StatedAs = "own_doing";
/** Nothing is refused for its grade: a venue whose standard nobody states reads so. */
// canon:q23br9 — The venue sets the standard of evidence, and no action is refused for its evidence grade
export const unstated: Exhibit["atVenue"] = "undetermined";
