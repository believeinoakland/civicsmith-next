// The judging of what a filing states and rests on: its form alone, never whether it is right. Filing it, restating it
// and judging an outline of one all come here, so that each refuses the same for the same.
import { isCalendarDate } from "@civicsmith/found-civil-time";
import { arrivalsOf, type InformationId } from "@civicsmith/intake-capture";
import type { AsData } from "@civicsmith/intake-file-safety";
import { redactionsOf } from "@civicsmith/intake-withholding";
import type { Id, Outcome, Refused } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type OffendingItems } from "@civicsmith/kernel-ops";
import { nameCompared } from "@civicsmith/slice-docket-documents";
import {
  type CaseUnknown,
  docketEntryAt,
  type EditionRef,
  type EditionUnknown,
  type EntryDay,
  type EntryFrom,
  endOfGrant,
} from "@civicsmith/slice-public-docket";
import { editionAsSigned, editionsOf } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { cameWhole, isCopyAlone } from "./arrivals.ts";
import { filingSeen, filingsOn, type Held, holdsDocument, seesFiling, standing, statedTo } from "./held.ts";
import { mustBeListed } from "./stands.ts";
import type { State } from "./state.ts";
import { accept, editionFact, type Field, fieldFact, placeRefused, refuse, textRefused } from "./values.ts";
import { withdrawal } from "./withdrawal.ts";

export type Refusal<K extends string> = Refused<K, OffendingItems> | null;
/** What was stated, as it came in: `AsData` makes of an id's type one that no text fits, and nothing of the values. */
export const statedOf = (states: AsData<C.FilingStated>): C.FilingStated => states as unknown as C.FilingStated;

// ---- the edition ----

type SignedCase = Extract<ReturnType<typeof editionAsSigned>, { readonly ok: true }>["value"]["document"];
export type Edition = {
  readonly ref: EditionRef;
  readonly signed: SignedCase;
  /** The local day it was published, where the team is. */
  readonly publishedOn: EntryDay;
};
export function editionOf(
  state: State,
  ref: { readonly case: string; readonly edition: number },
): Outcome<Edition, CaseUnknown | EditionUnknown, OffendingItems> {
  const named = { case: ref.case as Id<"CASE">, edition: ref.edition };
  const all = editionsOf(state.given.publication, named.case);
  if (all.length === 0) return refuse("case_unknown", { items: [named.case] });
  const its = all.find(({ edition }) => edition === named.edition);
  const signed = its === undefined ? null : editionAsSigned(state.given.publication, named);
  if (its === undefined || signed === null || !signed.ok)
    return refuse("edition_unknown", { items: [named.case], facts: [editionFact(named.edition)] });
  return accept({ ref: named, signed: signed.value.document, publishedOn: state.dayOf(its.publishedAt) });
}

/** Whom an edition names that a response can be from as its subject, in its own words, once each: a person it tells of by
 *  title alone by that title. */
// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
export function subjectsOf(signed: SignedCase): readonly string[] {
  const against = signed.chain.flatMap(({ againstOffice }) => againstOffice?.office ?? []);
  const judged = signed.determinations.map(({ act }) => act.office);
  return [...new Set([...against, ...judged, ...signed.people.map(({ name, title }) => name ?? title ?? "")])];
}
/** Whether any text of the edition holds the name whole, and not as a part of a longer word. */
function names(signed: SignedCase, name: string): boolean {
  const wanted = nameCompared(name);
  const escaped = wanted.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
  const whole = new RegExp(`(?<![\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}])`, "u");
  const holds = (value: unknown): boolean => {
    if (typeof value === "string") return whole.test(nameCompared(value));
    return typeof value === "object" && value !== null && Object.values(value).some(holds);
  };
  return holds(signed);
}

// ---- whom it is from ----

/** Whether two are the same, whatever number a grant has. */
export const sameFrom = (a: EntryFrom, b: EntryFrom): boolean =>
  a.who === b.who && nameCompared(a.name) === nameCompared(b.name);

/** Refuses one whom the edition or the docket doesn't bear out. `received` is `null` where no day was stated yet, and a
 *  grant that ended is then no reason, since the response may have come before. */
// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
function fromRefused(
  state: State,
  edition: Edition,
  from: EntryFrom,
  received: EntryDay | null,
): Refusal<C.TextMalformed | C.NotNamedInCase | C.NoStanding> {
  const malformed = textRefused("from", from.name);
  if (malformed !== null) return malformed;
  const facts = [fieldFact("from"), editionFact(edition.ref.edition)];
  if (from.who === "subject") {
    if (names(edition.signed, from.name)) return null;
    const isAnyNamed = subjectsOf(edition.signed).some((one) => one !== "");
    return refuse(isAnyNamed ? "not_named_in_case" : "edition_names_nobody", { facts });
  }
  if (from.who === "other") return null;
  const { docket } = state.given;
  const refused = refuse("no_standing", { facts: [fieldFact("from"), { name: "entry", value: from.grant }] });
  const placed = docketEntryAt(docket, edition.ref.case, from.grant);
  if (!placed.ok) return refused;
  const { body } = placed.value.says.entry;
  if (body.kind !== "standing_granted" || nameCompared(body.holder) !== nameCompared(from.name)) return refused;
  const ended = endOfGrant(docket, { case: edition.ref.case, entry: from.grant });
  return !ended.ok || (ended.value !== null && received !== null && ended.value.on < received) ? refused : null;
}

