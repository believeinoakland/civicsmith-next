// Scheme identifiers: recognized in the active profiles' spaces and held in normal form, one holder at a time over any
// period, and read back by space, value and date.
import { compare, isCalendarDate, type Validity, validAt, type When } from "@civicsmith/found-civil-time";
import { type Jurisdiction, type Recognized, recognize, type Space, spaces } from "@civicsmith/found-id-spaces";
import type { IdSpace } from "@civicsmith/found-jurisdictions";
import { canonicalJson, type Id, type JsonValue, type Outcome, parseInstant } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction, transact } from "@civicsmith/kernel-store";
import type {
  ArgumentsMalformed,
  CitationRefused,
  DocumentId,
  DocumentUnknown,
  EntityId,
  EntityUnknown,
  IdentifierAbsent,
  IdentifierFound,
  IdentifierHeld,
  IdentifierUnrecognized,
  Removed,
  SchemeIdentifier,
  SpaceUnknown,
  TextMalformed,
} from "../contract.ts";
import { judgeCited } from "./citing.ts";
import { PRODUCED_BY, parseAddIdentifier, parseByIdentifier, parseWithdrawIdentifier } from "./declare.ts";
import { numberRemoved } from "./numbers.ts";
import { accept, refuse } from "./outcome.ts";
import { heldEntity, holdNamed, identifierOf, stated } from "./registry.ts";
import { asJson, isObject, memberReason, passageOrNone } from "./shapes.ts";
import { type EntitiesState, heldBound, runIn, type Standing, text, textOrNull } from "./state.ts";
import { IDENTIFIER } from "./tables.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** The space of that name the active profiles supply (one with a form, or one they mark as published or not), or
 *  `null`. */
export function suppliedSpace(jurisdiction: Jurisdiction, name: string): Space | null {
  const found = spaces(jurisdiction).find((space) => space.space === name);
  return found !== undefined && (found.forms.length > 0 || found.published !== null) ? found : null;
}

/** The jurisdiction's own time zone, or `null` when its profiles state none. */
function zoneOf(jurisdiction: Jurisdiction): string | null {
  const zone = jurisdiction.view.time_zone;
  return isObject(zone) && typeof zone.value === "string" ? zone.value : null;
}

/** A period from outside, or `undefined` where it is not one civil-time can read: `null` for none stated. */
function periodOf(value: unknown, jurisdiction: Jurisdiction): Validity | null | undefined {
  if (value === null || value === undefined) return null;
  const json = asJson(value);
  if (!isObject(json) || !isObject(json.valid)) return undefined;
  if (Object.keys(json).some((key) => key !== "valid" && key !== "basis")) return undefined;
  const period = json as unknown as Validity;
  // A probe at a moment that is itself well formed: a refusal can only be of the period's own bounds or zone.
  const probe = validAt(period, "2000-01-01T00:00:00Z", { jurisdiction });
  return typeof probe === "object" && "refused" in probe ? undefined : period;
}

/** A bound of a period as a moment civil-time compares, or `null` where it states none, names an event, or has no
 *  zone to be read in. */
function boundOf(period: Validity, side: "from" | "to", zone: string | null): When | null {
  const bound = period.valid[side];
  if (typeof bound !== "string") return null;
  const precision = period.valid.precision ?? "day";
  if (precision === "instant") return bound;
  const at = period.valid.zone ?? zone;
  return at === null ? null : { value: bound, precision, zone: at };
}

/** Whether two periods meet: they do unless one ends wholly before the other starts. A period not stated, an open
 *  bound or one civil-time cannot place meets every other. */
function meets(a: Validity | null, b: Validity | null, zone: string | null): boolean {
  const endsBefore = (first: Validity, second: Validity): boolean => {
    const end = boundOf(first, "to", zone);
    const start = boundOf(second, "from", zone);
    return end !== null && start !== null && compare(end, start) === "before";
  };
  return a === null || b === null || !(endsBefore(a, b) || endsBefore(b, a));
}

