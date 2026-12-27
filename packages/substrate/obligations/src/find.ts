// What obligations answer to a search: each obligation the call may see, by its current version, with the words it shows,
// the entities it names, the passages it rests on, its adopting member's testimony and the days it stands; and which
// obligations cite a passage in their own right.
import { setBy } from "@civicsmith/found-civil-time";
import { type Holding, instantHeld, keysHeld, type Stands } from "@civicsmith/found-query";
import {
  type FindDeclaration,
  type FindField,
  type FindPart,
  type FindRecord,
  type FindSource,
  type CitedPassage as FoundPassage,
  findField,
  type RecordedAt,
  type RecordedAtAnswer,
  type RecordedAtAsk,
  recordedWithin,
  searchOver,
} from "@civicsmith/kernel-dimension";
import type { Id, JsonValue, ObjectTypeName, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { clauseAt } from "@civicsmith/substrate-contracts";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import { normOf, portionOf } from "@civicsmith/substrate-norms";
import { MODALITIES, namedIn, SOURCE_KINDS } from "@civicsmith/substrate-obligation-forms";
import { passageKey } from "./citations.ts";
import { fieldsOf, goneNow, type Held, heldIds, seenHeld } from "./held.ts";
import { groundsOf, standingOf } from "./neighbours.ts";
import { dayOf } from "./occurrences.ts";
import { accept } from "./outcome.ts";
import { text, textOrNull, whole } from "./shapes.ts";
import type { ObligationsState } from "./state.ts";
import { OBLIGATION, VERSION } from "./tables.ts";

/** The record type an obligation is searched and cited as. */
export const OBLIGATION_TYPE = "obligation" as ObjectTypeName;

/** The most obligations the call may see that one look goes through. */
// canon:13fwm1 — The tally is bounded and publishes its bound
const LOOK_MAX = 1000;

/** What may be asked of an obligation: what it is, what it rests on, what starts it, how it falls due and whose the
 *  date is where one is stated; who owes it, to whom, and who enforces it; the act; and the days it was adopted and
 *  withdrawn. */
const FIELDS: readonly FindField[] = Object.freeze([
  findField("modality", "closed", { values: MODALITIES }),
  findField("source", "closed", { values: SOURCE_KINDS }),
  findField("trigger", "closed", { values: ["event", "recurrence", "date", "source"] }),
  findField("basis", "closed", { values: ["rule", "commitment", "window", "dependency"] }),
  findField("stated_by", "closed", { values: ["law", "report", "contract", "body", "team"] }),
  findField("obligor", "id"),
  findField("obligee", "id"),
  findField("enforcer", "id"),
  findField("act", "text"),
  findField("adopted", "date"),
  findField("withdrawn", "date"),
]);

/** The passages an obligation rests on: its own; its source's, a norm's portion or text and a contract's clause, as the
 *  call may see them; and the document its matter names, whole. None of its own that went with a text it was adopted from. */
function restsOn(state: ObligationsState, ctx: CallContext, held: Held): readonly FoundPassage[] {
  const fields = fieldsOf(held);
  const own = [...namedIn(fields).passages];
  if (fields.matter !== null && "document" in fields.matter) own.push(whole(fields.matter.document));
  const gone = goneNow(held);
  const out: CitedPassage[] = own.filter(({ document }) => !gone.has(document));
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
  return [...new Map(out.map((one) => [passageKey(one), one])).values()] as unknown as readonly FoundPassage[];
}

/** Whether an obligation stands on one of the inclusive local days: from the day it was adopted to the day it was
 *  withdrawn; one that stands today may be withdrawn before a day still to come, so then it is undetermined. */
function standsWithin(state: ObligationsState, held: Held, from: string, to: string): Stands {
  if (dayOf(state, text(held.row.adopted_at)) > to) return false;
  const withdrawn = textOrNull(held.row.withdrawn_at);
  if (withdrawn !== null) return dayOf(state, withdrawn) >= from;
  return from <= dayOf(state, state.now()) ? true : "undetermined";
}

/** An obligation as a search reads it, or `null` where the call may not see all it rests on. */
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
// canon:p80hn5 — A fact from a public document follows that document's visibility
function foundOf(state: ObligationsState, ctx: CallContext, id: string): FindRecord | null {
  const held = seenHeld(state, ctx, id);
  if (held === null) return null;
  const fields = fieldsOf(held);
  const set = setBy(fields.due);
  const s = fields.source;
  const words: readonly (readonly [string, string])[] = [
    ["act", fields.performance.act],
    ["clause", text(held.row.clause)],
    ...(s.kind === "practice" ? [["statement", s.statement] as const] : []),
    ...(s.kind === "dependency" ? [["why", s.why] as const] : []),
    ...fields.exceptions.map((one) => ["exception", one.words] as const),
  ];
  const values: Readonly<Record<string, string | null>> = {
    modality: fields.modality,
    source: s.kind,
    trigger: fields.trigger.kind,
    basis: set.basisKind,
    stated_by: "statedBy" in set ? set.statedBy : null,
    obligor: fields.obligor,
    obligee: fields.obligee,
    enforcer: fields.enforcer,
    act: fields.performance.act,
    adopted: text(held.row.adopted_at),
    withdrawn: textOrNull(held.row.withdrawn_at),
  };
  // A part no value is held for is not shown: a `null` part would read as undetermined.
  const shown: FindPart[] = Object.entries(values).flatMap(([part, value]) =>
    part === "act" || value === null ? [] : [{ part, value }],
  );
  const matter = fields.matter !== null && "proceeding" in fields.matter ? [fields.matter.proceeding] : [];
  const concerns = [...new Set([...namedIn(fields).entities, ...matter])] as Id<string>[];
  const cites = restsOn(state, ctx, held);
  return {
    place: { at: "", id },
    type: OBLIGATION_TYPE,
    concerns: () => concerns,
    cites: () => cites,
    texts: () => words.map(([, value]) => value),
    field: (name) => holdingOf(name, values[name] ?? null),
    during: (on) => standsWithin(state, held, on.from, on.to),
    item: () => ({
      record: id as Id<string>,
      type: OBLIGATION_TYPE,
      shown: [...words.map(([part, value]) => ({ part, value })), ...shown],
      concerns,
      cites,
      grounds: groundsOf(held),
      valid: standingOf(held),
    }),
  };
}

function holdingOf(name: string, value: string | null): Holding | null {
  if (value === null) return null;
  if (name === "act") return { holds: "text", texts: [value] };
  return name === "adopted" || name === "withdrawn" ? instantHeld(value) : keysHeld(value);
}

/** The obligations the call may see, in the order of their ids. */
const records = (state: ObligationsState, ctx: CallContext): FindSource =>
  function* (after) {
    for (const id of heldIds(state, after?.id ?? null)) {
      const found = foundOf(state, ctx, id);
      if (found !== null) yield found;
    }
  };

/** The obligations whose current version cites one of the passages or a part of one in its own right, each with the
 *  member whose version first cited it, in the order of their ids. The look's bound is on the obligations gone through,
 *  not on their citations, so it is kept here and none is given to `recordedWithin`. */
// canon:13fwm1 — The tally is bounded and publishes its bound
function recordedAt(
  state: ObligationsState,
  ctx: CallContext,
  ask: RecordedAtAsk,
): Outcome<RecordedAtAnswer, ForeignCode> {
  let cut = false;
  function* cited(): Iterable<RecordedAt> {
    let looked = 0;
    // Only the versions whose fields name the document are read, so what is asked of one document costs no sight of
    // others.
    for (const row of state.rows(
      sql`SELECT o.id AS id FROM ${OBLIGATION} o JOIN ${VERSION} v ON v.obligation = o.id AND v.version = o.version WHERE instr(v.fields, ${JSON.stringify(ask.document)}) > 0 ORDER BY o.id`,
    )) {
      const held = seenHeld(state, ctx, row.id);
      if (held === null) continue;
      if (looked === LOOK_MAX) {
        cut = true;
        return;
      }
      looked++;
      // What it cited there went with a text it was adopted from, and no place is told of it any more.
      if (goneNow(held).has(ask.document)) continue;
      for (const passage of namedIn(fieldsOf(held)).passages) {
        if ((passage.document as string) !== ask.document) continue;
        const key = passageKey(passage);
        const first = held.versions.find((one) =>
          namedIn(one.fields).passages.some((other) => passageKey(other) === key),
        );
        yield {
          record: text(held.row.id) as Id<string>,
          type: OBLIGATION_TYPE,
          extent: passage.extent as unknown as JsonValue,
          recordedBy: (first ?? held.versions[0])?.by as RecordedAt["recordedBy"],
        };
      }
    }
  }
  const { items, bounded } = recordedWithin(cited(), ask, Number.POSITIVE_INFINITY);
  return accept({ items, bounded: bounded || cut });
}

/** What obligations declare of themselves to a search. */
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
export const findDeclaration = (state: ObligationsState): FindDeclaration => ({
  ...searchOver(
    FIELDS,
    () => ({ zone: state.zone(), most: LOOK_MAX, places: /^$/ }),
    (ctx) => records(state.serve(), ctx),
  ),
  recordedAt: (ctx, ask) => recordedAt(state.serve(), ctx, ask),
});
