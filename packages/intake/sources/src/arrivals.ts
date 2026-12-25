// What is answered of one arrival by its name, to the package that keeps by which arrival something came: which arrivals
// of a document a person gave, and whether whoever gave one of them has taken it back.
import type { ArrivalId, DocumentUnknown } from "@civicsmith/intake-capture";
import type { Audience } from "@civicsmith/intake-inbox";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type { ArrivalGiven, ArrivalUnknown, Sources, Withdrawn } from "../contract.ts";
import { isHeld, waitingSince } from "./attribution.ts";
import { Consents } from "./history.ts";
import { arrivalBy, type Behind, type ByCopy, originOf } from "./origin.ts";
import { accept, refuse } from "./outcome.ts";
import { idOf, SourcesState } from "./state.ts";
import { ENTRY } from "./tables.ts";
import { msOf } from "./values.ts";
import { ownSession, seesHeld, View } from "./view.ts";

const givenIn = (ctx: CallContext, one: Behind, fromCopy: ByCopy): readonly ArrivalGiven[] =>
  one.arrival === null || one.gave === "no_one"
    ? []
    : [
        {
          arrival: one.arrival as ArrivalId,
          of: idOf<"INFO">(one.document),
          at: one.at,
          reached: one.item !== null ? one.item.received : one.throughInbox ? null : one.at,
          throughInbox: one.throughInbox,
          own: one.broughtBy === ctx.caller,
          fromCopy,
          gave: one.gave === "unstated" ? "unstated" : "person",
        },
      ];

// canon:d5fzkw — Source and disclosure
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export function arrivalsGiven(
  sources: Sources,
  ctx: CallContext,
  document: Id<string>,
): Outcome<{ readonly arrivals: readonly ArrivalGiven[]; readonly whole: boolean }, DocumentUnknown> {
  const state = SourcesState.of(sources);
  if (!ownSession(state, ctx) || !seesHeld(state, ctx, document)) return refuse("document_unknown");
  const view = new View(state, ctx);
  const { origins, byCopy, arrivals, whole } = originOf(state, document, { untold: true });
  return accept({
    arrivals: arrivals
      .filter((one) => view.document(one.document))
      .flatMap((one) => givenIn(ctx, one, byCopy.get(one.document) ?? null)),
    whole: whole && origins.every((origin) => view.document(origin)),
  });
}

/** The instant from which an arrival was given, in milliseconds. An item's file was given when the item came; what a
 *  member brought in, no later than they brought it; and what came as an item that is not kept, at any time before it
 *  was pulled, so that no withdrawal is passed over for want of knowing. */
function givenSince({ item, at, throughInbox }: Behind, given: Instant | null): number {
  if (item !== null) return msOf(item.received);
  if (given === null) return throughInbox ? 0 : msOf(at);
  return Math.min(msOf(at), msOf(given));
}

/** What a recorded withdrawal makes of an arrival whose giver is stated. */
function recordedOf(state: SourcesState, behind: Behind, given: Instant | null, audience: Audience) {
  const { gave } = behind;
  if (typeof gave !== "object") return gave === "no_one" ? "none" : gave;
  const names = state.rows(sql`SELECT entry FROM ${ENTRY} WHERE source = ${gave.by} AND kind = 'name'`);
  return new Consents(state, gave.by).withdrawn(
    new Set(names.map(({ entry }) => String(entry))),
    audience,
    givenSince(behind, given),
  );
}

// canon:f5684r — A consent covers one entry for one audience
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function withdrawnOf(
  sources: Sources,
  ctx: CallContext,
  of: { readonly document: Id<string>; readonly arrival: Id<string>; readonly given: Instant | null },
  audience: Audience,
): Outcome<Withdrawn, DocumentUnknown | ArrivalUnknown> {
  const state = SourcesState.of(sources);
  if (!new View(state, ctx).document(of.document)) return refuse("document_unknown");
  const named = arrivalBy(state, of.arrival);
  if (named === null) return refuse("arrival_unknown");
  if (named.document !== of.document) {
    // What one that is expunged was made from is known only where it was read in time, so a name isn't refused past one.
    const { origins, whole } = originOf(state, of.document, { untold: true });
    if (whole && !origins.includes(named.document)) return refuse("arrival_unknown");
  }
  const { behind } = named;
  if (behind === null) return accept("unstated");
  const recorded = recordedOf(state, behind, of.given, audience);
  return accept(recorded !== "stands" && isHeld(state, waitingSince(state), behind) ? "waits" : recorded);
}
