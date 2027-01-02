// Declaring a norm: each part of the declaration read from outside and judged, the citation matched against the
// profiles' sources of norms, the instrument's key composed, the detail judged by the kind's layer, and the norm's
// bundle and row written in one transaction, as the member's act. A declaration is never edited; a correction is a new
// norm superseding it.
import type { DateTime } from "@civicsmith/found-civil-time";
import { instrumentKey } from "@civicsmith/found-passages";
import { canonicalJson, type Id, type JsonValue, type Outcome, writeDocument } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { heldAndVisible, type Promoted, promote, readBundle } from "@civicsmith/kernel-record";
import { append, sql, type Transaction } from "@civicsmith/kernel-store";
import {
  type AsJson,
  type CitedPassage,
  type EntityId,
  type EntityKind,
  entityOf,
} from "@civicsmith/substrate-entities";
import { type EventId, eventOf } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { acted, holdUndetermined, marked } from "./cited.ts";
import { COPY_KINDS, HELD_STATE, NORM_TYPE, PACKAGE_NAME, PASSAGES_MAX, parseDeclareNorm } from "./declare.ts";
import { tell } from "./feed.ts";
import { keepMarks, marksToKeep, namedByDeclared } from "./marks.ts";
import { answered, eventsKnown, holdNames, limitOf, namedEvents, namedPassages } from "./named.ts";
import { type BoundHeld, basisKnown, boundKnown, holdsKept, normFrom, type PeriodHeld } from "./norms.ts";
import { accept, refuse } from "./outcome.ts";
import { detailRefused, textRefused } from "./refusals.ts";
import {
  CITATION_MAX,
  calendarDate,
  canonical,
  dateTime,
  dayBand,
  isObject,
  keysAre,
  memberReason,
  memberText,
  NAME_MAX,
  passage,
  passages,
  REASON_MAX,
  searchText,
} from "./shapes.ts";
import { isMember, type NormsState, runIn } from "./state.ts";
import { NORM } from "./tables.ts";

type Answer<T, Codes extends string> = Promise<Outcome<T, Codes, OffendingItems>>;

export const BODY_KINDS: readonly EntityKind[] = Object.freeze([
  "source",
  "institution",
  "office",
  "movement",
  "person",
  "body",
]);

/** The entity named, where the registry holds it and it is of a kind that acts. */
export function bodyOf(state: NormsState, ctx: CallContext, value: unknown): EntityId | null {
  const entity = entityOf(state.given.entities, ctx, value);
  return entity.ok && BODY_KINDS.includes(entity.value.kind) ? entity.value.id : null;
}

/** Whether the event is held and the call may see it. */
export const eventSeen = (state: NormsState, ctx: CallContext, value: unknown): boolean =>
  eventOf(state.given.time, ctx, value).ok;

type Codes =
  | C.ArgumentsMalformed
  | C.TextMalformed
  | C.DateMalformed
  | C.NotAMember
  | C.KindUnregistered
  | C.EntityUnknown
  | C.EventUnknown
  | C.PassageUnknown
  | C.HeldMalformed
  | C.PeriodInverted
  | C.SupersessionRefused
  | C.CorrectionRefused
  | C.InquiryUnseen
  | C.RestrictionRefused
  | C.DetailRefused
  | C.DetailNotTaken;

type Judged<T> = Outcome<T, Codes, OffendingItems>;

// ---- the parts of a declaration ----

/** The issuer: a registered entity of a kind that acts, or a name as written. */
// canon:01g685 — Issuer, of a norm
function issuerOf(state: NormsState, ctx: CallContext, value: unknown): Judged<C.Issuer> {
  if (isObject(value) && keysAre(value, ["entity"])) {
    const entity = bodyOf(state, ctx, value.entity);
    return entity === null ? refuse("entity_unknown") : accept({ entity });
  }
  if (isObject(value) && keysAre(value, ["name"])) {
    const name = memberText(value.name, NAME_MAX);
    return name === null ? textRefused("issuer_name", value.name, NAME_MAX) : accept({ name });
  }
  return refuse("arguments_malformed");
}

