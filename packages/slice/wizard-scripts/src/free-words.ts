// Where an AI's own words stand in a script it proposes, what a call is told of them, and whose they are once a member
// took the script up.
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { freeWordsOf, type OpenProposal, proposalsTold, type Uptake, withoutFreeWords } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import type { State } from "./state.ts";
import { BODY, DECISION, TAKEN, VERSION } from "./tables.ts";

/** A script is its words: its name, and what each step says. An act is among them, since a proposal is judged by none
 *  that exist; the script it is for, a screen and a side trip are looked up as it is sent. */
// canon:3c03sk — Proposal
export const SCRIPT_FREE_WORDS: typeof C.SCRIPT_FREE_WORDS = freeWordsOf<C.ScriptProposal>({
  "body.name": "whole",
  "body.steps.*.what": "whole",
  "body.steps.*.why": "whole",
  "body.steps.*.draft": "whole",
  "body.steps.*.act": "whole",
  "body.steps.*.screen": null,
  "body.steps.*.trip": null,
  script: null,
});

/** How a member took a script up: `null` while none did. What they wrote in its place is the version it became, by its
 *  text; once that is gone every word counts as changed. */
type HowTaken = Uptake<C.ScriptProposal | null>;
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
function howTaken(state: State, proposal: string): HowTaken | null {
  const [row] = state.rows(
    sql`SELECT v.script, v.began, b.body FROM ${VERSION} v LEFT JOIN ${BODY} b ON b.script = v.script AND b.version = v.version WHERE v.how = 'proposed' AND json_extract(v.began, '$.proposal') = ${proposal} AND v.script IN (SELECT script FROM ${DECISION} WHERE proposal = ${proposal} UNION ALL SELECT script FROM ${TAKEN} WHERE proposal = ${proposal})`,
  );
  if (row === undefined) return null;
  const { uptake } = JSON.parse(String(row.began)) as { readonly uptake: HowTaken["uptake"] };
  if (uptake === "as_proposed") return { uptake };
  const content = row.body === null ? null : { script: String(row.script), body: JSON.parse(String(row.body)) };
  return { uptake, content };
}

/** Who sent a proposal and when, by its row, with what it says: `null` once its text went. */
export type Sent = {
  readonly id: string;
  readonly by: string;
  readonly machine: boolean;
  readonly at: OpenProposal<C.ScriptProposal>["at"];
  readonly proposal: C.ScriptProposal | null;
};
/** What stands for a text that went, to judge who may know that one stood. */
const SAID: C.ScriptProposal = { script: null, body: { name: "a script", steps: [] } };

/** Whether a proposal says what is an AI's own: what a member proposed, took up as it was, or left as it was
 *  throughout is theirs. */
export const isTheAis = (state: State, { id, machine, proposal }: Sent): boolean =>
  machine &&
  withoutFreeWords<C.ScriptProposal | null>(SCRIPT_FREE_WORDS, proposal ?? SAID, howTaken(state, id)) === null;

/** What tells each proposal of one answer to a call that may see what it names: `null` where it is an AI's own words and
 *  the call may not see all that these rest on, and to it there is none, also once they went; else without why another
 *  member set it aside. Nothing in a script can be left out, so what is told is what is held, and is taken up as such. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export function tellingTo(
  state: State,
  ctx: CallContext,
): <T extends Pick<OpenProposal<C.ScriptProposal>, "aside">>(sent: Sent, more: T) => T | null {
  const tells = proposalsTold(state.given.work, ctx, SCRIPT_FREE_WORDS);
  return (sent, more) => {
    const told = tells(
      sent,
      { ...more, proposal: sent.proposal ?? SAID },
      sent.machine ? howTaken(state, sent.id) : null,
    );
    if (told === null) return null;
    const { proposal: _, ...rest } = told;
    return rest as unknown as typeof more;
  };
}
