// What a bundle holds: every act on it, in order, each with what it did and which texts it wrote, and no word of them.
// How a thing stands is folded from its acts at each reading (`work.ts`, `stance.ts`, `account.ts`, `selecting.ts`).
import type { Id, Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { Actor } from "@civicsmith/kernel-store";
import type { DraftMark } from "@civicsmith/kernel-work";
import type { AppliedStatement, Bar } from "@civicsmith/slice-basis";
import type { LensFingerprint, LensStamp, StatementRef } from "@civicsmith/slice-bias";
import type { LegKey, QuestionId } from "@civicsmith/slice-inquiry";
import type { InvestigationSource } from "@civicsmith/slice-operations";
import type { EntityId } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";

/** The parts a text may be of, each once in an act: what it is, or why it was done. */
export type TextPart = "text" | "why" | "falsifier" | "comment" | C.InterviewQuestion;

type NeedHeld = C.Need & { readonly key: C.NeedKey };

export type WorkDid =
  | {
      readonly did: "objective";
      readonly about: readonly EntityId[];
      readonly from: string | null;
      readonly to: string | null;
    }
  | { readonly did: "condition"; readonly needs: readonly NeedHeld[] }
  | { readonly did: "bar"; readonly bar: Bar | null }
  | {
      readonly did: "closed";
      readonly as: C.ClosedAs;
      readonly supersededBy: Id<string> | null;
      readonly left: C.LeftUnknown;
    }
  | { readonly did: "reopened" }
  | {
      readonly did: "milestone";
      readonly key: C.MilestoneKey;
      readonly day: string;
      readonly waitsFor: readonly C.WaitsFor[];
    }
  | { readonly did: "took_off"; readonly key: C.MilestoneKey; readonly item: C.WaitsFor | null }
  | { readonly did: "watched"; readonly watched: boolean; readonly sources: readonly InvestigationSource[] }
  /** The watches as they came to fit a condition that was written anew. */
  | { readonly did: "watches_fitted"; readonly sources: readonly InvestigationSource[] };

export type SelectionDid = {
  readonly did: "changed";
  readonly added: readonly C.Selected[];
  readonly removed: readonly C.Selected[];
  readonly undid: C.ActId | null;
};

export type StanceDid =
  | { readonly did: "drawn_on"; readonly question: QuestionId }
  | { readonly did: "set"; readonly to: Exclude<C.StanceState, "concluded"> }
  | { readonly did: "stood_on"; readonly version: string | null; readonly digest: Sha256Hex | null }
  | {
      readonly did: "applied";
      readonly statement: StatementRef;
      readonly leg: LegKey | null;
      readonly effect: AppliedStatement["effect"] | null;
      readonly fingerprint: LensFingerprint | null;
    }
  | {
      readonly did: "concluded";
      readonly version: string;
      readonly digest: Sha256Hex;
      /** Whether an absence of a falsifier was accepted; a stated one is among the act's texts. */
      readonly none: boolean;
      readonly lens: LensStamp;
      /** What stood to be looked at again as it was made, by the name of each cause. */
      readonly closes: readonly string[];
    }
  | { readonly did: "looked_again"; readonly lens: LensStamp; readonly closes: readonly string[] }
  | { readonly did: "withdrawn" };

export type AccountKind = "report" | "interview" | "shared_note" | "claim";
export type AccountDid =
  | {
      readonly did: "kept";
      readonly is: AccountKind;
      readonly question: QuestionId | null;
      readonly rests: readonly Id<string>[];
      readonly corrects: C.AccountId | null;
      readonly step: Id<string> | null;
      readonly from: C.AccountId | null;
      readonly body: EntityId | null;
    }
  | { readonly did: "tied_step"; readonly step: Id<string> }
  | { readonly did: "tied_found"; readonly found: C.Selected | null }
  | { readonly did: "withdrawn" };

/** That what moved under the bundle was looked at, whichever bundle it is. */
export type LookedDid = { readonly did: "flag_looked_at" };

export type Doing = WorkDid | SelectionDid | StanceDid | AccountDid | LookedDid;
/** An act as its bundle holds it. `texts` names each part it wrote, with the mark of a machine's draft of it. */
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
export type Act<D extends Doing = Doing> = D & {
  readonly act: C.ActId;
  readonly by: Actor;
  readonly at: Instant;
  readonly texts: Readonly<Partial<Record<TextPart, DraftMark | null>>>;
};

/** A text as an act is given it, ready to be kept. */
export type Text = { readonly words: string; readonly drafted: DraftMark | null };
export type Texts = Readonly<Partial<Record<TextPart, Text | null>>>;

export const isAct = <N extends Doing["did"]>(act: Act, did: N): act is Act<Extract<Doing, { readonly did: N }>> =>
  act.did === did;