/** The held state and what it rests on. */
// canon:4jshcw — A norm is held in one of three states: its text held, cited, or not found
// canon:2eqym1 — A cited entry records the passage that cites it, and a not-found entry records the search made
// canon:bwptzp — A norm used as a measure is never held without a capture of its own text
export function heldOf(value: unknown): Judged<C.Held> {
  if (!isObject(value) || typeof value.state !== "string") return refuse("arguments_malformed");
  if (value.state === "text") {
    if (!keysAre(value, ["state"], ["text"])) return refuse("held_malformed");
    const text = passages(value.text ?? []);
    if (text === null) return refuse("arguments_malformed");
    if (text.length === 0 || text.length > PASSAGES_MAX) return refuse("held_malformed");
    return accept({ state: "text", text });
  }
  if (value.state === "cited") {
    if (!keysAre(value, ["state"], ["citedBy"])) return refuse("held_malformed");
    if (value.citedBy === undefined || value.citedBy === null) return refuse("held_malformed");
    const citedBy = passage(value.citedBy);
    return citedBy === null ? refuse("arguments_malformed") : accept({ state: "cited", citedBy });
  }
  if (value.state === "not_found") {
    if (!keysAre(value, ["state"], ["search"])) return refuse("held_malformed");
    const search = value.search;
    if (!isObject(search) || !keysAre(search, ["places", "request", "answer"]) || !Array.isArray(search.places))
      return refuse("arguments_malformed");
    if (search.places.length === 0 || search.places.length > PASSAGES_MAX) return refuse("held_malformed");
    const places: (string | CitedPassage)[] = [];
    for (const place of search.places) {
      if (typeof place === "string") {
        const words = searchText(place);
        if (words === null) return textRefused("search_place", place, NAME_MAX);
        places.push(words);
      } else {
        const read = passage(place);
        if (read === null) return refuse("arguments_malformed");
        places.push(read);
      }
    }
    const request = search.request === null ? null : searchText(search.request);
    if (search.request !== null && request === null) return textRefused("search_request", search.request, NAME_MAX);
    const answer = search.answer === null ? null : passage(search.answer);
    if (search.answer !== null && answer === null) return refuse("arguments_malformed");
    return accept({ state: "not_found", search: { places, request, answer } });
  }
  return refuse("arguments_malformed");
}

/** The copy: what the member declares it is, what it says of itself, and the date it is current through. */
// canon:tzbdcr — What a copy says of itself is held apart from what the member declares of it, and a difference is stated, never resolved
// canon:sar9ja — A copy may state the date it is current through, with the captured passage that says so
function copyOf(value: unknown): Judged<C.Copy> {
  if (!isObject(value) || !keysAre(value, ["declared", "saysOfItself", "currentThrough"]))
    return refuse("arguments_malformed");
  if (typeof value.declared !== "string" || !(COPY_KINDS as readonly string[]).includes(value.declared))
    return refuse("arguments_malformed");
  const says = passages(value.saysOfItself);
  if (says === null || says.length > PASSAGES_MAX) return refuse("arguments_malformed");
  const through = value.currentThrough;
  if (through === null)
    return accept({ declared: value.declared as C.CopyKind, saysOfItself: says, currentThrough: null });
  if (!isObject(through) || !keysAre(through, ["date", "cites"])) return refuse("arguments_malformed");
  const cites = passage(through.cites);
  if (cites === null) return refuse("arguments_malformed");
  if (!calendarDate(through.date)) return refuse("date_malformed");
  return accept({
    declared: value.declared as C.CopyKind,
    saysOfItself: says,
    currentThrough: { date: through.date, cites },
  });
}

/** One bound of a period. */
// canon:wa4gnv — Period, of a version
// canon:yvha88 — What a period rests on is recorded: a cited passage, or an enactment event
function boundOf(value: unknown): Judged<BoundHeld> {
  if (!isObject(value) || typeof value.stated !== "boolean") return refuse("arguments_malformed");
  // One that is stated at an event lost to the call can't be stated anew, as of any event that it doesn't see.
  if (!value.stated && value.withdrawn === true) return refuse("event_unknown");
  // A bound that went says so as it is read (`PeriodBound`), and is given back as read, which states nothing.
  if (!value.stated)
    return keysAre(value, ["stated"], ["removed"]) ? accept({ stated: false }) : refuse("arguments_malformed");
  if (keysAre(value, ["stated", "event"])) {
    return typeof value.event === "string"
      ? accept({ stated: true, event: value.event as EventId })
      : refuse("arguments_malformed");
  }
  if (!keysAre(value, ["stated", "date", "cites"])) return refuse("arguments_malformed");
  const cites = passage(value.cites);
  if (cites === null) return refuse("arguments_malformed");
  const date = dateTime(value.date);
  return date === null ? refuse("date_malformed") : accept({ stated: true, date, cites });
}

