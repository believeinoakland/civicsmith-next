// Who gave each arrival of a document, as members state it and read it.
import {
  arrivalsOf,
  type CapturePage,
  type DocumentUnknown,
  type InformationId,
  type PositionMalformed,
} from "@civicsmith/intake-capture";
import { makeSender, type SourceId } from "@civicsmith/intake-inbox";
import { type Id, type Instant, type Outcome, parseInstant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type { ArrivalGiver, ArrivalUnknown, GiverStated, NotGiven, NotTheBringer, SourceUnknown } from "../contract.ts";
import { isKnown, rungOnAll } from "./history.ts";
import { originOf } from "./origin.ts";
import { accept, refuse } from "./outcome.ts";
import { pageAfter } from "./pages.ts";
import { idOf, runIn, type SourcesState } from "./state.ts";
import { GIVER } from "./tables.ts";
import { tell } from "./telling.ts";
import { bit, msOf, textOrNull } from "./values.ts";
import { seesHeld, View } from "./view.ts";

type Stated = {
  readonly document: string;
  readonly arrived: string;
  readonly giver: { readonly source: string } | "someone_new" | "no_one";
  readonly reason: string;
};

// canon:d5fzkw — Source and disclosure
// canon:zaczyy — A source may be named or unnamed; a capture's stated source never changes
// canon:hpw9ba — The capturing member is never recorded as the source
export function recordGiver(
  state: SourcesState,
  ctx: CallContext,
  { document, arrived, giver, reason }: Stated,
): Outcome<
  { readonly document: InformationId; readonly arrived: Instant; readonly source: SourceId | null },
  DocumentUnknown | ArrivalUnknown | NotGiven | NotTheBringer | SourceUnknown
> {
  if (!seesHeld(state, ctx, document)) return refuse("document_unknown");
  const at = parseInstant(arrived);
  const own = originOf(state, document).arrivals.filter((one) => one.document === document);
  const arrival = at.ok ? own.find((one) => msOf(one.at) === msOf(at.value)) : undefined;
  if (arrival === undefined) {
    // One made from another document has arrivals that are stated where that one is.
    const made = arrivalsOf(state.given.capturing, document as Id<string>);
    const isMade = at.ok && made.some((one) => one.from !== null && msOf(one.at) === msOf(at.value));
    return refuse(isMade ? "not_given" : "arrival_unknown");
  }
  if (!arrival.statable) return refuse("not_given");
  const { broughtBy } = arrival;
  if (broughtBy !== ctx.caller && broughtBy !== null && state.given.activeMember(broughtBy as Actor) !== false)
    return refuse("not_the_bringer");
  const view = new View(state, ctx);
  if (typeof giver === "object" && !view.source(giver.source)) return refuse("source_unknown");

  const source = state.write(ctx.caller, (tx) => {
    const given =
      giver === "no_one"
        ? null
        : giver === "someone_new"
          ? makeSender(state.given.inbox, tx)
          : idOf<"SRC">(giver.source);
    const before = typeof arrival.gave === "object" ? arrival.gave.by : null;
    runIn(
      tx,
      sql`INSERT INTO ${GIVER} (statement, document, arrival, arrived, brought_by, pulled, source, by_member, at, reason) VALUES (${state.drawn()}, ${document}, ${arrival.arrival}, ${arrival.at}, ${broughtBy}, ${bit(arrival.throughInbox)}, ${given}, ${ctx.caller}, ${state.instant()}, ${reason})`,
    );
    // A document that comes to stand on someone known, or ceases to, is better or less well sourced than it was.
    const known = [given, before].some((one) => one !== null && isKnown(rungOnAll(state, one)));
    tell(tx, [document], given !== before && known);
    return given;
  });
  return accept({ document: idOf<"INFO">(document), arrived: arrival.at, source });
}

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export function sourcesOf(
  state: SourcesState,
  ctx: CallContext,
  document: string,
): Outcome<{ readonly arrivals: readonly ArrivalGiver[]; readonly originUnseen: boolean }, DocumentUnknown> {
  if (!seesHeld(state, ctx, document)) return refuse("document_unknown");
  const view = new View(state, ctx);
  const { origins, arrivals } = originOf(state, document);
  if (!origins.every((origin) => view.document(origin))) return accept({ arrivals: [], originUnseen: true });
  return accept({
    arrivals: arrivals.map(({ at, broughtBy, gave }) => ({
      arrived: at,
      own: broughtBy === ctx.caller,
      gave: typeof gave === "object" ? ("person" as const) : gave,
      source: typeof gave === "object" ? view.sourceId(gave.by) : null,
    })),
    originUnseen: false,
  });
}

// canon:gd690k — A source is held as a dated, attributed history of disclosures
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
export function giversStated(
  state: SourcesState,
  ctx: CallContext,
  document: string,
  after: string | null,
  limit: number,
): Outcome<CapturePage<GiverStated>, DocumentUnknown | PositionMalformed> {
  if (!seesHeld(state, ctx, document)) return refuse("document_unknown");
  const view = new View(state, ctx);
  const seen = state
    .rows(sql`SELECT * FROM ${GIVER} WHERE document = ${document} ORDER BY at DESC, seq DESC`)
    .filter((row) => row.source === null || view.source(String(row.source)))
    .map((row) => ({
      key: String(row.statement),
      item: {
        arrived: String(row.arrived) as Instant,
        source: textOrNull<SourceId>(row.source),
        by: String(row.by_member) as Actor,
        at: String(row.at) as Instant,
        reason: String(row.reason),
      },
    }));
  return pageAfter(seen, after, limit);
}
