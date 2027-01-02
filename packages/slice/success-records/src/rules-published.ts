// What the newest standing edition of each published case says of a rule by one thing of the record, which whoever takes
// that back reads first.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { PublishedPosition } from "@civicsmith/slice-public-docket";
import { editionAsSigned, type PublishedCase, publishedCases } from "@civicsmith/slice-publication";
import { eventKnownAs, eventOf } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { heldSeen } from "./once.ts";
import { isOf, rulesSettled } from "./rules-over.ts";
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
/** What may be told is public, but that this event or office is the one that an edition speaks of needn't be: so each thing
 *  is held against a determination as the call sees it, whose act may be withheld from it, and nothing says that another was
 *  passed over. An event is asked after by an id that the call knew it by, since any other would tell of a joining. */
// canon:ar00xf — A tension found after publication leaves the signed edition as it is
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export async function publishedRun(given: State, ctx: CallContext, { things }: { readonly things: readonly string[] }) {
  const over = overBound("things", things.length, THINGS_MAX);
  if (over !== null) return over;
  const state = given.during(ctx);
  const { time, whole } = state.given;
  /** An event by the id that it reads under now, and anything else by its own. */
  const nowOf = (thing: string): string => {
    const read = eventOf(time, whole(), thing);
    return read.ok ? read.value.id : thing;
  };
  const asked = [...new Set(things)]
    .filter((thing) => eventKnownAs(time, ctx, thing as Id<string>) === thing)
    .map((thing) => ({ thing, is: nowOf(thing) }));
  const stated: C.RulePublished[] = [];
  for (const { case: of, newest: edition, title, standing } of casesPublished(state)) {
    const signed = standing.withdrawn ? null : editionAsSigned(state.given.publication, { case: of, edition });
    if (signed?.ok !== true) continue;
    for (const { determination, norm, portion, reads, says } of rulesSettled(signed.value.document)) {
      const line = inLine(state, determination);
      const inAll: readonly (string | undefined)[] = [determination, norm, line?.event, line?.office];
      if (!asked.some(({ is }) => inAll.includes(is))) continue;
      const held = heldSeen(state, ctx, determination);
      if (held === null || !held.norms.some((one) => isOf(one, { norm, portion }))) continue;
      const { event, office } = held.act;
      const named: readonly (string | null)[] = [determination, norm, event && nowOf(event), office];
      const its = asked.filter(({ is }) => named.includes(is));
      stated.push(
        ...its.map(({ thing }) => ({ thing, case: of, edition, title, determination, norm, portion, reads, says })),
      );
    }
  }
  return accept({ stated });
}
