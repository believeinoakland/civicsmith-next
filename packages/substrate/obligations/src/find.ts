// What obligations answer to a search: each obligation the call may see, by its current version, with the words it shows,
// the entities it names, the passages it rests on, its adopting member's testimony and the days it stands; and which
// obligations cite a passage in their own right.
import { canonicalExtent, type Extent, extentCovers, readExtent } from "@civicsmith/found-passages";
import type {
  FindDeclaration,
  FindField,
  FindPart,
  CitedPassage as FoundPassage,
  RecordedAt,
  RecordedAtAnswer,
  RecordedAtAsk,
} from "@civicsmith/kernel-dimension";
import type { Id, JsonValue, ObjectTypeName, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { clauseAt } from "@civicsmith/substrate-contracts";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import { normOf, portionOf } from "@civicsmith/substrate-norms";
import type { ObligationFields } from "../contract.ts";
import { passageKey } from "./citations.ts";
import { MODALITIES, SOURCE_KINDS } from "./declare.ts";
import { entitiesNamed, passagesCited } from "./fields.ts";
import { fieldsOf, type Held, heldIds, seenHeld } from "./held.ts";
import { groundsOf, standingOf } from "./neighbours.ts";
import { dayOf } from "./occurrences.ts";
import { accept } from "./outcome.ts";
import { type FieldValue, type Found, type Holds, LOOK_MAX, type Records, searchCount, searchPage } from "./search.ts";
import { text, textOrNull } from "./shapes.ts";
import type { ObligationsState } from "./state.ts";
import { OBLIGATION, VERSION } from "./tables.ts";

/** The record type an obligation is searched and cited as. */
export const OBLIGATION_TYPE = "obligation" as ObjectTypeName;

const field = (name: string, holds: FindField["holds"], values?: readonly string[]): FindField =>
  values === undefined ? { name, holds, sortable: true } : { name, holds, values, sortable: true };

/** What may be asked of an obligation: what it is, what it rests on, what starts it and how it falls due; who owes it,
 *  to whom, and who enforces it; the act; and the days it was adopted and withdrawn. */
const FIELDS: readonly FindField[] = Object.freeze([
  field("modality", "closed", MODALITIES),
  field("source", "closed", SOURCE_KINDS),
  field("trigger", "closed", ["event", "recurrence", "date", "source"]),
  field("basis", "closed", ["rule", "commitment", "window", "dependency"]),
  field("obligor", "id"),
  field("obligee", "id"),
  field("enforcer", "id"),
  field("act", "text"),
  field("adopted", "date"),
  field("withdrawn", "date"),
]);

/** The passages an obligation rests on: its own; its source's, a norm's portion or text and a contract's clause, as the
 *  call may see them; and the document its matter names, whole. */
function restsOn(state: ObligationsState, ctx: CallContext, fields: ObligationFields): readonly FoundPassage[] {
  const out: CitedPassage[] = [...passagesCited(fields)];
  const s = fields.source;
  if (s.kind === "norm" || s.kind === "court") {
    const portion = s.path === null ? null : portionOf(state.norms, ctx, s.norm, s.path);
    const norm = normOf(state.norms, ctx, s.norm);
    if (portion?.ok) out.push(portion.value.passage);
    else if (norm.ok && norm.value.held.state === "text") out.push(...norm.value.held.text);
  }
  if (s.kind === "clause") {
    const clause = clauseAt(state.contracts, ctx, s.clause);
    if (clause.ok) out.push(clause.value.clause.passage);
  }
  if (fields.matter !== null && "document" in fields.matter) out.push(whole(fields.matter.document));
  return [...new Map(out.map((one) => [passageKey(one), one])).values()] as unknown as readonly FoundPassage[];
}

/** A document cited whole. */
// canon:twyb3n — A citation that names no part means the whole document; an extent is never empty
const whole = (document: string): CitedPassage =>
  ({ document, extent: { kind: "document", ref: "the whole document" } }) as unknown as CitedPassage;

/** Whether an obligation stands on one of the inclusive local days: from the day it was adopted to the day it was
 *  withdrawn; one that stands today may be withdrawn before a day still to come, so then it is undetermined. */
function standsWithin(state: ObligationsState, held: Held, from: string, to: string): Holds {
  if (dayOf(state, text(held.row.adopted_at)) > to) return false;
  const withdrawn = textOrNull(held.row.withdrawn_at);
  if (withdrawn !== null) return dayOf(state, withdrawn) >= from;
  return from <= dayOf(state, state.now()) ? true : null;
}

/** An obligation as a search reads it, or `null` where the call may not see all it rests on. */
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
// canon:p80hn5 — A fact from a public document follows that document's visibility
function foundOf(state: ObligationsState, ctx: CallContext, id: string): Found | null {
  const held = seenHeld(state, ctx, id);
  if (held === null) return null;
  const fields = fieldsOf(held);
  const s = fields.source;
  const words: readonly (readonly [string, string])[] = [
    ["act", fields.performance.act],
    ["clause", text(held.row.clause)],
    ...(s.kind === "practice" ? [["statement", s.statement] as const] : []),
    ...(s.kind === "dependency" ? [["why", s.why] as const] : []),
    ...fields.exceptions.map((one) => ["exception", one.words] as const),
  ];
  const values: Readonly<Record<string, FieldValue>> = {
    modality: fields.modality,
    source: s.kind,
    trigger: fields.trigger.kind,
    basis: fields.due.basis,
    obligor: fields.obligor,
    obligee: fields.obligee,
    enforcer: fields.enforcer,
    act: fields.performance.act,
    adopted: text(held.row.adopted_at),
    withdrawn: textOrNull(held.row.withdrawn_at),
  };
  // A part no value is held for is not shown: a `null` part would read as undetermined.
  const shown: FindPart[] = Object.entries(values).flatMap(([part, value]) =>
    part === "act" || value === null || value === undefined ? [] : [{ part, value }],
  );
  const matter = fields.matter !== null && "proceeding" in fields.matter ? [fields.matter.proceeding] : [];
  return {
    item: {
      record: id as Id<string>,
      type: OBLIGATION_TYPE,
      shown: [...words.map(([part, value]) => ({ part, value })), ...shown],
      concerns: [...new Set([...entitiesNamed(fields), ...matter])] as Id<string>[],
      cites: restsOn(state, ctx, fields),
      grounds: groundsOf(held),
      valid: standingOf(held),
    },
    fields: values,
    texts: words.map(([, value]) => value),
    within: (from, to) => standsWithin(state, held, from, to),
  };
}

const records = (state: ObligationsState, ctx: CallContext): Records => ({
  ids: (after) => heldIds(state, after),
  read: (id) => foundOf(state, ctx, id),
});

/** The obligations whose current version cites one of the passages or a part of one in its own right, each with the
 *  member whose version first cited it, in the order of their ids. */
function recordedAt(
  state: ObligationsState,
  ctx: CallContext,
  ask: RecordedAtAsk,
): Outcome<RecordedAtAnswer, ForeignCode> {
  const items: RecordedAt[] = [];
  let looked = 0;
  // Only the versions whose fields name the document are read, so what is asked of one document costs no sight of others.
  for (const row of state.rows(
    sql`SELECT o.id AS id FROM ${OBLIGATION} o JOIN ${VERSION} v ON v.obligation = o.id AND v.version = o.version WHERE instr(v.fields, ${JSON.stringify(ask.document)}) > 0 ORDER BY o.id`,
  )) {
    const held = seenHeld(state, ctx, row.id);
    if (held === null) continue;
    if (looked === LOOK_MAX) return accept({ items, bounded: true });
    looked++;
    const at = new Map<string, { readonly extent: Extent; readonly key: string }>();
    for (const cited of passagesCited(fieldsOf(held))) {
      const read = (cited.document as string) === ask.document ? readExtent(cited.extent) : null;
      if (read?.ok && ask.extents.some((extent) => extentCovers(extent, read.extent)))
        at.set(canonicalExtent(read.extent), { extent: read.extent, key: passageKey(cited) });
    }
    for (const { extent, key } of at.values()) {
      if (items.length === ask.limit) return accept({ items, bounded: true });
      const first = held.versions.find((one) => passagesCited(one.fields).some((cited) => passageKey(cited) === key));
      items.push({
        record: text(held.row.id) as Id<string>,
        type: OBLIGATION_TYPE,
        extent: extent as unknown as JsonValue,
        recordedBy: (first ?? held.versions[0])?.by as RecordedAt["recordedBy"],
      });
    }
  }
  return accept({ items, bounded: false });
}

/** What obligations declare of themselves to a search. */
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
export const findDeclaration = (state: ObligationsState): FindDeclaration => ({
  fields: FIELDS,
  find: (ctx, ask) => searchPage(records(state.serve(), ctx), ask, FIELDS, state.zone()),
  count: (ctx, ask) => searchCount(records(state.serve(), ctx), ask, FIELDS, state.zone()),
  recordedAt: (ctx, ask) => recordedAt(state.serve(), ctx, ask),
});
