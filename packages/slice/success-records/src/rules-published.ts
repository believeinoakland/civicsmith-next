// What the newest standing edition of each published case says of a rule by one thing of the record, which whoever takes
// that back reads first.
import type { CallContext } from "@civicsmith/kernel-ops";
import type { PublishedPosition } from "@civicsmith/slice-public-docket";
import { editionAsSigned, type PublishedCase, publishedCases } from "@civicsmith/slice-publication";
import { eventOf } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { heldSeen } from "./once.ts";
import { rulesSettled } from "./rules-over.ts";
import type { State } from "./state.ts";
import { accept, overBound } from "./values.ts";
import { inLine } from "./withdrawn.ts";

const THINGS_MAX = 50;
function* casesPublished({ given: { publication } }: State): Generator<PublishedCase> {
  let after: PublishedPosition | null = null;
  do {
    const page: ReturnType<typeof publishedCases> = publishedCases(publication, null, after, 200);
    yield* page.items;
    after = page.next;
  } while (after !== null);
}
/** What may be told is public, but that this event or office is the one that an edition speaks of needn't be: so only a
 *  determination that the call sees is asked, and nothing says that another was passed over. */
// canon:ar00xf — A tension found after publication leaves the signed edition as it is
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export async function publishedRun(given: State, ctx: CallContext, { things }: { readonly things: readonly string[] }) {
  const over = overBound("things", things.length, THINGS_MAX);
  if (over !== null) return over;
  const state = given.during(ctx);
  // An event is the one that its id reads as now, as a determination's line has it.
  const asked = [...new Set(things)].map((thing) => {
    const read = eventOf(state.given.time, ctx, thing);
    return { thing, is: read.ok ? read.value.id : thing };
  });
  const stated: C.RulePublished[] = [];
  for (const { case: of, newest: edition, title, standing } of casesPublished(state)) {
    const signed = standing.withdrawn ? null : editionAsSigned(state.given.publication, { case: of, edition });
    if (signed?.ok !== true) continue;
    for (const { determination, norm, portion, reads, says } of rulesSettled(signed.value.document)) {
      const act = inLine(state, determination);
      const named: readonly (string | undefined)[] = [determination, norm, act?.event, act?.office];
      const its = asked.filter(({ is }) => named.includes(is));
      if (its.length === 0 || heldSeen(state, ctx, determination) === null) continue;
      stated.push(
        ...its.map(({ thing }) => ({ thing, case: of, edition, title, determination, norm, portion, reads, says })),
      );
    }
  }
  return accept({ stated });
}
