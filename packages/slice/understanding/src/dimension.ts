// What a hypothesis is to a walk and to a search: a hunch that joins two things in its question, with no grade; and a row
// that says it is a hypothesis. Both read under the call's own sight, and tell nothing of what they passed over.
import { instantHeld, keysHeld } from "@civicsmith/found-query";
import {
  type DimensionDeclaration,
  type FindField,
  type FindRecord,
  findField,
  findParts,
  type NeighboursCursor,
  type NeighboursRead,
  type Relationship,
  type RelationshipId,
  searchOver,
} from "@civicsmith/kernel-dimension";
import { type Id, parseObjectTypeName } from "@civicsmith/kernel-grammar";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { contentNamed } from "@civicsmith/slice-content";
import type * as C from "../contract.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { type Held, heldAfter, hypothesisFor, shown, standsNow, stateOf } from "./hypotheses.ts";
import { entitiesIn, Look, type NamedAs } from "./named.ts";
import type { State } from "./state.ts";
import { ACT, HYPOTHESIS, NAMED } from "./tables.ts";
import { accept, KINDS, limitOf, must, refuse, sealed, unsealed } from "./values.ts";

const HYPOTHESIS_TYPE = must(parseObjectTypeName("hypothesis"), "the record type of a hypothesis");
/** How many hunches may meet at one thing in one question before a walk is told their number instead of each. */
const HUB_BOUND = 100;
/** The most hypotheses one look of a search goes through. */
const LOOK_MOST = 2000;

// ---- a walk ----

/** The two ends a hypothesis that stands joins, a passage standing for its document; `null` where it joins none. */
function endsOf(held: Held): { readonly from: Id<string>; readonly to: Id<string> } | null {
  if (stateOf(held) === "withdrawn") return null;
  const end = (as: NamedAs["role"]) => standsNow(held).named.find(({ role }) => role === as)?.record;
  const from = end("from") as Id<string> | undefined;
  const to = end("to") as Id<string> | undefined;
  return from === undefined || to === undefined || from === to ? null : { from, to };
}

// canon:3ms3r3 — While open, a hunch links the evidence it joins
// canon:em9qzk — A declared hop is presented at D, a hunch hop is ungraded and walked only in its inquiry, and a path through either is a lead
const neighbours =
  (state: State): NeighboursRead =>
  (ctx, ask) => {
    const { after, at, inquiry = null, kinds, limit, node } = ask;
    const nothing = { items: [], next: null, hub: null };
    const kind = state.hunch;
    if (inquiry === null || kind === null || (kinds !== null && !kinds.includes(kind))) return accept(nothing);
    const list = `neighbours/${inquiry}/${node}`;
    const place = state.placeAfter(list, after);
    if (!place.ok) return refuse(place.code as string as ForeignCode);
    const look = new Look(state, ctx);
    const found = state
      .rows(
        sql`SELECT DISTINCT h.n, h.hypothesis FROM ${HYPOTHESIS} h JOIN ${ACT} a ON a.hypothesis = h.hypothesis JOIN ${NAMED} m ON m.owner = a.act WHERE h.question = ${inquiry} AND m.record = ${node} AND m.role IN ('from', 'to') ORDER BY h.n`,
      )
      .flatMap((row) => {
        const held = hypothesisFor(look, row.hypothesis);
        const ends = held === null ? null : endsOf(held);
        return held !== null && ends !== null && (ends.from === node || ends.to === node) ? [{ held, ends }] : [];
      });
    if (found.length > HUB_BOUND) return accept({ ...nothing, hub: { setSize: found.length } });
    const left = found.filter(({ held }) => held.n > Number(place.value ?? 0));
    const page = left.slice(0, limitOf(limit, HUB_BOUND));
    const last = page.at(-1);
    return accept({
      items: page.map(
        ({ held, ends }): Relationship => ({
          id: held.id as string as RelationshipId,
          ...ends,
          kind,
          owner: PACKAGE_NAME,
          // Nobody says when what is supposed held, so at any moment asked it is undetermined.
          valid: { valid: { from: null, to: null } },
          grounds: { basis: { cites: [] }, grade: null },
          undeterminedAt: at !== null,
          inquiry,
        }),
      ),
      next:
        left.length > page.length && last !== undefined
          ? (state.positionAt(list, last.held.n) as NeighboursCursor)
          : null,
      hub: null,
    });
  };

