// What holds for a body as a part of others: the norms that these issued or adopted, and the records of an office as
// outside, by which such a norm doesn't hold for it nor for what is part of it.
import type { PortionPath } from "@civicsmith/found-passages";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Row } from "@civicsmith/kernel-store";
import type { EntityId } from "@civicsmith/substrate-entities";
import type { Norm } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { holdsOn, isCounted } from "./adoption-ends.ts";
import { leadsThrough, type Walked, wayTo } from "./bodies-above.ts";
import { rowSeen } from "./facts.ts";
import type { Ground } from "./grounds.ts";
import { beside } from "./part-on.ts";
import type { Force } from "./provisions.ts";
import { outsideHeldAt } from "./removed.ts";
import { boundDays, text } from "./shapes.ts";
import { standing } from "./standing.ts";
import { type BindingState, isDecision } from "./state.ts";
import { factReaches, heldPerhaps } from "./taken.ts";

/** What is asked of a norm for a body: the portion of it, or `null` for the whole; the body to read in a body's place;
 *  whether one is the body asked about; the
 *  bodies that it leads up to on the day, walked only once something is asked of them; how the norms stood on it; and what
 *  counts for nothing. */
export type AskedOf = {
  readonly path: PortionPath | null;
  readonly readAs: (body: string) => EntityId;
  readonly isAsked: (body: string) => boolean;
  readonly walk: () => Walked;
  readonly date: string;
  readonly force: Force;
  readonly without: ReadonlySet<string>;
};

/** Whether what a body issued of the kind binds it by that, and holds for its parts: a policy, a commitment being one, or a
 *  law; no standard, and nothing that a court or an agency decided. */
// canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
// canon:nyrt0k — A policy holds for the whole of the body that issued it, its departments included
// canon:kbbgga — A law that a body passed and a standard that it adopted hold for its departments too, on the same terms as its policies
export const isCarried = ({ kind }: Pick<Norm, "kind">): boolean => kind !== "standard" && !isDecision(kind);

/** A body that issued a norm or adopted it: whether the norm holds for its parts by that on the day, or why that can't be
 *  told; neither where the adoption starts later or had ended. */
type Holder = {
  readonly body: EntityId;
  readonly by: { readonly issued: true } | { readonly adoption: C.BindingFactId };
  readonly row: Row | null;
  readonly started: boolean;
  readonly unsure: C.BindingUndetermined | null;
};

/** Each that issued or adopted a norm, but by an adoption that says nothing of the portion asked about; that a standard was
 *  issued by one is told by `issuer` alone. */
function holdersOf(state: BindingState, ctx: CallContext, norm: Norm, asked: AskedOf) {
  const { readAs, without } = asked;
  const by = "entity" in norm.issuer && !without.has(norm.issuer.entity) ? readAs(norm.issuer.entity) : null;
  const issued: readonly Holder[] =
    by !== null && isCarried(norm) ? [{ body: by, by: { issued: true }, row: null, started: true, unsure: null }] : [];
  const adopted = isDecision(norm.kind)
    ? []
    : standing(state, ctx, "adoption", norm.id, null)
        .filter((row) => isCounted(row, without))
        .flatMap((row): readonly Holder[] => {
          const reach = factReaches(state, row, norm, asked.path);
          if (reach === "gone") return [];
          const adoption = { adoption: text(row.id) as C.BindingFactId };
          const holder = { body: readAs(text(row.body)), by: adoption, row, ...holdsOn(state, ctx, row, asked) };
          return [reach === "holds" ? holder : heldPerhaps(holder)];
        });
  return { issuer: by, holders: [...issued, ...adopted] };
}

/** Whether the days of a record that an office is outside hold one, each of the two known to a day, a month or a year:
 *  between what a bound may be and what it surely is, that isn't known. */
// canon:ajxk3v — The binding answer is undetermined where a date or an adoption needed to decide is undetermined
function heldOn({ first_day, last_day }: Row, day: string): "yes" | "not_known" | "no" {
  const [from, to] = [boundDays(first_day), boundDays(last_day)];
  if ((from !== null && day < from.first) || (to !== null && to.last < day)) return "no";
  return (from === null || from.last <= day) && (to === null || day <= to.first) ? "yes" : "not_known";
}
/** The days on which that turns, each the first of what it is then. */
export const outsideTurns = ({ first_day, last_day }: Row): readonly string[] => {
  const [from, to] = [boundDays(first_day), boundDays(last_day)];
  return [
    ...(from === null ? [] : [from.first, from.last]),
    ...(to === null ? [] : [to.first, to.last].map((day) => beside(day, 1))),
  ];
};

/** A standing record that an office is outside the norm on the day, or, not `sure`, may be: outside what every body holds
 *  of it, or `of` one. */
type Outside = {
  readonly fact: C.BindingFactId;
  readonly office: EntityId;
  readonly of: EntityId | null;
  readonly sure: boolean;
};

// canon:3va9ag — An office outside a body's policies, laws or adopted standards is recorded once, with the passage that shows it
function outsideOn(
  state: BindingState,
  ctx: CallContext,
  norm: Norm,
  asked: AskedOf,
  { issuer, holders }: ReturnType<typeof holdersOf>,
): readonly Outside[] {
  const { readAs, date, without } = asked;
  const from = new Set(holders.filter((one) => one.started || one.unsure !== null).map(({ body }) => body));
  if (issuer !== null) from.add(issuer);
  return outsideHeldAt(state, norm, (body) => from.has(readAs(body)))
    .filter(
      (row) =>
        ![text(row.id), text(row.body)].some((one) => without.has(one)) &&
        rowSeen(state, ctx, "outside", row) &&
        heldOn(row, date) !== "no",
    )
    .map((row) => ({
      fact: text(row.id) as C.BindingFactId,
      office: readAs(text(row.body)),
      of: row.all_of === null ? null : readAs(text(row.all_of)),
      sure: heldOn(row, date) === "yes",
    }));
}

