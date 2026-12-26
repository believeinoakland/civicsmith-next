// Connections derived between the documents that resolve to one entity: the derivation, bounded by the pair rule; the
// scheduler's consumer that derives again for every entity whose resolutions changed; the derivation run again on a
// checker's request; and a member's choice of the mention on one end.
import {
  type Derivation,
  derivedRelationshipId,
  type Grade,
  gradeRank,
  type RelationshipId,
  weakerGrade,
} from "@civicsmith/kernel-dimension";
import { type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, CallerClass, ForeignCode, OffendingItems } from "@civicsmith/kernel-ops";
import { type ConsumerRun, DUE_GRACE_MILLISECONDS } from "@civicsmith/kernel-scheduler";
import { type Actor, append, type Row, sql, type Transaction, transact } from "@civicsmith/kernel-store";
import {
  type CitationRefused,
  type ConcernedDocument,
  type DocumentId,
  type EntityId,
  entityOf,
  mentionAt,
  type Reference,
  type ResolutionFeedPosition,
  resolutionsChangedAfter,
  strongestByDocument,
} from "@civicsmith/substrate-entities";
import type {
  ArgumentsMalformed,
  BoundMalformed,
  Connection,
  ConnectionUnknown,
  DerivationMade,
  DerivationPosition,
  Derived,
  MentionUnknown,
  NotAMember,
} from "../contract.ts";
import { mayCite, notInUse } from "./citing.ts";
import { connectionOf, restingNow, standingConnection, writeConnection } from "./connections.ts";
import type { ChooseArgs, DeriveArgs } from "./declare.ts";
import { referencesKept, strongestGiven } from "./kept.ts";
import { accept, must, refuse } from "./outcome.ts";
import { currentRule, isPairBound } from "./rules.ts";
import { asJson, heldBound, isObject } from "./shapes.ts";
import { isMember, jsonOrNull, runIn, type TiesState, text, textOrNull } from "./state.ts";
import { AWAITING_USE, CHOICE, CONNECTION, DERIVATION, DERIVATION_MADE, FEED, LAST_POSITION } from "./tables.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** How many entities one firing of the consumer derives through. */
export const DERIVE_BATCH = 100;
/** The most derivations one read of them answers. */
export const DERIVATIONS_READ_MAX = 500;
/** How long after asking whether a document waited for is released for use the consumer asks again: an hour. */
const ASK_AGAIN_MS = 3_600_000;
/** The name the consumer's position in entities' feed is kept under. */
const FEED_NAME = "resolutions";
/** How many documents a re-derivation reads to find a pair's two ends. */
const REDERIVE_DOCUMENTS = 100_000;

/** The most documents whose pairs fit in the bound: k documents make k(k−1)/2 pairs. */
// canon:3hshqg — Pairwise derivation is bounded at 500 pairs by default and 5,000 at most
export function documentsWithin(bound: number): number {
  let k = 1;
  while (((k + 1) * k) / 2 <= bound) k += 1;
  return k;
}

/** The method a derivation through an entity names: the pair rule's version and the entity, from which a checker
 *  derives the pair again. */
const methodOf = (version: number, entity: EntityId): string => `pair/v${version} through ${entity}`;

/** The entity a method names, or `null` when it is not one this derivation wrote. */
function entityOfMethod(method: string): EntityId | null {
  const match = /^pair\/v[1-9][0-9]* through (\S+)$/.exec(method);
  return match === null ? null : (match[1] as EntityId);
}

/** The key a pair is held under: the two documents in order and the entity. */
const pairKeyOf = (first: string, second: string, entity: EntityId): string => `${first}|${second}|${entity}`;

/** One pair as derived: its two ends in document order, each end's strongest resolution, and the weaker grade. */
type Pair = {
  readonly first: ConcernedDocument;
  readonly second: ConcernedDocument;
  readonly ends: { readonly from: Grade; readonly to: Grade; readonly weaker: Grade };
};

function pairOf(a: ConcernedDocument, b: ConcernedDocument): Pair {
  const [first, second] = a.document < b.document ? [a, b] : [b, a];
  const from = first.strongest.grade;
  const to = second.strongest.grade;
  return { first, second, ends: { from, to, weaker: weakerGrade(from, to) } };
}

/** The position of the derivation being made, held as the last given: the clock's, or one past the last, a purge since
 *  or not, where the clock has not moved past it, so that none counts those before it and none is given again. */
