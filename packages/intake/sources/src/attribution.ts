// What may be told of who gave a document: to an audience, by consent or what is public already; to the package that
// publishes, on everything held; and to those who grade or judge independence, naming nobody.
import type { DocumentUnknown } from "@civicsmith/intake-capture";
import type { Audience, EntryId, ItemKnown } from "@civicsmith/intake-inbox";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { wholeRestriction } from "@civicsmith/kernel-record";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type {
  Attribution,
  HandedIn,
  PublicAt,
  Rests,
  Shown,
  SourceAttribute,
  Sources,
  SourceTold,
  SourceUnknown,
  TimestampsShown,
} from "../contract.ts";
import { type Called, calledBy } from "./called.ts";
import { stillPublic } from "./evidence.ts";
import { genuineNow } from "./genuine.ts";
import { detailRow, History, opened, waitingWithdrawals } from "./history.ts";
import { knowsBy } from "./knowing.ts";
import {
  type Behind,
  isNoPerson,
  type Origin,
  officeOf,
  originOf,
  receiptSays,
  saidPerson,
  sourceOf,
} from "./origin.ts";
import { accept, refuse } from "./outcome.ts";
import { idOf, SourcesState } from "./state.ts";
import { DETAIL, ENTRY, GIVER, LEARNED_FROM } from "./tables.ts";
import { dayOf, jsonOrNull, msOf, textOrNull } from "./values.ts";
import { itemOf, OPENLY, ownSession, seesHeld, senderHeld, View } from "./view.ts";

// ---- what may be shown of a source ----

/** The kind of detail an entry holds, by which one claimed by a hostile party is known again. */
const kindOf = (row: Row): string => (row.kind === "attribute" ? `attribute ${row.attribute}` : String(row.kind));

/** The kinds of detail that a hostile party ever claimed of a source: what is public of one of those isn't told again,
 *  since that would tell which claim is true. */
// canon:gdav1q — A hostile disclosure is the exposer's claim, not confirmed by the team
export const claimedOf = (state: SourcesState, source: string): ReadonlySet<string> =>
  new Set(
    state.rows(sql`SELECT kind, attribute FROM ${ENTRY} WHERE source = ${source} AND how = 'hostile'`).map(kindOf),
  );

/** Where a detail that counts as the source's is public already, or `null` where its citation opens it to nobody of an
 *  audience: one put back opens no more than it did where it came from. */
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
export function publicWhere(
  state: SourcesState,
  row: Row,
  detail: Row | null,
  claimed: ReadonlySet<string>,
  audience: Audience,
): PublicAt | null {
  const where = jsonOrNull<PublicAt>(detail?.public_at);
  if (detail === null || where === null || row.confirms !== null || claimed.has(kindOf(row))) return null;
  const isOpened = opened(detail, { detail: { entry: String(row.entry) as EntryId }, audience });
  return isOpened && stillPublic(state, where) ? where : null;
}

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
  const claimed = claimedOf(state, source);
  const shown: Shown[] = [];
  const pseudonym = senderHeld(state, source)?.pseudonym ?? null;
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
    const where = publicWhere(state, row, detail, claimed, audience);
    if (where !== null && everyone(entry)) shown.push({ detail: { entry }, is, value, basis: "already_public", where });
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
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
function seenByAllWhoSee(state: SourcesState, document: string, entry: string): boolean {
  const limitedTo = (one: string): readonly string[] | null => wholeRestriction(state.given.record, one as Id<string>);
  const readers = limitedTo(document);
  const learned = state
    .rows(sql`SELECT given FROM ${LEARNED_FROM} WHERE entry = ${entry}`)
    .map((row) => `${row.given}`);
  return (
    learned.length > 0 &&
    learned.every((given) => {
      const from = given.startsWith("INBX-") ? (itemOf(state, given)?.filed?.document ?? null) : given;
      if (from === null || from === OPENLY) return true;
      const reach = limitedTo(from);
      return reach === null || (readers?.every((project) => reach.includes(project)) ?? false);
    })
  );
}

// ---- what a document stands on ----

const byKey = ([a]: readonly [string, unknown], [b]: readonly [string, unknown]): number => (a < b ? -1 : 1);

