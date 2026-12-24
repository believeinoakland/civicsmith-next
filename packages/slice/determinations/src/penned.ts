// The words one act writes, gathered as what it states is judged and kept only once the act lands.
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { DeterminationActId, TextMalformed, Wording } from "../contract.ts";
import type { Slot } from "./held.ts";
import { accept, type Judged, refuse } from "./outcome.ts";
import { runIn } from "./state.ts";
import { WORDS } from "./tables.ts";
import { textOf } from "./values.ts";

export class Penned {
  readonly act: DeterminationActId;
  readonly #words = new Map<string, string>();

  constructor(act: DeterminationActId) {
    this.act = act;
  }

  /** Takes a text and its place in what the act states, and answers where it will stand. */
  // canon:711200 — A published case says, from the record, which of its parts the assistant drafted
  take(place: string, { words, drafted }: Wording, most: number): Judged<Slot, TextMalformed> {
    const text = textOf(words, most);
    if (text === null) return refuse("text_malformed");
    this.#words.set(place, text);
    return accept({ act: this.act, place, drafted });
  }
  takeOrNull(place: string, wording: Wording | null, most: number): Judged<Slot | null, TextMalformed> {
    return wording === null ? accept(null) : this.take(place, wording, most);
  }

  keep(tx: Transaction, bundle: string, project: string): void {
    for (const [place, words] of this.#words)
      runIn(
        tx,
        sql`INSERT INTO ${WORDS} (act, place, bundle, project, words) VALUES (${this.act}, ${place}, ${bundle}, ${project}, ${words})`,
      );
  }
}