// canon:dcw5xt — An id carries no count and is never issued again
function nextPosition(tx: Transaction, at: Instant): number {
  const [last] = runIn(
    tx,
    sql`SELECT max(coalesce((SELECT position FROM ${LAST_POSITION}), 0), coalesce((SELECT max(position) FROM ${DERIVATION_MADE}), 0)) AS position`,
  );
  const position = Math.max(Number(last?.position ?? 0) + 1, Date.parse(at));
  runIn(
    tx,
    sql`INSERT INTO ${LAST_POSITION} (one, position) VALUES (1, ${position}) ON CONFLICT (one) DO UPDATE SET position = excluded.position`,
  );
  return position;
}

/** Derives the connections through the entity under the bound, one per pair of the documents the call sees, each graded
 *  by its weaker end's strongest resolution and asserted by the system on the pair rule's version. Pairs the call
 *  cannot see are left as they are, and so are pairs with a document not in use, of which none is made anew: one not
 *  held already is left out, the document kept as one to ask of again, and the answer says that the set is cut. A pair
 *  the call sees that no longer resolves to the entity is removed. The derivation is kept in the same transaction,
 *  whatever it found. */
// canon:arfq6z — What each level's looks record
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:zzsjev — Two captured documents that resolve to the same entity are connected
// canon:3hshqg — Pairwise derivation is bounded at 500 pairs by default and 5,000 at most
// canon:0s66kg — Whether pairs stop being materialized above some number of documents is left to measurement
// canon:fxhp1g — A connection through an entity takes the weaker end's letter, with each end's grade beside it
// canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
// canon:9rb81p — A connection keeps the reference that determined it on each side
export function deriveEntity(state: TiesState, ctx: CallContext, entity: EntityId, bound: number): Derived {
  const rule = currentRule(state, "pair");
  const kind = state.names().mentioned_together;
  const strongest = strongestByDocument(state.entities, ctx, entity, documentsWithin(bound));
  if (!strongest.ok) return { entity, documents: 0, pairs: 0, bound, truncated: false };
  const documents = strongest.value.documents;
  const pairs: Pair[] = [];
  for (let i = 0; i < documents.length; i += 1)
    for (let j = i + 1; j < documents.length; j += 1) {
      const a = documents[i];
      const b = documents[j];
      if (a !== undefined && b !== undefined) pairs.push(pairOf(a, b));
    }
  const outOfUse = new Set<string>(
    notInUse(
      state,
      ctx,
      documents.map((concerned) => concerned.document),
    )?.items ?? [],
  );
  const derivation: Derivation = { method: methodOf(rule.version, entity), asOf: state.today() };
  const memo = new Map<string, boolean>();
  const rests = restingNow(state, ctx);
  const written = transact(state.store, state.attribution(ctx), (tx) => {
    const at = state.readAt(...documents.map((concerned) => concerned.document));
    const waiting = new Set<string>();
    let made = 0;
    let best: { readonly connection: RelationshipId; readonly pair: Pair } | null = null;
    const wanted = new Set(pairs.map((pair) => pairKeyOf(pair.first.document, pair.second.document, entity)));
    // One of a file that gave way is seen by nobody, and goes as all that was read there does (`src/expunged.ts`).
    for (const row of runIn(
      tx,
      sql`SELECT * FROM ${CONNECTION} WHERE kind = 'mentioned_together' AND through = ${entity}`,
    ))
      if (
        !wanted.has(text(row.pair_key)) &&
        state.sees(ctx, text(row.from_id), memo) &&
        state.sees(ctx, text(row.to_id), memo) &&
        rests(row)
      )
        runIn(tx, sql`DELETE FROM ${CONNECTION} WHERE id = ${text(row.id)}`);
    for (const pair of pairs) {
      const pairKey = pairKeyOf(pair.first.document, pair.second.document, entity);
      if (outOfUse.has(pair.first.document) || outOfUse.has(pair.second.document)) {
        const held = runIn(
          tx,
          sql`SELECT * FROM ${CONNECTION} WHERE kind = 'mentioned_together' AND pair_key = ${pairKey}`,
        );
        if (!held.some(rests))
          for (const { document } of [pair.first, pair.second]) if (outOfUse.has(document)) waiting.add(document);
        continue;
      }
      made += 1;
      const id = derivedRelationshipId(kind, pair.first.document, pair.second.document, derivation);
      if (best === null || gradeRank(pair.ends.weaker) > gradeRank(best.pair.ends.weaker))
        best = { connection: id, pair };
      // One of a file that gave way may wait here for a hold: it leaves its id and its pair to the one made now.
      for (const row of runIn(
        tx,
        sql`SELECT * FROM ${CONNECTION} WHERE kind = 'mentioned_together' AND pair_key = ${pairKey}`,
      ))
        runIn(
          tx,
          rests(row)
            ? sql`DELETE FROM ${CONNECTION} WHERE seq = ${Number(row.seq)}`
            : sql`UPDATE ${CONNECTION} SET id = id || '~' || seq, pair_key = NULL WHERE seq = ${Number(row.seq)}`,
        );
      writeConnection(state, tx, {
        id,
        kind: "mentioned_together",
        from: pair.first.document,
        to: pair.second.document,
        assertedBy: { by: "system", rule: "pair", version: rule.version },
        grade: pair.ends.weaker,
        through: entity,
        ends: pair.ends,
        references: { from: pair.first.strongest.reference, to: pair.second.strongest.reference },
        cites: [pair.first.strongest.reference.passage, pair.second.strongest.reference.passage],
        derivation,
        pairKey,
        unchecked: pair.first.strongest.unchecked ?? pair.second.strongest.unchecked ?? null,
        recordedBy: ctx.caller,
        at,
      });
    }
    const considered = strongest.value.more ? new Set(documents.map((one) => one.document as string)) : null;
    awaitUse(state, tx, ctx, entity, waiting, considered, memo);
    const truncated = strongest.value.more || waiting.size > 0;
    const found: DerivationMade["strongest"] =
      best === null
        ? null
        : { connection: best.connection, from: best.pair.first.document, to: best.pair.second.document };
    const position = nextPosition(tx, at);
    must(
      append(tx, DERIVATION_MADE, {
        position,
        entity,
        made_by: ctx.caller,
        class: ctx.class,
        run: ctx.run === null ? null : ctx.run.id,
        documents: JSON.stringify(documents.map((concerned) => concerned.document)),
        pairs: made,
        bound,
        over_bound: strongest.value.more ? 1 : 0,
        not_in_use: waiting.size > 0 ? 1 : 0,
        strongest: found === null ? null : JSON.stringify(found),
        made_at: at,
      }),
      "a derivation as made",
    );
    runIn(
      tx,
      sql`INSERT INTO ${DERIVATION} (entity, documents, pairs, bound, truncated, made_at) VALUES (${entity}, ${documents.length}, ${made}, ${bound}, ${truncated ? 1 : 0}, ${at}) ON CONFLICT (entity) DO UPDATE SET documents = excluded.documents, pairs = excluded.pairs, bound = excluded.bound, truncated = excluded.truncated, made_at = excluded.made_at`,
    );
    return accept({ entity, documents: documents.length, pairs: made, bound, truncated });
  });
  return must(written, "a derivation");
}

