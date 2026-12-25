// The slots other packages fill, and what this package answers of an act of the kind `request`: for its own requests by
// their id's kind, and for the named requests another package keeps by the readers that one registered.
import type { MandateReader } from "@civicsmith/intake-fetch";
import { type Id, parseId } from "@civicsmith/kernel-grammar";
import type { ActReader } from "@civicsmith/kernel-provenance";
import { CAPTURE_REQUEST_ID } from "./declare.ts";
import type { State } from "./state.ts";

const isOwn = (act: Id<string>): boolean => parseId(CAPTURE_REQUEST_ID, act).ok;

/** What an own request authorizes, and whether a call may see it. */
export type OwnRequests = { readonly mandate: MandateReader; readonly seen: ActReader };

// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
export const mandateOf =
  (state: State, own: OwnRequests): MandateReader =>
  (ctx, act) =>
    isOwn(act) ? own.mandate(ctx, act) : (state.named?.mandate(ctx, act) ?? null);
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
export const seenBy =
  (state: State, own: OwnRequests): ActReader =>
  (ctx, act) =>
    isOwn(act) ? own.seen(ctx, act) : (state.named?.seen(ctx, act) ?? false);