// ---- days and texts ----

function dayRefused(state: State, field: Field, day: EntryDay, from: EntryDay | null): Refusal<C.DayMalformed> {
  if (isCalendarDate(day) && day <= state.given.today() && (from === null || day >= from)) return null;
  return refuse("day_malformed", { facts: [fieldFact(field)] });
}
const first = <K extends string>(...refusals: readonly Refusal<K>[]): Refusal<K> =>
  refusals.find((one) => one !== null) ?? null;

function textsRefused(states: C.FilingStated): Refusal<C.TextMalformed> {
  const reason = textRefused("reason", states.reason);
  const origin = states.origin === null ? null : textRefused("origin", states.origin);
  const looked = states.kind === "reaction" ? [] : (states.looked ?? []).map(({ why }) => textRefused("why", why));
  if (states.kind === "outcome" || states.kind === "disclosure")
    return first(reason, origin, textRefused("says", states.says), placeRefused(states.printed), ...looked);
  return first(
    reason,
    origin,
    ...looked,
    states.where.on === "both" ? textRefused("note", states.where.note) : null,
    states.kind === "reaction" && states.summary !== null ? textRefused("summary", states.summary.words) : null,
  );
}

// ---- what it stands in place of ----

/** Refuses a response in place of a filing that wasn't listed as received without its text, or is another's. */
// canon:ytjbfz — A subject's reply naming a private person is listed as received, without its text, and the subject asked to resend
function replacedRefused(
  state: State,
  ctx: CallContext,
  of: Id<"CASE">,
  { inPlaceOf, from }: Extract<C.FilingStated, { readonly kind: "response" }>,
): Refusal<C.NothingReplaced> {
  if (inPlaceOf === null) return null;
  const replaced = filingSeen(state, ctx, inPlaceOf);
  const said = replaced === null ? null : statedTo(state, ctx, replaced);
  const fits =
    replaced !== null &&
    replaced.case === of &&
    standing(state, ctx, replaced).is === "received" &&
    said !== null &&
    "from" in said &&
    sameFrom(said.from, from);
  return fits ? null : refuse("nothing_replaced", { facts: [fieldFact("in_place_of")] });
}

// ---- all that is stated ----

export type StatedCode =
  C.NotNamedInCase | C.NoStanding | C.MustBeListed | C.NothingReplaced | C.DayMalformed | C.TextMalformed;

/** Refuses what a filing states, for its form. `was` is what the filing states already, as it is restated, `null` for
 *  one that isn't filed: whom it is from in that edition, and what it stands in place of from the same, aren't judged
 *  again. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
export function statedRefused(
  state: State,
  ctx: CallContext,
  edition: Edition,
  states: C.FilingStated,
  was: C.FilingStated | null,
): Refusal<StatedCode> {
  const texts = textsRefused(states);
  if (texts !== null) return texts;
  if (states.kind === "disclosure") return null;
  if (states.kind === "outcome") return dayRefused(state, "on", states.on, null);
  const { from, received, where, kind } = states;
  const before = was !== null && "from" in was && sameFrom(was.from, from) ? was : null;
  const known = before !== null && before.edition === states.edition && from.who !== "holder";
  const day = dayRefused(state, "received", received, kind === "response" ? edition.publishedOn : null);
  return first<StatedCode>(
    // A holder's rights go by the day, which may be another now.
    day ?? (known ? null : fromRefused(state, edition, from as EntryFrom, received)),
    mustBeListed(kind, from.who) && where.on === "record_only"
      ? refuse("must_be_listed", { facts: [fieldFact("where")] })
      : null,
    states.kind === "response" && !(before?.kind === "response" && before.inPlaceOf === states.inPlaceOf)
      ? replacedRefused(state, ctx, edition.ref.case, states)
      : null,
  );
}

/** Refuses what alone is said of an outside response that nobody has stated yet: whom it is from, for one of that kind. */
export function saidRefused(
  state: State,
  edition: Edition,
  kind: "response" | "statement" | "reaction",
  from: AsData<EntryFrom>,
): Refusal<StatedCode> {
  // What the subject said elsewhere is a statement and is listed; what anyone else did is none, whoever suggests so.
  if (kind === "reaction" && from.who !== "other") return refuse("must_be_listed", { facts: [fieldFact("from")] });
  if (kind === "statement" && from.who === "other") return refuse("no_standing", { facts: [fieldFact("from")] });
  return fromRefused(state, edition, from as EntryFrom, null);
}

// ---- what it rests on ----

/** Refuses a document that the call may not see, or that is a link alone, of which nothing is captured; and none where
 *  that kind rests on one. `given` is the field it was given in. */