/** Keeps the documents the derivation left pairs out for, in place of those kept for the entity before that it
 *  considered: of those the call sees, the ones its bound let in (`considered`), or every one where the bound cut none,
 *  so that one no longer resolving to the entity is let go. One it did not consider is still waited for. */
function awaitUse(
  state: TiesState,
  tx: Transaction,
  ctx: CallContext,
  entity: EntityId,
  waiting: ReadonlySet<string>,
  considered: ReadonlySet<string> | null,
  memo: Map<string, boolean>,
): void {
  for (const row of runIn(tx, sql`SELECT document FROM ${AWAITING_USE} WHERE entity = ${entity}`))
    if ((considered === null || considered.has(text(row.document))) && state.sees(ctx, text(row.document), memo))
      runIn(tx, sql`DELETE FROM ${AWAITING_USE} WHERE entity = ${entity} AND document = ${text(row.document)}`);
  for (const document of waiting)
    runIn(
      tx,
      sql`INSERT INTO ${AWAITING_USE} (entity, document, asked_ms) VALUES (${entity}, ${document}, ${Date.parse(state.now())})`,
    );
}

/** The derivations made after the position, oldest first, at most the limit, with the position to read after: the one
 *  given where none was made since. One whose strongest connection has a document at an end that is deleted since, or
 *  whose file gave way, names none, while a hold keeps it here too. A limit that is no whole number from 1 to
 *  `DERIVATIONS_READ_MAX` is a defect. */