const periodOfRow = (row: Row): Validity | null =>
  row.valid === null ? null : (JSON.parse(text(row.valid)) as Validity);

/** Gives an entity a scheme identifier, recognized in the space's forms and held in its normal form, as the caller's
 *  act. The entity's own standing identifier given again is answered as held; where another document, or a member's
 *  word alone, states it now, that is kept too, so that the identifier outlasts the first. */
// canon:sayj8p — Forms of a space are told apart by shape, never by date, each with its own recognizer
export async function addIdentifierRun(
  state: EntitiesState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly entity: EntityId; readonly identifier: SchemeIdentifier },
  | ArgumentsMalformed
  | CitationRefused
  | DocumentUnknown
  | EntityUnknown
  | SpaceUnknown
  | IdentifierUnrecognized
  | IdentifierHeld
> {
  const args = parseAddIdentifier(given);
  if (!args.ok) return args;
  const jurisdiction = state.jurisdiction();
  const period = periodOf(args.value.valid, jurisdiction);
  const basis = passageOrNone(args.value.basis);
  if (period === undefined || basis === undefined) return refuse("arguments_malformed");
  if (basis !== null && !state.sees(ctx, basis.document as DocumentId)) return refuse("document_unknown");
  const judged = await judgeCited(state, ctx, [basis]);
  if (!judged.ok) return judged;
  if (!judged.value.isOfNow()) return addIdentifierRun(state, ctx, given);
  const unchecked = heldBound(judged.value.bounds[0]);
  type Code = EntityUnknown | SpaceUnknown | IdentifierUnrecognized | IdentifierHeld;
  type Added = { readonly entity: EntityId; readonly identifier: SchemeIdentifier };
  return transact(state.store, { producedBy: PRODUCED_BY, actor: ctx.caller }, (tx): Outcome<Added, Code> => {
    const entity = heldEntity(state, args.value.entity, tx);
    if (entity === null) return refuse("entity_unknown");
    const space = suppliedSpace(jurisdiction, args.value.space);
    if (space === null) return refuse("space_unknown");
    const recognized = recognize(jurisdiction, space.space, args.value.value);
    if (recognized === null) return refuse("identifier_unrecognized");
    const holders = standingHolders(state, tx, recognized);
    const own = holders.find((row) => text(row.entity) === entity);
    const document = basis?.document ?? null;
    const held = own === undefined ? null : identifierOf(own, (one) => state.sees(ctx, one));
    if (held !== null && statedIn(state, entity, { space: held.space, value: held.value }).includes(document))
      return accept({ entity, identifier: held });
    // One given again from another document is a row of its own, which may come to tell the period alone.
    const zone = zoneOf(jurisdiction);
    const taken = standingRows(state, tx, recognized).find(
      (row) => text(row.entity) !== entity && meets(periodOfRow(row), period, zone),
    );
    if (taken !== undefined) return refuse("identifier_held", { items: [text(taken.entity) as Id<string>] });
    const valid = period === null ? null : canonicalJson(period as unknown as JsonValue);
    const cited = basis === null ? null : canonicalJson(basis as unknown as JsonValue);
    runIn(
      tx,
      sql`INSERT INTO ${IDENTIFIER} (entity, space, form, value, normal, valid, basis, document, unchecked, author, made_at) VALUES (${entity}, ${recognized.space}, ${recognized.form}, ${recognized.value}, ${recognized.normal}, ${valid}, ${cited}, ${document}, ${unchecked}, ${ctx.caller}, ${state.readAt(document)})`,
    );
    if (basis !== null) holdNamed(tx, [entity]);
    return accept({
      entity,
      identifier:
        held ??
        identifierOf(
          { space: recognized.space, normal: recognized.normal, valid, basis: cited, unchecked },
          () => true,
        ),
    });
  });
}

/** Every standing identifier of the space, form and normal form recognized, one for each document that states it, in the
 *  order given; read through the transaction where one is open. */