/** What is told of a document's sources, on everything held whatever a call may see; and `tellers`, the arrivals by which
 *  a case may call the document anything: those from no person that it may tell of, where there are any; else those of a
 *  source it names; else all, since who signs then looks at what it is called. */
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
// canon:wf89sa — Only the source's identity is withheld, labeled "Withheld" with the reason
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
function attributed(
  state: SourcesState,
  document: string,
  audience: Audience,
  { arrivals } = originOf(state, document),
): Omit<Attribution, "called"> & { readonly tellers: readonly Behind[] } {
  const view = new View(state, null);
  const sources = new Map<string, Behind[]>();
  for (const arrival of arrivals) {
    const source = sourceOf(arrival.gave);
    if (source !== null) sources.set(source, [...(sources.get(source) ?? []), arrival]);
  }
  // In an order that tells nothing of which came first, since a list may be published as it is given.
  const told = [...sources].sort(byKey).map(([source, from]): SourceTold => {
    const shown = shownOf(view, source, audience, (entry) => seenByAllWhoSee(state, document, entry));
    return {
      source: idOf<"SRC">(source),
      receipts: from
        .flatMap(({ item }) => (item?.kind === "knock" ? receiptOf(item) : []))
        .sort((a, b) => (a.fingerprint < b.fingerprint ? -1 : 1)),
      shown,
      withheld: shown.some(({ is }) => is === "name") ? null : "nothing_allows_naming",
      said: [...knowsBy(state, source)].sort(byKey).map(([by, knows]) => ({ by, knows })),
    };
  });
  const isUnstated = arrivals.some(({ gave }) => gave === "unstated");
  const isNamed = told.some(({ withheld }) => withheld === null);
  const areAllNamed = !isUnstated && told.every(({ withheld }) => withheld === null);
  const impersonal = arrivals.filter(({ gave }) => isNoPerson(gave));
  const [without] = impersonal;
  const genuine = genuineNow(state, document);
  if (without !== undefined) {
    const timestamps = areAllNamed ? "any" : { since: without.at };
    const handed = handedOf(document, impersonal);
    return { rests: "no_source", sources: [], timestamps, genuine, handed, tellers: impersonal.filter(isTold) };
  }
  const named = new Set<string>(told.flatMap(({ source, withheld }) => (withheld === null ? [source] : [])));
  const ofNamed = arrivals.filter(({ gave }) => named.has(sourceOf(gave) ?? ""));
  return {
    rests: isNamed ? "named" : isUnstated ? "undetermined" : "withheld",
    sources: told,
    timestamps: areAllNamed ? "any" : ("day_end" satisfies TimestampsShown),
    genuine,
    handed: handedAs(document, ofNamed[0]),
    tellers: isNamed ? ofNamed : arrivals,
  };
}

/** Whether a case may tell of an arrival that came from no person: not of what nobody is said to have given though it
 *  came through the inbox, where somebody put it. */
const isTold = ({ gave, statable, throughInbox }: Behind): boolean =>
  !statable || officeOf(gave) !== null || !throughInbox;
/** The arrival that a case tells of, of those that came from no person, where a member brought it in: `null` where
 *  one of them came by itself, as a fetch does, which says more than anybody's word. */
// canon:r6x1v0 — A capture may be published only with its route and authority stated
function handedOf(document: string, impersonal: readonly Behind[]): HandedIn | null {
  if (impersonal.some(({ statable }) => !statable)) return null;
  return handedAs(document, impersonal.find(isTold));
}
function handedAs(document: string, told: Behind | undefined): HandedIn | null {
  if (told === undefined) return null;
  const { at, broughtBy, gave } = told;
  return { at, by: broughtBy as Actor | null, office: officeOf(gave), inside: told.document !== document };
}

/** A receipt as a package that publishes is given it: never its id, nor its time. */
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
// canon:bas156 — Published case
const receiptOf = ({ fingerprint, received }: ItemKnown): SourceTold["receipts"] =>
  fingerprint === null ? [] : [{ fingerprint, day: dayOf(received) }];

// canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
export function attributionOf(
  sources: Sources,
  ctx: CallContext,
  document: Id<string>,
  audience: Audience,
): Outcome<Attribution, DocumentUnknown> {
  const state = SourcesState.of(sources);
  if (!ownSession(state, ctx) || !seesHeld(state, ctx, document)) return refuse("document_unknown");
  const { tellers, ...told } = attributed(state, document, audience);
  const { name, ...from } = calledBy(new View(state, ctx), document, tellers);
  const nowhere: Omit<Called, "name"> = { address: null, addressCut: false, cutFromServed: false };
  return accept({ ...told, called: { name, ...(told.rests === "no_source" ? from : nowhere) } });
}

