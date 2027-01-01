// The proceeding's facet, judgments' one table: registered and corrected by a member's act, every version kept, and
// read with its label composed afresh, its caption, and the number and description read there, withheld from a call that
// may not see where they were read, its parties read from organisations' lines and the judgments made in it read from the core.
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type NotePlace, type ReadThen, removedNotes } from "@civicsmith/kernel-passages";
import { type Actor, append, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import {
  type CitedPassage,
  type EntityId,
  entityOf,
  type Page,
  type PositionMalformed,
  type UncheckedBound,
} from "@civicsmith/substrate-entities";
import type * as N from "@civicsmith/substrate-norms";
import { judgeCited } from "@civicsmith/substrate-norms";
import { type ProceedingParties, partiesFor } from "@civicsmith/substrate-organisations";
import type * as C from "../contract.ts";
import {
  DESCRIPTION_MAX,
  FACET,
  KIND_NOT_LISTED,
  NUMBER_MAX,
  PAGE_MAX,
  parseCorrectProceeding,
  parseProceedings,
  parseReadProceeding,
  parseRegisterProceeding,
  REASON_MAX,
  WITHDRAWAL,
} from "./declare.ts";
import { readThere } from "./given.ts";
import { accept, refuse, whyOf } from "./outcome.ts";
import { judgmentsWhere } from "./scan.ts";
import { calendarDate, isObject, memberReason, memberText, passage } from "./shapes.ts";
import { isMember, JudgmentsState, placeOf, runIn } from "./state.ts";
import { textTold } from "./told.ts";

type Answer<T, Codes extends string> = Promise<Outcome<T, Codes, OffendingItems>>;

/** The kinds of entity a forum may be: an organisation's. */
// canon:4w0qyr — A forum is an organization: a court, a commission, a grand jury, an auditor
const FORUM_KINDS: readonly string[] = ["institution", "body", "office"];

const text = (value: unknown): string => (typeof value === "string" ? value : String(value));

/** A facet's row as read: the current version of a proceeding's facet, or `null` where it has none. */
export function currentRow(state: JudgmentsState, proceeding: string): Row | null {
  const [row] = state.rows(sql`SELECT * FROM ${FACET} WHERE proceeding = ${proceeding} ORDER BY version DESC LIMIT 1`);
  return row ?? null;
}

/** The current version of a proceeding's facet as the transaction reads it, or `null`. */
export function currentRowIn(tx: Transaction, proceeding: string): Row | null {
  const [row] = runIn(tx, sql`SELECT * FROM ${FACET} WHERE proceeding = ${proceeding} ORDER BY version DESC LIMIT 1`);
  return row ?? null;
}

/** Where it is noted that the caption of a facet's version went, and the number and the description with it, which are
 *  read as one: on that version, since the next one is a later reading. */
export const captionNoted = ({ proceeding, version }: Row): NotePlace => ({
  of: `${text(proceeding)}:${text(version)}` as Id<string>,
  field: "caption",
});

/** What a version's caption rests on. */
export const captionRead = (row: Row, { document }: CitedPassage): ReadThen => ({
  readIn: [document as Id<string>],
  seenBy: [],
  at: text(row.made_at) as Instant,
});

/** A facet's row as the call reads it: its caption withheld where the call may not see its document, and with it the
 *  number and the description, unless they stand in a source it may see (`readThere`); and its label composed from the
 *  forum's label now, the number and the description, never stored. Where the caption was read in a file that its
 *  document no longer has, the three are given to nobody, and whoever may see that document is told so until a member
 *  writes them again. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
// canon:p3dmzw — A proceeding is registered with its forum, number, kind and parties by role, and labeled neutrally
function facetFrom(state: JudgmentsState, ctx: CallContext, row: Row): C.ProceedingFacet {
  const held = row.caption === null ? null : (JSON.parse(text(row.caption)) as CitedPassage);
  const isGone = held !== null && !state.stands(held, text(row.made_at) as Instant);
  const caption = held !== null && !isGone && state.sees(ctx, held.document) ? held : null;
  const forum = entityOf(state.given.entities, ctx, row.forum);
  const { number, description } = readThere(state, ctx, row);
  const label = [...(forum.ok ? [forum.value.label] : []), number, description].filter(Boolean).join(", ");
  return {
    proceeding: text(row.proceeding) as EntityId,
    forum: text(row.forum) as EntityId,
    number,
    kind: text(row.kind),
    description,
    caption,
    placeUndetermined:
      caption !== null && row.caption_undetermined !== null
        ? [{ ...caption, ...(JSON.parse(text(row.caption_undetermined)) as UncheckedBound) }]
        : [],
    removed: removedNotes(state.keepsNotes(), ctx, captionNoted(row), {
      holds: "one",
      about: "other",
      rests: held === null ? [] : [captionRead(row, held)],
    }),
    label,
    by: text(row.author) as Actor,
    at: text(row.made_at) as C.ProceedingFacet["at"],
  };
}

/** A proceeding's facet as the call reads it, or `null` where none is registered. */
export function facetOf(state: JudgmentsState, ctx: CallContext, proceeding: string): C.ProceedingFacet | null {
  const row = currentRow(state, proceeding);
  return row === null ? null : facetFrom(state, ctx, row);
}

export function proceedingOf(
  judgments: C.Judgments,
  ctx: CallContext,
  proceeding: EntityId,
): Outcome<C.ProceedingFacet, N.EntityUnknown | C.ProceedingAbsent> {
  return facetRead(JudgmentsState.of(judgments), ctx, proceeding);
}

/** A proceeding's facet, or why there is none: the entity is unknown, or no facet is registered. */
function facetRead(
  state: JudgmentsState,
  ctx: CallContext,
  proceeding: string,
): Outcome<C.ProceedingFacet, N.EntityUnknown | C.ProceedingAbsent> {
  if (!entityOf(state.given.entities, ctx, proceeding).ok) return refuse("entity_unknown");
  const facet = facetOf(state, ctx, proceeding);
  return facet === null ? refuse("proceeding_absent") : accept(facet);
}

/** Whether the active profiles name the proceeding kind, with one meaning: a kind two profiles give differently is
 *  withheld, never chosen. */
// canon:g518jn — A fact the profile does not supply is answered undetermined, never by a default
function kindKnown(state: JudgmentsState, kind: string): boolean {
  const listed = (state.given.jurisdiction().view as { readonly proceeding_kinds?: unknown }).proceeding_kinds;
  if (!Array.isArray(listed)) return false;
  const meanings = new Set(
    (listed as unknown[])
      .filter((one) => isObject(one) && one.kind === kind)
      .map((one) => JSON.stringify([(one as { label?: unknown }).label, (one as { forum_kind?: unknown }).forum_kind])),
  );
  return meanings.size === 1;
}

type FacetCodes =
  | N.ArgumentsMalformed
  | N.TextMalformed
  | N.NotAMember
  | N.EntityUnknown
  | C.NotAProceeding
  | C.ForumNotAnOrganisation
  | C.ProceedingKindUnknown
  | N.PassageUnknown;

/** A facet's fields, judged. */
type Facet = {
  readonly proceeding: EntityId;
  readonly forum: EntityId;
  readonly number: string;
  readonly kind: string;
  readonly description: string;
  readonly caption: CitedPassage | null;
  readonly reason: string;
};

/** The facet's fields from outside, judged: the member, the texts (the reason among them), the proceeding entity, the forum, the kind and the
 *  caption, in that order. */
function judgedFacet(
  state: JudgmentsState,
  ctx: CallContext,
  given: {
    readonly proceeding: string;
    readonly forum: string;
    readonly number: string;
    readonly kind: string;
    readonly description: string;
    readonly caption: unknown;
    readonly reason: string;
  },
): Outcome<Facet, FacetCodes, OffendingItems> {
  if (!isMember(ctx)) return refuse("not_a_member");
  const number = memberText(given.number, NUMBER_MAX);
  if (number === null) return refuse("text_malformed", textTold("number", given.number.trim(), NUMBER_MAX));
  const description = memberText(given.description, DESCRIPTION_MAX);
  if (description === null)
    return refuse("text_malformed", textTold("description", given.description.trim(), DESCRIPTION_MAX));
  const reason = memberReason(given.reason, REASON_MAX);
  if (reason === null) return refuse("text_malformed", textTold("reason", given.reason.trim(), REASON_MAX));
  const caption = given.caption === null ? null : passage(given.caption);
  if (given.caption !== null && caption === null) return refuse("arguments_malformed");
  const proceeding = entityOf(state.given.entities, ctx, given.proceeding);
  if (!proceeding.ok) return refuse("entity_unknown");
  if (proceeding.value.kind !== "proceeding") return refuse("not_a_proceeding");
  const forum = entityOf(state.given.entities, ctx, given.forum);
  if (!forum.ok) return refuse("entity_unknown");
  if (!FORUM_KINDS.includes(forum.value.kind)) return refuse("forum_not_an_organisation");
  if (given.kind !== KIND_NOT_LISTED && !kindKnown(state, given.kind)) return refuse("proceeding_kind_unknown");
  if (caption !== null && !state.sees(ctx, caption.document)) return refuse("passage_unknown");
  return accept({
    proceeding: proceeding.value.id,
    forum: forum.value.id,
    number,
    kind: given.kind,
    description,
    caption,
    reason,
  });
}

/** The bound at which whether the caption lies in its document went unchecked, or `null`. */
type Captioned = { readonly captionBound: UncheckedBound | null };

/** The facet's fields judged, its caption with the record too, and then written: judged whole, then the record asked and
 *  waited for, then judged again, so that nothing runs between the last judgment and the write. Where the caption's
 *  document took another version meanwhile, the record is asked again, since the place may hold other words. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
async function writeCited<Codes extends string>(
  state: JudgmentsState,
  ctx: CallContext,
  given: Parameters<typeof judgedFacet>[2],
  write: (facet: Facet & Captioned) => Outcome<C.ProceedingFacet, Codes>,
): Promise<Outcome<C.ProceedingFacet, FacetCodes | N.CitationRefused | Codes, OffendingItems>> {
  const first = judgedFacet(state, ctx, given);
  if (!first.ok) return first;
  const { caption } = first.value;
  if (caption === null) return write({ ...first.value, captionBound: null });
  for (;;) {
    const version = state.versionOf(ctx, caption.document);
    const cited = await judgeCited(state.layer(), ctx, [caption]);
    const now = judgedFacet(state, ctx, given);
    if (!now.ok) return now;
    if (state.versionOf(ctx, caption.document) !== version) continue;
    if (!cited.ok) return cited;
    const [bound] = cited.value;
    const captionBound = bound === undefined ? null : { within: bound.within, level: bound.level, why: bound.why };
    return write({ ...now.value, captionBound });
  }
}

/** Writes one version of a facet, the first when `version` is 1, and answers it as read. */
function written(
  state: JudgmentsState,
  ctx: CallContext,
  facet: Facet & Captioned,
  version: (held: Row | null) => Outcome<number, C.ProceedingHeld | C.ProceedingAbsent>,
): Outcome<C.ProceedingFacet, C.ProceedingHeld | C.ProceedingAbsent> {
  const at = state.readAt(facet.caption?.document ?? null);
  return state.inTransaction(ctx, (tx) => {
    const next = version(currentRowIn(tx, facet.proceeding));
    if (!next.ok) return next;
    const row = {
      proceeding: facet.proceeding,
      version: next.value,
      forum: facet.forum,
      number: facet.number,
      kind: facet.kind,
      description: facet.description,
      caption: facet.caption === null ? null : JSON.stringify(facet.caption),
      caption_undetermined: facet.captionBound === null ? null : JSON.stringify(facet.captionBound),
      reason: facet.reason,
      author: ctx.caller,
      made_at: at,
    };
    const appended = append(tx, FACET, row);
    if (!appended.ok) throw new TypeError(`judgments: a facet was refused (${appended.code})`);
    return accept(facetFrom(state, ctx, row));
  });
}

// canon:p3dmzw — A proceeding is registered with its forum, number, kind and parties by role, and labeled neutrally
export async function registerProceedingRun(
  state: JudgmentsState,
  ctx: CallContext,
  given: unknown,
): Answer<C.ProceedingFacet, FacetCodes | N.CitationRefused | C.ProceedingHeld> {
  const args = parseRegisterProceeding(given);
  if (!args.ok) return args;
  return writeCited(state, ctx, args.value, (facet) => {
    const out = written(state, ctx, facet, (held) => (held === null ? accept(1) : refuse("proceeding_held")));
    if (!out.ok && out.code === "proceeding_absent") throw new TypeError("judgments: a registration found no facet");
    return out as Outcome<C.ProceedingFacet, C.ProceedingHeld>;
  });
}

export async function correctProceedingRun(
  state: JudgmentsState,
  ctx: CallContext,
  given: unknown,
): Answer<C.ProceedingFacet, Exclude<FacetCodes, C.NotAProceeding> | N.CitationRefused | C.ProceedingAbsent> {
  const args = parseCorrectProceeding(given);
  if (!args.ok) return args;
  const corrected = await writeCited(state, ctx, args.value, (facet) => {
    const out = written(state, ctx, facet, (held) =>
      held === null ? refuse("proceeding_absent") : accept(Number(held.version) + 1),
    );
    if (!out.ok && out.code === "proceeding_held") throw new TypeError("judgments: a correction found a facet held");
    return out as Outcome<C.ProceedingFacet, C.ProceedingAbsent>;
  });
  if (corrected.ok) return corrected;
  // An entity of another kind holds no facet, so it is answered as one with none.
  return refuse(corrected.code === "not_a_proceeding" ? "proceeding_absent" : corrected.code, whyOf(corrected));
}

/** A proceeding as read: its facet, its parties on the date (every party ever held where none is asked), and the
 *  judgments the call may see made in it, in the order they were declared. */
// canon:0tsxa5 — A register is a reading, not a store, and its rows are never findings
export async function readProceedingRun(
  state: JudgmentsState,
  ctx: CallContext,
  given: unknown,
): Answer<C.ProceedingRead, N.ArgumentsMalformed | N.EntityUnknown | C.ProceedingAbsent | N.DateMalformed> {
  const args = parseReadProceeding(given);
  if (!args.ok) return args;
  const { proceeding, at } = args.value;
  if (at !== null && !calendarDate(at)) return refuse("date_malformed");
  const facet = facetRead(state, ctx, proceeding);
  if (!facet.ok) return facet;
  const zone = zoneOf(state);
  // A calendar date is a day only in a zone; where the profile holds none, no party is placed on the day, so every
  // party ever held is answered undetermined, never as on it or off it.
  const unzoned = at !== null && zone === null;
  const read = partiesFor(
    state.given.organisations,
    ctx,
    facet.value.proceeding,
    at === null || zone === null ? null : ({ value: at, precision: "day", zone } as Parameters<typeof partiesFor>[3]),
  );
  if (!read.ok) {
    if (read.code === "date_malformed") return refuse("date_malformed");
    throw new TypeError(`judgments: organisations refused a proceeding's parties (${read.code})`);
  }
  const parties = unzoned ? unplaced(read.value) : read.value;
  const judgments = judgmentsWhere(state, ctx, (_norm, detail) => {
    const made = detail.madeIn;
    return made !== null && "proceeding" in made && made.proceeding === facet.value.proceeding;
  });
  return accept({ facet: facet.value, parties, judgments: judgments.map((one) => one.id) });
}

/** Every party ever held, answered undetermined on a day the profile's missing zone leaves unplaced. */
// canon:g518jn — A fact the profile does not supply is answered undetermined, never by a default
function unplaced(ever: ProceedingParties): ProceedingParties {
  const why = "zone_unstated";
  return {
    ...ever,
    parties: [],
    undetermined: [...ever.parties.map(({ party, line }) => ({ party, line, why })), ...ever.undetermined],
  };
}

/** The zone the jurisdiction holds, in which a calendar date is read, or `null` where it holds none. */
function zoneOf(state: JudgmentsState): string | null {
  const zone = (state.given.jurisdiction().view as { readonly time_zone?: unknown }).time_zone;
  return isObject(zone) && typeof zone.value === "string" ? zone.value : null;
}

/** A page of facets, in the order the proceedings were registered, filtered by forum and kind, without those withdrawn. */
export async function proceedingsRun(
  state: JudgmentsState,
  ctx: CallContext,
  given: unknown,
): Answer<Page<C.ProceedingFacet>, N.ArgumentsMalformed | PositionMalformed> {
  const args = parseProceedings(given);
  if (!args.ok) return args;
  const { forum, kind, after, limit } = args.value;
  if (limit < 1 || limit > PAGE_MAX) return refuse("arguments_malformed");
  let position = 0;
  if (after !== null) {
    const [row] = state.rows(sql`SELECT place, write_order FROM ${FACET} WHERE proceeding = ${after} AND version = 1`);
    if (row === undefined) return refuse("position_malformed");
    position = placeOf(row);
  }
  const rows = state.rows(
    sql`SELECT f.* FROM ${FACET} first JOIN ${FACET} f ON f.proceeding = first.proceeding AND f.version = (SELECT MAX(g.version) FROM ${FACET} g WHERE g.proceeding = first.proceeding) WHERE first.version = 1 AND coalesce(first.place, first.write_order) > ${position} AND (${forum} IS NULL OR f.forum = ${forum}) AND (${kind} IS NULL OR f.kind = ${kind}) AND NOT EXISTS (SELECT 1 FROM ${WITHDRAWAL} w WHERE w.proceeding = f.proceeding AND w.version = f.version) ORDER BY coalesce(first.place, first.write_order) LIMIT ${limit + 1}`,
  );
  const items = rows.slice(0, limit).map((row) => facetFrom(state, ctx, row));
  const last = items.at(-1);
  return accept({ items, next: rows.length > limit && last !== undefined ? last.proceeding : null });
}

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const proceedingsResting =
  (judgments: C.Judgments) =>
  (documents: readonly Id<string>[]): readonly Id<string>[] => {
    const state = JudgmentsState.of(judgments);
    return state
      .rows(
        sql`SELECT f.proceeding, f.caption, f.made_at FROM ${FACET} f WHERE f.version = (SELECT MAX(g.version) FROM ${FACET} g WHERE g.proceeding = f.proceeding) AND json_extract(f.caption, '$.document') IN (SELECT value FROM json_each(${JSON.stringify(documents)})) ORDER BY f.proceeding`,
      )
      .filter((row) => state.stands(JSON.parse(text(row.caption)) as CitedPassage, text(row.made_at) as Instant))
      .map((row) => text(row.proceeding) as Id<string>);
  };
