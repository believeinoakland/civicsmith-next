// What the contract's types must refuse, and that what this package gives fits the slots it fills. The compiler is the
// test: a line below that starts to compile fails the type-check, and so does one that must compile and stops to.

import type { Op } from "@civicsmith/kernel-ops";
import type { askForCredits, CreditChosen, CreditShown, creditAsked, ExpungedPlace, MadeReady } from "../contract.ts";

/** Whether two types are the same one. */
type Same<A, B> = [A, B] extends [B, A] ? true : false;
/** What an op takes, and what it answers. */
type Takes<O> = O extends Op<infer Input, infer _Answer, infer _Refusal, infer _Class> ? Input : never;
type Answers<O> = O extends Op<infer _Input, infer Answer, infer _Refusal, infer _Class> ? Answer : never;

/** Nobody is told, by a field or a count, that a contribution's author left the team. */
// canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
export const shownOfACredit: Same<keyof CreditShown, "for" | "mine" | "chosen" | "last" | "asked"> = true;
export const answeredOfAsking: Same<keyof Answers<typeof askForCredits>, "asked" | "withheld"> = true;
/** A member asked is given no project, and gives none. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const askNames: Same<keyof Takes<typeof creditAsked>, "ask"> = true;
/** A credit's words are removed by the contribution, so that no name can be tried. */
// canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
export const removedBy: Same<keyof Extract<ExpungedPlace, { readonly at: "credit" }>, "at" | "draft" | "for"> = true;
/** Making evidence ready says that a timestamp waits, and not when nor why. */
// canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
export const saidOfReadying: Same<keyof MadeReady, "document" | "lacking" | "waits"> = true;

/** By name is by handle: the act takes the level, and no name with it. */
// canon:31kwke — Attribution level
export const byHandle: CreditChosen = { level: "name" };
// @ts-expect-error no name is typed
export const typedName: CreditChosen = { level: "name", name: "A. Member" };
/** A level kept from the last published edition is told from one chosen for this one, by that edition's number. */
// canon:9xr2xx — Choose how I am named for my observation in a case
export const kept: NonNullable<CreditShown["chosen"]>["kept"] = 2;
export const inForce: Same<keyof NonNullable<CreditShown["chosen"]>, "level" | "name" | "at" | "kept"> = true;
