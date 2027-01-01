// The connections ties holds on evidence another package reads or a member brings: a shared identifier judged by
// `found/id-spaces`, a passage a member attaches to a declared relation, and an agenda item's membership in a file
// inferred from positional text.
import {
  judgePair,
  type PairEnd,
  type PairJudgment,
  type ReferentReading,
  recognize,
} from "@civicsmith/found-id-spaces";
import type { IdSpace } from "@civicsmith/found-jurisdictions";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type OffendingItems } from "@civicsmith/kernel-ops";
import { readBundle, readFile } from "@civicsmith/kernel-record";
import { append, sql, transact } from "@civicsmith/kernel-store";
import {
  type AsJson,
  type CitationRefused,
  type CitedPassage,
  type DocumentId,
  type RelationId,
  type RelationKind,
  relationsOf,
} from "@civicsmith/substrate-entities";
import type {
  ArgumentsMalformed,
  Connection,
  ConnectionUnknown,
  DocumentNotInUse,
  EndNotInSpace,
  EndUnknown,
  MembershipJudgment,
  NotAMember,
  PassageUnknown,
  RelationUnknown,
  SharedEnd,
  SharedJudged,
  StepStated,
  TextMalformed,
  TextsUnreadable,
  TextUnread,
  ValueNotCaptured,
  VerdictUnknown,
} from "../contract.ts";
import { mayCite, notInUse, versionsOf } from "./citing.ts";
import {
  connectionGrade,
  connectionOf,
  restingNow,
  seenBy,
  standingConnection,
  writeConnection,
} from "./connections.ts";
import {
  type AttachArgs,
  type FileMembershipsArgs,
  type JudgeFileArgs,
  type JudgeSharedArgs,
  STEP_SOURCES_TOLD,
  STEPS_ASKED_MAX,
  type StepSourcesArgs,
} from "./declare.ts";
import { accept, must, refuse } from "./outcome.ts";
import { currentRule } from "./rules.ts";
import { documentId, heldBound, isObject, keyOf, memberReason, passage } from "./shapes.ts";
import { isMember, runIn, type TiesState, text } from "./state.ts";
import { CONNECTION, FILE_JUDGMENT, SHARED } from "./tables.ts";
import { textTold } from "./told.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** The most memberships one call records. */
const MEMBERSHIPS_MAX = 500;
/** The most characters an identifier's value holds as written. */
const VALUE_MAX = 200;

/** A held connection read back by id in the transaction that wrote it. */
function readBack(state: TiesState, ctx: CallContext, tx: Parameters<typeof runIn>[0], id: string): Connection {
  const [row] = runIn(tx, sql`SELECT * FROM ${CONNECTION} WHERE id = ${id}`);
  if (row === undefined) throw new TypeError("ties: a connection written was not read back");
  return connectionOf(state, ctx, row);
}

/** One end of a shared-identifier pair from outside, or `null`. */
function sharedEnd(value: unknown): SharedEnd | null {
  if (!isObject(value) || Object.keys(value).some((key) => key !== "document" && key !== "value")) return null;
  const document = documentId(value.document);
  if (document === null || typeof value.value !== "string") return null;
  if (value.value.trim().length === 0 || value.value.length > VALUE_MAX) return null;
  return { document, value: value.value };
}

/** Whether the text of an end's document, already found in use, holds its value exactly as written, or why that cannot
 *  be told. Captured bytes are a large file, which only the text reader reads, and what the record holds inline beside
 *  one is about the document, not its content; a document holding none is read inline as the call's sight reads it. */
// canon:4c74gj — A connection's grade states how it was established, and nothing else
// canon:3sxgpd — The document's own bytes are the record's word on what it is
async function captureHolds(
  state: TiesState,
  ctx: CallContext,
  end: SharedEnd,
): Promise<true | ValueNotCaptured | TextUnread | TextsUnreadable> {
  const bundle = readBundle(state.record, ctx, end.document);
  if (!bundle.ok) return "value_not_captured";
  if (bundle.value.files.some((file) => file.held === "large")) {
    if (state.texts === null) return "texts_unreadable";
    const holds = await state.texts(ctx, end.document, end.value);
    return holds === true ? true : holds === false ? "value_not_captured" : "text_unread";
  }
  const holds = bundle.value.files.some((file) => {
    if (file.held !== "inline") return false;
    const read = readFile(state.record, ctx, end.document, file.path);
    return read.ok && read.value.text.includes(end.value);
  });
  return holds ? true : "value_not_captured";
}

