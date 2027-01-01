// Everything held that a call may see, with no words: documents, items of the team's and subjects in one order.

import type { ArgumentsMalformed } from "@civicsmith/kernel-authority";
import type { Id, Instant, JsonValue, ObjectTypeName, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { StateName } from "@civicsmith/kernel-record";
import type { Entity } from "@civicsmith/substrate-entities";
import type {
  FindPosition,
  KindUnknown,
  Listed,
  ListedBy,
  Marks,
  Only,
  PositionMalformed,
  Within,
  WithinRefused,
  WithinTold,
} from "../contract.ts";
import { namesFit } from "./asking.ts";
import { Call } from "./call.ts";
import { type Fragment, fragment, type Gate, joinedBy } from "./gate.ts";
import { type At, inOrder, keyset } from "./ordering.ts";
import { accept, refuse } from "./outcome.ts";
import { type Made, opened, sealed } from "./positions.ts";
import { type DocumentHeld, documentFrom, type ItemHeld, isDocumentId, itemFrom, orderOf } from "./reading.ts";
import { awaitsReview, type Scope, scopeOf } from "./scope.ts";
import { mostFor } from "./search.ts";
import type { FindState } from "./state.ts";
import { statesTogether } from "./states.ts";
import { entitiesAfter } from "./subjects-lane.ts";
import { DOCUMENT, ITEM } from "./tables.ts";
import { EXCERPT_MAX, headOf, limitOf, plain, written } from "./values.ts";

type Browse = {
  readonly kinds: readonly string[] | null;
  readonly within: Within;
  readonly only: Only | null;
  readonly order: { readonly by: ListedBy; readonly descending: boolean } | null;
  readonly after: string | null;
  readonly limit: number;
};
type Browsed = {
  readonly items: readonly Listed[];
  readonly next: FindPosition | null;
  readonly limit: number;
  readonly total: number;
  readonly awaitingReview: number;
  readonly leftOut: readonly Listed["kind"][];
  readonly within: WithinTold;
  readonly unread: boolean;
  readonly at: Instant;
};

/** A thing as it is listed, with what it is ordered by where that is its name. */
type Entry = Omit<Listed, "marks" | "data"> & { readonly nameOrder: string | null };

const isNameless = (name: string | null): boolean => name === null || name.trim() === "";
/** The first words of an item's text, for one with no title. */
function beginning({ title, parts }: ItemHeld): Pick<Listed, "begins"> {
  const first = isNameless(title) ? parts.find(({ text }) => text.trim() !== "") : undefined;
  return first === undefined
    ? {}
    : { begins: { text: headOf(first.text.trim(), EXCERPT_MAX), machineWritten: first.machineWritten } };
}

const ofDocument = ({ document, name, address, state, changed, setAside }: DocumentHeld): Entry => ({
  kind: "document",
  id: document,
  name,
  state: state as unknown as StateName,
  changed,
  awaitsReview: awaitsReview(state, setAside),
  ...(isNameless(name) && address !== null ? { address } : {}),
  nameOrder: orderOf(name),
});
const ofItem = (held: ItemHeld): Entry => ({
  kind: held.type,
  id: held.item,
  name: held.title,
  state: held.state,
  changed: held.changed,
  awaitsReview: held.awaits,
  ...beginning(held),
  nameOrder: orderOf(held.title),
});
const ofSubject = ({ id, label, registered }: Entity): Entry => ({
  kind: "subject",
  id,
  name: label,
  state: null,
  changed: registered,
  awaitsReview: false,
  nameOrder: orderOf(label),
});

const heldIn = (entry: Entry, by: ListedBy): string | null =>
  by === "changed" ? entry.changed : by === "name" ? entry.nameOrder : by === "kind" ? entry.kind : entry.state;

/** One source of things listed: how many there are, how many await a review, and a page of them after a place. */
type Source = {
  readonly count: { readonly n: number; readonly awaiting: number };
  readonly page: (after: At | null, limit: number) => readonly Entry[];
};

type Ordered = { readonly by: ListedBy; readonly descending: boolean };

/** What the call may see of one table, in the rows of the index and among those it has not caught up with. */
function heldRows(
  rows: (
    select: Fragment,
    where: readonly Fragment[],
    rest: Fragment,
  ) => readonly { readonly [column: string]: unknown }[],
  read: (row: never) => Entry,
  others: readonly Entry[],
  columns: Readonly<Record<ListedBy | "id" | "awaits", Fragment>>,
  { by, descending }: Ordered,
): Source {
  const nothing = fragment``;
  const [row] = rows(fragment`COUNT(*) AS n, COALESCE(SUM(${columns.awaits}), 0) AS awaiting`, [], nothing);
  const at = (entry: Entry): At => [heldIn(entry, by), entry.id];
  return {
    count: {
      n: Number(row?.n ?? 0) + others.length,
      awaiting: Number(row?.awaiting ?? 0) + others.filter(({ awaitsReview: awaits }) => awaits).length,
    },
    page: (after, limit) => {
      const { past, order } = keyset(columns[by], columns.id, descending, after);
      const held = rows(fragment`*`, [past], fragment` ORDER BY ${order} LIMIT ${limit}`).map((one) =>
        read(one as never),
      );
      return [...held, ...others.filter((one) => after === null || inOrder(at(one), after, descending) > 0)];
    },
  };
}

const isIn = (column: Fragment, ids: Iterable<string>): Fragment =>
  fragment`${column} IN (SELECT value FROM json_each(${written([...ids])}))`;

function documentsListed(call: Call, scope: Scope, order: Ordered): Source {
  const { documents } = scope;
  const where = [
    fragment`d.told = 1`,
    ...(documents === null ? [] : [isIn(fragment`d.document`, documents)]),
    ...(scope.since === null ? [] : [fragment`julianday(d.changed) > julianday(${scope.since})`]),
    ...(scope.awaiting ? [fragment`d.state = 'collected' AND d.set_aside = 0`] : []),
  ];
  const named = documents === null ? null : new Set<string>(documents);
  return heldRows(
    (select, more, rest) =>
      call.documentRows(
        (gate: Gate) =>
          fragment`SELECT ${select} FROM ${DOCUMENT} AS d WHERE ${joinedBy([gate.documents("d"), ...where, ...more], " AND ")}${rest}`,
      ),
    (row) => ofDocument(documentFrom(row)),
    [...call.fresh.documents.values()]
      .filter((one) => (named === null || named.has(one.document)) && scope.admitsDocument(one))
      .map(ofDocument),
    {
      changed: fragment`d.changed`,
      name: fragment`d.name_order`,
      // Written so that the engine does not read a constant as the number of a column.
      kind: fragment`CASE WHEN d.told = 1 THEN 'document' END`,
      state: fragment`d.state`,
      id: fragment`d.document`,
      awaits: fragment`d.state = 'collected' AND d.set_aside = 0`,
    },
    order,
  );
}

/** The team's items: in a focus those it names and the project's own, and those named by a selection. */
function itemsListed(call: Call, scope: Scope, types: readonly ObjectTypeName[], order: Ordered): Source {
  const { named } = scope;
  const where = [
    isIn(fragment`i.type`, types),
    ...(named === null
      ? []
      : [
          fragment`(${isIn(fragment`i.item`, named.others)} OR (${named.project} IS NOT NULL AND i.project IS ${named.project}))`,
        ]),
    ...(scope.marked === null ? [] : [isIn(fragment`i.item`, scope.marked)]),
    ...(scope.since === null ? [] : [fragment`julianday(i.changed) > julianday(${scope.since})`]),
    ...(scope.awaiting ? [fragment`i.awaits = 1`] : []),
  ];
  return heldRows(
    (select, more, rest) =>
      call.itemRows(
        (gate: Gate) =>
          fragment`SELECT ${select} FROM ${ITEM} AS i WHERE ${joinedBy([gate.items("i"), ...where, ...more], " AND ")}${rest}`,
      ),
    (row) => ofItem(itemFrom(call.state, row)),
    [...call.fresh.items.values()]
      .filter((one) => types.includes(one.type) && scope.holdsItem(one) && scope.admitsItem(one))
      .map(ofItem),
    {
      changed: fragment`i.changed`,
      name: fragment`i.title_order`,
      kind: fragment`i.type`,
      state: fragment`i.state`,
      id: fragment`i.item`,
      awaits: fragment`i.awaits`,
    },
    order,
  );
}

function subjectsListed(call: Call, scope: Scope): Source {
  const { marked, named } = scope;
  const among = named === null ? marked : new Set([...named.others].filter((id) => marked === null || marked.has(id)));
  const all = [...entitiesAfter(call, null, among)].map(ofSubject);
  return { count: { n: all.length, awaiting: 0 }, page: () => all };
}

/** The marks of things listed, `null` for each that cannot be read. */
// canon:25nyjs — A watch mark is read back only to the member who set it
export function marksOf(call: Call, ids: readonly Id<string>[]): readonly (Marks | null)[] {
  const read = ids.length === 0 ? [] : (call.state.slots.marks?.marksOf(call.ctx, ids) ?? null);
  const isMember = call.ctx.class === "interface";
  return ids.map((_, n) => {
    const one = read?.[n] ?? null;
    return one === null ? null : { ...one, watched: isMember && one.watched };
  });
}

// canon:r36beb — "Find in this", and browse
// canon:m3nb22 — A count is a disclosure
// canon:t144kd — Every sort ends in a stable tiebreak on the item's id, and every field listed as sortable can be sorted on
// canon:dk2vmd — Where sources differ and the member hasn't chosen, a list leads with the latest, and a calculation shows them all and waits
export function browsed(
  state: FindState,
  ctx: CallContext,
  asked: Browse,
): Outcome<Browsed, ArgumentsMalformed | WithinRefused | KindUnknown | PositionMalformed> {
  const call = new Call(state, ctx);
  const { kinds, within, only } = asked;
  if (!namesFit(within)) return refuse("arguments_malformed");
  const types = [...state.texts.keys()] as ObjectTypeName[];
  if (kinds !== null && !kinds.every((kind) => ["document", "subject", ...types].includes(kind)))
    return refuse("kind_unknown");
  const looked = scopeOf(call, within, only);
  if (!looked.ok) return looked;
  const scope = looked.value;
  const { after: _, limit: given, ...ask } = asked;
  const made: Made = { read: "browse", caller: ctx.caller, ask: ask as unknown as JsonValue };
  const from = asked.after === null ? null : opened<At>(state.secret(), made, asked.after);
  if (asked.after !== null && from === null) return refuse("position_malformed");

  const wants = (kind: string): boolean => kinds === null || kinds.includes(kind);
  const order: Ordered = asked.order ?? { by: "changed", descending: true };
  const wanted = types.filter(wants);
  const isUntold = scope.since !== null || scope.awaiting;
  const sources = [
    ...(wants("document") ? [documentsListed(call, scope, order)] : []),
    ...(wanted.length > 0 ? [itemsListed(call, scope, wanted, order)] : []),
    ...(wants("subject") && !isUntold ? [subjectsListed(call, scope)] : []),
  ];
  const limit = limitOf(given, mostFor(ctx));
  const at = (entry: Entry): At => [heldIn(entry, order.by), entry.id];
  const rows = sources
    .flatMap((source) => source.page(from, limit + 1))
    .filter((entry) => from === null || inOrder(at(entry), from, order.descending) > 0)
    .sort((a, b) => inOrder(at(a), at(b), order.descending));
  const cut = rows.slice(0, limit);
  const last = cut.at(-1);
  const page = asked.order === null ? statesTogether(call, cut, ({ id }) => id) : cut;
  const marks = marksOf(
    call,
    page.map(({ id }) => id),
  );
  call.facts.data.ready(page.map(({ id }) => id).filter(isDocumentId));
  const dataOf = (id: Id<string>) => (isDocumentId(id) ? (call.facts.data.of(id)?.told ?? null) : null);
  return accept(
    plain({
      items: page.map(({ nameOrder: __, ...entry }, n) => ({
        ...entry,
        marks: marks[n] ?? null,
        data: dataOf(entry.id),
      })),
      next: rows.length > limit && last !== undefined ? sealed(state.secret(), made, at(last)) : null,
      limit,
      total: sources.reduce((n, { count }) => n + count.n, 0),
      awaitingReview: sources.reduce((n, { count }) => n + count.awaiting, 0),
      leftOut: wants("subject") && isUntold ? (["subject"] as const) : [],
      within: scope.told,
      unread: call.fresh.unread,
      at: call.at,
    }),
  );
}
