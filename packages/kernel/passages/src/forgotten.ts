// Removing for good what an AI wrote, once something that its run had read is expunged: rows of whatever document, by an
// expunging of the package's own in one transaction, the way that the document went.
// canon:2fvj3r — Expunging
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
import type { Outcome } from "@civicsmith/kernel-grammar";
import { askHoldOf, expunge, type Row, type TableDeclaration, transact } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { addAgain } from "./expunged.ts";
import { accept, refuse } from "./outcome.ts";

type Kept = Extract<Awaited<ReturnType<ReturnType<typeof C.forgetsWords>>>, { readonly ok: false }>["code"];
/** What a removal is stopped by, thrown so that the package's own work needn't ask of each row. */
class Stopped extends Error {
  readonly code: Kept;
  constructor(code: Kept) {
    super(code);
    this.code = code;
  }
}

export const forgetsWords: typeof C.forgetsWords =
  ({ store, producedBy, forget }) =>
  (of, { ground, by, follows }) => {
    const asking = { over: { form: "whole" }, ground: ground.ground, ...(follows && { follows }) } as const;
    return askHoldOf(store, asking, (hold) =>
      transact(store, { producedBy, actor: by }, (tx): Outcome<boolean, Kept> => {
        let went = false;
        const take = (table: TableDeclaration, key: Row): void => {
          const left = expunge(tx, table, key, ground, by, hold);
          if (left.ok) {
            went = true;
            return;
          }
          const { code } = left;
          if (code === "nothing_to_expunge") return;
          if (code === "ground_incomplete" || code === "hold_in_place" || code === "hold_unknown")
            throw new Stopped(code);
          throw new TypeError(`passages: a removal of an AI's words was refused (${code})`);
        };
        try {
          forget(tx, of, {
            take,
            put: (table, key, row, changed) => {
              take(table, key);
              addAgain(tx, table, { ...row, ...changed });
            },
          });
        } catch (error) {
          if (error instanceof Stopped) return refuse(error.code);
          throw error;
        }
        return accept(went);
      }),
    );
  };
