// The values a signed entry passes through on its way in. Each is made by one step alone and read only here, so a step
// can be given nothing that the one before it did not judge.
import type { SshPublicKey } from "@civicsmith/found-signatures";
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { Actor } from "@civicsmith/kernel-store";
import type * as Contract from "../contract.ts";
import type { Delivered, DocketEntry, EntryFacts, StoredFileAsked } from "../contract.ts";
import { Kernel } from "./kernel.ts";
import type { Written } from "./texts.ts";

/** An entry as it was verified. Its signer stays in memory for as long as the act takes, and is kept nowhere. */
export type EntryAct = {
  readonly entry: DocketEntry;
  readonly text: Written;
  readonly signature: string;
  readonly key: SshPublicKey;
  readonly signer: Actor;
  readonly project: Id<string>;
  /** The one file it carries, or `null`. */
  readonly file: Sha256Hex | null;
};

/** What clearing was given. */
export type Said = { readonly delivered: Delivered; readonly facts: EntryFacts };
/** What each step adds: clearing, what it was given; finding ready, its file as the store had it, `null` for none. */
type Added = {
  readonly verified: null;
  readonly cleared: Said;
  readonly ready: Said & { readonly stored: StoredFileAsked | null };
};
type Step = keyof Added;

/** One entry at one step. */
export class Crossing<S extends Step> {
  readonly #kernel: Kernel;
  readonly #step: S;
  readonly act: EntryAct;
  readonly added: Added[S];

  constructor(kernel: Kernel, step: S, act: EntryAct, added: Added[S]) {
    this.#kernel = kernel;
    this.#step = step;
    this.act = act;
    this.added = added;
    Object.freeze(this);
  }

  /** The entry a value stands for, where this docket made it at this step; any other value is a defect and throws. */
  static at<S extends Step>(value: unknown, step: S, kernel?: Kernel): Crossing<S> {
    if (
      typeof value !== "object" ||
      value === null ||
      !(#step in value) ||
      (value.#step as Step) !== step ||
      (kernel !== undefined && value.#kernel !== kernel)
    )
      throw new TypeError(`public-docket: not an entry it ${step === "ready" ? "found ready" : step}`);
    return value as unknown as Crossing<S>;
  }
}

export const fileOfEntry: typeof Contract.fileOfEntry = (entry, docket) =>
  Crossing.at(entry, "cleared", docket === undefined ? undefined : Kernel.of(docket)).act.file;
