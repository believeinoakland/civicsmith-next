// The connections ties holds and those it reads from the record's `links_to` edges, presented as the contract's
// `Connection`: who asserted each, its earned grade, and for one through an entity each end's grade and determining
// reference, a member's choice of mention answering on its end.
import {
  type Derivation,
  type EndGrades,
  type Grade,
  gradeRank,
  type KindClass,
  type RelationshipId,
  weakerGrade,
} from "@civicsmith/kernel-dimension";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { dependentsOf, readBundle } from "@civicsmith/kernel-record";
import { type Actor, allocateId, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import {
  type CitedPassage,
  type DocumentId,
  type EntityId,
  mentionAt,
  mentionsOf,
  type Reference,
  type Resolution,
  type UncheckedBound,
} from "@civicsmith/substrate-entities";
import type {
  AssertedBy,
  Connection,
  ConnectionFrom,
  ConnectionKind,
  EndMentions,
  MembershipJudgment,
  Mention,
  Nature,
  SystemRuleKey,
} from "../contract.ts";
import { CONNECTION_ID } from "./declare.ts";
import { must } from "./outcome.ts";
import { boundIn, heldBound, keyOf, uncheckedAt } from "./shapes.ts";
import { jsonOrNull, runIn, type Standing, type TiesState, text, textOrNull } from "./state.ts";
import { CHOICE, CONNECTION, FILE_JUDGMENT } from "./tables.ts";

/** The hub bound of every kind ties registers: the exploration's fan-out. */
// canon:2t9rhc — The exploration's bounds: depth 8 by default and 10 at most, 1,000 per hop, 5,000 nodes; past them the answer is "truncated"
// canon:n3kccs — A hub is named "too common to walk" by its measured size
export const HUB_BOUND = 1000;

/** Ties' kinds in the order registered, each with its class: `mentioned_together` derived, `theme_hunch` a hunch's,
 *  every other evidenced. */
// canon:zkyqpz — A machine's proposed placement is a hunch until a member confirms it, never membership
export const KINDS: readonly { readonly kind: ConnectionKind; readonly class: KindClass }[] = Object.freeze([
  { kind: "mentioned_together", class: "derived" },
  { kind: "source_link", class: "evidenced" },
  { kind: "shared_identifier", class: "evidenced" },
  { kind: "asserted_referential", class: "evidenced" },
  { kind: "asserted_temporal", class: "evidenced" },
  { kind: "step_source", class: "evidenced" },
  { kind: "file_member", class: "evidenced" },
  { kind: "theme_member", class: "evidenced" },
  { kind: "theme_hunch", class: "hunch" },
]);

/** A connection's nature: every kind is referential but a member's temporal assertion. */
// canon:ekyegk — Referential and temporal connections are never collapsed into one, and are shown apart
export const natureOf = (kind: ConnectionKind): Nature => (kind === "asserted_temporal" ? "temporal" : "referential");

export const connectionGrade = (letter: "A" | "B" | "C" | "D" | null): Grade => ({ scale: "connection", letter });
export const testimony = (author: Actor): Grade => ({ scale: "testimony", letter: "D", author });

/** The fields a held connection is written with. */
export type Held = {
  readonly id?: string;
  readonly kind: ConnectionKind;
  readonly from: string;
  readonly to: string;
  readonly assertedBy: AssertedBy;
  readonly grade: Grade;
  readonly through?: EntityId | null;
  readonly ends?: EndGrades | null;
  readonly references?: { readonly from: Reference | null; readonly to: Reference | null };
  readonly basis?: string | null;
  readonly cites?: readonly CitedPassage[];
  readonly inferred?: boolean;
  readonly derivation?: Derivation | null;
  readonly relation?: string | null;
  readonly pairKey?: string | null;
  readonly unchecked?: UncheckedBound | null;
  readonly recordedBy: Actor;
  readonly at: Instant;
};

const json = (value: unknown): string | null => (value === null || value === undefined ? null : JSON.stringify(value));

/** Writes a connection in the transaction and returns its id: the id given (a derived connection's), or one
 *  newly drawn. */
export function writeConnection(state: TiesState, tx: Transaction, held: Held): RelationshipId {
  const id = held.id ?? must(allocateId(tx, CONNECTION_ID, state.year(), null), "a connection's id");
  const by = held.assertedBy;
  runIn(
    tx,
    sql`INSERT INTO ${CONNECTION} (id, kind, from_id, to_id, author_kind, author, rule, rule_version, grade, rank, through, ends, ref_from, ref_to, basis, cites, unchecked, inferred, method, as_of, relation, pair_key, recorded_by, made_at) VALUES (${id}, ${held.kind}, ${held.from}, ${held.to}, ${by.by}, ${by.by === "member" ? by.member : null}, ${by.by === "system" ? by.rule : null}, ${by.by === "system" ? by.version : null}, ${JSON.stringify(held.grade)}, ${gradeRank(held.grade)}, ${held.through ?? null}, ${json(held.ends)}, ${json(held.references?.from)}, ${json(held.references?.to)}, ${held.basis ?? null}, ${JSON.stringify(held.cites ?? [])}, ${heldBound(held.unchecked ?? null)}, ${held.inferred === true ? 1 : 0}, ${held.derivation?.method ?? null}, ${held.derivation?.asOf ?? null}, ${held.relation ?? null}, ${held.pairKey ?? null}, ${held.recordedBy}, ${held.at})`,
  );
  return id as RelationshipId;
}

/** Who asserted a held connection, as its row records it. */
function assertedByOf(row: Row): AssertedBy {
  const kind = text(row.author_kind);
  if (kind === "member") return { by: "member", member: text(row.author) as Actor };
  if (kind === "system")
    return { by: "system", rule: text(row.rule) as SystemRuleKey, version: Number(row.rule_version) };
  return { by: "source" };
}

/** A member's choice of mention on one end: the reference, and, while it stands, the grade it holds now and the bound
 *  its passage went unchecked at when chosen; `null` for both once it lapsed. */
type Chosen = {
  readonly reference: Reference;
  readonly standing: { readonly grade: Grade; readonly unchecked: UncheckedBound | null } | null;
};
type Choices = { readonly from: Chosen | null; readonly to: Chosen | null };

/** A member's latest choice of mention on each end of a derived connection, if any, judged against what the readings of
 *  that end's document give now: where the reference chosen is no longer given there, or no longer resolves to the
 *  entity, the choice has lapsed, and no other mention is taken in its place. Its grade is the one the mention holds
 *  now, which may have risen since it was chosen. */
// canon:jxdmhc — A choice whose place a later reading no longer finds lapses, and never slides to another occurrence
// canon:gkmjxa — The machine's pair of mentions is the strongest-graded; which mention is on point is a member's choice
// canon:r5ex3z — Grade is improvable
function choicesOf(state: TiesState, ctx: CallContext, connection: Row): Choices {
  const out: { from: Chosen | null; to: Chosen | null } = { from: null, to: null };
  if (connection.pair_key === null || connection.through === null) return out;
  const stands = state.standing();
  for (const row of state.rows(
    sql`SELECT side, reference, unchecked, made_at FROM ${CHOICE} WHERE pair_key = ${text(connection.pair_key)} AND superseded_at IS NULL ORDER BY seq`,
  )) {
    const side = row.side === "from" ? "from" : "to";
    const document = text(side === "from" ? connection.from_id : connection.to_id) as DocumentId;
    // One made in a file that gave way isn't there, nor told as lapsed: the reference chosen is that file's words.
    const reference = JSON.parse(text(row.reference)) as Reference | null;
    if (reference === null || !stands(document, text(row.made_at) as Instant)) continue;
    const now = mentionAt(state.entities, ctx, document, text(connection.through) as EntityId, reference);
    out[side] = {
      reference,
      standing: now === null || now.stale !== undefined ? null : { grade: now.grade, unchecked: boundIn(row) },
    };
  }
  return out;
}

/** The latest member's judgment of an inferred membership, which stands over every earlier one, or `null`. */
// canon:ypddrk — An agenda item's membership in a file derived from positional text is labeled machine work and graded as inferred
// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
function judgmentOf(state: TiesState, connection: string): MembershipJudgment | null {
  const [row] = state.rows(
    sql`SELECT verdict, author, made_at, reason FROM ${FILE_JUDGMENT} WHERE connection = ${connection} ORDER BY n DESC LIMIT 1`,
  );
  if (row === undefined) return null;
  return {
    verdict: text(row.verdict) === "rejected" ? "rejected" : "confirmed",
    by: text(row.author) as Actor,
    at: text(row.made_at) as Instant,
    reason: text(row.reason),
  };
}

/** A held connection as the contract presents it. On a derived connection a member's standing choice of mention on an
 *  end answers in place of the machine's, and that end's grade is the chosen mention's; the connection's own letter is
 *  then the weaker of the two ends. A choice that lapsed answers nothing, and the machine's mention counts again. It is
 *  unchecked where any passage it cites or shows as a reference is, at the first such passage's bound. */
// canon:gkmjxa — The machine's pair of mentions is the strongest-graded; which mention is on point is a member's choice
// canon:jxdmhc — A choice whose place a later reading no longer finds lapses, and never slides to another occurrence
// canon:fxhp1g — A connection through an entity takes the weaker end's letter, with each end's grade beside it
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
export function connectionOf(state: TiesState, ctx: CallContext, row: Row): Connection {
  const kind = text(row.kind) as ConnectionKind;
  let grade = JSON.parse(text(row.grade)) as Grade;
  let ends = jsonOrNull<EndGrades>(row.ends);
  let references = {
    from: jsonOrNull<Reference>(row.ref_from),
    to: jsonOrNull<Reference>(row.ref_to),
  };
  let unchecked = boundIn(row);
  if (kind === "mentioned_together" && ends !== null) {
    const chosen = choicesOf(state, ctx, row);
    const [onFrom, onTo] = [chosen.from?.standing ?? null, chosen.to?.standing ?? null];
    if (onFrom !== null || onTo !== null) {
      const from = onFrom?.grade ?? ends.from;
      const to = onTo?.grade ?? ends.to;
      const weaker = weakerGrade(from, to);
      ends = { from, to, weaker };
      grade = weaker;
      unchecked ??= onFrom?.unchecked ?? onTo?.unchecked ?? null;
      references = {
        from: onFrom === null ? references.from : (chosen.from?.reference ?? null),
        to: onTo === null ? references.to : (chosen.to?.reference ?? null),
      };
    }
  }
  const method = textOrNull(row.method);
  const asOf = textOrNull(row.as_of);
  return {
    id: text(row.id) as RelationshipId,
    kind,
    nature: natureOf(kind),
    from: text(row.from_id) as Id<string>,
    to: text(row.to_id) as Id<string>,
    assertedBy: assertedByOf(row),
    grade,
    through: textOrNull(row.through) as EntityId | null,
    ends,
    references,
    basis: textOrNull(row.basis),
    cites: JSON.parse(text(row.cites)) as CitedPassage[],
    inferred: Number(row.inferred) === 1,
    derivation: method === null || asOf === null ? null : { method, asOf },
    judgment: kind === "file_member" ? judgmentOf(state, text(row.id)) : null,
    at: text(row.made_at) as Instant,
    ...uncheckedAt(unchecked),
    ...(row.stale === null ? {} : { stale: text(row.stale) as Instant }),
  };
}

/** Whether every passage that a held connection cites, by its row, still stands; one that was emptied stands no more. */
export const passagesStand = (row: Row, stands: Standing): boolean =>
  (JSON.parse(text(row.cites)) as readonly CitedPassage[]).every(
    ({ document, extent }) => extent !== undefined && stands(document, text(row.made_at) as Instant),
  );

/** Tells of held connections, by their rows, whether what each was read from still stands (`standing` of `TiesState`):
 *  each passage it cites; or, for one derived through an entity, the mention at
 *  each end, which is found there now though the derivation be older than the document's present file. What a member
 *  asserted on their word alone rests on no passage, and stands. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export function restingNow(state: TiesState, ctx: CallContext): (row: Row) => boolean {
  const stands = state.standing();
  const isGone = mentionGone(state, ctx, stands);
  return (row) => {
    if (row.kind !== "mentioned_together") return passagesStand(row, stands);
    // One set aside as its pair was derived anew.
    return row.pair_key !== null && !isGone(row, "from") && !isGone(row, "to");
  };
}

/** Tells of a connection derived through an entity, by its row, whether the mention at an end was read in a file that
 *  gave way and isn't found there now; of one set aside as its pair was derived anew, whether it was read in such a
 *  file. */
export function mentionGone(
  state: TiesState,
  ctx: CallContext,
  stands: Standing,
): (row: Row, end: "from" | "to") => boolean {
  return (row, end) => {
    const document = text(row[`${end}_id`]) as DocumentId;
    const reference = jsonOrNull<Reference>(row[`ref_${end}`]);
    if (reference === null || stands(document, text(row.made_at) as Instant)) return false;
    if (row.pair_key === null) return true;
    return mentionAt(state.entities, ctx, document, text(row.through) as EntityId, reference) === null;
  };
}

/** Tells of held connections, by their rows, whether the call may see each: both its ends and every document it cites,
 *  where what it was read from still stands. */
// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
export function seenBy(state: TiesState, ctx: CallContext, memo: Map<string, boolean>): (row: Row) => boolean {
  const rests = restingNow(state, ctx);
  return (row) =>
    state.sees(ctx, text(row.from_id), memo) &&
    state.sees(ctx, text(row.to_id), memo) &&
    (JSON.parse(text(row.cites)) as readonly CitedPassage[]).every((one) => state.sees(ctx, one.document, memo)) &&
    rests(row);
}

/** The standing connection of one of the kinds given with that id, if the call may see it. */
export function standingConnection(
  state: TiesState,
  ctx: CallContext,
  id: string,
  kinds: readonly ConnectionKind[],
): Connection | null {
  const [row] = state.rows(sql`SELECT * FROM ${CONNECTION} WHERE id = ${id} AND withdrawn_at IS NULL`);
  if (row === undefined || !kinds.includes(text(row.kind) as ConnectionKind)) return null;
  return seenBy(state, ctx, new Map())(row) ? connectionOf(state, ctx, row) : null;
}

/** The standing held connections with the node at an end, or, for an entity, through it, of the kinds given (all when
 *  `null`), as the call may see them. */
export function heldWith(
  state: TiesState,
  ctx: CallContext,
  node: string,
  kinds: readonly ConnectionKind[] | null,
  memo: Map<string, boolean>,
): Connection[] {
  const kindList = JSON.stringify(kinds ?? KINDS.map((k) => k.kind));
  return state
    .rows(
      sql`SELECT * FROM ${CONNECTION} WHERE withdrawn_at IS NULL AND (from_id = ${node} OR to_id = ${node} OR through = ${node}) AND kind IN (SELECT value FROM json_each(${kindList})) ORDER BY id`,
    )
    .filter(seenBy(state, ctx, memo))
    .map((row) => connectionOf(state, ctx, row));
}

/** The most other mentions one end is answered with. */
const OTHERS_MAX = 100;

/** A mention as an end states it: its place is told only where its passage names a part of the document. */
// canon:6vkgsg — Where the mention cannot be placed or the machine would choose among several, the portion's connection grade is undetermined
function mentionOf(
  reference: Reference,
  grade: Grade,
  { unchecked, stale }: Pick<Resolution, "unchecked" | "stale">,
): Mention {
  const { extent } = reference.passage;
  return {
    reference,
    place: extent.kind === "document" ? null : extent,
    grade,
    ...uncheckedAt(unchecked ?? null),
    ...(stale === undefined ? {} : { stale }),
  };
}

/** The mentions at one end of a derived connection: the machine's as derived, a member's choice while it stands, and
 *  what else the document's readings give of the entity now. */
// canon:gkmjxa — The machine's pair of mentions is the strongest-graded; which mention is on point is a member's choice
// canon:jxdmhc — A choice whose place a later reading no longer finds lapses, and never slides to another occurrence
function endMentions(
  state: TiesState,
  ctx: CallContext,
  row: Row,
  end: "from" | "to",
  document: DocumentId,
  entity: EntityId,
): EndMentions | null {
  const derived = jsonOrNull<Reference>(end === "from" ? row.ref_from : row.ref_to);
  const ends = jsonOrNull<EndGrades>(row.ends);
  if (derived === null || ends === null) return null;
  const now = (reference: Reference) => mentionAt(state.entities, ctx, document, entity, reference) ?? {};
  const machine = mentionOf(derived, ends[end], now(derived));
  const choice = choicesOf(state, ctx, row)[end];
  const standing = choice?.standing ?? null;
  const onPoint =
    choice === null || standing === null
      ? machine
      : mentionOf(
          choice.reference,
          standing.grade,
          standing.unchecked === null ? {} : { unchecked: standing.unchecked },
        );
  // One past the most answered, and the one on point, which is not another.
  const held = mentionsOf(state.entities, ctx, document, entity, OTHERS_MAX + 2, "now");
  const key = keyOf(onPoint.reference);
  const others = held.ok ? held.value.mentions.filter((one) => keyOf(one.reference) !== key) : [];
  return {
    onPoint,
    by: standing === null ? "machine" : "member",
    machine,
    lapsed: choice !== null && standing === null ? choice.reference : null,
    others: others.slice(0, OTHERS_MAX).map((one) => mentionOf(one.reference, one.grade, one)),
    more: others.length > OTHERS_MAX,
  };
}

/** The link the source made that the id names, where the document given is one of its ends and the call sees both, or
 *  `null`: read from the one document that makes it. */
// canon:bkqshe — A link the source itself made is recorded as asserted by the source
// canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
function linkNamed(state: TiesState, ctx: CallContext, id: string, end: string): Connection | null {
  const kind = state.linksTo;
  if (kind === null || !id.startsWith(LINK)) return null;
  const out = linkId(end, "");
  const into = linkId("", end).slice(LINK.length);
  const [from, to] = id.startsWith(out)
    ? [end, id.slice(out.length)]
    : id.endsWith(into)
      ? [id.slice(LINK.length, -into.length), end]
      : ["", ""];
  if (from === to || !state.sees(ctx, from) || !state.sees(ctx, to)) return null;
  const source = readBundle(state.record, ctx, from as Id<string>);
  const made =
    source.ok && source.value.edges.some((e) => e.kind === kind && e.status !== "severed" && e.target === to);
  return made ? link(from, to, source.value.promotedAt) : null;
}

/** One connection by its id, as the call may see it, from the end given, or `null`: one ties holds, or a link the source
 *  made. */
export function connectionFromEnd(state: TiesState, ctx: CallContext, id: string, end: string): ConnectionFrom | null {
  const linked = linkNamed(state, ctx, id, end);
  if (linked !== null) return { connection: linked, end: linked.from === end ? "from" : "to", mentions: null };
  const [row] = state.rows(sql`SELECT * FROM ${CONNECTION} WHERE id = ${id} AND withdrawn_at IS NULL`);
  if (row === undefined || (row.from_id !== end && row.to_id !== end) || !seenBy(state, ctx, new Map())(row))
    return null;
  const connection = connectionOf(state, ctx, row);
  const side = connection.from === end ? "from" : "to";
  const mentions =
    connection.through === null ? null : endMentions(state, ctx, row, side, end as DocumentId, connection.through);
  return { connection, end: side, mentions };
}

/** What the id of every link a source made begins with. */
const LINK = "links_to:";

/** The id of a source's link from one document to another: there is one connection per ordered pair. */
export const linkId = (from: string, to: string): RelationshipId => `${LINK}${from}>${to}` as RelationshipId;

/** A link the source itself made, read from the record's `links_to` edge, as a connection at A asserted by the
 *  source. */
// canon:bkqshe — A link the source itself made is recorded as asserted by the source
// canon:xaka4d — The references of every document are held as edges between documents
// canon:fdx1z9 — An explicit link or an explicit textual reference is not a hunch, but an earned connection of grade A or B
function link(from: string, to: string, at: Instant): Connection {
  return {
    id: linkId(from, to),
    kind: "source_link",
    nature: "referential",
    from: from as Id<string>,
    to: to as Id<string>,
    assertedBy: { by: "source" },
    grade: connectionGrade("A"),
    through: null,
    ends: null,
    references: { from: null, to: null },
    basis: null,
    cites: [],
    inferred: false,
    derivation: null,
    judgment: null,
    at,
  };
}

/** The links the source made from the node and to it, from the standing (not severed) `links_to` edges of the
 *  documents the call may see. */
// canon:xaka4d — The references of every document are held as edges between documents
export function linksWith(state: TiesState, ctx: CallContext, node: string, memo: Map<string, boolean>): Connection[] {
  const kind = state.linksTo;
  if (kind === null) return [];
  const own = readBundle(state.record, ctx, node as Id<string>);
  if (!own.ok) return [];
  const out = new Map<string, Connection>();
  for (const edge of own.value.edges)
    if (edge.kind === kind && edge.status !== "severed" && edge.target !== node && state.sees(ctx, edge.target, memo))
      out.set(linkId(node, edge.target), link(node, edge.target, own.value.promotedAt));
  const into = dependentsOf(state.record, ctx, node as Id<string>);
  if (into.ok)
    for (const derived of into.value) {
      if (derived.edge.kind !== kind || derived.edge.status === "severed" || derived.from === node) continue;
      const source = readBundle(state.record, ctx, derived.from);
      if (source.ok) out.set(linkId(derived.from, node), link(derived.from, node, source.value.promotedAt));
    }
  return [...out.values()].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}