/** The period, its end not before its start where both are dates. */
function periodOf(value: unknown): Judged<PeriodHeld> {
  if (!isObject(value) || !keysAre(value, ["start", "end"])) return refuse("arguments_malformed");
  const start = boundOf(value.start);
  if (!start.ok) return start;
  const end = boundOf(value.end);
  if (!end.ok) return end;
  return accept({ start: start.value, end: end.value });
}

/** Whether a period's stated end falls wholly before its stated start. */
function inverted(period: PeriodHeld): boolean {
  if (!period.start.stated || !period.end.stated || !("date" in period.start) || !("date" in period.end)) return false;
  const start = dayBand(period.start.date as AsJson<DateTime>).earliest;
  const end = dayBand(period.end.date as AsJson<DateTime>).latest;
  return start !== null && end !== null && end < start;
}

/** The version's basis: an enactment, or two captures, each a document of its own. */
// canon:qtcrnm — Every version seen is kept, resting on an enactment or on two differing captures of one address
function basisOf(value: unknown): Judged<C.VersionBasis | null> {
  if (value === null) return accept(null);
  if (isObject(value) && keysAre(value, ["enactment"])) {
    const enactment = value.enactment;
    if (isObject(enactment) && keysAre(enactment, ["event"]))
      return typeof enactment.event === "string"
        ? accept({ enactment: { event: enactment.event as EventId } })
        : refuse("arguments_malformed");
    const cited = passage(enactment);
    return cited === null ? refuse("arguments_malformed") : accept({ enactment: cited });
  }
  if (isObject(value) && keysAre(value, ["captures"]) && Array.isArray(value.captures) && value.captures.length === 2) {
    const [a, b] = [passage(value.captures[0]), passage(value.captures[1])];
    if (a === null || b === null || a.document === b.document) return refuse("arguments_malformed");
    return accept({ captures: [a, b] });
  }
  return refuse("arguments_malformed");
}

/** Every passage a declaration names. */
export function passagesNamed(
  held: C.Held,
  copy: C.Copy,
  period: PeriodHeld,
  basis: C.VersionBasis | null,
): CitedPassage[] {
  const out: CitedPassage[] = [];
  if (held.state === "text") out.push(...held.text);
  if (held.state === "cited" && held.citedBy !== null) out.push(held.citedBy);
  if (held.state === "not_found") {
    for (const place of held.search.places) if (typeof place !== "string") out.push(place);
    if (held.search.answer !== null) out.push(held.search.answer);
  }
  out.push(...copy.saysOfItself);
  if (copy.currentThrough !== null) out.push(copy.currentThrough.cites);
  for (const bound of [period.start, period.end]) if (bound.stated && "cites" in bound) out.push(bound.cites);
  if (basis !== null) {
    if ("captures" in basis) out.push(...basis.captures);
    else if (!("event" in basis.enactment)) out.push(basis.enactment);
  }
  return out;
}

/** Every event a declaration names. */
export function eventsNamed(period: PeriodHeld, basis: C.VersionBasis | null): string[] {
  const out: string[] = [];
  for (const bound of [period.start, period.end]) if (bound.stated && "event" in bound) out.push(bound.event);
  if (basis !== null && "enactment" in basis && "event" in basis.enactment) out.push(basis.enactment.event);
  return out;
}

// ---- the profiles' sources ----

type SourceEntry = {
  readonly source: string;
  readonly kind: string;
  readonly issuer: unknown;
  readonly level?: unknown;
  readonly profile?: unknown;
};

/** The source the citation matched among the profiles' sources of norms (a contracts source is never one), or why none
 *  did: no profile active, sources that disagree withheld, or no source's citation form matched. */
