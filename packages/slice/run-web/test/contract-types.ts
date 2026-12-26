// What the contract's types must take and must refuse. The compiler is the test: a line below that starts to compile
// where it is expected not to fails the type-check, and so does one that must compile and stops to.

import type { FrontierSource } from "@civicsmith/slice-looks";
import type { ToolGiven } from "@civicsmith/slice-run-kinds";
import type { AddressStands, ExpungingWith, placesProposed, RunWeb, readWebPage, searchWeb } from "../contract.ts";

// The composition root gives a run the two ops by their own handles, with no cast.
// canon:rzqj80 — Every use of another package names an item of its contract
declare const search: typeof searchWeb;
declare const read: typeof readWebPage;
export const tools: readonly ToolGiven["op"][] = [search, read];
export const fills: (...args: Parameters<typeof placesProposed>) => FrontierSource =
  null as never as typeof placesProposed;

// canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
// @ts-expect-error an address made from another says from which, so that the run can say that it did
export const unsaid: AddressStands = { is: "varied" };

// canon:d5kpaf — An expunging leaves a tombstone, never the content
declare const given: Omit<ExpungingWith, "by">;
// @ts-expect-error a tombstone names the member whose act it was
export const nameless: ExpungingWith = given;

// canon:rzqj80 — Every use of another package names an item of its contract
// @ts-expect-error the handle is made by the start alone
export const forged: RunWeb = {};
