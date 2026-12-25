// The state of the use of accounts: what it was given at the start, and the catalog and the accounts beneath it.
import type { KeepAwayReader } from "@civicsmith/kernel-authority";
import {
  type AccountsHeld,
  accountsHeld,
  type SuggestionsReader,
  suggestionsReader,
} from "@civicsmith/slice-ai-accounts";
import { type CatalogHeld, catalogHeld, keepAwayReader } from "@civicsmith/slice-ai-catalog";
import type { AiUseRoot, AiUseStart } from "../contract.ts";
import { Running } from "./running.ts";

export class UseState extends Running {
  readonly given: AiUseStart;
  readonly accounts: AccountsHeld;
  readonly suggests: SuggestionsReader;
  readonly catalog: CatalogHeld;
  /** What is kept from AI now, or `null` where it cannot be read. */
  readonly keptNow: KeepAwayReader;

  constructor(given: AiUseStart) {
    super(given);
    this.given = given;
    this.accounts = accountsHeld(given.accounts);
    this.suggests = suggestionsReader(given.accounts);
    this.catalog = catalogHeld(given.catalog);
    this.keptNow = keepAwayReader(given.catalog);
  }

  static of(root: AiUseRoot): UseState {
    const held: object = root;
    if (!(held instanceof UseState)) throw new TypeError("ai-use: the hold was not made by startAiUse");
    return held;
  }
}