// canon:9wvs0a — A norm's citation is matched against the sources of norms in the team's active profiles
// canon:aw6adz — With no match the source is undetermined with the reason, and the norm is still held
// canon:wxcd3j — A declared kind or issuer that differs from the matched source's is kept as declared, with the difference stated
// canon:g518jn — A fact the profile does not supply is answered undetermined, never by a default
export function sourceMatch(
  state: NormsState,
  citation: string,
  kind: string,
  issuer: C.Issuer,
  issuerName: string | null,
): C.SourceMatch {
  const jurisdiction = state.given.jurisdiction();
  if (jurisdiction.view.profiles.length === 0) return { matched: false, why: "no_profile_active" };
  const listed = jurisdiction.view.standard_sources;
  const entries = (Array.isArray(listed) ? listed : []).filter(
    (one): one is SourceEntry => isObject(one) && typeof one.source === "string" && one.kind !== "contract",
  );
  const matches = entries.filter((one) => {
    const cite = (one as { readonly cite?: unknown }).cite;
    if (!isObject(cite) || typeof cite.re !== "string") return false;
    try {
      return new RegExp(cite.re, typeof cite.flags === "string" ? cite.flags : "").test(citation);
    } catch {
      return false;
    }
  });
  const [first] = matches;
  if (first === undefined) {
    const withheld = jurisdiction.conflicts.some((conflict) => conflict.at.startsWith("standard_sources"));
    return { matched: false, why: withheld ? "profiles_withheld" : "no_source_matches" };
  }
  const key = (one: SourceEntry) => JSON.stringify([one.source, one.kind, one.issuer, one.level ?? null]);
  if (matches.some((one) => one.profile !== first.profile && key(one) !== key(first)))
    return { matched: false, why: "profiles_withheld" };
  const sourceIssuer = typeof first.issuer === "string" ? first.issuer : null;
  const differs: ("kind" | "issuer")[] = [];
  if (first.kind !== kind) differs.push("kind");
  const declaredName = "name" in issuer ? issuer.name : issuerName;
  if (sourceIssuer !== null && declaredName !== null && declaredName !== sourceIssuer) differs.push("issuer");
  return {
    matched: true,
    source: first.source,
    issuer: sourceIssuer,
    level: typeof first.level === "string" ? first.level : null,
    differs,
  };
}

/** The instrument's key composed from the profiles and the citation, or why it cannot be; a citation that matches a
 *  contracts source names no norm's instrument. */
// canon:0cqtb8 — An instrument's key is composed only from profile data and the instrument's own number or section path
export function instrumentOf(state: NormsState, citation: string): C.Instrument {
  const jurisdiction = state.given.jurisdiction();
  const composed = instrumentKey(jurisdiction, citation);
  const listed = jurisdiction.view.standard_sources;
  const contractSource = (name: string | null) =>
    name !== null &&
    (Array.isArray(listed) ? listed : []).some(
      (one) => isObject(one) && one.source === name && one.kind === "contract",
    );
  if (contractSource(composed.source)) return { undetermined: "citation_unmatched" };
  return composed.ok ? { key: composed.key } : { undetermined: composed.code };
}

// ---- restriction ----

/** The hidden projects the text's documents lie in, as the caller sees them: a project's own document's project, and
 *  every project a restricted one is restricted to. */
function hiddenProjects(state: NormsState, ctx: CallContext, text: readonly CitedPassage[]): Set<string> {
  const out = new Set<string>();
  for (const one of text) {
    const view = readBundle(state.record, ctx, one.document as Id<string>);
    if (!view.ok) continue;
    if (view.value.project !== null) out.add(view.value.project);
    for (const project of view.value.restrictedTo ?? []) out.add(project);
  }
  return out;
}

/** Whether a restriction to `restrictedTo` (`null` for team-wide sight) covers the sight of every passage: each hidden
 *  project a passage's document lies in, or is restricted to, is one of the projects named. */
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
// canon:hkb7fs — The one exception to a norm's team-wide sight is a policy captured from confidential material
export function restrictionCovers(
  state: NormsState,
  ctx: CallContext,
  passages: readonly CitedPassage[],
  restrictedTo: readonly string[] | null,
): boolean {
  const named = new Set(restrictedTo ?? []);
  for (const project of hiddenProjects(state, ctx, passages)) if (!named.has(project)) return false;
  return true;
}

/** The projects a held norm is restricted to, as the call sees its bundle; `null` for a team-wide norm. */
export function normRestriction(state: NormsState, ctx: CallContext, norm: string): readonly string[] | null {
  const view = readBundle(state.record, ctx, norm as Id<string>);
  return view.ok ? (view.value.restrictedTo ?? null) : null;
}