// canon:877fx6 — Consent is obtained for any source identity a case would reveal
export function addressTold(sources: Sources, ctx: CallContext, document: Id<string>): string | null {
  const state = SourcesState.of(sources);
  if (!seesHeld(state, ctx, document)) return null;
  const { rests, tellers } = attributed(state, document, "public");
  return rests === "no_source" ? calledBy(new View(state, ctx), document, tellers).address : null;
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

// canon:yt47r5 — A detail about a source is shown only by consent or if already public
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function isSourceUnnamed(sources: Sources, ctx: CallContext, document: Id<string>): boolean {
  const state = SourcesState.of(sources);
  const view = new View(state, ctx);
  const origin = originOf(state, document, { seen: (one) => view.document(one) });
  // Of one that came from what the call may not see alone, nobody is known to it to have given anything.
  return origin.arrivals.length > 0 && isUnnamed(state, document, origin);
}
function isUnnamed(state: SourcesState, document: string, origin: Origin): boolean {
  const { rests, sources: stated } = attributed(state, document, "public", origin);
  // Of one nobody named, and beside it an arrival of which nothing is said, a person is known to have given it all the same.
  if (rests !== "undetermined") return rests === "withheld";
  return stated.length > 0 || origin.arrivals.some((one) => one.gave === "unstated" && saidPerson(state, one));
}

// canon:yt47r5 — A detail about a source is shown only by consent or if already public
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
export function mayTellHanded(sources: Sources, document: Id<string>, from: string): boolean {
  const state = SourcesState.of(sources);
  const { rests, timestamps, handed, tellers } = attributed(state, document, "public");
  if (rests === "no_source" && handed?.office === from.trim()) return true;
  if (rests !== "undetermined") return rests !== "withheld" && timestamps === "any";
  // What was stated of one that came before the copy was put back may stand in a part that isn't opened.
  return (
    !isUnnamed(state, document, originOf(state, document)) &&
    tellers.every((one) => one.gave !== "unstated" || (state.hadHere(one.at) && receiptSays(state, one) !== null))
  );
}

// canon:877fx6 — Consent is obtained for any source identity a case would reveal
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export function officeGiven(sources: Sources, ctx: CallContext, document: Id<string>): string | null {
  const state = SourcesState.of(sources);
  const view = new View(state, ctx);
  if (!seesHeld(state, ctx, document) || !originOf(state, document).origins.every((one) => view.document(one)))
    return null;
  return attributed(state, document, "public").handed?.office ?? null;
}

// ---- independence ----

/** The sources a document stands on, those who gave its bytes untold among them; none where it stands on an arrival
 *  that no person gave. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
function sourcesBehind(state: SourcesState, document: string): readonly string[] {
  if (originOf(state, document).arrivals.some(({ gave }) => isNoPerson(gave))) return [];
  const { arrivals } = originOf(state, document, { untold: true });
  return arrivals.flatMap(({ gave, beside }) => [sourceOf(gave), ...beside]).filter((source) => source !== null);
}

/** Everyone whom standing entries say is one person with a source, or who presented the same secret, through any number
 *  of others. A hostile party's claim that two are one is not the team's. */
// canon:8wv430 — A knocker's secret shows several knocks are one source's, and proves possession, never identity
// canon:54kb1a — A claim that two sources are one person does not merge them
function onePerson(state: SourcesState, source: string): ReadonlySet<string> {
  const all = new View(state, null);
  const found = new Set<string>();
  const look = (one: string): void => {
    if (found.has(one)) return;
    found.add(one);
    for (const same of senderHeld(state, one)?.same ?? []) look(same);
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

/** Each source whose withdrawal waits, with the instant at which the first of theirs came, in milliseconds. */
type Waiting = ReadonlyMap<string, number>;

export function waitingSince(state: SourcesState): Waiting {
  const waiting = new Map<string, number>();
  // One by a secret holds what whoever presented the same gave under another id.
  // canon:8wv430 — A knocker's secret shows several knocks are one source's, and proves possession, never identity
  for (const { source, first } of waitingWithdrawals(state, null))
    for (const one of [source, ...(senderHeld(state, source)?.same ?? [])])
      waiting.set(one, Math.min(waiting.get(one) ?? Number.MAX_SAFE_INTEGER, msOf(first)));
  return waiting;
}

/** Whether a source whose withdrawal waits stood behind an arrival when it came, or has since, whatever is stated of
 *  its giver now. */
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
export function isHeld(state: SourcesState, waiting: Waiting, arrival: Behind): boolean {
  const source = sourceOf(arrival.gave);
  if (source !== null && waiting.has(source)) return true;
  if (arrival.beside.some((source) => waiting.has(source))) return true;
  if (!arrival.statable) return false;
  const stated = state.rows(sql`SELECT source, at FROM ${GIVER} WHERE arrival = ${arrival.arrival} ORDER BY at, seq`);
  return stated.some((row, at) => {
    const came = waiting.get(String(row.source));
    const next = stated[at + 1];
    return came !== undefined && (next === undefined || msOf(String(next.at)) >= came);
  });
}

// canon:jp8djv — A withdrawal waiting in the inbox holds publication
export function withdrawalsWaiting(sources: Sources, documents: readonly Id<string>[]): readonly Id<string>[] {
  const state = SourcesState.of(sources);
  const waiting = waitingSince(state);
  if (waiting.size === 0) return [];
  return [...new Set(documents)].filter((document) => {
    const held = (arrival: Behind): boolean => isHeld(state, waiting, arrival);
    // Whoever sent the bytes untold holds the document too, and one that came so from no person frees it of nobody.
    const { arrivals } = originOf(state, document);
    if (arrivals.some((arrival) => isNoPerson(arrival.gave) && !held(arrival))) return false;
    return originOf(state, document, { untold: true }).arrivals.some(held);
  });
}
