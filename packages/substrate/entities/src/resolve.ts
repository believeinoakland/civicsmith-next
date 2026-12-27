// Resolution: the recognizer that resolves a reading's references to entities and states how, a member's testimony at
// D, a report that a resolution is wrong, and resolutions read back with the latest report on each.
import type { NotASession } from "@civicsmith/kernel-authority";
import type { Grade, GradeRank } from "@civicsmith/kernel-dimension";
import { canonicalJson, compareInstants, type Instant, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import {
  type Actor,
  append,
  type Row,
  type Statement,
  sql,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type {
  ArgumentsMalformed,
  CitationRefused,
  Disputed,
  DocumentId,
  DocumentUnknown,
  Entities,
  EntityId,
  EntityUnknown,
  LeftOut,
  Reference,
  ReferencesOver,
  Resolution,
  ResolutionMethod,
  ResolutionUnknown,
  Stale,
  TextMalformed,
  UncheckedBound,
  Unresolved,
} from "../contract.ts";
import { judgeCited } from "./citing.ts";
import { PRODUCED_BY, parseReport, parseResolve, parseTestify } from "./declare.ts";
import { heldSpaces, identifierHolders, type RecognizerContext } from "./identifiers.ts";
import { keptIn, standingOf } from "./kept.ts";
import { accept, must, refuse } from "./outcome.ts";
import { entityIdOf, heldEntity, holdNamed } from "./registry.ts";
import { documentId, fold, memberReason, reference, referenceKey } from "./shapes.ts";
import { EntitiesState, heldBound, runIn, text, uncheckedOf } from "./state.ts";
import { ALIAS, CHANGE, DISPUTE, LAST_POSITION, REFERENCE, RESOLUTION, STALE } from "./tables.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** The most references one call resolves. */
export const REFERENCES_MAX = 500;

/** Each method's rank in the one grade order: the method is the grade. */
// canon:v3sqap — A resolution is a judgment with a method, and the method is the grade
const RANK: Readonly<Record<ResolutionMethod, GradeRank>> = {
  source_identifier: 4,
  exact_identifier: 3,
  correspondence: 2,
  testimony: 1,
};

const LETTER: Readonly<Record<ResolutionMethod, "A" | "B" | "C" | "D">> = {
  source_identifier: "A",
  exact_identifier: "B",
  correspondence: "C",
  testimony: "D",
};

/** The grade a method earns: the connection scale's letter, or a testimony at D naming its author. */
// canon:8wq9qp — The recognizer states how it resolved a reference, and earns A, B or C accordingly
// canon:wpkmfe — A resolution at D exists only as a member's testimony with its author, date and stated basis
export function gradeOf(method: ResolutionMethod, author: Actor | null): Grade {
  if (method === "testimony") {
    if (author === null) throw new TypeError("entities: a testimony names no author");
    return { scale: "testimony", letter: "D", author };
  }
  return { scale: "connection", letter: LETTER[method] };
}

/** What the recognizer found for one reference: its method, and each entity it found with the text that matched. */
type Recognition = { readonly method: ResolutionMethod; readonly hits: ReadonlyMap<EntityId, string> };

function byAlias(tx: Transaction, folded: string): readonly EntityId[] {
  if (folded.length === 0) return [];
  return runIn(
    tx,
    sql`SELECT DISTINCT entity FROM ${ALIAS} WHERE fold = ${folded} AND withdrawn_at IS NULL ORDER BY entity`,
  ).map((row) => text(row.entity) as EntityId);
}

/** The entities holding a standing alias written exactly as the text is, after trimming. */
function byAliasExactly(tx: Transaction, written: string): readonly EntityId[] {
  const trimmed = written.trim();
  if (fold(trimmed).length === 0) return [];
  return runIn(
    tx,
    sql`SELECT DISTINCT entity FROM ${ALIAS} WHERE fold = ${fold(trimmed)} AND alias = ${trimmed} AND withdrawn_at IS NULL ORDER BY entity`,
  ).map((row) => text(row.entity) as EntityId);
}

/** The recognizer, in its fixed order, stopping at the first tier any entity matches at. A scheme identifier,
 *  recognized in the reference's text or key and held by one entity alone, is the source's own identifier (A); where
 *  several entities hold it over different periods, the identifier alone cannot say which the reference names, and it
 *  earns nothing. The key the source gives the reference, written exactly as a standing alias, is an identifier the
 *  source uses matched exactly (B). The text, key or name folding as a standing alias is a correspondence (C): an alias
 *  is a name, and a name never earns more. It never reaches through a declared relation and never mints D. */
// canon:8wq9qp — The recognizer states how it resolved a reference, and earns A, B or C accordingly
// canon:phsvyt — Alias
// canon:tehk02 — A declared relation without a source carries no grade and resolves no reference
export function recognizeReference(
  state: EntitiesState,
  context: RecognizerContext,
  tx: Transaction,
  ref: Reference,
): Recognition | null {
  const source = new Map<EntityId, string>();
  for (const value of [...new Set([ref.text, ref.key].filter((v): v is string => v !== null))]) {
    for (const entity of identifierHolders(state, context, tx, value)) {
      if (!source.has(entity)) source.set(entity, value);
    }
  }
  if (source.size > 0) return { method: "source_identifier", hits: source };
  if (ref.key !== null) {
    const exact = byAliasExactly(tx, ref.key);
    if (exact.length > 0) return { method: "exact_identifier", hits: new Map(exact.map((e) => [e, ref.key ?? ""])) };
  }
  const named = new Map<EntityId, string>();
  for (const written of [ref.text, ref.key, ref.name]) {
    if (written === null) continue;
    for (const entity of byAlias(tx, fold(written))) if (!named.has(entity)) named.set(entity, written);
  }
  return named.size > 0 ? { method: "correspondence", hits: named } : null;
}

/** The key by which a reference read in the document's present file is held. */
export const keyIn = (state: EntitiesState, document: DocumentId, ref: Reference): string =>
  referenceKey(ref, state.since(document));

/** Keeps the reference as read in the document, once, no longer stale where it was, with the bound its passage went
 *  unchecked at when first cited, and when it was read. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
function keepReference(
  state: EntitiesState,
  tx: Transaction,
  document: DocumentId,
  ref: Reference,
  unchecked: UncheckedBound | null,
  since: Instant | null,
): string {
  const key = referenceKey(ref, since);
  runIn(tx, sql`DELETE FROM ${STALE} WHERE document = ${document} AND ref_key = ${key}`);
  const held = runIn(tx, sql`SELECT 1 AS held FROM ${REFERENCE} WHERE document = ${document} AND ref_key = ${key}`);
  if (held.length > 0) return key;
  must(
    append(tx, REFERENCE, {
      document,
      ref_key: key,
      body: canonicalJson(ref as unknown as JsonValue),
      text_fold: fold(ref.text),
      key_fold: ref.key === null ? null : fold(ref.key),
      name_fold: ref.name === null ? null : fold(ref.name),
      unchecked: heldBound(unchecked),
      read_at: state.readAt(document),
    }),
    "a reference's row",
  );
  return key;
}

/** Adds an entity to the feed of changed resolutions, at a position the clock gives, or one past the last given,
 *  a purge since or not, where the clock has not moved past it, so that none counts the changes before it. */
// canon:dcw5xt — An id carries no count and is never issued again
export function changed(state: EntitiesState, tx: Transaction, entity: EntityId): void {
  const [last] = runIn(
    tx,
    sql`SELECT max(coalesce((SELECT position FROM ${LAST_POSITION}), 0), coalesce((SELECT max(position) FROM ${CHANGE}), 0)) AS position`,
  );
  const position = Math.max(Number(last?.position ?? 0) + 1, Date.parse(state.now()));
  runIn(
    tx,
    sql`INSERT INTO ${LAST_POSITION} (one, position) VALUES (1, ${position}) ON CONFLICT (one) DO UPDATE SET position = excluded.position`,
  );
  must(append(tx, CHANGE, { position, entity }), "a change's row");
}

/** Holds one resolution. The recognizer's raises what is held for the reference and entity in place only where its
 *  method is stronger, and an equal or weaker one is not kept, so a grade never falls. A member's testimony is held
 *  beside each other member's, one each, unless a stronger resolution is held. */
// canon:r5ex3z — Grade is improvable
// canon:v3sqap — A resolution is a judgment with a method, and the method is the grade
// canon:wpkmfe — A resolution at D exists only as a member's testimony with its author, date and stated basis
function hold(
  state: EntitiesState,
  tx: Transaction,
  made: {
    readonly document: DocumentId;
    readonly refKey: string;
    readonly entity: EntityId;
    readonly method: ResolutionMethod;
    readonly author: Actor | null;
    readonly matched: string;
    readonly basis: string | null;
  },
): void {
  const rank = RANK[made.method];
  const held = runIn(
    tx,
    sql`SELECT rank, testifier, first_at FROM ${RESOLUTION} WHERE document = ${made.document} AND ref_key = ${made.refKey} AND entity = ${made.entity}`,
  );
  const testifier = made.method === "testimony" ? (made.author ?? "") : "";
  const strongest = Math.max(0, ...held.map((row) => Number(row.rank)));
  if (
    strongest > rank ||
    (strongest === rank && (rank !== RANK.testimony || held.some((row) => text(row.testifier) === testifier)))
  )
    return;
  if (rank !== RANK.testimony && held.length > 0)
    runIn(
      tx,
      sql`DELETE FROM ${RESOLUTION} WHERE document = ${made.document} AND ref_key = ${made.refKey} AND entity = ${made.entity}`,
    );
  const now = state.now();
  const first = [now, ...held.map((row) => text(row.first_at) as Instant)].reduce((a, b) =>
    compareInstants(b, a) < 0 ? b : a,
  );
  runIn(
    tx,
    sql`INSERT INTO ${RESOLUTION} (document, ref_key, entity, method, rank, author, matched, basis, made_at, testifier, first_at) VALUES (${made.document}, ${made.refKey}, ${made.entity}, ${made.method}, ${rank}, ${made.author}, ${made.matched}, ${made.basis}, ${now}, ${testifier}, ${first})`,
  );
  holdNamed(tx, [made.entity]);
  changed(state, tx, made.entity);
}

/** The mark of each reference, named by its document and key joined, that a later reading no longer gave. */
// canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
function staleAmong(
  read: (statement: Statement) => readonly Row[],
  pairs: string,
): (document: string, refKey: string) => Stale {
  const marks = new Map(
    read(
      sql`SELECT document, ref_key, marked_at FROM ${STALE} WHERE (document || ' ' || ref_key) IN (SELECT value FROM json_each(${pairs}))`,
    ).map((row) => [`${text(row.document)} ${text(row.ref_key)}`, text(row.marked_at) as Instant]),
  );
  return (document, refKey) => {
    const at = marks.get(`${document} ${refKey}`);
    return at === undefined ? {} : { stale: at };
  };
}

/** The report that stands on a resolution of the documents given, a row of its document, reference, entity and instant:
 *  the latest, until the resolution is made again by a stronger method, or a member testifies after it that the
 *  reference names another entity. */
// canon:dt7k55 — Resolving references is not a bias-bearing judgment, and is revised by improving a recognizer
export function reportsOn(
  read: (statement: Statement) => readonly Row[],
  documents: readonly string[],
): (row: Row) => Disputed | null {
  const among = canonicalJson([...new Set(documents)]);
  const reports = new Map<string, Row>();
  for (const report of read(
    sql`SELECT * FROM ${DISPUTE} WHERE document IN (SELECT value FROM json_each(${among})) ORDER BY n`,
  )) {
    reports.set(`${text(report.document)} ${text(report.ref_key)} ${text(report.entity)}`, report);
  }
  const testimonies = read(
    sql`SELECT document, ref_key, entity, made_at FROM ${RESOLUTION} WHERE method = 'testimony' AND document IN (SELECT value FROM json_each(${among}))`,
  );
  return (row) => {
    const madeAt = text(row.made_at) as Instant;
    const report = reports.get(`${text(row.document)} ${text(row.ref_key)} ${text(row.entity)}`);
    const reportAt = report === undefined ? null : (text(report.made_at) as Instant);
    const superseded =
      reportAt === null ||
      compareInstants(reportAt, madeAt) < 0 ||
      testimonies.some(
        (t) =>
          text(t.document) === text(row.document) &&
          text(t.ref_key) === text(row.ref_key) &&
          text(t.entity) !== text(row.entity) &&
          compareInstants(text(t.made_at) as Instant, reportAt) >= 0,
      );
    return superseded || report === undefined
      ? null
      : { by: text(report.author) as Actor, at: reportAt as Instant, reason: text(report.reason) };
  };
}

/** The resolutions of the rows given (each a resolution row with its reference's `body` and `unchecked`), each with the
 *  report that stands on it. */
export function resolutionsOfRows(
  read: (statement: Statement) => readonly Row[],
  rows: readonly Row[],
  reports: ReturnType<typeof reportsOn> | null = null,
): readonly Resolution[] {
  if (rows.length === 0) return [];
  const documents = rows.map((row) => text(row.document));
  const reported = reports ?? reportsOn(read, documents);
  const pairs = canonicalJson([...new Set(rows.map((row) => `${text(row.document)} ${text(row.ref_key)}`))]);
  const stale = staleAmong(read, pairs);
  return rows.map((row) => {
    const method = text(row.method) as ResolutionMethod;
    return {
      reference: JSON.parse(text(row.body)) as Reference,
      entity: text(row.entity) as EntityId,
      method,
      grade: gradeOf(method, row.author === null ? null : (text(row.author) as Actor)),
      matched: text(row.matched),
      at: text(row.made_at) as Instant,
      basis: row.basis === null ? null : text(row.basis),
      disputed: reported(row),
      ...uncheckedOf(row),
      ...stale(text(row.document), text(row.ref_key)),
    };
  });
}

/** Every resolution and unresolved reference held for the document, of those that stand, in the order its references
 *  were first pushed; a reference's resolutions strongest first, then by entity. */
function heldFor(
  state: EntitiesState,
  read: (statement: Statement) => readonly Row[],
  document: DocumentId,
  only: ReadonlySet<string> | null,
): readonly (Resolution | Unresolved)[] {
  const references = standingOf(
    state,
    document,
    read(
      sql`SELECT ref_key, body, unchecked, read_at FROM ${REFERENCE} WHERE document = ${document} ORDER BY write_order`,
    ),
  );
  const rows = read(
    sql`SELECT r.*, f.body, f.unchecked FROM ${RESOLUTION} r JOIN ${REFERENCE} f ON f.document = r.document AND f.ref_key = r.ref_key WHERE r.document = ${document} ORDER BY r.rank DESC, r.entity, r.made_at, r.testifier`,
  );
  const resolutions = resolutionsOfRows(read, rows);
  const stale = staleAmong(read, canonicalJson(references.map((ref) => `${document} ${text(ref.ref_key)}`)));
  return references.flatMap((ref): readonly (Resolution | Unresolved)[] => {
    const key = text(ref.ref_key);
    if (only !== null && !only.has(key)) return [];
    const mine = resolutions.filter((_, i) => text(rows[i]?.ref_key) === key);
    if (mine.length > 0) return mine;
    const reference = JSON.parse(text(ref.body)) as Reference;
    return [{ reference, unresolved: true, ...uncheckedOf(ref), ...stale(document, key) }];
  });
}

/** Resolves each reference with the recognizer and holds what it finds, in one transaction; answers, reference by
 *  reference, every resolution held for it, or that it is unresolved, each reference once however often it was
 *  pushed. */
// canon:9h9mg8 — From readings to entities
// canon:8wq9qp — The recognizer states how it resolved a reference, and earns A, B or C accordingly
// canon:dt7k55 — Resolving references is not a bias-bearing judgment, and is revised by improving a recognizer
export async function resolveRun(
  state: EntitiesState,
  ctx: CallContext,
  given: unknown,
): Answer<
  readonly (Resolution | Unresolved)[],
  ArgumentsMalformed | CitationRefused | DocumentUnknown | ReferencesOver
> {
  const args = parseResolve(given);
  if (!args.ok) return args;
  const document = documentId(args.value.document);
  if (document === null) return refuse("arguments_malformed");
  const references: Reference[] = [];
  for (const item of args.value.references) {
    const ref = reference(item, document);
    if (ref === null) return refuse("arguments_malformed");
    references.push(ref);
  }
  if (!state.sees(ctx, document)) return refuse("document_unknown");
  if (references.length > REFERENCES_MAX) return refuse("references_over");
  const judged = await judgeCited(
    state,
    ctx,
    references.map((ref) => ref.passage),
  );
  if (!judged.ok) return judged;
  if (!judged.value.isOfNow()) return resolveRun(state, ctx, given);
  const jurisdiction = state.jurisdiction();
  return transact(state.store, { producedBy: PRODUCED_BY, actor: ctx.caller }, (tx) => {
    const context: RecognizerContext = { jurisdiction, spaces: heldSpaces(tx), stands: state.standing() };
    const keys: string[] = [];
    const since = state.since(document);
    for (const [index, ref] of references.entries()) {
      const refKey = keepReference(state, tx, document, ref, judged.value.bounds[index] ?? null, since);
      keys.push(refKey);
      const found = recognizeReference(state, context, tx, ref);
      if (found === null) continue;
      for (const [entity, matched] of found.hits) {
        hold(state, tx, { document, refKey, entity, method: found.method, author: null, matched, basis: null });
      }
    }
    const held = heldFor(state, (statement) => runIn(tx, statement), document, new Set(keys));
    const byKey = new Map<string, (Resolution | Unresolved)[]>();
    for (const item of held) {
      const key = referenceKey(item.reference, since);
      byKey.set(key, [...(byKey.get(key) ?? []), item]);
    }
    return accept([...new Set(keys)].flatMap((key) => byKey.get(key) ?? []));
  });
}

/** Holds a member's testimony that the reference names the entity, at D, with the member as its author and the basis
 *  they stated, beside any other member's; a stronger resolution held is kept. Answers the member's own testimony, or
 *  the stronger resolution kept in its place. */
// canon:wpkmfe — A resolution at D exists only as a member's testimony with its author, date and stated basis
export async function testifyRun(
  state: EntitiesState,
  ctx: CallContext,
  given: unknown,
): Answer<Resolution, ArgumentsMalformed | CitationRefused | DocumentUnknown | EntityUnknown | TextMalformed> {
  const args = parseTestify(given);
  if (!args.ok) return args;
  const document = documentId(args.value.document);
  const ref = document === null ? null : reference(args.value.reference, document);
  if (document === null || ref === null) return refuse("arguments_malformed");
  if (!state.sees(ctx, document)) return refuse("document_unknown");
  const judged = await judgeCited(state, ctx, [ref.passage]);
  if (!judged.ok) return judged;
  if (!judged.value.isOfNow()) return testifyRun(state, ctx, given);
  return transact(state.store, { producedBy: PRODUCED_BY, actor: ctx.caller }, (tx) => {
    const entity = heldEntity(state, args.value.entity, tx);
    if (entity === null) return refuse("entity_unknown");
    const basis = memberReason(args.value.basis);
    if (basis === null) return refuse("text_malformed");
    const refKey = keepReference(state, tx, document, ref, judged.value.bounds[0] ?? null, state.since(document));
    hold(state, tx, { document, refKey, entity, method: "testimony", author: ctx.caller, matched: ref.text, basis });
    const read = (statement: Statement) => runIn(tx, statement);
    const rows = read(
      sql`SELECT r.*, f.body, f.unchecked FROM ${RESOLUTION} r JOIN ${REFERENCE} f ON f.document = r.document AND f.ref_key = r.ref_key WHERE r.document = ${document} AND r.ref_key = ${refKey} AND r.entity = ${entity} ORDER BY r.testifier = ${ctx.caller} DESC, r.rank DESC LIMIT 1`,
    );
    const [held] = resolutionsOfRows(read, rows);
    if (held === undefined) throw new TypeError("entities: a testimony was not held");
    return accept(held);
  });
}

/** Marks as stale the references named that the document holds and a new reading of it no longer gives. */
// canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
export async function markStaleRun(
  state: EntitiesState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly document: DocumentId; readonly marked: number },
  ArgumentsMalformed | DocumentUnknown | ReferencesOver
> {
  const args = parseResolve(given);
  if (!args.ok) return args;
  const document = documentId(args.value.document);
  if (document === null) return refuse("arguments_malformed");
  const references = args.value.references.map((item) => reference(item, document));
  if (references.some((ref) => ref === null)) return refuse("arguments_malformed");
  if (!state.sees(ctx, document)) return refuse("document_unknown");
  if (references.length > REFERENCES_MAX) return refuse("references_over");
  const since = state.since(document);
  const keys = canonicalJson(references.map((ref) => referenceKey(ref as Reference, since)));
  return transact(state.store, { producedBy: PRODUCED_BY, actor: ctx.caller }, (tx) => {
    const marked = runIn(
      tx,
      sql`INSERT INTO ${STALE} (document, ref_key, marked_at) SELECT document, ref_key, ${state.now()} FROM ${REFERENCE} WHERE document = ${document} AND ref_key IN (SELECT value FROM json_each(${keys})) ON CONFLICT DO NOTHING RETURNING ref_key`,
    );
    return accept({ document, marked: marked.length });
  });
}

/** Records, as the caller's act, that a held resolution is wrong. The resolution stays, with its grade, read with the
 *  report beside it. */
// canon:dt7k55 — Resolving references is not a bias-bearing judgment, and is revised by improving a recognizer
export async function reportRun(
  state: EntitiesState,
  ctx: CallContext,
  given: unknown,
): Answer<{ readonly reported: true }, ArgumentsMalformed | DocumentUnknown | ResolutionUnknown | TextMalformed> {
  const args = parseReport(given);
  if (!args.ok) return args;
  const document = documentId(args.value.document);
  const ref = document === null ? null : reference(args.value.reference, document);
  if (document === null || ref === null) return refuse("arguments_malformed");
  if (!state.sees(ctx, document)) return refuse("document_unknown");
  const entity = entityIdOf(args.value.entity);
  if (entity === null) return refuse("resolution_unknown");
  const refKey = keyIn(state, document, ref);
  return transact(state.store, { producedBy: PRODUCED_BY, actor: ctx.caller }, (tx) => {
    const held = runIn(
      tx,
      sql`SELECT 1 AS held FROM ${RESOLUTION} WHERE document = ${document} AND ref_key = ${refKey} AND entity = ${entity}`,
    );
    if (held.length === 0) return refuse("resolution_unknown");
    const reason = memberReason(args.value.reason);
    if (reason === null) return refuse("text_malformed");
    const [count] = runIn(
      tx,
      sql`SELECT count(*) AS n FROM ${DISPUTE} WHERE document = ${document} AND ref_key = ${refKey} AND entity = ${entity}`,
    );
    must(
      append(tx, DISPUTE, {
        document,
        ref_key: refKey,
        entity,
        n: Number(count?.n ?? 0) + 1,
        author: ctx.caller,
        made_at: state.now(),
        reason,
      }),
      "a report's row",
    );
    return accept({ reported: true as const });
  });
}

/** Every resolution and unresolved reference held for a document the call may see, without those kept from the call. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export async function resolutionsForRun(
  state: EntitiesState,
  ctx: CallContext,
  raw: string,
): Answer<readonly ((Resolution | Unresolved) & LeftOut)[], ArgumentsMalformed | DocumentUnknown | NotASession> {
  const document = documentId(raw);
  if (document === null) return refuse("arguments_malformed");
  if (!state.sees(ctx, document)) return refuse("document_unknown");
  const held = heldFor(state, (statement) => state.rows(statement), document, null);
  const isKept = keptIn(state, ctx)(document);
  const given = isKept === null ? held : held.filter((one) => !isKept(one));
  if (given.length === held.length) return accept(held);
  return given.length === 0 ? refuse("not_a_session") : accept(given.map((one) => ({ ...one, membersOnly: true })));
}

export function referencesIn(
  entities: Entities,
  ctx: CallContext,
  document: DocumentId,
): readonly (Resolution | Unresolved)[] {
  const state = EntitiesState.of(entities);
  return state.sees(ctx, document) ? heldFor(state, (statement) => state.rows(statement), document, null) : [];
}