// ---- a search ----

// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
export const HYPOTHESIS_FIND_FIELDS: readonly FindField[] = Object.freeze([
  findField("kind", "closed", { values: KINDS }),
  findField("state", "closed", { values: ["held", "withdrawn"] }),
  findField("held_by", "id"),
  findField("held", "date"),
  findField("question", "id"),
]);

const PLACES = "a search's places";
const PLACE = /^[0-9a-f]+$/;
/** The team's zone, in which the days a search asks are read. */
const zoneOf = (state: State): string | null => {
  const zone = state.given.jurisdiction().view.time_zone as { readonly value?: unknown } | null | undefined;
  return typeof zone?.value === "string" ? zone.value : null;
};
function* found(look: Look, after: string | null): Generator<FindRecord> {
  const { state } = look;
  const secret = state.secret();
  const from = after === null ? 0 : Number(unsealed(secret, PLACES, after) ?? 0);
  for (const held of heldAfter(look, null, from)) {
    let read: C.Hypothesis | null = null;
    const one = () => (read ??= shown(look, held));
    const { named } = standsNow(held);
    yield {
      place: { at: sealed(secret, PLACES, String(held.n)), id: held.id },
      type: HYPOTHESIS_TYPE,
      concerns: () => entitiesIn(named),
      cites: () =>
        named.filter(({ held: as }) => as === "bundle" || as === "piece").map(({ record }) => ({ document: record })),
      texts: () => {
        const { words } = one().statement;
        return words === null ? [] : [words];
      },
      field: (name) => {
        const { at, by, kind, question, state: stands } = one();
        if (name === "held") return instantHeld(at);
        const keys: Readonly<Record<string, string>> = { kind, state: stands, held_by: by, question };
        return keysHeld(keys[name]);
      },
      // It says of no day that anything held on it.
      during: () => false,
      item: () => itemOf(look, held, one()),
    };
  }
}
// canon:45sfcp — A hunch is visible as a hunch on every surface from the moment it is made
function itemOf(look: Look, held: Held, read: C.Hypothesis): ReturnType<FindRecord["item"]> {
  const { named } = standsNow(held);
  const pieces = named.flatMap((one) => (one.held === "piece" ? [one] : []));
  const asked = pieces.map(({ record, address }) => ({ document: record, address }));
  const contents =
    asked.length === 0
      ? []
      : contentNamed(look.state.given.contents, look.ctx, asked as unknown as Parameters<typeof contentNamed>[2]);
  return {
    record: held.id,
    type: HYPOTHESIS_TYPE,
    shown: findParts({
      is: read.is,
      kind: read.kind,
      state: read.state,
      held_by: read.by,
      held: read.at,
      question: read.question,
      statement: read.statement.words ?? undefined,
    }),
    concerns: entitiesIn(named) as readonly string[] as readonly Id<string>[],
    cites: contents.flatMap((one) =>
      one === null ? [] : [{ document: one.document, extent: JSON.parse(JSON.stringify(one.place)) }],
    ),
    grounds: { basis: { cites: [] }, grade: null },
    valid: null,
  };
}

export const dimensionOf = (state: State): DimensionDeclaration => ({
  recordTypes: [HYPOTHESIS_TYPE],
  relationshipKinds: [{ name: "supposed", graded: false, hubBound: HUB_BOUND, class: "hunch" }],
  neighbours: neighbours(state),
  // A hypothesis is a member's own, and stays with what it names as that stood when it went (`Look.sees`).
  // canon:tnxf4b — The removal of cited material is never silent
  removed: () => [],
  find: {
    ...searchOver(
      HYPOTHESIS_FIND_FIELDS,
      () => ({ zone: zoneOf(state), most: LOOK_MOST, places: PLACE }),
      (ctx) => (after) => found(new Look(state, ctx), after?.at ?? null),
    ),
    recordedAt: null,
  },
});