// ---- the act ----

/** What a declaration is, its parts judged, before the norm is written. */
export type Declaration = {
  readonly citation: string;
  readonly kind: C.NormKind;
  readonly issuer: C.Issuer;
  readonly held: C.Held;
  readonly copy: C.Copy;
  readonly period: PeriodHeld;
  readonly basis: C.VersionBasis | null;
  readonly supersedes: string | null;
  readonly corrects: boolean | null;
  readonly reason: string;
  readonly inquiry: string | null;
  readonly restrictedTo: readonly string[] | null;
  readonly detail: JsonValue;
  readonly names: readonly C.DetailPart[];
};

/** What the document grammar takes for the end of a line. */
const LINE_BREAK = /[\r\n\u2028\u2029]/;

/** Reads and judges a declaration from outside; the second answer is its detail judged by the layer. */
function judge(state: NormsState, ctx: CallContext, given: unknown): Judged<Declaration> {
  const args = parseDeclareNorm(given);
  if (!args.ok) return args;
  const a = args.value;
  if (!isMember(ctx)) return refuse("not_a_member");
  const citation = memberText(a.citation, CITATION_MAX);
  const reason = memberReason(a.reason);
  // The citation is the title of the norm's document, which holds one line.
  if (citation === null || LINE_BREAK.test(citation)) return textRefused("citation", a.citation, CITATION_MAX);
  if (reason === null) return textRefused("reason", a.reason, REASON_MAX);
  const held = heldOf(a.held);
  if (!held.ok) return held;
  const copy = copyOf(a.copy);
  if (!copy.ok) return copy;
  const period = periodOf(a.period);
  if (!period.ok) return period;
  const basis = basisOf(a.basis);
  if (!basis.ok) return basis;
  const registered = state.kinds.get(a.kind as C.NormKind);
  if (registered === undefined) return refuse("kind_unregistered");
  const issuer = issuerOf(state, ctx, a.issuer);
  if (!issuer.ok) return issuer;
  for (const event of eventsNamed(period.value, basis.value))
    if (!eventSeen(state, ctx, event)) return refuse("event_unknown");
  const passages = passagesNamed(held.value, copy.value, period.value, basis.value);
  for (const one of passages) if (!state.sees(ctx, one.document)) return refuse("passage_unknown");
  if (inverted(period.value)) return refuse("period_inverted");
  let isAsked = false;
  if (a.supersedes !== null) {
    const old = state.normRow(ctx, a.supersedes);
    if (old === null || old.kind !== a.kind) return refuse("supersession_refused");
    if (state.rows(sql`SELECT id FROM ${NORM} WHERE supersedes = ${a.supersedes}`).length > 0)
      return refuse("supersession_refused");
    isAsked = holdsKept(state, old);
  }
  // canon:aj7pvs — A correction opens the place that was named by mistake, and a later edition or copy opens nothing
  const corrects = a.corrects ?? null;
  if (isAsked !== (corrects !== null)) return refuse("correction_refused");
  if (a.inquiry !== null && !heldAndVisible(state.record, ctx, a.inquiry as Id<string>).ok)
    return refuse("inquiry_unseen");
  if (a.restrictedTo !== null && !registered.registration.restrictable) return refuse("restriction_refused");
  if (!restrictionCovers(state, ctx, passages, a.restrictedTo)) return refuse("restriction_refused");
  const validator = registered.layer.registration.detail.norm;
  let detail: JsonValue = a.detail;
  let names: readonly C.DetailPart[] = [];
  if (validator === undefined) {
    if (a.detail !== null) return refuse("detail_not_taken");
  } else {
    const judged = validator(ctx, {
      kind: a.kind as C.NormKind,
      citation,
      held: held.value.state,
      text: held.value.state === "text" ? held.value.text : [],
      citedBy: held.value.state === "cited" ? held.value.citedBy : null,
      issuer: issuer.value,
      detail: a.detail,
    });
    if (!judged.ok) return detailRefused(registered.layer, judged.code);
    ({ detail, names } = eventsKnown(state, ctx, answered(judged.value, "norm")));
  }
  // A passage the detail names is the norm's own: seen by the caller, and covered by its restriction.
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  const named = namedPassages(names);
  for (const one of named) if (!state.sees(ctx, one.document)) return refuse("passage_unknown");
  if (!restrictionCovers(state, ctx, named, a.restrictedTo)) return refuse("restriction_refused");
  if (!namedEvents(names).every((one) => eventSeen(state, ctx, one))) return refuse("event_unknown");
  return accept({
    citation,
    kind: a.kind as C.NormKind,
    issuer: issuer.value,
    held: held.value,
    copy: copy.value,
    period: { start: boundKnown(state, ctx, period.value.start), end: boundKnown(state, ctx, period.value.end) },
    basis: basisKnown(state, ctx, basis.value),
    supersedes: a.supersedes,
    corrects,
    reason,
    inquiry: a.inquiry,
    restrictedTo: a.restrictedTo,
    detail,
    names,
  });
}

