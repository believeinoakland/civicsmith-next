// Members' words: written once, under the act that wrote them; read, with why they are gone where they are; and an act
// itself, as it is written. A text's states are two: held, and expunged, which is told by its act, whose `wrote` still
// names the slot. A slot that `wrote` doesn't name was never given.
import type { Instant } from "@civicsmith/kernel-grammar";
import { type Actor, allocateId, sql, type Transaction } from "@civicsmith/kernel-store";
import type { DraftMark } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { ACT_ID } from "./declare.ts";
import type { PlanRows, Said, WordsAt } from "./rows.ts";
import type { Eyes } from "./sight.ts";
import { appendTo, type Did, runIn, type State } from "./state.ts";
import { ACT, WORDS } from "./tables.ts";
import { must, type Text } from "./values.ts";

/** What stands in a slot, whoever asks: the words, or `null` once they were expunged. */
export const heldAt = (rows: PlanRows, { act, slot }: WordsAt): string | null => rows.texts.get(act)?.get(slot) ?? null;

/** A text as a call is given it. One that would tell of a source is kept from a call that a published case alone let
 *  in; one expunged reads so to everybody. */
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
export function writtenAt(rows: PlanRows, eyes: Eyes, at: WordsAt): C.Written {
  const drafted = rows.act(at.act).wrote[at.slot] ?? null;
  const words = heldAt(rows, at);
  if (words === null) return { act: at.act, words, gone: "expunged", drafted };
  if (eyes.tellsOfSource(at.act)) return { act: at.act, words: null, gone: "source", drafted };
  return { act: at.act, words, gone: null, drafted };
}
export const writtenOrNone = (rows: PlanRows, eyes: Eyes, at: WordsAt | null): C.Written | null =>
  at === null ? null : writtenAt(rows, eyes, at);

/** One act as it is written, in an open transaction: first its texts, each into a slot of its own, and then the act
 *  (`done`), which is written once and never changed. An act that is never `done` is a defect of whoever began it. */
export class Writing {
  readonly tx: Transaction;
  readonly plan: C.PlanId;
  readonly by: Actor | null;
  readonly at: Instant;
  readonly act: C.PlanActId;
  readonly #wrote: Record<string, DraftMark | null> = {};
  constructor(
    tx: Transaction,
    of: { readonly plan: C.PlanId; readonly by: Actor | null; readonly at: Instant; readonly act: C.PlanActId },
  ) {
    this.tx = tx;
    this.plan = of.plan;
    this.by = of.by;
    this.at = of.at;
    this.act = of.act;
  }

  /** Writes a text, and answers where it stands. */
  write(slot: string, { words, drafted }: Text): WordsAt {
    runIn(
      this.tx,
      sql`INSERT INTO ${WORDS} (act, slot, plan, words) VALUES (${this.act}, ${slot}, ${this.plan}, ${words})`,
    );
    this.#wrote[slot] = drafted;
    return { act: this.act, slot };
  }
  /** Writes a text in the place of one before it, or keeps that one where the words are the same, so that a text sent
   *  back as it was read stays the act's that wrote it, and expunging that act removes it wherever it stands. One
   *  expunged is never the same as another. `alike` says what the same words are. */
  replace(
    slot: string,
    text: Text,
    before: WordsAt | null,
    rows: PlanRows,
    alike: (words: string) => string = (words) => words,
  ): WordsAt {
    const held = before === null ? null : heldAt(rows, before);
    return before !== null && held !== null && alike(held) === alike(text.words) ? before : this.write(slot, text);
  }
  /** Writes the act: what it did, what it concerns, what it says beside words, and the words the history shows for it,
   *  its own or another act's of the same commit. */
  done<D extends Did>(
    did: D,
    { on, said, why }: { readonly on: string | null; readonly said: Said[D]; readonly why: WordsAt | null },
  ): C.PlanActId {
    appendTo(this.tx, ACT, {
      act: this.act,
      plan: this.plan,
      did,
      on_id: on,
      detail: JSON.stringify(said),
      wrote: JSON.stringify(this.#wrote),
      why: why === null ? null : JSON.stringify(why),
      by_actor: this.by,
      at: this.at,
    });
    return this.act;
  }
}
/** A new act's id. */
export const newAct = (tx: Transaction, state: State): C.PlanActId =>
  must(allocateId(tx, ACT_ID, state.year(), null), "an act's id") as string as C.PlanActId;
/** Begins an act on a plan; `by` is `null` for the machine's own marks. */
export const beginAct = (tx: Transaction, state: State, plan: C.PlanId, by: Actor | null, at: Instant): Writing =>
  new Writing(tx, { plan, by, at, act: newAct(tx, state) });
