// Hypotheses as a search looks at them, under the call's own sight, and the one relationship a walk follows from them: a
// hunch that joins two things, while it is held, and only in the question that holds it.
import { type Holding, instantHeld, keysHeld } from "@civicsmith/found-query";
import {
  type CountAsk,
  type DimensionDeclaration,
  type FindField,
  type FindRecord,
  findField,
  findParts,
  type NeighboursAsk,
  type NeighboursPage,
  type Relationship,
  type RelationshipId,
  searchOver,
} from "@civicsmith/kernel-dimension";
import { type Id, type JsonValue, type Outcome, parseObjectTypeName } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import { type Content, contentNamed } from "@civicsmith/slice-content";
import type * as C from "../contract.ts";
import { mattersOf, shownOf } from "./hypotheses.ts";
import { PACKAGE_NAME } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import { readAfter, sealed } from "./positions.ts";
import { Eyes } from "./sight.ts";
import type { UnderstandingState } from "./state.ts";
import { HYPOTHESIS, NAMED } from "./tables.ts";
import { plain } from "./values.ts";

const TYPE = must(parseObjectTypeName("hypothesis"), "the type a hypothesis is answered as");
export const HUNCH = { name: "supposed", graded: false, hubBound: 1000, class: "hunch" } as const;

// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
export const HYPOTHESIS_FIND_FIELDS: readonly FindField[] = Object.freeze([
  findField("kind", "closed", { values: ["cause", "identity", "relation", "flow", "other"] }),
  findField("state", "closed", { values: ["held", "withdrawn"] }),
  findField("held_by", "id"),
  findField("held", "date"),
  findField("question", "id"),
]);
/** The most hypotheses one look goes through. */
const LOOK_MAX = 1000;

/** What a matter is of, as a walk and a search name it: a passage stands for its document. */
const nodeOf = (matter: C.Matter): Id<string> => ("record" in matter ? matter.record : matter.piece.document);

function searched(state: UnderstandingState, ctx: CallContext, eyes: Eyes, row: Row): FindRecord {
  const one = shownOf(eyes, row);
  const matters = mattersOf({ joins: one.joins, about: one.about });
  const concerns = [...new Set(matters.map(nodeOf).filter((id) => id.startsWith("ENT-")))];
  const id = one.hypothesis as string as Id<string>;
  const fields: Readonly<Record<string, () => Holding | null>> = {
    kind: () => keysHeld(one.kind),
    state: () => keysHeld(one.state),
    held_by: () => keysHeld(one.by),
    held: () => instantHeld(one.at),
    question: () => keysHeld(one.question),
  };
  const cites = () => {
    const pieces = matters.flatMap((matter) => ("piece" in matter ? [matter.piece] : []));
    return contentNamed(state.given.contents, ctx, pieces)
      .filter((content): content is Content => content !== null)
      .map((content) => ({ document: content.document, extent: plain<JsonValue>(content.place) }));
  };
  const day = one.at.slice(0, 10);
  return {
    place: { at: String(row.n), id },
    type: TYPE,
    concerns: () => concerns,
    cites,
    texts: () => (one.statement.words === null ? [] : [one.statement.words]),
    field: (name) => fields[name]?.() ?? null,
    during: (on) => day >= on.from && day <= on.to,
    item: () => ({
      record: id,
      type: TYPE,
      // canon:45sfcp — A hunch is visible as a hunch on every surface from the moment it is made
      shown: findParts({
        is: one.is,
        statement: one.statement.words,
        kind: one.kind,
        state: one.state,
        held_by: one.by,
        held: one.at,
        question: one.question,
      }),
      concerns,
      cites: cites(),
      grounds: { basis: { cites: [] }, grade: null },
      valid: null,
    }),
  };
}
/** The hypotheses the call may see, the newest first, after a place: those that name something asked, where any is. */
function* records(state: UnderstandingState, ctx: CallContext, ask: CountAsk, before: number): Generator<FindRecord> {
  const eyes = new Eyes(state, ctx);
  const [entities, documents] = [JSON.stringify(ask.entities ?? []), JSON.stringify(ask.documents ?? [])];
  const rows = state.rows(
    sql`SELECT * FROM ${HYPOTHESIS} h WHERE h.n < ${before} AND (${ask.entities === null ? 1 : 0} = 1 OR EXISTS (SELECT 1 FROM ${NAMED} e WHERE e.holder = h.hypothesis AND e.named IN (SELECT value FROM json_each(${entities})))) AND (${ask.documents === null ? 1 : 0} = 1 OR EXISTS (SELECT 1 FROM ${NAMED} d WHERE d.holder = h.hypothesis AND d.named IN (SELECT value FROM json_each(${documents})))) ORDER BY h.n DESC`,
  );
  for (const row of rows) if (eyes.standsSeen(row, String(row.hypothesis))) yield searched(state, ctx, eyes, row);
}

