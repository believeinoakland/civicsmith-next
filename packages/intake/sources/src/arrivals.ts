// What is answered of one arrival by its name, to the package that keeps by which arrival something came: which arrivals
// of a document a person gave, and whether whoever gave one of them has taken it back.
import type { ArrivalId, DocumentUnknown } from "@civicsmith/intake-capture";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type { ArrivalGiven, ArrivalUnknown, Audience, Sources, Withdrawn } from "../contract.ts";
import { isHeld, waitingSince } from "./attribution.ts";
import { Consents } from "./history.ts";
import { arrivalBy, type Behind, originOf } from "./origin.ts";
import { accept, refuse } from "./outcome.ts";
import { idOf, SourcesState } from "./state.ts";
import { ENTRY } from "./tables.ts";
import { msOf } from "./values.ts";
import { ownSession, seesHeld, View } from "./view.ts";

const givenIn = (ctx: CallContext, one: Behind): readonly ArrivalGiven[] =>
  one.arrival === null || one.gave === "no_one"
    ? []
    : [
        {
          arrival: one.arrival as ArrivalId,
          of: idOf<"INFO">(one.document),
          at: one.at,
          reached: one.item === null ? one.at : (String(one.item.received) as Instant),
          throughInbox: one.throughInbox,
          own: one.broughtBy === ctx.caller,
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
  const { origins, arrivals, whole } = originOf(state, document);
  return accept({
    arrivals: arrivals.filter((one) => view.document(one.document)).flatMap((one) => givenIn(ctx, one)),
    whole: whole && origins.every((origin) => view.document(origin)),
  });
}

/** What a recorded withdrawal makes of an arrival whose giver is stated. An item's file was given when the item came;
 *  what a member brought in, no later than they brought it. */
function recordedOf(state: SourcesState, { gave, item, at }: Behind, given: Instant | null, audience: Audience) {
  if (typeof gave !== "object") return gave === "no_one" ? "none" : gave;
  const since = item !== null ? Number(item.received_ms) : Math.min(msOf(at), given === null ? msOf(at) : msOf(given));
  const names = state.rows(sql`SELECT entry FROM ${ENTRY} WHERE source = ${gave.by} AND kind = 'name'`);
  return new Consents(state, gave.by).withdrawn(new Set(names.map(({ entry }) => String(entry))), audience, since);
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
    // Past what is expunged, what a document was made from can't be followed.
    const { origins, whole } = originOf(state, of.document);
    if (whole && !origins.includes(named.document)) return refuse("arrival_unknown");
  }
  const { behind } = named;
  if (behind === null) return accept("unstated");
  const recorded = recordedOf(state, behind, of.given, audience);
  return accept(recorded !== "stands" && isHeld(state, waitingSince(state), behind) ? "waits" : recorded);
}