/** The whole of an end's document, which the connection cites on that side. */
const wholeOf = (end: SharedEnd): CitedPassage =>
  ({ document: end.document, extent: { kind: "document", ref: "the whole document" } }) as unknown as CitedPassage;

/** Judges a pair with `found/id-spaces`, each end's system read through the origin reader, holds the judgment, and,
 *  where it is `shared` and the rule asserts, records a connection at B asserted by the system, citing each end's
 *  document. An identifier earns B only where each capture holds it as written, so each end's value is looked for in
 *  its document's text before the pair is judged, and each document is found in use before its text is read. */
// canon:r5ex3z — Grade is improvable
// canon:fdx1z9 — An explicit link or an explicit textual reference is not a hunch, but an earned connection of grade A or B
// canon:4c74gj — A connection's grade states how it was established, and nothing else
// canon:dsw1m7 — A grade is earned from its basis and never set above what the basis earns
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:9rb81p — A connection keeps the reference that determined it on each side
export async function judgeSharedRun(
  state: TiesState,
  ctx: CallContext,
  args: JudgeSharedArgs,
): Answer<
  SharedJudged,
  ArgumentsMalformed | EndUnknown | DocumentNotInUse | EndNotInSpace | ValueNotCaptured | TextUnread | TextsUnreadable
> {
  const first = sharedEnd(args.first);
  const second = sharedEnd(args.second);
  if (first === null || second === null) return refuse("arguments_malformed");
  if (args.reading !== null && args.reading !== "agrees" && args.reading !== "disagrees")
    return refuse("arguments_malformed");
  const memo = new Map<string, boolean>();
  const unseen = [first.document, second.document].filter((document) => !state.sees(ctx, document, memo));
  if (unseen.length > 0) return refuse("end_unknown", { items: unseen as Id<string>[] });
  const jurisdiction = state.jurisdiction();
  const space = args.space as IdSpace;
  const ends: PairEnd[] = [];
  for (const end of [first, second]) {
    const recognized = recognize(jurisdiction, space, end.value);
    if (recognized === null) return refuse("end_not_in_space", { items: [end.document as Id<string>] });
    ends.push({ recognized, system: state.origin(ctx, end.document) });
  }
  const documents = [first.document, second.document];
  const outOfUse = notInUse(state, ctx, documents);
  if (outOfUse !== null) return outOfUse;
  const isOfNow = versionsOf(state, ctx, documents);
  const found = [await captureHolds(state, ctx, first), await captureHolds(state, ctx, second)];
  for (const code of ["value_not_captured", "text_unread", "texts_unreadable"] as const) {
    const items = [...new Set(documents.filter((_, i) => found[i] === code))] as Id<string>[];
    if (items.length > 0) return refuse(code, { items });
  }
  // A document's use may have been withdrawn while the other's text was read.
  const since = notInUse(state, ctx, documents);
  if (since !== null) return since;
  if (!isOfNow()) return judgeSharedRun(state, ctx, args);
  const [a, b] = ends;
  if (a === undefined || b === undefined) throw new TypeError("ties: a pair has two ends");
  const judged = judgePair(jurisdiction, space, a, b, args.reading as ReferentReading | null);
  if (!judged.ok)
    return refuse("end_not_in_space", { items: [(judged.end === "first" ? first : second).document as Id<string>] });
  const { ok: _ok, ...rest } = judged;
  const judgment = rest as PairJudgment;
  const rule = currentRule(state, "shared_identifier");
  const asserts =
    judgment.verdict === "shared" && judgment.counts && rule.enabled && first.document !== second.document;
  const pairKey = [`${first.document}=${a.recognized.normal}`, `${second.document}=${b.recognized.normal}`]
    .sort()
    .concat(space)
    .join("|");
  return transact(state.store, state.attribution(ctx), (tx) => {
    let connection: Connection | null = null;
    const at = state.readAt(...documents);
    if (asserts) {
      const held = runIn(
        tx,
        sql`SELECT * FROM ${CONNECTION} WHERE kind = 'shared_identifier' AND pair_key = ${pairKey} AND withdrawn_at IS NULL`,
      ).find(restingNow(state));
      const id =
        held === undefined
          ? writeConnection(state, tx, {
              kind: "shared_identifier",
              from: first.document,
              to: second.document,
              assertedBy: { by: "system", rule: "shared_identifier", version: rule.version },
              grade: connectionGrade("B"),
              cites: [wholeOf(first), wholeOf(second)],
              pairKey,
              recordedBy: ctx.caller,
              at,
            })
          : text(held.id);
      connection = readBack(state, ctx, tx, id);
    }
    runIn(
      tx,
      sql`INSERT INTO ${SHARED} (space, first, second, judgment, connection, author, made_at) VALUES (${space}, ${JSON.stringify(first)}, ${JSON.stringify(second)}, ${JSON.stringify(judgment)}, ${connection?.id ?? null}, ${ctx.caller}, ${at})`,
    );
    return accept({ space, first, second, judgment: judgment as AsJson<PairJudgment>, connection });
  });
}

