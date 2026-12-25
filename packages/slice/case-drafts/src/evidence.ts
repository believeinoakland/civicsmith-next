// The evidence in a draft's copy, as an act on the draft has the keeper of copies draw it once the act is committed.
import type { CallContext } from "@civicsmith/kernel-ops";
import { placeOf, readDraft } from "./drafts.ts";
import type { Shelf } from "./state.ts";

/** Has the evidence drawn again for a member, or only asks, and answers whether it stands. The words are kept by then,
 *  so a throw is that none does, and the act is answered; that there is no keeper is told first, as a defect. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export async function evidenceOf(shelf: Shelf, ctx: CallContext, id: string, what: "draw" | "ask"): Promise<boolean> {
  const { keeper } = shelf.state;
  const draft = readDraft(shelf, id);
  if (draft === null) return false;
  try {
    return await keeper.evidence(ctx, placeOf(shelf, draft), what);
  } catch {
    return false;
  }
}