/** What a norm is for a body as a part of others: the grounds on which it holds so, or may, and the records of an office as
 *  outside by which it doesn't though it would else; and `outside`, whether the record shows the body to be outside the
 *  norm, or that can't be told, whatever holds it, with the grounds that show it. */
export type FromAbove = {
  readonly grounds: readonly Ground[];
  readonly outside:
    | { readonly is: "yes" | "no"; readonly by: readonly Ground[] }
    | { readonly is: "not_known"; readonly why: C.BindingUndetermined; readonly by: readonly Ground[] };
};

const [UNTOLD_PART, UNTOLD_DATE] = ["part_undetermined", "date_undetermined"] as const;
const NOTHING: FromAbove = { grounds: [], outside: { is: "no", by: [] } };

/** The bodies that hold a norm above the one asked about, each with the way there that no record of an office as outside
 *  cuts, and why it can't be told whether there is one, or `null`; and those records. */
function waysOf(state: BindingState, ctx: CallContext, norm: Norm, asked: AskedOf) {
  const all = holdersOf(state, ctx, norm, asked);
  const outside = outsideOn(state, ctx, norm, asked, all);
  const above = all.holders.filter(({ body }) => !asked.isAsked(body));
  const ways = above.map((holder) => {
    const cuts = outside.filter(({ of }) => of === null || of === holder.body);
    const by = (all: readonly Outside[]) => wayTo(asked.walk(), holder.body, new Set(all.map(({ office }) => office)));
    const way = by(cuts.filter(({ sure }) => sure));
    if (way.part !== "yes") return { holder, cuts, way, doubt: way.part === "no" ? null : UNTOLD_PART };
    // A way that only a record which may not hold on the day would cut is there for certain only where another is.
    const surely = by(cuts);
    return surely.part === "yes"
      ? { holder, cuts, way: surely, doubt: null }
      : { holder, cuts, way: { ...way, part: "not_known" as const }, doubt: UNTOLD_DATE };
  });
  return { ways, outside };
}

// canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
// canon:3va9ag — An office outside a body's policies, laws or adopted standards is recorded once, with the passage that shows it
// canon:bze10j — That an office is part of a body on a day is shown by the record, on that day or on both sides of it
export function fromAbove(state: BindingState, ctx: CallContext, norm: Norm, asked: AskedOf): FromAbove {
  const { ways, outside } = waysOf(state, ctx, norm, asked);
  if (ways.length === 0 && outside.length === 0) return NOTHING;
  const walk = asked.walk();
  const told = new Map(
    outside.map((one) => {
      const { part, lines } = wayTo(walk, one.office);
      const ground: Ground = { basis: { outside: { fact: one.fact, lines } }, holds: false, unsure: null };
      return [one, { part, ground }] as const;
    }),
  );
  const holding = ways.flatMap(
    ({ holder: { body, by, started, unsure }, way: { part, lines }, doubt }): readonly Ground[] => {
      if (part === "no") return [];
      const basis = { partOf: { body, lines, by } };
      if (!started && unsure === null) return [{ basis, holds: false, unsure: null }];
      if (doubt !== null) return [{ basis, holds: false, unsure: doubt }];
      return [{ basis, holds: started, unsure }];
    },
  );
  // A record is named where some way to a body that holds the norm leads through the office.
  const cutting = outside.filter((one) =>
    ways.some(
      ({ holder, cuts }) =>
        (holder.started || holder.unsure !== null) && cuts.includes(one) && leadsThrough(walk, one.office, holder.body),
    ),
  );
  const groundsOf = (all: readonly Outside[]) => all.flatMap((one) => told.get(one)?.ground ?? []);
  // That an office is outside all of a body doesn't show that a law or a policy which another issued, and that body only
  // adopted, doesn't bind it: whether it does by the issuer isn't told by that.
  const issuer = "entity" in norm.issuer ? asked.readAs(norm.issuer.entity) : null;
  const settles = ({ of }: Outside): boolean => of === null || !isCarried(norm) || of === issuer;
  const isPart = (one: Outside): boolean => told.get(one)?.part === "yes";
  const settling = outside.filter((one) => settles(one) && told.get(one)?.part !== "no");
  const shown = settling.filter((one) => one.sure && isPart(one));
  const [first] = settling;
  const grounds = [...holding, ...groundsOf(cutting)];
  if (shown.length > 0) return { grounds, outside: { is: "yes", by: groundsOf(shown) } };
  if (first === undefined) return { grounds, outside: { is: "no", by: [] } };
  const why = isPart(first) ? UNTOLD_DATE : UNTOLD_PART;
  return { grounds, outside: { is: "not_known", why, by: groundsOf(settling) } };
}

/** The standing adoptions of a norm by the bodies above the one asked about that may hold for it, each with the way
 *  there. */
export function adoptionsAbove(
  state: BindingState,
  ctx: CallContext,
  norm: Norm,
  asked: AskedOf,
): readonly { readonly row: Row; readonly through: C.BodyAbove }[] {
  return waysOf(state, ctx, norm, asked).ways.flatMap(({ holder: { body, row }, way: { part, lines } }) =>
    row === null || part === "no" ? [] : [{ row, through: { body, lines, part } }],
  );
}
