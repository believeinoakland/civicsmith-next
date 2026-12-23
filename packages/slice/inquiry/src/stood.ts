// How what a leg names stood when the leg was written: what a later reading is compared with, to say what became of it.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CitedReading } from "../contract.ts";

export type Stood = {
  /** How a question of this team's then read. */
  readonly cited: CitedReading | null;
  /** When its own conclusion then stood, `null` where it had none. */
  readonly concludedAt: Instant | null;
  /** The version of the obligation, and where its occurrence stood. */
  readonly obligation: { readonly version: number; readonly state: string | null } | null;
  /** The event that started the occurrence, seen as its documents are. */
  readonly event: Id<string> | null;
  /** The things a leg's grade was read through, which are no leg. */
  readonly through: readonly Id<string>[];
};

export const NOTHING_STOOD: Stood = Object.freeze({
  cited: null,
  concludedAt: null,
  obligation: null,
  event: null,
  through: [],
});
