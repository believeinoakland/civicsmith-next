// Who gave each arrival of a document, as members state it and read it.
import {
  arrivalsOf,
  type CapturePage,
  type DocumentUnknown,
  type InformationId,
  type PositionMalformed,
  type WordsMalformed,
} from "@civicsmith/intake-capture";
import { makeSender, type SourceId } from "@civicsmith/intake-inbox";
import { type Id, type Instant, type Outcome, parseInstant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { arrivalStated, isOfficeName } from "@civicsmith/kernel-provenance";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type {
  ArrivalGiver,
  ArrivalUnknown,
  GiverStated,
  HandedByMember,
  NotGiven,
  NotTheBringer,
  Sources,
  SourceUnknown,
} from "../contract.ts";
import { isKnown, rungOnAll } from "./history.ts";
import { isMember, officeOf, originOf, saidPerson, sourceOf } from "./origin.ts";
import { accept, refuse } from "./outcome.ts";
import { pageAfter } from "./pages.ts";
import { idOf, runIn, SourcesState } from "./state.ts";
import { GIVER } from "./tables.ts";
import { tell } from "./telling.ts";
import { bit, msOf, textOrNull } from "./values.ts";
import { ownSession, seesHeld, View } from "./view.ts";

type Stated = {
  readonly document: string;
  readonly arrived: string;
  readonly giver: { readonly source: string } | { readonly office: string } | "someone_new" | "no_one";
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
  DocumentUnknown | ArrivalUnknown | NotGiven | NotTheBringer | SourceUnknown | WordsMalformed | HandedByMember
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
  const stated = typeof giver === "object" && "source" in giver ? giver.source : null;
  const office = typeof giver === "object" && "office" in giver ? giver.office.trim() : null;
  if (stated !== null && !view.source(stated)) return refuse("source_unknown");
  if (office !== null && !isOfficeName(office)) return refuse("words_malformed");
  if (office !== null && isMember(state, office, broughtBy)) return refuse("handed_by_member");

  const source = state.write(ctx.caller, (tx) => {
    const given =
      giver === "someone_new" ? makeSender(state.given.inbox, tx) : stated === null ? null : idOf<"SRC">(stated);
    const before = sourceOf(arrival.gave);
    runIn(
      tx,
      sql`INSERT INTO ${GIVER} (statement, document, arrival, arrived, brought_by, pulled, source, office, by_member, at, reason) VALUES (${state.drawn()}, ${document}, ${arrival.arrival}, ${arrival.at}, ${broughtBy}, ${bit(arrival.throughInbox)}, ${given}, ${office}, ${ctx.caller}, ${state.instant()}, ${reason})`,
    );
    // A document that comes to stand on someone known, or ceases to, is better or less well sourced than it was.
    const known = [given, before].some((one) => one !== null && isKnown(rungOnAll(state, one)));
    tell(tx, [document], given !== before && known);
    return given;
  });
  return accept({ document: idOf<"INFO">(document), arrived: arrival.at, source });
}

// canon:d5fzkw — Source and disclosure
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
export function giveOffice(
  sources: Sources,
  ctx: CallContext,
  document: Id<string>,
  { office, why }: { readonly office: string; readonly why: string },
): void {
  const state = SourcesState.of(sources);
  if (!ownSession(state, ctx)) return;
  const unsaid = originOf(state, document).arrivals.filter(
    (one) => one.document === document && one.broughtBy === ctx.caller && one.gave === "unstated",
  );
  const [one, more] = unsaid;
  // Of several, it can't be told which the office gave, and another may be that of a person whom it would leave out.
  if (one === undefined || more !== undefined) return;
  // What they said of a person isn't undone by what they say of an office elsewhere.
  if (saidPerson(state, one)) return;
  recordGiver(state, ctx, { document, arrived: one.at, giver: { office }, reason: why });
}

/** What the member who brought an arrival in wrote of it then. Who it is told to has seen the document's receipts. */
// canon:170x29 — An upload requires the member's statement of where the file came from
// canon:y8kt8x — A record a member makes or obtains in person is original evidence, with a chain of custody
function writtenOf(state: SourcesState, document: string, at: Instant): ArrivalGiver["wrote"] {
  const stated = arrivalStated(state.given.provenance, idOf(document), at);
  if (stated === null) return null;
  const { source, custody, made, isHere } = stated;
  if (!isHere) return "not_carried";
  const from = source?.source === "stated" ? source.giver : null;
  const gave = (source?.source === "stated" ? source.gave : null) ?? null;
  // A knock's sender wrote nothing here, and its receipt's id is no word of anybody's.
  return from === null && made === null ? null : { gave, from, custody: custody === from ? null : custody, made };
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
    arrivals: arrivals.map(({ document: of, at, broughtBy, gave }) => {
      const source = sourceOf(gave);
      const office = officeOf(gave);
      return {
        document: idOf<"INFO">(of),
        arrived: at,
        own: broughtBy === ctx.caller,
        gave: typeof gave === "string" ? gave : source !== null ? "person" : "office",
        source: source === null ? null : view.sourceId(source),
        office,
        wrote: writtenOf(state, of, at),
      };
    }),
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
        office: textOrNull(row.office),
        by: String(row.by_member) as Actor,
        at: String(row.at) as Instant,
        reason: String(row.reason),
      },
    }));
  return pageAfter(seen, after, limit);
}