export function documentRefused(
  state: State,
  ctx: CallContext,
  kind: C.FilingKind,
  document: string | null,
  given: Extract<Field, "document" | "copy"> = "document",
): Refusal<C.DocumentUnknown | C.DocumentMissing> {
  const facts = [fieldFact(given)];
  if (document === null)
    return kind === "outcome" || kind === "disclosure" ? null : refuse("document_missing", { facts });
  const items = [document as Id<string>];
  if (!holdsDocument(state, ctx, document)) return refuse("document_unknown", { items, facts });
  const arrivals = arrivalsOf(state.given.capturing, document);
  return arrivals.every(({ came }) => came === "cited") ? refuse("document_missing", { items, facts }) : null;
}

/** The documents that a statement's was made from by the team's redaction, of those that the call sees and that were
 *  fetched signed in, or of which that can't be told. */
// canon:ycvscw — The member who approves publication judges a document that was fetched signed in
const signedInBefore = (state: State, ctx: CallContext, document: InformationId): readonly InformationId[] =>
  arrivalsOf(state.given.capturing, document).flatMap(({ came, from }) =>
    came === "redacted" &&
    from !== null &&
    holdsDocument(state, ctx, from) &&
    arrivalsOf(state.given.capturing, from).some(({ signedIn }) => signedIn !== false)
      ? [from]
      : [],
  );

/** Of the documents that a statement's copy was made from, those from which nothing was taken but what may be a key to
 *  the session it was fetched in. It asks what was removed, which waits; a copy never changes, so it is asked once. */
export async function keyAloneRemoved(
  state: State,
  ctx: CallContext,
  document: InformationId,
): Promise<ReadonlySet<string>> {
  const only = new Set<string>();
  if (cameWhole(state, ctx, document)) return only;
  for (const from of signedInBefore(state, ctx, document)) {
    const told = await call(state.given.ops, ctx, redactionsOf, { document: from });
    if (!told.ok) continue;
    const made = told.value.redactions.filter((one) => one.approved?.document === document);
    const keys = made
      .flatMap(({ removals }) => removals)
      .every((one) => one.class === "security" || one.class === "other");
    if (made.length > 0 && keys) only.add(from);
  }
  return only;
}

/** Refuses a document that is only the team's own redacted copy, for a kind that may not rest on one: of a response that
 *  it can't be what was sent, which arrival it came by being another's to judge (`arrivals.ts`). `keys` is what
 *  `keyAloneRemoved` answered, `null` where that wasn't asked, and a copy that may be such a one then passes. */
// canon:yq4kcs — Only the submitter redacts its own material
export function copyRefused(
  state: State,
  ctx: CallContext,
  kind: C.FilingKind,
  document: InformationId,
  keys: ReadonlySet<string> | null,
): Refusal<C.CopyNotFitting> {
  const refused = refuse("copy_not_fitting", { items: [document] });
  if (kind === "outcome" || kind === "disclosure") return null;
  if (kind === "response") return isCopyAlone(state, ctx, document) ? refused : null;
  if (cameWhole(state, ctx, document)) return null;
  const may =
    kind === "statement" && signedInBefore(state, ctx, document).some((from) => keys === null || keys.has(from));
  return may ? null : refused;
}

// ---- what is filed already ----

/** The filings on that edition by the same document as the same kind and from the same, that nobody has taken back and
 *  the call sees, but for `but`; each with whether its sender withdrew it. */
export function sameFiled(
  state: State,
  ctx: CallContext,
  of: EditionRef,
  document: InformationId,
  as: { readonly kind: C.FilingKind; readonly from: EntryFrom | null },
  but: C.FilingId | null = null,
): readonly { readonly held: Held; readonly withdrawn: boolean }[] {
  return filingsOn(state, of.case, document).flatMap((held) => {
    const { kind, stated, moved, came, filing, document: on } = held;
    if (filing === but || kind !== as.kind || stated.edition !== of.edition || moved.did === "taken_back") return [];
    if (!seesFiling(state, ctx, held)) return [];
    if (as.from !== null) {
      const said = statedTo(state, ctx, held);
      if (said === null || !("from" in said) || !sameFrom(said.from, as.from)) return [];
    }
    const { received } = stated;
    const withdrawn =
      kind === "response" &&
      came !== null &&
      received !== null &&
      on !== null &&
      withdrawal(state, ctx, { document: on, came, received }).known === "stands";
    return [{ held, withdrawn }];
  });
}
/** Whether a response comes anew after one that its sender withdrew: only by another arrival that nobody took back; of one
 *  that isn't told, it can't be said that it is another. */
export function comesAnew(state: State, ctx: CallContext, own: Parameters<typeof withdrawal>[2]): boolean {
  const { bar, known } = withdrawal(state, ctx, own);
  return bar === null && known !== "not_told";
}
export const filedAlready = (held: Held): Refused<C.FiledAlready, OffendingItems> =>
  refuse("filed_already", { items: [held.filing] });
/** One that isn't there, and one the call may not see, are refused alike. */
export const unknownFiling = (filing: string): Refused<C.FilingUnknown, OffendingItems> =>
  refuse("filing_unknown", { items: [filing as C.FilingId] });