/** The norm bundle's document: the core fields, which the record completes. */
function documentOf(citation: string): string {
  return writeDocument(
    {
      id: "STD-2026-0000000000000000",
      object_type: NORM_TYPE,
      schema: `${NORM_TYPE}@1`,
      title: citation,
      current_state: HELD_STATE,
      prior_state: null,
      created: "2026-01-01T00:00:00Z",
      last_updated: "2026-01-01T00:00:00Z",
      produced_by: PACKAGE_NAME,
      group: null,
      references: [],
      state_history: [],
      annotations_open: 0,
      reeval_pending: false,
      visuals: [],
    } as Parameters<typeof writeDocument>[0],
    "",
  );
}

/** The record's refusals of a restricted creation, which the declaration answers as its own. */
const RESTRICTION_CODES = new Set([
  "restriction_misplaced",
  "restriction_malformed",
  "restriction_unseen",
  "restriction_not_project",
  "projects_unreadable",
]);

// Every document a passage the declaration names lies in, each once.
const documentsNamed = (d: Declaration): Id<string>[] => {
  const passages = [...passagesNamed(d.held, d.copy, d.period, d.basis), ...namedPassages(d.names)];
  return [...new Set(passages.map((one) => one.document as Id<string>))];
};

/** Writes the declaration judged as the norm's bundle and row, and answers the norm. `inText`: whether the limit of its
 *  target was found in the passage cited for it. */
