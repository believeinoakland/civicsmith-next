// The values a signed act passes through on its way in. Each is made by one step alone and read only here, so a step
// can be given nothing that the one before it did not judge.
import type { SshPublicKey } from "@civicsmith/found-signatures";
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { Actor } from "@civicsmith/kernel-store";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import type {
  ClearedEdition,
  ClearedEntry,
  Delivered,
  DocketEntry,
  EntryFacts,
  OwedFile,
  ReadyEdition,
  ReadyEntry,
  SignedAct,
  VerifiedEdition,
  VerifiedEntry,
} from "../contract.ts";
import type { Kernel } from "./kernel.ts";
import type { Written } from "./texts.ts";

/** The signature of one finding, document or observation, with what it is over. */
export type SignedPart = {
  readonly of: "finding" | "material";
  /** A finding's key, or a capture's digest. */
  readonly named: string;
  readonly id: Id<string>;
  readonly sha256: Sha256Hex;
  readonly signature: string;
};

type Signed = {
  readonly text: Written;
  readonly signature: string;
  readonly key: SshPublicKey;
  readonly signer: Actor;
};

/** An edition as it was verified. Its signer stays in memory for as long as the act takes, and is kept nowhere. */
export type EditionAct = Signed & {
  readonly is: "edition";
  readonly document: CaseDocument;
  /** The findings of the chain, then the documents and observations, in the document's order. */
  readonly parts: readonly SignedPart[];
  readonly owed: readonly OwedFile[];
};
export type EntryAct = Signed & {
  readonly is: "entry";
  readonly entry: DocketEntry;
  readonly project: Id<string>;
  readonly owed: readonly OwedFile[];
};

type Step = "verified" | "cleared" | "ready";

/** One act at one step: with what clearing was given, and, once ready, the size the store gave for each file and how many
 *  removals of each had ended before it was asked (`removalsOf`). */
export class Crossing<A extends EditionAct | EntryAct> {
  readonly #kernel: Kernel;
  readonly #step: Step;
  readonly act: A;
  readonly signedAct: SignedAct | null;
  readonly delivered: Delivered | null;
  readonly facts: EntryFacts | null;
  readonly sizes: ReadonlyMap<Sha256Hex, number>;
  readonly removals: readonly number[];

  constructor(
    kernel: Kernel,
    step: Step,
    act: A,
    said: {
      readonly signedAct?: SignedAct | null;
      readonly delivered?: Delivered | null;
      readonly facts?: EntryFacts | null;
      readonly sizes?: ReadonlyMap<Sha256Hex, number>;
      readonly removals?: readonly number[];
    } = {},
  ) {
    this.#kernel = kernel;
    this.#step = step;
    this.act = act;
    this.signedAct = said.signedAct ?? null;
    this.delivered = said.delivered ?? null;
    this.facts = said.facts ?? null;
    this.sizes = said.sizes ?? new Map();
    this.removals = said.removals ?? [];
    Object.freeze(this);
  }

  /** The act a value stands for, where this record made it at this step; any other value is a defect and throws. */
  static at(value: unknown, step: Step, is: "edition" | "entry" | "either", kernel?: Kernel): Crossing<never> {
    const made =
      typeof value === "object" &&
      value !== null &&
      #step in value &&
      value.#step === step &&
      (kernel === undefined || value.#kernel === kernel) &&
      (is === "either" || (value as Crossing<EditionAct | EntryAct>).act.is === is);
    if (!made) throw new TypeError(`publication: not ${is === "either" ? "an act" : `an ${is}`} it ${step}`);
    return value as Crossing<never>;
  }
}

export const verifiedEdition = (kernel: Kernel, value: VerifiedEdition): Crossing<EditionAct> =>
  Crossing.at(value, "verified", "edition", kernel);
export const clearedEdition = (kernel: Kernel, value: ClearedEdition): Crossing<EditionAct> =>
  Crossing.at(value, "cleared", "edition", kernel);
export const readyEditionOf = (kernel: Kernel, value: ReadyEdition): Crossing<EditionAct> =>
  Crossing.at(value, "ready", "edition", kernel);
export const verifiedEntry = (kernel: Kernel, value: VerifiedEntry): Crossing<EntryAct> =>
  Crossing.at(value, "verified", "entry", kernel);
export const clearedEntry = (kernel: Kernel, value: ClearedEntry): Crossing<EntryAct> =>
  Crossing.at(value, "cleared", "entry", kernel);
export const readyEntryOf = (kernel: Kernel, value: ReadyEntry): Crossing<EntryAct> =>
  Crossing.at(value, "ready", "entry", kernel);
export const clearedEither = (value: ClearedEdition | ClearedEntry, kernel?: Kernel): Crossing<EditionAct | EntryAct> =>
  Crossing.at(value, "cleared", "either", kernel);