/** Records a member's source for a declared relation: a passage of a held document that states it, as an evidenced
 *  connection between the relation's two entities, graded in its own right at C: a member's reading that a captured
 *  passage states the relation is correspondence, not an identifier matched at both ends. The same passage attached
 *  to the same relation again writes nothing and answers the source held. The relation is read through `entity`, one
 *  of its two ends. */
// canon:tehk02 — A declared relation without a source carries no grade and resolves no reference
// canon:4c74gj — A connection's grade states how it was established, and nothing else
export async function attachRun(
  state: TiesState,
  ctx: CallContext,
  args: AttachArgs,
): Answer<Connection, ArgumentsMalformed | CitationRefused | NotAMember | RelationUnknown | PassageUnknown> {
  const cited = passage(args.passage);
  if (cited === null) return refuse("arguments_malformed");
  if (!isMember(ctx)) return refuse("not_a_member");
  // Read before the relation is, so that one withdrawn while a passage is read is found withdrawn.
  const judged = state.sees(ctx, cited.document) ? await mayCite(state, ctx, [cited]) : null;
  if (judged !== null && !judged.ok) return judged;
  const relations = await call(state.ops, ctx, relationsOf, { entity: args.entity });
  const relation = relations.ok ? relations.value.find((held) => held.id === args.relation) : undefined;
  if (relation === undefined) return refuse("relation_unknown");
  if (judged === null || !state.sees(ctx, cited.document)) return refuse("passage_unknown");
  if (!judged.value.isOfNow()) return attachRun(state, ctx, args);
  const pairKey = `${relation.id}|${keyOf(cited)}`;
  return transact(state.store, state.attribution(ctx), (tx) => {
    const held = runIn(
      tx,
      sql`SELECT * FROM ${CONNECTION} WHERE kind = 'step_source' AND pair_key = ${pairKey} AND withdrawn_at IS NULL`,
    ).find(restingNow(state));
    if (held !== undefined) return accept(readBack(state, ctx, tx, text(held.id)));
    const id = writeConnection(state, tx, {
      kind: "step_source",
      from: relation.from,
      to: relation.to,
      assertedBy: { by: "member", member: ctx.caller },
      grade: connectionGrade("C"),
      cites: [cited],
      relation: relation.id,
      pairKey,
      unchecked: judged.value.bounds[0] ?? null,
      recordedBy: ctx.caller,
      at: state.readAt(cited.document),
    });
    return accept(readBack(state, ctx, tx, id));
  });
}

/** The standing sources attached to a declared relation, as the call may see them. */
export function stepSourcesFor(state: TiesState, ctx: CallContext, relation: string): readonly Connection[] {
  const memo = new Map<string, boolean>();
  return state
    .rows(
      sql`SELECT * FROM ${CONNECTION} WHERE kind = 'step_source' AND relation = ${relation} AND withdrawn_at IS NULL ORDER BY seq`,
    )
    .filter(seenBy(state, ctx, memo))
    .map((row) => connectionOf(state, ctx, row));
}

/** The relations named, or stated by a source named, each with its standing sources as the call may see them. A source
 *  opens its relation only to a call that may see it, and what the call may not see is taken out before anything is
 *  counted. */
