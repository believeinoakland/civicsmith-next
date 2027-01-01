// The words of `slice/litigation-holds`'s codes: how a legal threat stands, and what a hold keeps.

import type * as LitigationHolds from "@civicsmith/slice-litigation-holds";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** Which field of what was given is at fault, as a refusal tells it. The contract has no type of it. */
type Told = "why" | "note" | "account" | "on" | "reason" | "dispute" | "tell";

/** The codes a person meets in this package's answers. */
type Met = Codes<At<LitigationHolds.PressureListed, "hold"> | LitigationHolds.KeptByHold>;

export const litigationHolds = vocabulary<Met | Told>()({
  why: "Why",
  note: "The note",
  account: "Your own account",
  on: "The day",
  reason: "The reason",
  dispute: "What the dispute is about",
  tell: "Who is told of it",
  stands: "A litigation hold stands for it",
  released: "The hold for it was released",
  not_needed: "A member said that no hold is needed",
  nobody_said: "Nobody has said whether a hold is needed",
  actions: "Actions, with their letters",
  documents: "Documents",
  determinations: "Determinations, and what follows from them",
  project_work: "The project's own work, its cases among it",
  policies: "Policies",
  other: "Anything else limited to the project",
  prompting: "What prompted the hold, with its document",
  notices: "The notices recorded as sent about it",
});