// canon:arfq6z — What each level's looks record
export function derivationsMadeAfter(
  state: TiesState,
  after: DerivationPosition | null,
  limit: number,
): { readonly derivations: readonly DerivationMade[]; readonly next: DerivationPosition | null } {
  if (!Number.isInteger(limit) || limit < 1 || limit > DERIVATIONS_READ_MAX)
    throw new TypeError(`ties: a read of derivations takes 1 to ${DERIVATIONS_READ_MAX}`);
  const rows = state.rows(
    sql`SELECT * FROM ${DERIVATION_MADE} WHERE position > ${after === null ? 0 : Number(after)} ORDER BY position LIMIT ${limit}`,
  );
  const stands = state.standing();
  const strongestOf = (row: Row): DerivationMade["strongest"] => {
    const found = jsonOrNull<NonNullable<DerivationMade["strongest"]>>(row.strongest);
    const at = text(row.made_at) as Instant;
    return found !== null && stands(found.from, at) && stands(found.to, at) ? found : null;
  };
  const derivations = rows.map(
    (row): DerivationMade => ({
      position: Number(row.position) as DerivationPosition,
      entity: text(row.entity) as EntityId,
      by: text(row.made_by) as Actor,
      class: text(row.class) as CallerClass,
      run: textOrNull(row.run) as DerivationMade["run"],
      at: text(row.made_at) as Instant,
      documents: JSON.parse(text(row.documents)) as DerivationMade["documents"],
      pairs: Number(row.pairs),
      bound: Number(row.bound),
      overBound: Number(row.over_bound) === 1,
      notInUse: Number(row.not_in_use) === 1,
      strongest: strongestOf(row),
    }),
  );
  return { derivations, next: derivations.at(-1)?.position ?? after };
}

/** The documents that the call is given a mention of an entity in, strongest first: all of them, or, where there are more
 *  than the most asked, some that are more; `null` where they can't be told. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
function documentsGiven(
  state: TiesState,
  ctx: CallContext,
  entity: EntityId,
  most: number,
): readonly DocumentId[] | null {
  const keptIn = referencesKept(state, ctx);
  for (let limit = most + 1; ; limit *= 2) {
    const held = strongestByDocument(state.entities, ctx, entity, limit);
    if (!held.ok) return null;
    const documents = held.value.documents.flatMap(({ document }) => {
      const isKept = keptIn(document);
      return isKept === null || strongestGiven(state, ctx, document, entity, null, isKept) !== null ? [document] : [];
    });
    if (documents.length > most || !held.value.more) return documents;
  }
}

/** Whether the connections through the entity, as the call's sight reaches them, are cut or incomplete: the documents
 *  the call sees resolving to it are more than the last derivation's bound keeps, or a pair of those kept is not held.
 *  Judged under each call's own sight, so a derivation made under a narrower or a wider one neither hides a cut from
 *  this call nor tells it of a document it may not see; nor do the documents count that name the entity only in a text
 *  kept from it, or a cut would tell that such texts do. One of these may have taken a place within the bound, as a
 *  hidden one may, and the pair it kept out is then missed like any other. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:3hshqg — Pairwise derivation is bounded at 500 pairs by default and 5,000 at most
// canon:2t9rhc — The exploration's bounds: depth 8 by default and 10 at most, 1,000 per hop, 5,000 nodes; past them the answer is "truncated"
// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
export function derivationCut(state: TiesState, ctx: CallContext, entity: EntityId): boolean {
  const [row] = state.rows(sql`SELECT bound FROM ${DERIVATION} WHERE entity = ${entity}`);
  if (row === undefined) return false;
  const most = documentsWithin(Number(row.bound));
  const resolving = documentsGiven(state, ctx, entity, most);
  if (resolving === null || resolving.length > most) return true;
  const held = new Set(
    state
      .rows(sql`SELECT * FROM ${CONNECTION} WHERE kind = 'mentioned_together' AND through = ${entity}`)
      .filter(restingNow(state, ctx))
      .map((pair) => text(pair.pair_key)),
  );
  const documents = resolving.toSorted();
  for (let i = 0; i < documents.length; i += 1)
    for (let j = i + 1; j < documents.length; j += 1) {
      const a = documents[i];
      const b = documents[j];
      if (a !== undefined && b !== undefined && !held.has(pairKeyOf(a, b, entity))) return true;
    }
  return false;
}

/** The op: derives now through one entity, under the bound asked or the pair rule's. With the pair rule turned off it
 *  derives nothing. */
