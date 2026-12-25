// The state of the accounts: what they were given at the start, the catalog beneath them, and what tells how much of
// them is used.
import type { Outcome } from "@civicsmith/kernel-grammar";
import { type CatalogHeld, catalogHeld } from "@civicsmith/slice-ai-catalog";
import type { AiAccountsRoot, AiAccountsStart, UseOfAccounts, UseRegistered } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { Running } from "./running.ts";

export class AiState extends Running {
  readonly given: AiAccountsStart;
  readonly catalog: CatalogHeld;
  #use: UseOfAccounts | null = null;

  constructor(given: AiAccountsStart) {
    super(given);
    this.given = given;
    this.catalog = catalogHeld(given.catalog);
  }

  /** What is used of accounts. Until it is told, no limit can be, and whatever would show an account throws. */
  get use(): UseOfAccounts {
    if (this.#use === null) throw new TypeError("ai-accounts: nothing tells yet what is used of an account");
    return this.#use;
  }

  /** Takes what tells of the use; there is one. */
  registerUse(use: UseOfAccounts): Outcome<true, UseRegistered> {
    if (this.#use !== null) return refuse("use_registered");
    this.#use = use;
    return accept(true);
  }

  static of(root: AiAccountsRoot): AiState {
    const held: object = root;
    if (!(held instanceof AiState)) throw new TypeError("ai-accounts: the hold was not made by startAiAccounts");
    return held;
  }
}