function standingRows(
  state: EntitiesState,
  tx: Transaction | null,
  recognized: Recognized,
  stands?: Standing,
): readonly Row[] {
  const statement = sql`SELECT * FROM ${IDENTIFIER} WHERE space = ${recognized.space} AND normal = ${recognized.normal} AND form = ${recognized.form} AND withdrawn_at IS NULL ORDER BY seq`;
  return stated(state, tx === null ? state.rows(statement) : runIn(tx, statement), stands);
}

/** The same, each entity's by the first that states it. */
function standingHolders(
  state: EntitiesState,
  tx: Transaction | null,
  recognized: Recognized,
  stands?: Standing,
): readonly Row[] {
  const first = new Map<string, Row>();
  for (const row of standingRows(state, tx, recognized, stands))
    if (!first.has(text(row.entity))) first.set(text(row.entity), row);
  return [...first.values()];
}

/** What states the identifier of an entity: each document it was read from, `null` for a member's word. */
export const statedIn = (
  state: EntitiesState,
  entity: EntityId,
  { space, value }: Pick<SchemeIdentifier, "space" | "value">,
): readonly (DocumentId | null)[] => {
  const rows = state.rows(
    sql`SELECT document, made_at FROM ${IDENTIFIER} WHERE entity = ${entity} AND space = ${space} AND normal = ${value} AND withdrawn_at IS NULL ORDER BY seq`,
  );
  return [...new Set(stated(state, rows).map(({ document }) => textOrNull(document) as DocumentId | null))];
};

/** Withdraws a standing identifier of the entity, named by its value as written or in any form the space recognizes,
 *  whatever states it, keeping it with who withdrew it, when and why; it matches nothing new. */
export async function withdrawIdentifierRun(
  state: EntitiesState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly entity: EntityId },
  ArgumentsMalformed | EntityUnknown | SpaceUnknown | IdentifierAbsent | TextMalformed
> {
  const args = parseWithdrawIdentifier(given);
  if (!args.ok) return args;
  const jurisdiction = state.jurisdiction();
  return transact(state.store, { producedBy: PRODUCED_BY, actor: ctx.caller }, (tx) => {
    const entity = heldEntity(state, args.value.entity, tx);
    if (entity === null) return refuse("entity_unknown");
    const space = suppliedSpace(jurisdiction, args.value.space);
    if (space === null) return refuse("space_unknown");
    const recognized = recognize(jurisdiction, space.space, args.value.value);
    const written = args.value.value.trim();
    const normal = recognized === null ? written : recognized.normal;
    const rows = runIn(
      tx,
      sql`SELECT seq, normal, form, document, made_at FROM ${IDENTIFIER} WHERE entity = ${entity} AND space = ${space.space} AND (normal = ${normal} OR value = ${written}) AND withdrawn_at IS NULL ORDER BY seq`,
    );
    // One read in a file that gave way, which a hold may keep, isn't withdrawn: that it went is told as once it is removed.
    const standing = stated(state, rows);
    const [held] = standing;
    if (held === undefined) return refuse("identifier_absent");
    const reason = memberReason(args.value.reason);
    if (reason === null) return refuse("text_malformed");
    const its = standing.filter(({ normal, form }) => normal === held.normal && form === held.form);
    runIn(
      tx,
      sql`UPDATE ${IDENTIFIER} SET withdrawn_by = ${ctx.caller}, withdrawn_at = ${state.now()}, withdrawn_reason = ${reason} WHERE seq IN (SELECT value FROM json_each(${canonicalJson(its.map(({ seq }) => Number(seq)))}))`,
    );
    return accept({ entity });
  });
}

/** The moment asked, as civil-time reads it: an instant as written, or a calendar date in the jurisdiction's zone
 *  (`null` when the profiles state none); or `undefined` when it is neither. */
function momentOf(at: string, zone: string | null): When | null | undefined {
  if (isCalendarDate(at)) return zone === null ? null : { value: at, precision: "day", zone };
  return parseInstant(at).ok ? at : undefined;
}

/** Whether a holder's period holds at the moment: always where it states none; undetermined where the moment has no
 *  zone or civil-time cannot settle it. */