// canon:mbtpr6 — A norm is held as content in the record, with its own words, citation, kind, issuer, origin and period
// canon:395eea — When the text is found, a norm holding it supersedes the cited or not-found entry
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export function writeNorm<K extends string>(
  state: NormsState,
  ctx: CallContext,
  d: Declaration,
  undetermined: C.PlaceUndetermined,
  inText: boolean | null,
  taking: C.NormTaking<K> | null,
): Outcome<C.Norm, C.SupersessionRefused | C.RestrictionRefused | K> {
  const proposal = taking?.proposal ?? null;
  const issuerName =
    "entity" in d.issuer
      ? (entityOf(state.given.entities, ctx, d.issuer.entity) as { ok: true; value: { label: string } }).value.label
      : null;
  const source = sourceMatch(state, d.citation, d.kind, d.issuer, issuerName);
  const instrument = instrumentOf(state, d.citation);
  const versions =
    d.held.state === "text"
      ? d.held.text.map((one) => {
          const view = readBundle(state.record, ctx, one.document as Id<string>);
          return view.ok ? view.value.version : null;
        })
      : [];
  const told = d.held.state === "text" ? d.held.text.map((one) => one.document) : [];
  // An original may be hidden from whoever declares its copy.
  const named = { kind: d.kind, held_state: d.held.state, held: canonical(d.held), detail: canonical(d.detail) };
  const marks = marksToKeep(state, state.texts?.whole() ?? ctx, told, namedByDeclared(state, named));
  const written = state.transact<string, C.SupersessionRefused | C.RestrictionRefused | K>(ctx, (tx: Transaction) => {
    if (d.supersedes !== null && runIn(tx, sql`SELECT id FROM ${NORM} WHERE supersedes = ${d.supersedes}`).length > 0)
      return refuse("supersession_refused");
    const at = state.readAt(documentsNamed(d), ctx, [...eventsNamed(d.period, d.basis), ...namedEvents(d.names)]);
    const body = {
      citation: d.citation,
      kind: d.kind,
      issuer: d.issuer,
      source,
      held: d.held,
      instrument,
      copy: d.copy,
      period: d.period,
      basis: d.basis,
      supersedes: d.supersedes,
      corrects: d.corrects,
      declaredBy: ctx.caller,
      at,
      reason: d.reason,
      proposal,
      inquiry: d.inquiry,
    };
    const made = promote(state.record, tx, ctx, {
      target: {
        create: NORM_TYPE,
        year: state.year(),
        slug: null,
        // The member names the projects they see; the record adds any other its material is limited to, untold.
        ...(d.restrictedTo === null
          ? {}
          : { restrictedTo: d.restrictedTo as Id<string>[], capturedFrom: documentsNamed(d) }),
      },
      writer: { writer: "authored" },
      files: [
        { held: "inline", path: "bundle.md", text: documentOf(d.citation), sha256: null },
        { held: "inline", path: "norm.json", text: canonicalJson(body as unknown as JsonValue), sha256: null },
      ],
      resolves: [],
    });
    if (!made.ok) {
      if (RESTRICTION_CODES.has(made.code)) return refuse("restriction_refused");
      throw new TypeError(`norms: the record refused a norm's bundle (${made.code})`);
    }
    const promoted = made.value as Promoted;
    const row = {
      id: promoted.bundle,
      kind: d.kind,
      citation: d.citation,
      issuer: canonical(d.issuer),
      issuer_entity: "entity" in d.issuer ? d.issuer.entity : null,
      source: canonical(source),
      held_state: d.held.state,
      held: canonical(d.held),
      text_versions: canonical(versions),
      instrument: "key" in instrument ? instrument.key : null,
      undetermined: "undetermined" in instrument ? instrument.undetermined : null,
      copy: canonical(d.copy),
      period: canonical(d.period),
      basis: d.basis === null ? null : canonical(d.basis),
      supersedes: d.supersedes,
      corrects: d.corrects === null ? null : Number(d.corrects),
      declared_by: ctx.caller,
      declared_at: at,
      reason: d.reason,
      proposal,
      inquiry: d.inquiry,
      restricted: d.restrictedTo === null ? 0 : 1,
      detail: canonical(d.detail),
    };
    const appended = append(tx, NORM, row);
    if (!appended.ok) throw new TypeError(`norms: a norm's row was refused (${appended.code})`);
    keepMarks(state, tx, marks, promoted.bundle);
    holdNames(tx, promoted.bundle, d.names, inText);
    holdUndetermined(tx, promoted.bundle, undetermined);
    tell(tx, at, { norm: promoted.bundle, did: "declared" });
    if (d.supersedes !== null) tell(tx, at, { norm: d.supersedes, did: "superseded" });
    return marked(tx, taking, promoted.bundle as C.NormId, promoted.bundle as string);
  });
  if (!written.ok) return written;
  const row = state.normRow(ctx, written.value);
  if (row === null) throw new TypeError("norms: a norm just declared is not read back");
  return accept(normFrom(state, ctx, row));
}

/** Declares a norm as the caller's act. */
// canon:81e72d — A declaration names a citation, a kind and an issuer, each required
// canon:4dtcrr — Only a member declares a norm, and nothing a machine writes is a norm
// canon:yqgj9c — The declaring or adopting member states in their own words why the team holds its government to the norm
// canon:hb7cmy — A passage found by search becomes a norm's text only by the declaring member's act
// canon:d369t4 — A declaration is never edited; a correction is a new norm that supersedes it, both naming the link
// canon:mfmh17 — Declaring a norm, and entering one cited or not found
export async function declareNormRun<K extends string = never>(
  state: NormsState,
  ctx: CallContext,
  given: unknown,
  taking: C.NormTaking<K> | null = null,
): Answer<C.Norm, Codes | C.CitationRefused | K> {
  return acted<C.Norm, Codes, OffendingItems, K>(state, ctx, taking, () => {
    const judged = judge(state, ctx, given);
    if (!judged.ok) return judged;
    const d = judged.value;
    const cites = [...passagesNamed(d.held, d.copy, d.period, d.basis), ...namedPassages(d.names)];
    return accept({
      cites,
      limit: limitOf(d.detail, d.names),
      write: (undetermined, inText) => writeNorm(state, ctx, d, undetermined, inText, taking),
    });
  });
}
