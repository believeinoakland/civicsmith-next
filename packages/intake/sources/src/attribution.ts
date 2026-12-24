// What may be told of who gave a document: to an audience, by consent or what is public already; to the package that
// publishes, on everything held; and to those who grade or judge independence, naming nobody.
import type { DocumentUnknown } from "@civicsmith/intake-capture";
import type { Id, Instant, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { wholeRestriction } from "@civicsmith/kernel-record";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type * as Contract from "../contract.ts";
import type {
  ArrivalNamed,
  Attribution,
  Audience,
  EntryId,
  PublicAt,
  Rests,
  Shown,
  SourceAttribute,
  Sources,
  SourceTold,
  SourceUnknown,
  TimestampsShown,
  Withdrawn,
} from "../contract.ts";
import { stillPublic } from "./evidence.ts";
import { genuineNow } from "./genuine.ts";
import { Consents, detailRow, History, waitingWithdrawals } from "./history.ts";
import { knowsBy } from "./knowing.ts";
import { type Behind, type Gave, originOf, statedOf } from "./origin.ts";
import { accept, refuse } from "./outcome.ts";
import { idOf, SourcesState } from "./state.ts";
import { DETAIL, ENTRY, GIVER, ITEM, LEARNED_FROM } from "./tables.ts";
import { dayOf, jsonOrNull, msOf, textOrNull } from "./values.ts";
import { itemRow, OPENLY, ownSession, seesHeld, sourceRow, View } from "./view.ts";

// ---- what may be shown of a source ----

/** The kind of detail an entry holds, by which one claimed by a hostile party is known again. */
const kindOf = (row: Row): string => (row.kind === "attribute" ? `attribute ${row.attribute}` : String(row.kind));

/** The details of a source that may be shown to an audience, as its history stands to a view. A detail public already
 *  counts only where `everyone` who is to be shown it may see its entry. */
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
// canon:gdav1q — A hostile disclosure is the exposer's claim, not confirmed by the team
// canon:97pwfh — The team may record that a detail is known without storing it
function shownOf(
  view: View,
  source: string,
  audience: Audience,
  everyone: (entry: string) => boolean,
): readonly Shown[] {
  const { state } = view;
  const history = new History(view, source);
  const claimed = new Set(
    state.rows(sql`SELECT kind, attribute FROM ${ENTRY} WHERE source = ${source} AND how = 'hostile'`).map(kindOf),
  );
  const shown: Shown[] = [];
  const pseudonym = textOrNull(sourceRow(state, source)?.pseudonym);
  if (pseudonym !== null && history.consents.stands({ detail: "pseudonym", audience }))
    shown.push({ detail: "pseudonym", is: "pseudonym", value: pseudonym, basis: "consent" });
  for (const { row } of history.firm()) {
    if (row.kind !== "name" && row.kind !== "attribute") continue;
    const entry = String(row.entry) as EntryId;
    const detail = detailRow(state, entry);
    const value = textOrNull(detail?.value);
    if (value === null) continue;
    const is = (row.kind === "name" ? "name" : String(row.attribute)) as "name" | SourceAttribute;
    if (history.consents.stands({ detail: { entry }, audience })) {
      shown.push({ detail: { entry }, is, value, basis: "consent" });
      continue;
    }
    const where = jsonOrNull<PublicAt>(detail?.public_at);
    if (where === null || row.confirms !== null || claimed.has(kindOf(row))) continue;
    if (stillPublic(state, where) && everyone(entry))
      shown.push({ detail: { entry }, is, value, basis: "already_public", where });
  }
  return shown;
}

export function mayBeShown(
  state: SourcesState,
  ctx: CallContext,
  source: string,
  audience: Audience,
): Outcome<readonly Shown[], SourceUnknown> {
  const view = new View(state, ctx);
  return view.source(source) ? accept(shownOf(view, source, audience, () => true)) : refuse("source_unknown");
}

/** Whether everyone who may see a document may see an entry: all it was learned from is open, or limited to at least
 *  every project the document is. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
function seenByAllWhoSee(state: SourcesState, document: string, entry: string): boolean {
  const limitedTo = (one: string): readonly string[] | null => wholeRestriction(state.given.record, one as Id<string>);
  const readers = limitedTo(document);
  const learned = state
    .rows(sql`SELECT given FROM ${LEARNED_FROM} WHERE entry = ${entry}`)
    .map((row) => `${row.given}`);
  return (
    learned.length > 0 &&
    learned.every((given) => {
      const from = given.startsWith("INBX-") ? textOrNull(itemRow(state, given)?.document) : given;
      if (from === null || from === OPENLY) return true;
      const reach = limitedTo(from);
      return reach === null || (readers?.every((project) => reach.includes(project)) ?? false);
    })
  );
}

// ---- what a document stands on ----

const byKey = ([a]: readonly [string, unknown], [b]: readonly [string, unknown]): number => (a < b ? -1 : 1);

/** What is told of a document's sources, on everything held whatever a call may see. */
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
// canon:wf89sa — Only the source's identity is withheld, labeled "Withheld" with the reason
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
function attributed(state: SourcesState, document: string, audience: Audience): Attribution {
  const view = new View(state, null);
  const { arrivals } = originOf(state, document);
  const sources = new Map<string, Behind[]>();
  for (const arrival of arrivals)
    if (typeof arrival.gave === "object")
      sources.set(arrival.gave.by, [...(sources.get(arrival.gave.by) ?? []), arrival]);
  // In an order that tells nothing of which came first, since a list may be published as it is given.
  const told = [...sources].sort(byKey).map(([source, from]): SourceTold => {
    const shown = shownOf(view, source, audience, (entry) => seenByAllWhoSee(state, document, entry));
    return {
      source: idOf<"SRC">(source),
      receipts: from
        .flatMap(({ item }) => (item === null ? [] : [receiptOf(item)]))
        .sort((a, b) => (a.fingerprint < b.fingerprint ? -1 : 1)),
      shown,
      withheld: shown.some(({ is }) => is === "name") ? null : "nothing_allows_naming",
      said: [...knowsBy(state, source)].sort(byKey).map(([by, knows]) => ({ by, knows })),
    };
  });
  const isUnstated = arrivals.some(({ gave }) => gave === "unstated");
  const isNamed = told.some(({ withheld }) => withheld === null);
  const areAllNamed = !isUnstated && told.every(({ withheld }) => withheld === null);
  const without = arrivals.find(({ gave }) => gave === "no_one");
  const genuine = genuineNow(state, document);
  if (without !== undefined)
    return { rests: "no_source", sources: [], timestamps: areAllNamed ? "any" : { since: without.at }, genuine };
  return {
    rests: isNamed ? "named" : isUnstated ? "undetermined" : "withheld",
    sources: told,
    timestamps: areAllNamed ? "any" : ("day_end" satisfies TimestampsShown),
    genuine,
  };
}

/** A receipt as a package that publishes is given it: never its id, nor its time. */
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
// canon:bas156 — Published case
const receiptOf = (item: Row): SourceTold["receipts"][number] => ({
  fingerprint: String(item.fingerprint) as Sha256Hex,
  day: dayOf(String(item.received)),
});

// canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
export function attributionOf(
  sources: Sources,
  ctx: CallContext,
  document: Id<string>,
  audience: Audience,
): Outcome<Attribution, DocumentUnknown> {
  const state = SourcesState.of(sources);
  if (!ownSession(state, ctx) || !seesHeld(state, ctx, document)) return refuse("document_unknown");
  return accept(attributed(state, document, audience));
}

// canon:nwmb6j — Off-the-record material's grade reflects an unnamed source and its attestations, and never equals a named source's
export function restsOf(
  sources: Sources,
  ctx: CallContext,
  document: Id<string>,
  audience: Audience,
): Outcome<Rests, DocumentUnknown> {
  const state = SourcesState.of(sources);
  return seesHeld(state, ctx, document)
    ? accept(attributed(state, document, audience).rests)
    : refuse("document_unknown");
}

// ---- independence ----

/** The sources a document stands on, none where an arrival of it came from no person. */
function sourcesBehind(state: SourcesState, document: string): readonly string[] {
  const { arrivals } = originOf(state, document);
  if (arrivals.some(({ gave }) => gave === "no_one")) return [];
  return arrivals.flatMap(({ gave }) => (typeof gave === "object" ? [gave.by] : []));
}

/** Everyone whom standing entries say is one person with a source, through any number of others. A hostile party's claim
 *  that two are one is not the team's. */
// canon:54kb1a — A claim that two sources are one person does not merge them
function onePerson(state: SourcesState, source: string): ReadonlySet<string> {
  const all = new View(state, null);
  const found = new Set<string>();
  const look = (one: string): void => {
    if (found.has(one)) return;
    found.add(one);
    const links = state.rows(
      sql`SELECT e.entry, e.source, d.link_to FROM ${DETAIL} d JOIN ${ENTRY} e ON e.entry = d.entry WHERE d.link_to IS NOT NULL AND (e.source = ${one} OR d.link_to = ${one})`,
    );
    for (const link of links) {
      const stands = new History(all, String(link.source)).firm().some(({ row }) => row.entry === link.entry);
      if (stands) look(String(link.source === one ? link.link_to : link.source));
    }
  };
  look(source);
  return found;
}

// canon:dd0nv6 — A relied-on finding on anonymous testimony or evidence is signed only beside an independent corroborating leg
export function sameGiver(
  sources: Sources,
  documents: readonly Id<string>[],
): readonly (readonly [Id<string>, Id<string>])[] {
  const state = SourcesState.of(sources);
  const behind = [...new Set(documents)].map((document) => {
    const people = sourcesBehind(state, document).flatMap((source) => [...onePerson(state, source)]);
    return { document, people: new Set(people) };
  });
  return behind.flatMap(({ document, people }, at) =>
    behind
      .slice(at + 1)
      .filter((other) => [...people].some((person) => other.people.has(person)))
      .map((other) => [document, other.document] as const),
  );
}

// ---- withdrawals ----

/** Whether a source whose withdrawal waits stood behind an arrival when it came, or has since, whatever is stated of
 *  its giver now. */
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
function isHeld(state: SourcesState, waiting: ReadonlyMap<string, number>, arrival: Behind): boolean {
  if (typeof arrival.gave === "object" && waiting.has(arrival.gave.by)) return true;
  if (!arrival.statable) return false;
  const stated = state.rows(
    sql`SELECT source, at FROM ${GIVER} WHERE document = ${arrival.document} AND arrived = ${arrival.at} AND brought_by IS ${arrival.broughtBy} ORDER BY write_order`,
  );
  return stated.some((row, at) => {
    const came = waiting.get(String(row.source));
    const next = stated[at + 1];
    return came !== undefined && (next === undefined || msOf(String(next.at)) >= came);
  });
}

// canon:jp8djv — A withdrawal waiting in the inbox holds publication
export function withdrawalsWaiting(sources: Sources, documents: readonly Id<string>[]): readonly Id<string>[] {
  const state = SourcesState.of(sources);
  const waiting = new Map<string, number>();
  for (const row of waitingWithdrawals(state, null)) {
    const source = String(row.source);
    waiting.set(source, Math.min(waiting.get(source) ?? Number.MAX_SAFE_INTEGER, Number(row.received_ms)));
  }
  if (waiting.size === 0) return [];
  return [...new Set(documents)].filter((document) => {
    const { arrivals } = originOf(state, document);
    const held = arrivals.map((arrival) => ({ arrival, held: isHeld(state, waiting, arrival) }));
    const isPublic = held.some((one) => one.arrival.gave === "no_one" && !one.held);
    return !isPublic && held.some((one) => one.held);
  });
}

/** The entries of a source that reveal a name. */
const namesOf = (state: SourcesState, source: string): ReadonlySet<string> =>
  new Set(
    state.rows(sql`SELECT entry FROM ${ENTRY} WHERE source = ${source} AND kind = 'name'`).map((row) => `${row.entry}`),
  );

/** Who gave one arrival of a document, and from when they may have withdrawn it; `null` where no person did or nobody has
 *  said who. It is read from what is kept here alone, which stays once capture has given the document up. */
function giverOf(
  state: SourcesState,
  document: string,
  named: ArrivalNamed,
): { readonly by: string; readonly since: number } | null {
  const found = (gave: Gave, since: number) => (typeof gave === "object" ? { by: gave.by, since } : null);
  const byItem = (item: Row) => {
    const gave =
      item.kind === "knock"
        ? { by: String(item.source) }
        : statedOf(state, String(item.document), String(item.arrived), textOrNull(item.filed_by));
    return found(gave, Number(item.received_ms));
  };
  if ("item" in named) {
    const item = itemRow(state, named.item);
    return item === null || item.document !== document ? null : byItem(item);
  }
  const { of, at, by, given } = named;
  const item = state.row(
    sql`SELECT * FROM ${ITEM} WHERE document = ${of} AND arrived = ${at} AND filed_by IS ${by} ORDER BY seq LIMIT 1`,
  );
  return item === null ? found(statedOf(state, of, at, by), msOf(given)) : byItem(item);
}

export function arrivalOfItem(sources: Sources, item: Id<string>): ReturnType<typeof Contract.arrivalOfItem> {
  const row = itemRow(SourcesState.of(sources), item);
  if (row === null || row.document === null || row.arrived === null) return null;
  return {
    of: String(row.document) as Id<string>,
    at: String(row.arrived) as Instant,
    by: textOrNull(row.filed_by) as Actor | null,
  };
}

// canon:f5684r — A consent covers one entry for one audience
export function withdrawnOf(
  sources: Sources,
  ctx: CallContext,
  { document, arrival }: { readonly document: Id<string>; readonly arrival: ArrivalNamed },
  audience: Audience,
): Outcome<Withdrawn, DocumentUnknown> {
  const state = SourcesState.of(sources);
  if (!new View(state, ctx).document(document)) return refuse("document_unknown");
  const gave = giverOf(state, document, arrival);
  if (gave === null) return accept("none");
  return accept(new Consents(state, gave.by).withdrawn(namesOf(state, gave.by), audience, gave.since));
}