// canon:3ms3r3 — While open, a hunch links the evidence it joins
// canon:em9qzk — A declared hop is presented at D, a hunch hop is ungraded and walked only in its inquiry, and a path through either is a lead
function neighboursOf(
  state: UnderstandingState,
  ctx: CallContext,
  ask: NeighboursAsk,
): Outcome<NeighboursPage, ForeignCode> {
  const none: NeighboursPage = { items: [], next: null, hub: null };
  const { inquiry = null, node, kinds } = ask;
  const kind = state.hunch;
  if (inquiry === null || kind === null || (kinds !== null && !kinds.includes(kind))) return accept(none);
  const list = ["neighbours", inquiry, node];
  const from = readAfter<number>(state, list, ask.after);
  if (!from.ok) return refuse("position_malformed" as ForeignCode);
  const eyes = new Eyes(state, ctx);
  const question = eyes.question(inquiry);
  if (question === null) return accept(none);
  const joined = state
    .rows(
      sql`SELECT * FROM ${HYPOTHESIS} WHERE question = ${question.id} AND state = 'held' AND joins IS NOT NULL AND n > ${from.value ?? 0} ORDER BY n`,
    )
    .flatMap((row): readonly { readonly n: number; readonly item: Relationship }[] => {
      const { joins, hypothesis } = shownOf(eyes, row);
      if (joins === null || !eyes.standsSeen(row, hypothesis)) return [];
      const [a, b] = [nodeOf(joins.from), nodeOf(joins.to)];
      if (a === b || (a !== node && b !== node)) return [];
      const item: Relationship = {
        id: `${question.id}/${hypothesis}` as RelationshipId,
        from: a,
        to: b,
        kind,
        owner: PACKAGE_NAME,
        valid: { valid: { from: null, to: null } },
        grounds: { basis: { cites: [] }, grade: null },
        undeterminedAt: false,
        timeless: true,
        inquiry: question.id,
      };
      return [{ n: Number(row.n), item }];
    });
  const page = joined.slice(0, ask.limit);
  const last = page.at(-1);
  const next = last === undefined || page.length === joined.length ? null : sealed(state, list, last.n);
  return accept({ items: page.map(({ item }) => item), next: next as NeighboursPage["next"], hub: null });
}

export const declarationOf = (state: UnderstandingState): DimensionDeclaration => ({
  recordTypes: [TYPE],
  relationshipKinds: [HUNCH],
  neighbours: (ctx, ask) => neighboursOf(state, ctx, ask),
  find: {
    ...searchOver(
      HYPOTHESIS_FIND_FIELDS,
      () => ({ zone: state.given.zone(), most: LOOK_MAX, places: /^\d{1,16}$/ }),
      (ctx, ask) => (after) => records(state, ctx, ask, after === null ? Number.MAX_SAFE_INTEGER : Number(after.at)),
    ),
    recordedAt: null,
  },
});
