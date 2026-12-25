// The state of the use of accounts: what it was given at the start, the catalog beneath it, and the accounts, which it
// asks by `AccountsHeld` alone.
import type { KeepAwayReader, ProjectReader } from "@civicsmith/kernel-authority";
import type { PackageOps } from "@civicsmith/kernel-ops";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import {
  type AiCatalogRoot,
  type CatalogHeld,
  catalogHeld,
  keepAwayReader,
  type SendToService,
} from "@civicsmith/slice-ai-catalog";
import type { HiddenReader, JoinedReader, SuggestionsReader } from "../../contract.ts";
import type { AccountsHeld } from "../between.ts";
import { type RunBy, Running } from "../running.ts";

export type UseStart = RunBy & {
  readonly catalog: AiCatalogRoot;
  readonly accounts: AccountsHeld;
  readonly suggests: SuggestionsReader;
  readonly ops: PackageOps;
  readonly scheduler: SchedulerHold;
  readonly send: SendToService | null;
  readonly joined: JoinedReader;
  readonly hidden: HiddenReader;
  readonly projects: ProjectReader;
};

export class UseState extends Running {
  readonly given: UseStart;
  readonly accounts: AccountsHeld;
  readonly catalog: CatalogHeld;
  /** What is kept from AI now, or `null` where it cannot be read. */
  readonly keptNow: KeepAwayReader;

  constructor(given: UseStart) {
    super(given);
    this.given = given;
    this.accounts = given.accounts;
    this.catalog = catalogHeld(given.catalog);
    this.keptNow = keepAwayReader(given.catalog);
  }
}
