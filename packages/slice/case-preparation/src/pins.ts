// What a prepared case pins, so that where its check stands can be judged later without composing the case again: what it
// rests on, by which the owners' feeds are read, and a digest of each thing that is compared as it stands.
import type { Id, Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { Actor } from "@civicsmith/kernel-store";
import type { CreditLevel } from "@civicsmith/slice-basis";
import type { FindingRole } from "@civicsmith/slice-case-document";
import type { PieceNamed } from "@civicsmith/slice-content";
import type { QuestionId } from "@civicsmith/slice-inquiry";
import type { EditionRef } from "@civicsmith/slice-publication";
import type { VoidCause } from "../contract.ts";

/** The causes judged by comparing a digest of how something stands with what it was as the case was prepared. */
export const COMPARED = [
  "finding_moved",
  "source_lapsed",
  "copy_lapsed",
  "material_removed",
  "credit_changed",
  "bar_changed",
  "lens_changed",
  "stake_changed",
  "conflict_moved",
  "calculation_changed",
  "standard_changed",
  "actions_changed",
  "check_fails",
] as const satisfies readonly VoidCause[];

export type Pins = {
  /** The findings of the case, at the versions pinned, and every question beneath one that is none. */
  readonly findings: readonly { readonly finding: QuestionId; readonly version: string; readonly role: FindingRole }[];
  readonly beneath: readonly QuestionId[];
  readonly documents: readonly {
    readonly document: Id<string>;
    readonly capture: Sha256Hex | null;
    readonly copy: Sha256Hex | null;
    readonly container: Sha256Hex | null;
    readonly isWithheld: boolean;
  }[];
  readonly pieces: readonly PieceNamed[];
  readonly calculations: readonly { readonly calculation: Id<"CALC">; readonly noteBy: Actor | null }[];
  readonly norms: readonly { readonly norm: Id<"STD">; readonly body: Id<"ENT"> | null }[];
  readonly rows: readonly string[];
  readonly registers: readonly Id<string>[];
  /** Another team's editions it rests on, by the id a leg names. */
  readonly imported: readonly string[];
  readonly editions: readonly EditionRef[];
  readonly conflicts: readonly string[];
  readonly outcomes: readonly string[];
  readonly credits: readonly {
    readonly key: string;
    readonly member: Actor;
    readonly credit: string;
    readonly level: CreditLevel;
    readonly at: Instant;
  }[];
  readonly digests: Readonly<Partial<Record<(typeof COMPARED)[number], string>>>;
};
