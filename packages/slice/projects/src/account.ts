// An account a member gave, folded from the acts on it: a status report, an interview, a shared note or a claim. Pure.
import type { Id } from "@civicsmith/kernel-grammar";
import type * as C from "../contract.ts";
import { type AccountDid, type Act, isAct } from "./acts.ts";
import type { Book } from "./books.ts";

export type Account = {
  readonly id: C.AccountId;
  readonly kept: Act<Extract<AccountDid, { readonly did: "kept" }>>;
  readonly steps: readonly Id<string>[];
  readonly found: Act<Extract<AccountDid, { readonly did: "tied_found" }>> | null;
  readonly withdrawn: Act | null;
};

export function foldAccount({ id, acts }: Pick<Book, "id" | "acts">): Account {
  const kept = acts[0];
  if (kept === undefined || !isAct(kept, "kept"))
    throw new TypeError("projects: an account does not begin by being kept");
  const steps = new Set<Id<string>>();
  let found: Account["found"] = null;
  let withdrawn: Act | null = null;
  for (const act of acts) {
    if (isAct(act, "tied_step")) steps.add(act.step);
    if (isAct(act, "tied_found")) found = act.found === null ? null : act;
    if (act.did === "withdrawn") withdrawn = act;
  }
  return { id: id as C.AccountId, kept, steps: [...steps], found, withdrawn };
}