// canon:tehk02 — A declared relation without a source carries no grade and resolves no reference
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export async function stepSourcesRun(
  state: TiesState,
  ctx: CallContext,
  args: StepSourcesArgs,
): Answer<{ readonly steps: readonly StepStated[] }, ArgumentsMalformed | EndUnknown> {
  // The list is from outside, and what it holds is judged here.
  if (args.of.length > STEPS_ASKED_MAX || args.of.some((id) => typeof id !== "string"))
    return refuse("arguments_malformed");
  const ids = new Set(args.of);
  const asked = JSON.stringify([...ids]);
  const seen = state
    .rows(
      sql`SELECT * FROM ${CONNECTION} WHERE kind = 'step_source' AND withdrawn_at IS NULL AND (relation IN (SELECT value FROM json_each(${asked})) OR relation IN (SELECT relation FROM ${CONNECTION} WHERE id IN (SELECT value FROM json_each(${asked})))) ORDER BY seq`,
    )
    .filter(seenBy(state, ctx, new Map()));
  const named = new Set(
    seen.filter((row) => ids.has(text(row.relation)) || ids.has(text(row.id))).map((row) => text(row.relation)),
  );
  const stated = [...named].map((relation) => {
    const all = seen.filter((row) => text(row.relation) === relation);
    const told = all.filter((row, at) => at < STEP_SOURCES_TOLD || ids.has(text(row.id)));
    return {
      relation: relation as RelationId,
      sources: told.map((row) => connectionOf(state, ctx, row)),
      more: told.length < all.length,
    };
  });
  const kinds = new Map<string, RelationKind>();
  for (const entity of new Set(stated.flatMap(({ sources }) => sources.map(({ from }) => from)))) {
    const relations = await call(state.ops, ctx, relationsOf, { entity });
    if (!relations.ok) return refuse("end_unknown");
    for (const { id, kind } of relations.value) kinds.set(id, kind);
  }
  return accept({ steps: stated.map((one) => ({ ...one, kind: kinds.get(one.relation) ?? null })) });
}

/** Marks as stale the inferred memberships named, by their two documents and the one their basis lies in, that a new
 *  reading no longer gives; one not held, one the call may not see whole, and one marked already are passed over. */
// canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
export async function markStaleRun(
  state: TiesState,
  ctx: CallContext,
  args: FileMembershipsArgs,
): Answer<{ readonly marked: number }, ArgumentsMalformed> {
  if (args.memberships.length > MEMBERSHIPS_MAX) return refuse("arguments_malformed");
  const given = args.memberships.map(membership);
  const named = given.filter((held) => held !== null);
  if (named.length !== given.length) return refuse("arguments_malformed");
  const memo = new Map<string, boolean>();
  const rows = named.flatMap((one) =>
    state.rows(
      sql`SELECT * FROM ${CONNECTION} WHERE kind = 'file_member' AND pair_key = ${pairKeyOf(one)} AND withdrawn_at IS NULL AND stale IS NULL`,
    ),
  );
  const ids = new Set(rows.filter(seenBy(state, ctx, memo)).map((row) => text(row.id)));
  return transact(state.store, state.attribution(ctx), (tx) => {
    for (const id of ids) runIn(tx, sql`UPDATE ${CONNECTION} SET stale = ${state.now()} WHERE id = ${id}`);
    return accept({ marked: ids.size });
  });
}

/** The key an inferred membership is held under: its two documents and the one its basis lies in. */
const pairKeyOf = (held: { readonly item: string; readonly file: string; readonly basis: CitedPassage }): string =>
  `${held.item}|${held.file}|${held.basis.document}`;

/** One membership from outside, or `null`. */
function membership(
  value: unknown,
): { readonly item: DocumentId; readonly file: DocumentId; readonly basis: CitedPassage } | null {
  if (!isObject(value) || Object.keys(value).some((key) => !["item", "file", "basis"].includes(key))) return null;
  const item = documentId(value.item);
  const file = documentId(value.file);
  const basis = passage(value.basis);
  if (item === null || file === null || basis === null || item === file) return null;
  return { item, file, basis };
}

/** Holds each membership as a connection at C from the item to the file, asserted by the system on the containment
 *  rule, labeled machine work graded as inferred and citing the passage it was inferred from. A membership recorded
 *  again (the documents read again) is derived again in place, keeping its id and its judgments, and no longer stale
 *  where it was; one inferred in a file that gave way is left as it is, and what the copy gives is held anew. With the
 *  rule turned off, it holds none. */