// canon:zzsjev — Two captured documents that resolve to the same entity are connected
// canon:w669qr — A connection records who asserted it: the source, the system on a member-editable rule, or a member
export async function deriveRun(
  state: TiesState,
  ctx: CallContext,
  args: DeriveArgs,
): Answer<Derived, ArgumentsMalformed | BoundMalformed | ForeignCode> {
  if (args.bound !== null && !isPairBound(args.bound)) return refuse("bound_malformed");
  const held = entityOf(state.entities, ctx, args.entity);
  if (!held.ok) return refuse(held.code as ForeignCode);
  const rule = currentRule(state, "pair");
  const bound = args.bound ?? rule.pairBound ?? 1;
  if (!rule.enabled) return accept({ entity: held.value.id, documents: 0, pairs: 0, bound, truncated: false });
  return accept(deriveEntity(state, ctx, held.value.id, bound));
}

/** The consumer's position in entities' feed. */
function feedPosition(state: TiesState): ResolutionFeedPosition | null {
  const [row] = state.rows(sql`SELECT position FROM ${FEED} WHERE name = ${FEED_NAME}`);
  return row === undefined ? null : (Number(row.position) as ResolutionFeedPosition);
}

/** When the consumer next has work: now, where entities' feed holds a change it has not derived from; else an interval
 *  after it last asked of the document it asked of longest ago, while one is waited for; else `null`. */
// canon:cfey59 — Every consumer states its own due; the scheduler supplies none
export function derivationDue(state: TiesState, now: Instant): Instant | null {
  if (resolutionsChangedAfter(state.entities, feedPosition(state), 1).entities.length > 0) return now;
  const [row] = state.rows(sql`SELECT min(asked_ms) AS asked FROM ${AWAITING_USE}`);
  if (row === undefined || row.asked === null) return null;
  return instantAt(Number(row.asked) + ASK_AGAIN_MS, "second");
}

/** The consumer's work: derives through each entity whose resolutions changed, at most a batch a firing, and records
 *  how far it read; then asks again of the documents waited for. A firing run again derives the same pairs again, under
 *  the same ids on the same day. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
// canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
export async function deriveChanged(state: TiesState, ctx: CallContext): Promise<ConsumerRun> {
  const read = deriveFromFeed(state, ctx);
  deriveReleased(state, ctx);
  return { endedRows: read };
}

/** Asks of the documents waited for longest whether they are released for use now, at most a batch, and derives again
 *  through each entity of one that is. Turned off, the pair rule makes no pair, and they are asked of again. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:zzsjev — Two captured documents that resolve to the same entity are connected
function deriveReleased(state: TiesState, ctx: CallContext): void {
  const now = Date.parse(state.now());
  const rows = state.rows(
    sql`SELECT entity, document FROM ${AWAITING_USE} WHERE asked_ms <= ${now - ASK_AGAIN_MS + DUE_GRACE_MILLISECONDS} ORDER BY asked_ms, entity, document LIMIT ${DERIVE_BATCH}`,
  );
  if (rows.length === 0) return;
  transact(state.store, state.attribution(ctx), (tx) => {
    for (const { entity, document } of rows)
      runIn(
        tx,
        sql`UPDATE ${AWAITING_USE} SET asked_ms = ${now} WHERE entity = ${text(entity)} AND document = ${text(document)}`,
      );
    return accept(true);
  });
  const rule = currentRule(state, "pair");
  if (!rule.enabled) return;
  const released = rows.filter((row) => notInUse(state, ctx, [text(row.document)]) === null);
  for (const entity of new Set(released.map((row) => text(row.entity) as EntityId)))
    deriveEntity(state, ctx, entity, rule.pairBound ?? 1);
}

/** Derives through each entity whose resolutions changed, and says whether any had. */
function deriveFromFeed(state: TiesState, ctx: CallContext): boolean {
  const changed = resolutionsChangedAfter(state.entities, feedPosition(state), DERIVE_BATCH);
  if (changed.entities.length === 0 || changed.next === null) return false;
  const rule = currentRule(state, "pair");
  if (rule.enabled) for (const entity of changed.entities) deriveEntity(state, ctx, entity, rule.pairBound ?? 1);
  const next = changed.next;
  transact(state.store, state.attribution(ctx), (tx) => {
    runIn(
      tx,
      sql`INSERT INTO ${FEED} (name, position) VALUES (${FEED_NAME}, ${Number(next)}) ON CONFLICT (name) DO UPDATE SET position = excluded.position`,
    );
    return accept(true);
  });
  return true;
}