function holdsAt(
  period: Validity | null,
  moment: When | null,
  jurisdiction: Jurisdiction,
): "in" | "out" | "undetermined" {
  if (period === null) return "in";
  if (moment === null) return "undetermined";
  const answer = validAt(period, moment, { jurisdiction });
  return answer === "in" || answer === "out" ? answer : "undetermined";
}

/** What holds the identifier on the date: the one entity whose period holds then; undetermined where none does and a
 *  period can neither include nor exclude the date, or more than one does; unpublished at source where the profiles
 *  mark the space unpublished and no entity holds it then; else none. */
// canon:w836t9 — Where a city publishes no contract or PO numbers, that space reads "unpublished at source"
// canon:wwwc20 — A "no" always says which kind it is
// canon:tnxf4b — The removal of cited material is never silent
export async function entityByIdentifierRun(
  state: EntitiesState,
  ctx: CallContext,
  given: unknown,
): Answer<IdentifierFound & Removed, ArgumentsMalformed | SpaceUnknown> {
  const args = parseByIdentifier(given);
  if (!args.ok) return args;
  const jurisdiction = state.jurisdiction();
  const moment = momentOf(args.value.at, zoneOf(jurisdiction));
  if (moment === undefined) return refuse("arguments_malformed");
  const space = suppliedSpace(jurisdiction, args.value.space);
  if (space === null) return refuse("space_unknown");
  const recognized = recognize(jurisdiction, space.space as IdSpace, args.value.value);
  const holders = recognized === null ? [] : standingHolders(state, null, recognized);
  const removed = recognized === null ? [] : numberRemoved(state, ctx, recognized);
  const judged = holders.map((row) => ({
    entity: text(row.entity) as EntityId,
    holds: holdsAt(periodOfRow(row), moment, jurisdiction),
  }));
  const holding = [...new Set(judged.filter((h) => h.holds === "in").map((h) => h.entity))];
  const [only] = holding;
  if (holding.length === 1 && only !== undefined) return accept({ found: "entity", entity: only, removed });
  if (space.published === false) return accept({ found: "unpublished_at_source", removed });
  if (holding.length > 1 || judged.some((h) => h.holds === "undetermined"))
    return accept({ found: "undetermined", removed });
  return accept({ found: "none", removed });
}

/** What the recognizer reads once per call: the jurisdiction, the spaces an identifier is held in, and what of a document
 *  still stands. */
export type RecognizerContext = {
  readonly jurisdiction: Jurisdiction;
  readonly spaces: readonly string[];
  readonly stands: Standing;
};

/** The spaces an identifier is held in, so the recognizer tries only those: which of the identifiers stands is judged as
 *  one is found. */
export function heldSpaces(tx: Transaction): readonly string[] {
  return runIn(tx, sql`SELECT DISTINCT space FROM ${IDENTIFIER} WHERE withdrawn_at IS NULL ORDER BY space`).map((row) =>
    text(row.space),
  );
}

/** The entities holding a standing identifier the value is recognized as in one of the spaces given, read through
 *  the transaction: in each space, the one entity holding it, and none where several hold it over different periods,
 *  since a reference carries no date to say which of them it names. */
// canon:8wq9qp — The recognizer states how it resolved a reference, and earns A, B or C accordingly
export function identifierHolders(
  state: EntitiesState,
  { jurisdiction, spaces: inSpaces, stands }: RecognizerContext,
  tx: Transaction,
  value: string,
): readonly EntityId[] {
  const out = new Set<EntityId>();
  for (const name of inSpaces) {
    const space = suppliedSpace(jurisdiction, name);
    if (space === null) continue;
    const recognized = recognize(jurisdiction, space.space, value);
    if (recognized === null) continue;
    const holders = standingHolders(state, tx, recognized, stands).map((row) => text(row.entity) as EntityId);
    const [only] = holders;
    if (holders.length === 1 && only !== undefined) out.add(only);
  }
  return [...out].sort();
}