// canon:ypddrk — An agenda item's membership in a file derived from positional text is labeled machine work and graded as inferred
export async function recordFilesRun(
  state: TiesState,
  ctx: CallContext,
  args: FileMembershipsArgs,
): Answer<readonly Connection[], ArgumentsMalformed | CitationRefused | EndUnknown> {
  if (args.memberships.length > MEMBERSHIPS_MAX) return refuse("arguments_malformed");
  const given = args.memberships.map(membership);
  const memberships = given.filter((held) => held !== null);
  if (memberships.length !== given.length) return refuse("arguments_malformed");
  const memo = new Map<string, boolean>();
  const unseen = [
    ...new Set(
      memberships
        .flatMap((held) => [held.item, held.file, held.basis.document as DocumentId])
        .filter((document) => !state.sees(ctx, document, memo)),
    ),
  ];
  if (unseen.length > 0) return refuse("end_unknown", { items: unseen as Id<string>[] });
  if (!currentRule(state, "file_containment").enabled) return accept([]);
  const judged = await mayCite(
    state,
    ctx,
    memberships.map((held) => held.basis),
    memberships.flatMap((held) => [held.item, held.file]),
  );
  if (!judged.ok) {
    const { ok: _, code, ...why } = judged;
    return refuse(code === "passage_unknown" ? "end_unknown" : code, why);
  }
  if (!judged.value.isOfNow()) return recordFilesRun(state, ctx, args);
  // Read again, since a member may have turned the rule off while the passages were read.
  const rule = currentRule(state, "file_containment");
  if (!rule.enabled) return accept([]);
  return transact(state.store, state.attribution(ctx), (tx) => {
    const rests = restingNow(state);
    const out: Connection[] = [];
    for (const [index, held] of memberships.entries()) {
      const unchecked = judged.value.bounds[index] ?? null;
      const at = state.readAt(held.basis.document);
      const pairKey = pairKeyOf(held);
      const standing = runIn(
        tx,
        sql`SELECT * FROM ${CONNECTION} WHERE kind = 'file_member' AND pair_key = ${pairKey} AND withdrawn_at IS NULL`,
      ).find(rests);
      if (standing !== undefined) {
        runIn(
          tx,
          sql`UPDATE ${CONNECTION} SET cites = ${JSON.stringify([held.basis])}, unchecked = ${heldBound(unchecked)}, recorded_by = ${ctx.caller}, rule_version = ${rule.version}, made_at = ${at}, stale = NULL WHERE id = ${text(standing.id)}`,
        );
        out.push(readBack(state, ctx, tx, text(standing.id)));
        continue;
      }
      const id = writeConnection(state, tx, {
        kind: "file_member",
        from: held.item,
        to: held.file,
        assertedBy: { by: "system", rule: "file_containment", version: rule.version },
        grade: connectionGrade("C"),
        cites: [held.basis],
        inferred: true,
        pairKey,
        unchecked,
        recordedBy: ctx.caller,
        at,
      });
      out.push(readBack(state, ctx, tx, id));
    }
    return accept(out);
  });
}

/** Records a member's judgment of an inferred membership; the latest stands, and the grade does not change. */
// canon:ypddrk — An agenda item's membership in a file derived from positional text is labeled machine work and graded as inferred
export async function judgeFileRun(
  state: TiesState,
  ctx: CallContext,
  args: JudgeFileArgs,
): Answer<MembershipJudgment, ArgumentsMalformed | NotAMember | ConnectionUnknown | VerdictUnknown | TextMalformed> {
  if (!isMember(ctx)) return refuse("not_a_member");
  const held = standingConnection(state, ctx, args.connection, ["file_member"]);
  if (held === null) return refuse("connection_unknown");
  if (args.verdict !== "confirmed" && args.verdict !== "rejected") return refuse("verdict_unknown");
  const verdict = args.verdict;
  const reason = memberReason(args.reason);
  if (reason === null) return refuse("text_malformed", textTold("reason", args.reason));
  return transact(state.store, state.attribution(ctx), (tx) => {
    const [count] = runIn(tx, sql`SELECT count(*) AS n FROM ${FILE_JUDGMENT} WHERE connection = ${held.id}`);
    const at = state.now();
    must(
      append(tx, FILE_JUDGMENT, {
        connection: held.id,
        n: Number(count?.n ?? 0) + 1,
        verdict,
        author: ctx.caller,
        made_at: at,
        reason,
      }),
      "a membership's judgment",
    );
    return accept({ verdict, by: ctx.caller, at, reason });
  });
}
