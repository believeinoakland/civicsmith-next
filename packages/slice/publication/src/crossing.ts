// The values a signed edition passes through on its way in. Each is made by one step alone and read only here, so a step
// can be given nothing that the one before it did not judge.
import type { SshPublicKey } from "@civicsmith/found-signatures";
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { Actor } from "@civicsmith/kernel-store";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import type { OwedFile, RuleFiles, SignedAct } from "../contract.ts";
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

/** An edition as it was verified. Its signer stays in memory for as long as the act takes, and is kept nowhere. */
export type EditionAct = {
  readonly text: Written;
  readonly signature: string;
  readonly key: SshPublicKey;
  readonly signer: Actor;
  readonly document: CaseDocument;
  /** The findings of the chain, then the documents and observations, in the document's order. */
  readonly parts: readonly SignedPart[];
  readonly owed: readonly OwedFile[];
  /** The lists and profiles its rules are worked out by, as they were shipped when it was verified. */
  readonly shipped: RuleFiles["files"];
};

/** What each step adds: clearing, what it was given; finding ready, the size the store gave for each file and how many
 *  removals of each had ended before it was asked (`removalsOf`). */
type Added = {
  readonly verified: null;
  readonly cleared: SignedAct;
  readonly ready: {
    readonly signedAct: SignedAct;
    readonly sizes: ReadonlyMap<Sha256Hex, number>;
    readonly removals: readonly number[];
  };
};
type Step = keyof Added;

/** One edition at one step. */
export class Crossing<S extends Step> {
  readonly #kernel: Kernel;
  readonly #step: S;
  readonly act: EditionAct;
  readonly added: Added[S];

  constructor(kernel: Kernel, step: S, act: EditionAct, added: Added[S]) {
    this.#kernel = kernel;
    this.#step = step;
    this.act = act;
    this.added = added;
    Object.freeze(this);
  }

  /** Whether a value is an edition at any step, so that anything else is the docket's to know. */
  static is(value: object): boolean {
    return #step in value;
  }

  /** The edition a value stands for, where this record made it at this step; any other value is a defect and throws. */
  static at<S extends Step>(value: unknown, step: S, kernel?: Kernel): Crossing<S> {
    if (
      typeof value !== "object" ||
      value === null ||
      !(#step in value) ||
      (value.#step as Step) !== step ||
      (kernel !== undefined && value.#kernel !== kernel)
    )
      throw new TypeError(`publication: not an edition it ${step === "ready" ? "found ready" : step}`);
    return value as unknown as Crossing<S>;
  }
}
