// By which prepared case a finding of a held case stands now: the one it was pinned in, or the one prepared after it for
// the same edition.
import type { HeldState } from "../contract.ts";

/** The last one prepared for the same edition of the same case, where that is another: how it stands, and whether the
 *  finding is in it. */
export type Later = { readonly stands: HeldState["is"]; readonly holds: boolean };

/** The table. Across: the last one prepared for that edition; down: the one it was pinned in.
 *
 *  |              | none | without the finding | void | held, published or can't be told |
 *  |--------------|------|---------------------|------|----------------------------------|
 *  | held         | own  | own                 | own  | own                              |
 *  | can't be told| own  | own                 | own  | own                              |
 *  | published    | own  | own                 | own  | own                              |
 *  | void         | own  | own                 | own  | later                            |
 *
 *  A later one never stands in for a check that holds, or of which it can't be told whether it does. */
// canon:pqeqn9 — A determination may rest on findings of a held case, and says so
// canon:t1ys5v — A determination resting on held findings moves to the edition when the case is published
// canon:8ghvb1 — Undetermined is a first-class answer
export const standsBy = (own: HeldState["is"], later: Later | null): "own" | "later" =>
  own === "void" && later?.holds === true && later.stands !== "void" ? "later" : "own";
