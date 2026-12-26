// What meets an edge, as an act that answers a stage keeps it: beside the fact, the action it is of, by which a later
// reader's sight is judged.
import type { MetBy } from "../contract.ts";
import { actionSeen, type Reader, tells } from "./eyes.ts";
import type { State } from "./state.ts";

export type FactKept = { readonly met: MetBy; readonly action: string | null };
/** The facts the call may see of those kept: of a date, which is seen as its action is, that it tells of no source. */
// canon:bhb6we — Every read of an escalation honors the reader's sight, withholding an unseen attached action whole
export const factsSeen = (state: State, reader: Reader, kept: readonly FactKept[]): readonly MetBy[] =>
  kept
    .filter(
      ({ met, action }) =>
        (action === null || actionSeen(state, reader, action)) &&
        (!("entry" in met) || actionSeen(state, reader, met.entry)) &&
        (!("clock" in met) || !tells(state, reader, met.clock)),
    )
    .map(({ met }) => met);
