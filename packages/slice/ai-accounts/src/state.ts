// The state of the accounts: what they were given at the start, the catalog beneath them, and what tells how much of
// them is used.
import { type CatalogHeld, catalogHeld } from "@civicsmith/slice-ai-catalog";
import type { AiAccountsStart } from "../contract.ts";
import type { UseOfAccounts } from "./between.ts";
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
  registerUse(use: UseOfAccounts): void {
    if (this.#use !== null) throw new TypeError("ai-accounts: what tells of the use of accounts is registered already");
    this.#use = use;
  }
}
