// The text of every entry, made for the owner to read and again as it comes back signed.
import { isCalendarDate } from "@civicsmith/found-civil-time";
import { contactFinder } from "@civicsmith/found-jurisdictions";
import { docketStatement, sha256Hex } from "@civicsmith/found-signatures";
import type { InformationId } from "@civicsmith/intake-capture";
import { type Id, type Outcome, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type { DraftMark } from "@civicsmith/kernel-work";
import { orderedWords } from "@civicsmith/slice-case-document";
import {
  type FilingNow,
  type FilingStands,
  filingFor,
  type PrintedDetails,
  type Weighed,
} from "@civicsmith/slice-docket";
import { type PersonNamed, personsNamedIn } from "@civicsmith/slice-inquiry";
import {
  type CapturedAsSent,
  DOCKET_ENTRY_MAX,
  DOCKET_FORMAT,
  type DocketEntry,
  type EntryBody,
  type EntryCapture,
  type EntryDay,
  type EntryRefusal,
  editionAsSigned,
  foreseeEntry,
  nextDocketEntry,
  type OrderRef,
  writeDocketEntry,
} from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { deletionSays } from "./ground.ts";
import { copiesApart, orderSays } from "./order.ts";
import { type Answerable, answerable } from "./owed.ts";
import {
  type CaseHeld,
  caseOf,
  editionOfEntry,
  editionsOwed,
  entryAt,
  fileCarried,
  isEnded,
  isMade,
  isWithholding,
  shownFacts,
} from "./record.ts";
import { isSession, ownerRefused, type Run, type State } from "./state.ts";
import { UNDER_WAY } from "./tables.ts";
import { accept, must, refuse } from "./values.ts";
import { brought, mayLeaveOut, type Published, publishedAs, type WeighAgain, weighed, weighedOf } from "./weighing.ts";

declare const TextEncoder: new () => { encode(text: string): Uint8Array };

type Refused = "not_a_session" | "not_an_owner" | C.PrepareRefused;
type Place = C.EntryAsked["place"];

/** An entry as it would be published, and what this package's own rows keep of it (`PLACED`). */
export type Prepared = {
  readonly entry: DocketEntry;
  readonly text: string;
  readonly sha256: Sha256Hex;
  readonly statement: string;
  readonly told: Omit<C.EntryTold, "persons" | "truncated" | "pointsToOriginal" | "copiesApart" | "copiesUntold">;
  /** The words the owner wrote themselves, where they say a document came from too. */
  readonly wrote: readonly string[];
  readonly project: Id<string>;
  /** The filing it answers, as it stands now. */
  readonly filing: FilingNow | null;
  /** The document whose captured copy the entry states, by which fingerprint, and the digest of the file it carries. */
  readonly document: InformationId | null;
  readonly named: Sha256Hex | null;
  readonly carried: Sha256Hex | null;
  /** What the owner says of a document of their own; what a filing says of its is kept with it. */
  readonly printed: C.PlacingShown["printed"];
  readonly drafted: DraftMark | null;
  readonly answers: Readonly<Record<string, unknown>> | null;
  readonly refers: Readonly<Record<string, unknown>>;
  readonly cause: readonly Sha256Hex[] | null;
};

/** What never waits: not for another placing, a counsel matter or a file. */
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
export const isAtOnce = (place: Place): boolean =>
  place === "withdrawal" || place === "court_order" || place === "deletion";
/** What of a counsel matter still goes on: whatever says or shows less, or is required. */
// canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
export const isOfCounsel = (state: State, place: Place, project: Id<string>): boolean =>
  !isAtOnce(place) && place !== "take_back" && state.given.counselMatter(project);
/** Whether a filing waits for no entry any more: one whose entry was taken back does again. */
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
export const isSettled = (stands: FilingStands): boolean =>
  stands.is === "placed" || stands.is === "received" ? stands.takenBackBy === null : stands.is !== "to_place";

/** What the published record refuses an entry with, as this package's own code. */
export function refusedAs(
  place: Place,
  { code, at }: { readonly code: EntryRefusal | "entry_malformed"; readonly at?: string | null },
): Exclude<EntryRefusal, "signer_not_owner"> | "not_an_owner" | C.PrepareRefused {
  if (code === "signer_not_owner") return "not_an_owner";
  if (code === "order_unmatched" && place === "deletion") return "order_not_fitting";
  if (code !== "entry_malformed") return code;
  const path = at ?? "";
  if (/\b(date|received|on)$/.test(path)) return "day_malformed";
  if (/\border\b/.test(path)) return "order_unmatched";
  if (/\b(name|origin|reason|says|summary|holder|whatChanged)\b/.test(path)) return "text_malformed";
  throw new TypeError(`docket signing: the entry made is malformed at ${path}`);
}

// ---- what each entry says ----

/** What an entry says, before it is numbered and dated, and what is kept or told of it. */
export type Says = {
  readonly edition: C.EditionsNamed;
  readonly body: EntryBody;
  readonly wrote?: readonly string[];
  readonly filing?: FilingNow | null;
  /** The document whose captured copy it states, carried or not. */
  readonly brings?: InformationId | null;
  /** What `slice/docket` answered of what goes out with it. */
  readonly published?: Published | null;
  readonly printed?: PrintedDetails | null;
  readonly drafted?: DraftMark | null;
  readonly answers?: Readonly<Record<string, unknown>>;
  readonly refers?: Readonly<Record<string, unknown>>;
  readonly cause?: readonly Sha256Hex[] | null;
};
export type Said = Outcome<Says, C.PrepareRefused | WeighAgain>;

/** What an entry states of what somebody outside sent or said: the file as it came, whole. */
// canon:yq4kcs — Only the submitter redacts its own material
function asSent(captured: EntryCapture | null): CapturedAsSent {
  if (captured === null || captured.sealed || captured.copy !== null || !captured.carried)
    throw new TypeError("docket signing: what was sent goes out as another file");
  return { ...captured, sealed: false, copy: null, carried: true };
}

function filingSays(state: State, ctx: CallContext, filing: FilingNow, its: Weighed, receipt: string | null): Said {
  const { stands, states, edition } = filing;
  if (isSettled(stands)) return refuse("filing_settled");
  // An order says what it requires, which no filing states: it is entered by `enterCourtOrder`.
  if (states === null || states.kind === "court_order") return refuse("filing_barred");
  const now = publishedAs(state, ctx, its, "filing_barred");
  if (!now.ok) return now;
  const published = now.value;
  const { brings, captured } = published;
  if (receipt !== null) {
    // canon:ytjbfz — A subject's reply naming a private person is listed as received, without its text, and the subject asked to resend
    if (!("from" in states)) return refuse("receipt_not_fitting");
    const isHome = "homeDetails" in states && states.homeDetails === "not_to_show";
    if (!states.namesPrivatePerson && !isHome) return refuse("receipt_not_fitting");
    const reason = state.words(receipt, "reason");
    if (reason === null) return refuse("text_malformed");
    const { from, received } = states;
    const body = { kind: "receipt", shelf: "listed", from, received, reason } as const;
    return accept({ edition, filing, published, wrote: [reason], body });
  }
  const kept = { edition, filing, published, brings };
  switch (states.kind) {
    case "disclosure": {
      const { says, printed } = states;
      return accept({ ...kept, printed, body: { kind: "disclosure", shelf: "listed", says, captured } });
    }
    case "outcome": {
      const { outcome, on, says, printed } = states;
      return accept({ ...kept, printed, body: { kind: "outcome", shelf: "listed", outcome, on, says, captured } });
    }
    case "reaction": {
      const { from, received, summary } = states;
      if (summary === null || captured === null || captured.archived === null || captured.carried)
        throw new TypeError("docket signing: a reaction goes out without its summary, or not by its archive's copy");
      const shown = { ...captured, copy: null, archived: captured.archived, carried: false } as const;
      return accept({
        ...kept,
        body: { kind: "reaction", shelf: "reactions", from, received, captured: shown, summary: summary.words },
      });
    }
    case "statement": {
      const { from, received } = states;
      const body = { kind: "statement", shelf: "listed", from, received, captured: asSent(captured) } as const;
      return accept({ ...kept, body });
    }
    default: {
      const { from, received } = states;
      const body = { kind: "response", shelf: "listed", from, received, captured: asSent(captured) } as const;
      return accept({ ...kept, body });
    }
  }
}

/** A newer edition's statement of what changed, sentence for sentence, the format's own words standing for each that an
 *  order withholds. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
function whatChanged(state: State, of: CaseHeld, edition: number): readonly string[] {
  const ref = { case: of.case, edition };
  const { document } = must(editionAsSigned(state.given.publication, ref), "an edition that is held");
  const facts = shownFacts(state, ref);
  return document.statements.what_changed.map((_, place) => {
    let at = facts;
    for (const step of ["statements", "what_changed", place, "text"]) {
      if (isWithholding(at)) break;
      at = (at as Readonly<Record<string | number, unknown>>)[step];
    }
    if (isWithholding(at)) return orderedWords((at as { readonly by: OrderRef }).by, document.format);
    if (typeof at !== "string") throw new TypeError("docket signing: a sentence of what changed is no text");
    return at;
  });
}

type Listed = Exclude<C.EntryAsked, { place: "filing" | "receipt" }>;
function saysOf(state: State, ctx: CallContext, of: CaseHeld, asked: Listed, its: Weighed | null): Said {
  const isPublished = (edition: number) => of.editions.some((one) => one.edition === edition);
  if (asked.place === "deletion") return deletionSays(state, of, asked);
  if (asked.place === "court_order") return orderSays(state, ctx, of, asked, its);
  if (asked.place === "new_edition") {
    const { newer } = asked;
    const place = of.editions.findIndex((one) => one.edition === newer);
    if (place === -1) return refuse("edition_unknown");
    const before = of.editions[place - 1];
    if (before === undefined || !editionsOwed(state, of).some(({ edition }) => edition === newer))
      return refuse("nothing_owed");
    const body = { kind: "new_edition", shelf: "listed", newer, whatChanged: whatChanged(state, of, newer) } as const;
    return accept({ edition: before.edition, body, answers: { newer }, refers: { newer } });
  }
  if (asked.place === "disclosure") {
    const { edition, drafted, answers } = asked;
    if (!isPublished(edition)) return refuse("edition_unknown");
    const says = state.words(asked.says, "says");
    if (says === null) return refuse("text_malformed");
    const own = asked.document === null ? null : brought(state, ctx, asked.document, weighedOf(its));
    if (own !== null && !own.ok) return own;
    const { captured = null, ...rest } = own?.value ?? {};
    return accept({
      ...rest,
      edition,
      body: { kind: "disclosure", shelf: "listed", says, captured },
      wrote: [says, ...(typeof asked.document?.origin === "string" && captured !== null ? [captured.origin] : [])],
      drafted,
      ...(answers === null ? {} : { answers: { edition, ...answers } }),
    });
  }
  const reason = state.words(asked.reason, "reason");
  if (reason === null) return refuse("text_malformed");
  const said = { shelf: "listed", reason } as const;
  switch (asked.place) {
    case "withdrawal": {
      const { editions: edition } = asked;
      if (typeof edition === "number" && !isPublished(edition)) return refuse("edition_unknown");
      return accept({ edition, body: { kind: "withdrawal", ...said }, wrote: [reason] });
    }
    case "standing_granted": {
      const holder = state.words(asked.holder, "name");
      if (!isPublished(asked.edition)) return refuse("edition_unknown");
      if (holder === null) return refuse("text_malformed");
      const body = { kind: "standing_granted", holder, ...said } as const;
      return accept({ edition: asked.edition, body, wrote: [holder, reason] });
    }
    case "standing_withdrawn": {
      const { grant } = asked;
      const edition = editionOfEntry(state, of.case, grant);
      // Ended a second time, a grant would hold for what came between.
      if (edition === null || isEnded(state, of.case, grant)) return refuse("entry_unknown");
      const body = { kind: "standing_withdrawn", grant, ...said } as const;
      return accept({ edition, body, wrote: [reason], refers: { grant } });
    }
    case "take_back": {
      const { entry } = asked;
      const edition = editionOfEntry(state, of.case, entry);
      if (edition === null) return refuse("entry_unknown");
      return accept({ edition, body: { kind: "take_back", entry, ...said }, wrote: [reason], refers: { entry } });
    }
  }
}

// ---- what an owner is told of it ----

/** What reads as an address on the web, whether or not it says `https://`, and no mailbox. A name of a file reads as one
 *  too, and is told: the owner judges. */
const WEB_ADDRESS =
  /\b[a-z][a-z0-9+.-]*:\/\/|(?<![\p{L}\p{N}_@.-])(?:[\p{L}\p{N}-]+\.)+\p{L}[\p{L}\p{N}-]+(?![\p{L}\p{N}_@-]|\.\S*@)/iu;

/** The copy an entry carries, `null` for none. */
// canon:ycvscw — The member who approves publication judges a document that was fetched signed in
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
function copyTold({ body, published = null, printed = null }: Says): C.EntryTold["copy"] {
  const captured = "captured" in body ? body.captured : null;
  const file = published?.file ?? null;
  if (captured === null || body.kind === "reaction" || !captured.carried || file === null) return null;
  const cleaned = isMade(captured.copy) ? captured.copy.as : null;
  return { signedIn: file.signedIn, supplied: cleaned === null && file.supplied, cleaned, printed };
}
/** Whether where its document came from, as the entry gives it, may show the original though something may be left out of
 *  what goes, or nothing goes at all. A response goes as it was sent, whatever copy the team made has the same bytes, and
 *  so does a statement, but for one that may have been fetched signed in: `slice/docket` lets no other rest on a copy the
 *  team made. A reaction links to its original always. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
// canon:yq4kcs — Only the submitter redacts its own material
async function pointsToOriginal(state: State, ctx: CallContext, { entry, document, told }: Prepared): Promise<boolean> {
  const { body } = entry;
  const captured = "captured" in body ? body.captured : null;
  if (captured === null || document === null || body.kind === "reaction" || body.kind === "response") return false;
  if (body.kind === "statement" && told.copy?.signedIn !== true) return false;
  if (captured.archived === null && !WEB_ADDRESS.test(captured.origin)) return false;
  return !captured.carried || captured.sealed || mayLeaveOut(state, ctx, document);
}

/** Where the words of an entry read as a number or a street. What it quotes of an edition is public already. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
function contactsTold(state: State, body: EntryBody): C.EntryTold["contacts"] {
  const finder = contactFinder(state.given.jurisdiction().view);
  const texts: Partial<Record<C.ContactTold["in"], string>> = {};
  if ("says" in body) texts.says = body.says;
  if ("reason" in body) texts.reason = body.reason;
  if ("summary" in body) texts.summary = body.summary;
  if ("holder" in body) texts.holder = body.holder;
  if ("from" in body) texts.name = body.from.name;
  if ("captured" in body && body.captured !== null) texts.origin = body.captured.origin;
  const found = Object.entries(texts).flatMap(([field, text]) =>
    finder.in(text).map(({ is, from, to }) => ({ is, in: field as C.ContactTold["in"], words: text.slice(from, to) })),
  );
  return { found, readsStreets: finder.readsStreets };
}

// ---- the whole entry ----

const FINAL: readonly EntryBody["kind"][] = [
  "withdrawal",
  "court_order",
  "deletion",
  "copy_deletion",
  "standing_granted",
  "standing_withdrawn",
  "take_back",
];
type Judged = { readonly of: CaseHeld; readonly filing: FilingNow | null };
/** The case an owner's act is on, or why it is not theirs to make. */
// canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
function judged(state: State, ctx: CallContext, asked: C.EntryAsked): Outcome<Judged, Refused> {
  if (!isSession(ctx)) return refuse("not_a_session");
  let filing: FilingNow | null = null;
  if (asked.place === "filing" || asked.place === "receipt") {
    const found = filingFor(state.given.docket, ctx, asked.filing);
    if (!found.ok) return found;
    filing = found.value;
  }
  const of = caseOf(state, filing === null ? (asked as Listed).case : filing.case);
  if (of === null) return refuse("case_unknown");
  const refused = ownerRefused(state, ctx, of.project);
  return refused === null ? accept({ of, filing }) : refuse(refused);
}
/** What had to be waited for. */
type Waited = Answerable & { readonly its: Weighed | null };
async function waited(state: State, ctx: CallContext, asked: C.EntryAsked): Promise<Outcome<Waited, Refused>> {
  const on = judged(state, ctx, asked);
  if (!on.ok) return on;
  const { of } = on.value;
  const its = await weighed(state, ctx, asked);
  if (!its.ok) return its;
  if (asked.place !== "disclosure" || asked.answers === null)
    return accept({ otherLimited: false, unseen: null, its: its.value });
  if (!of.editions.some(({ edition }) => edition === asked.edition)) return refuse("edition_unknown");
  const answered = await answerable(state, ctx, { case: of.case, edition: asked.edition }, asked.answers);
  return answered.ok ? accept({ ...answered.value, its: its.value }) : answered;
}

/** Judges what is asked as things stand this instant, and makes the entry. */
function made(
  state: State,
  ctx: CallContext,
  asked: C.EntryAsked,
  dayFor: (of: Id<"CASE">) => EntryDay,
  { its, otherLimited, unseen }: Waited,
): Outcome<Prepared, Refused | WeighAgain> {
  const on = judged(state, ctx, asked);
  if (!on.ok) return on;
  const { of, filing } = on.value;
  const { publication } = state.given;
  const { place } = asked;
  const team = state.given.team();
  if (team === null) return refuse("team_differs");
  if (isOfCounsel(state, place, of.project)) return refuse("counsel_matter");
  const said =
    asked.place === "filing" || asked.place === "receipt"
      ? filingSays(state, ctx, filing as FilingNow, weighedOf(its), asked.place === "receipt" ? asked.reason : null)
      : saysOf(state, ctx, of, asked, its);
  if (!said.ok) return said;
  const [going] = state.rows(sql`SELECT n FROM ${UNDER_WAY} WHERE case_id = ${of.case} AND stopped IS NULL LIMIT 1`);
  if (going !== undefined && !isAtOnce(place)) return refuse("placing_goes_on");

  const says = said.value;
  const { edition, body, brings = null, printed = null, cause = null } = says;
  const { entry: number, previous } = must(nextDocketEntry(publication, of.case), "the next entry of a published case");
  const numbered = { format: DOCKET_FORMAT, team, case: of.case, entry: number, previous, date: dayFor(of.case) };
  const entry = { ...numbered, edition, body } as DocketEntry;
  const text = writeDocketEntry(entry);
  if (new TextEncoder().encode(text).length > DOCKET_ENTRY_MAX) return refuse("entry_too_long");
  const foreseen = foreseeEntry(publication, entry, ctx.caller, { brings, unlawful: cause ?? [] });
  if (!foreseen.ok) {
    const { code } = foreseen;
    return refuse(code === "team_differs" || code === "case_unknown" ? code : refusedAs(place, { ...foreseen, code }));
  }
  const captured = "captured" in body ? body.captured : null;
  const digest = sha256(text);
  const statement = docketStatement(of.case, number, must(asSigned(digest), "a digest"));
  if (!statement.ok) throw new TypeError(`docket signing: no statement of an entry's ${statement.field}`);
  return accept({
    entry,
    text,
    sha256: digest,
    statement: String.fromCharCode(...statement.bytes),
    told: {
      ...foreseen.value,
      copy: copyTold(says),
      final: FINAL.includes(body.kind),
      otherLimited,
      senderUntold: says.published?.senderUntold ?? false,
      contacts: contactsTold(state, body),
    },
    wrote: says.wrote ?? [],
    project: of.project,
    filing: says.filing ?? null,
    document: brings,
    named: captured?.sha256 ?? null,
    carried: fileCarried(captured),
    printed: asked.place === "filing" || printed?.is === "to_cover" ? null : printed,
    drafted: says.drafted ?? null,
    answers: unseen === null ? (says.answers ?? null) : { ...says.answers, unseen },
    refers: { edition, ...says.refers },
    cause,
  });
}
const asSigned = (digest: Sha256Hex) => {
  const its = sha256Hex(digest);
  return its === null ? refuse("malformed") : accept(its);
};

/** How often what changed while it was weighed is weighed again within one call. */
const WEIGHED_MOST = 5;
/** The entry asked for, on the day `dayFor` gives for its docket; the same bytes for the same state; with the same again,
 *  at once, for the turn that takes it up, asked outside any transaction. It judges the session and the ownership first. */
export async function prepare(
  state: State,
  ctx: CallContext,
  asked: C.EntryAsked,
  dayFor: (of: Id<"CASE">) => EntryDay,
): Promise<
  Outcome<Prepared & { readonly again: () => Outcome<Prepared, Refused | C.EntryDiffers> }, Refused, OffendingItems>
> {
  for (let time = 1; ; time++) {
    const all = await waited(state, ctx, asked);
    if (!all.ok) return all;
    const make = () => made(state, ctx, asked, dayFor, all.value);
    const first = make();
    if (first.ok) {
      const again = () => {
        const now = make();
        return !now.ok && now.code === "weigh_again" ? refuse("entry_differs") : (now as Outcome<Prepared, Refused>);
      };
      return accept({ ...first.value, again });
    }
    if (first.code !== "weigh_again") return refuse(first.code);
    if (time === WEIGHED_MOST)
      return refuse(asked.place === "filing" || asked.place === "receipt" ? "filing_barred" : "document_barred");
  }
}
/** The days an entry may bear: from the day of the docket's last entry to today, or to that one where the team's day has
 *  gone back since. */
function daysOf(state: State, of: Id<"CASE">): { readonly first: EntryDay | null; readonly last: EntryDay } {
  const today = state.given.today();
  const next = must(nextDocketEntry(state.given.publication, of), "the next entry of a published case");
  const first = entryAt(state, of, next.entry - 1)?.date ?? null;
  return { first, last: first !== null && first > today ? first : today };
}
/** The day an entry is prepared on. */
export const newestDay = (state: State) => (of: Id<"CASE">) => daysOf(state, of).last;
/** The day a signed text bears, or the one it would be prepared on where it bears none that an entry may. */
// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
export function dayIn(state: State, of: Id<"CASE">, text: string): EntryDay {
  const { first, last } = daysOf(state, of);
  try {
    const { date } = JSON.parse(text);
    if (typeof date === "string" && isCalendarDate(date) && date <= last && (first === null || date >= first))
      return date;
  } catch {
    // It is no entry, and is refused as differing from what is prepared.
  }
  return last;
}

const NONE_APART = { copiesApart: [], copiesUntold: false } as const;
export const prepareEntryRun: Run<typeof C.prepareEntry> = async (state, ctx, asked) => {
  const prepared = await prepare(state, ctx, asked, newestDay(state));
  if (!prepared.ok) return prepared;
  const { text, sha256: digest, statement, told, wrote } = prepared.value;
  // canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
  const persons = new Map<string, PersonNamed>();
  let truncated = false;
  // Each text apart, so that no name is read across two.
  for (const one of wrote) {
    const found = await personsNamedIn(state.given.inquiries, ctx, one, []);
    for (const person of found.persons) persons.set(person.person, person);
    truncated ||= found.truncated;
  }
  const apart = asked.place === "court_order" ? await copiesApart(state, ctx, asked) : NONE_APART;
  return accept({
    text,
    sha256: digest,
    statement,
    told: {
      ...told,
      persons: [...persons.values()],
      truncated,
      pointsToOriginal: await pointsToOriginal(state, ctx, prepared.value),
      ...apart,
    },
  });
};
