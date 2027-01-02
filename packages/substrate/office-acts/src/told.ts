// What a call is told of a proposal: nothing of one whose project, document or words it may not see; of an AI's, why it was
// made and why another member set it aside only where the call may see all that the run had read by then. Every read of a
// proposal and every act on one asks it here.
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
import type { Instant, JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Row } from "@civicsmith/kernel-store";
import { proposalsTold, type SetAside, type Uptake } from "@civicsmith/kernel-work";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import { eventKnownAs } from "@civicsmith/substrate-time";
import type { ActAsked, StatementProposal } from "../contract.ts";
import { OFFICE_ACTS_FREE_WORDS } from "./declare.ts";
import type { Sight } from "./reading.ts";
import { json, text, textOrNull } from "./shapes.ts";
import { type ActsState, seesProject } from "./state.ts";

/** What a proposal's row proposes, as it is held, where the call may see it but for its act: its project, its document as
 *  it was read, and its words; and knew the act's event by the id held, which is told by the one it knows. It reads `project`, `proposal` and `made_at`. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function proposedIn(ctx: CallContext, sight: Sight, row: Row): StatementProposal | null {
  const project = textOrNull(row.project);
  if (project !== null && !seesProject(ctx, project)) return null;
  const proposal = json<StatementProposal | null>(row.proposal);
  if (proposal === null || !isGiven(sight, proposal.cites, row.made_at)) return null;
  const { act } = proposal;
  if (!("event" in act)) return proposal;
  if (!sight.knew(act.event, text(row.made_at) as Instant)) return null;
  return { ...proposal, act: { ...act, event: sight.called(act.event) } };
}

/** An act as a proposal is kept of it: its event by the id that the call knows it by, whichever it sent, so that what it
 *  proposed is told to it still once two events that were joined are parted. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const actKept = (state: ActsState, ctx: CallContext, act: ActAsked): ActAsked =>
  "event" in act ? { ...act, event: eventKnownAs(state.given.time, ctx, act.event) } : act;

const isGiven = (sight: Sight, cites: CitedPassage, at: unknown): boolean =>
  sight.shows(cites.document, text(at) as Instant) && sight.gives(cites);

/** How a member took a proposal up, or `null` while none did. Nor is it told of an edit, or a member's own words, whose
 *  passage doesn't count: what it left as it was is the member's own only by that edit. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export function takenIn(
  { uptake, taken_at: at }: Row,
  counts: (cites: CitedPassage, at: Instant) => boolean,
): Uptake<StatementProposal> | null {
  if (uptake === null || uptake === undefined) return null;
  const taken = json<Uptake<StatementProposal>>(uptake);
  if (taken.uptake === "as_proposed") return taken;
  // What the member wrote is taken out once the document it cites is gone.
  const { content } = taken as { readonly content?: StatementProposal };
  return content !== undefined && counts(content.cites, text(at) as Instant) ? taken : null;
}

/** A proposal as a call is told it, and, of one that was set aside, by whom, when and why. */
export type Told = { readonly proposal: StatementProposal; readonly aside?: SetAside };

/** That a member took it up, of whose edit the call isn't told: no word of it is theirs to this call, which is told of it
 *  all the same. */
const UNTOLD: Uptake<JsonValue> = { uptake: "own_words", content: null };

/** Tells the proposals of one answer, or of one act's turn; it is made anew for the next, and after anything that is
 *  waited for. */
export function tellingTo(state: ActsState, ctx: CallContext, sight: Sight): (row: Row | undefined) => Told | null {
  const told = proposalsTold(state.given.work, ctx, OFFICE_ACTS_FREE_WORDS);
  return (row) => {
    const proposal = row === undefined ? null : proposedIn(ctx, sight, row);
    if (row === undefined || proposal === null) return null;
    const made = { by: text(row.proposer), machine: Number(row.machine) === 1, at: text(row.made_at) as Instant };
    const isGivenTo = (cites: CitedPassage, at: Instant) => isGiven(sight, cites, at);
    const taken = takenIn(row, isGivenTo) ?? (row.uptake == null ? null : UNTOLD);
    const aside = row.aside_by === null ? null : asideOf(row);
    const held = { proposal: proposal as unknown as JsonValue, ...(aside && { aside }) };
    return told(made, held, taken as unknown as Uptake<JsonValue> | null) as unknown as Told | null;
  };
}

const asideOf = (row: Row): SetAside => ({
  by: row.aside_by as SetAside["by"],
  at: text(row.aside_at) as Instant,
  reason: textOrNull(row.aside_reason),
});
