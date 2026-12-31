// Where an AI's own words stand in a guide that it proposes, which is all that the guide says; what a call is told of one;
// and whose the words are once a member took it up.
import type { Instant, JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Actor, Row } from "@civicsmith/kernel-store";
import { freeWordsOf, proposalsTold, type Uptake, withoutFreeWords } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { json, textOrNull } from "./shapes.ts";
import type { GuidesState } from "./state.ts";

/** What a guide would say is what is proposed. The kinds that are recognized or can be started are looked up as it is sent,
 *  and so is the guide it is written from. */
// canon:3c03sk — Proposal
export const GUIDE_FREE_WORDS: typeof C.GUIDE_FREE_WORDS = freeWordsOf<C.GuideProposal>({
  "body.document.name": "whole",
  "body.items.*.label": "whole",
  "body.items.*.lookFor": "whole",
  "body.items.*.where": "whole",
  "body.items.*.route": "whole",
  "body.items.*.expect": "whole",
  "body.items.*.citation": "whole",
  "body.items.*.after.*": "whole",
  "body.purpose": null,
  "body.document.by": null,
  "body.document.key": null,
  "body.action": null,
  basedOn: null,
  "basedOn.profile": null,
  "basedOn.action": null,
  "basedOn.digest": null,
});

/** Whether a member who took a proposal up left every word of it as it was, so that all of it is theirs. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const isLeftWhole = (held: C.GuideProposal, content: C.GuideProposal): boolean =>
  withoutFreeWords<JsonValue>(GUIDE_FREE_WORDS, held as JsonValue, {
    uptake: "edited",
    content: content as JsonValue,
  }) !== null;
/** How a proposal was taken up, by its row; `null` while it wasn't. Where a member changed a word, all of it is the AI's
 *  still. A row from before that was kept counts as changed. */
function howTaken({ uptake = null, theirs = null }: Row): Uptake<JsonValue> | null {
  if (uptake === null) return null;
  return uptake === "as_proposed" || Number(theirs) === 1
    ? { uptake: "as_proposed" }
    : { uptake: "edited", content: null };
}

/** What stands for a text that was expunged, so that whether there was one is told to nobody who couldn't be told it. */
const GONE = { body: { document: { name: "gone" } } };
/** What tells each proposal of one answer to a call, by its row with its text (`body`) and why it was set aside
 *  (`reason`): `null` where it is an AI's words and the call may not see all that these rest on, its text expunged or not;
 *  else the row, without why another member set it aside where the call may not see all of that. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export function tellingTo(state: GuidesState, ctx: CallContext): (row: Row) => Row | null {
  const tells = proposalsTold(state.given.work, ctx, GUIDE_FREE_WORDS);
  return (row) => {
    const { proposer, machine, made_at, body = null, aside_by = null, aside_at, reason = null } = row;
    const made = { by: String(proposer), machine: Number(machine) === 1, at: String(made_at) as Instant };
    const aside =
      aside_by === null
        ? null
        : { by: String(aside_by) as Actor, at: String(aside_at) as Instant, reason: textOrNull(reason) };
    const told = tells(made, { proposal: body === null ? GONE : json<JsonValue>(body), aside }, howTaken(row));
    if (told === null) return null;
    // Once an AI's text is gone, why it was set aside is what a hold kept: as gone to whoever may not be told all of it,
    // its writer too, so that nobody sees it go once no hold stands.
    const isLeft = made.machine && body === null && tells(made, { proposal: GONE }) === null;
    return { ...row, reason: isLeft ? null : (told.aside?.reason ?? null) };
  };
}

/** Whether what is held of a proposal is an AI's words that no member made theirs. */
export const isTheAis = (row: Row): boolean => Number(row.machine) === 1 && howTaken(row)?.uptake !== "as_proposed";

/** Whether a call may be told whatever words a machine's proposal holds, or held, by its row. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export function readsAllOf(state: GuidesState, ctx: CallContext, { proposer, machine, made_at }: Row): boolean {
  const made = { by: String(proposer), machine: Number(machine) === 1, at: String(made_at) as Instant };
  return proposalsTold(state.given.work, ctx, GUIDE_FREE_WORDS)(made, { proposal: GONE }) !== null;
}
