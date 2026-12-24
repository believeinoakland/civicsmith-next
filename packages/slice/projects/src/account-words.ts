// Whose words of an account are gone though a row still holds them: one its author withdrew, a claim quoted from it, and
// one that named a document since expunged, whose removal waits for a litigation hold's release.

import { sql } from "@civicsmith/kernel-store";
import type { WordsGone } from "../contract.ts";
import { foldAccount } from "./account.ts";
import { booksOf } from "./books.ts";
import type { Shelf } from "./state.ts";
import { AT } from "./tables.ts";

/** The name a wait to forget an account's words is kept under. */
export const WAITS = "forget ";

export class ClosedAccounts {
  readonly #gone: ReadonlyMap<string, Exclude<WordsGone, "source">>;
  constructor(gone: ReadonlyMap<string, Exclude<WordsGone, "source">>) {
    this.#gone = gone;
  }
  gone(account: string): Exclude<WordsGone, "source"> | null {
    return this.#gone.get(account) ?? null;
  }
}

// canon:2nbsas — A private note shared with a project is narrative: never evidence, never published, and withdrawable
export function closedAccounts(shelf: Shelf): ClosedAccounts {
  const all = booksOf(shelf, "account").map(foldAccount);
  const waiting = new Set(
    shelf
      .rows(
        sql`SELECT name FROM ${AT} WHERE project = ${shelf.project} AND substr(name, 1, ${WAITS.length}) = ${WAITS}`,
      )
      .map(({ name }) => String(name).slice(WAITS.length)),
  );
  const gone = new Map<string, Exclude<WordsGone, "source">>();
  for (const { id, withdrawn } of all) {
    if (withdrawn !== null) gone.set(id, "withdrawn");
    else if (waiting.has(id)) gone.set(id, "expunged");
  }
  for (const { id, kept } of all) {
    const of = kept.from === null ? undefined : gone.get(kept.from);
    if (of !== undefined && !gone.has(id)) gone.set(id, of);
  }
  return new ClosedAccounts(gone);
}
