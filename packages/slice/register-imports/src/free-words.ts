// Where an AI's own words stand in what it proposes here, what a call is told of them, and what is left of them once
// something that the AI's run had read is expunged.
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { freeWordsOf, proposalsTold, type Uptake, withoutFreeWords } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import type { Held, HowTaken } from "./assisted.ts";
import type { State } from "./state.ts";

/** Whatever a search is to find, a number, an amount and a day among them, and a number to watch are the AI's own
 *  words, held to nothing; why stands beside. All else is looked up as it is sent, or is a word of a closed list. */
// canon:3c03sk — Proposal
export const REGISTERS_FREE_WORDS: typeof C.REGISTERS_FREE_WORDS = freeWordsOf<C.RegisterProposal>({
  why: "beside",
  "filter.names.*": "whole",
  "filter.organizations.*": "whole",
  "filter.identifiers.*.value": "whole",
  "filter.identifiers.*.is": "whole",
  "filter.identifiers.*.space": "whole",
  "filter.amount.from": "whole",
  "filter.amount.to": "whole",
  "filter.days.from": "whole",
  "filter.days.to": "whole",
  "filter.places.*": "whole",
  "filter.entryKinds.*": "whole",
  value: "whole",
  propose: null,
  "registers.*": null,
  row: null,
  heading: null,
  entity: null,
  register: null,
  is: null,
  project: null,
});

/** What tells each proposal of one answer to a call that may see what it names: `null` where it is an AI's own words and
 *  the call may not see all that these rest on, and to it there is none; else without why, and without why another member
 *  set it aside. Made anew for each answer, and used before anything is waited for. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export function tellingTo(state: State, ctx: CallContext): (held: Held, how?: Uptake<JsonValue> | null) => Held | null {
  const tells = proposalsTold(state.given.work, ctx, REGISTERS_FREE_WORDS);
  return (held, how = held.how) => tells({ by: held.by, machine: held.machine, at: held.made }, held, how);
}
/** What is left of a proposal once the AI's words are gone that no member made theirs; `null` where nothing is. */
// canon:2fvj3r — Expunging
export const leftOf = (proposal: C.RegisterProposal, how: HowTaken | null): C.RegisterProposal | null =>
  withoutFreeWords(REGISTERS_FREE_WORDS, proposal, how);