/** A checker's re-derivation: the pair named, derived again over the resolutions held now, under the derivation it
 *  cites; `null` when either document no longer resolves to the entity the method names, or the call cannot see it or is
 *  not told that it does. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
export function rederivePair(
  state: TiesState,
  ctx: CallContext,
  from: string,
  to: string,
  derivation: Derivation,
): { readonly id: RelationshipId; readonly ends: Pair["ends"]; readonly cites: readonly string[] } | null {
  const entity = entityOfMethod(derivation.method);
  if (entity === null || from === to) return null;
  const strongest = strongestByDocument(state.entities, ctx, entity, REDERIVE_DOCUMENTS);
  if (!strongest.ok) return null;
  const a = strongest.value.documents.find((held) => held.document === from);
  const b = strongest.value.documents.find((held) => held.document === to);
  if (a === undefined || b === undefined) return null;
  const keptIn = referencesKept(state, ctx);
  const [fromGrade, toGrade] = [a, b].map(
    ({ document, strongest: one }) => strongestGiven(state, ctx, document, entity, one, keptIn(document))?.grade,
  );
  if (fromGrade === undefined || toGrade === undefined) return null;
  return {
    id: derivedRelationshipId(state.names().mentioned_together, a.document, b.document, derivation),
    ends: { from: fromGrade, to: toGrade, weaker: weakerGrade(fromGrade, toGrade) },
    cites: [a.document, b.document],
  };
}

/** Records a member's choice of the mention on one end of a derived connection: a reference to the entity that the
 *  readings of that end's document give now. The choice on that end supersedes any earlier one; the connection's own
 *  pair is never rewritten. */
// canon:gkmjxa — The machine's pair of mentions is the strongest-graded; which mention is on point is a member's choice
// canon:9rb81p — A connection keeps the reference that determined it on each side
export async function chooseRun(
  state: TiesState,
  ctx: CallContext,
  args: ChooseArgs,
): Answer<Connection, ArgumentsMalformed | CitationRefused | NotAMember | ConnectionUnknown | MentionUnknown> {
  if ((args.end !== "from" && args.end !== "to") || !isObject(args.reference)) return refuse("arguments_malformed");
  if (!isMember(ctx)) return refuse("not_a_member");
  const held = standingConnection(state, ctx, args.connection, ["mentioned_together"]);
  if (held === null || held.through === null) return refuse("connection_unknown");
  const document = (args.end === "from" ? held.from : held.to) as DocumentId;
  const given = asJson(args.reference);
  if (given === undefined) return refuse("mention_unknown");
  const chosen = mentionAt(state.entities, ctx, document, held.through, given as unknown as Reference);
  // canon:jxdmhc — A choice whose place a later reading no longer finds lapses, and never slides to another occurrence
  if (chosen === null || chosen.stale !== undefined) return refuse("mention_unknown");
  const judged = await mayCite(state, ctx, [chosen.reference.passage]);
  if (!judged.ok) {
    const { ok: _, code, ...why } = judged;
    return code === "passage_unknown" ? refuse("mention_unknown") : refuse(code, why);
  }
  if (!judged.value.isOfNow()) return chooseRun(state, ctx, args);
  const [row] = state.rows(sql`SELECT pair_key FROM ${CONNECTION} WHERE id = ${held.id}`);
  if (row === undefined) return refuse("connection_unknown");
  const pairKey = text(row.pair_key);
  return transact(state.store, state.attribution(ctx), (tx) => {
    const at = state.readAt(document);
    runIn(
      tx,
      sql`UPDATE ${CHOICE} SET superseded_at = ${at} WHERE pair_key = ${pairKey} AND side = ${args.end} AND superseded_at IS NULL`,
    );
    runIn(
      tx,
      sql`INSERT INTO ${CHOICE} (pair_key, side, reference, grade, unchecked, author, made_at) VALUES (${pairKey}, ${args.end}, ${JSON.stringify(chosen.reference)}, ${JSON.stringify(chosen.grade)}, ${heldBound(judged.value.bounds[0] ?? null)}, ${ctx.caller}, ${at})`,
    );
    const [current] = runIn(tx, sql`SELECT * FROM ${CONNECTION} WHERE id = ${held.id}`);
    if (current === undefined) throw new TypeError("ties: a connection chosen on was not read back");
    return accept(connectionOf(state, ctx, current));
  });
}
