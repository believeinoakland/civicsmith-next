// What holds for a body as a part of others: the norms that these issued or adopted, and the records of an office as
// outside, by which such a norm doesn't hold for it nor for what is part of it.
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Row } from "@civicsmith/kernel-store";
import type { EntityId } from "@civicsmith/substrate-entities";
import type { Norm } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { leadsThrough, type Walked, wayTo } from "./bodies-above.ts";
import { rowSeen } from "./facts.ts";
import type { Ground } from "./grounds.ts";
import { outsideHeldAt } from "./removed.ts";
import { text, textOrNull } from "./shapes.ts";
import { adoptionEvents, standing, startedBy } from "./standing.ts";
import { type BindingState, isDecision } from "./state.ts";

/** What is asked of a norm for a body: the body to read in a body's place; whether one is the body asked about; the
 *  bodies that it leads up to on the day, walked only once something is asked of them; and what counts for nothing. */
export type AskedOf = {
  readonly readAs: (body: string) => EntityId;
  readonly isAsked: (body: string) => boolean;
  readonly walk: () => Walked;
  readonly date: string;
  readonly without: ReadonlySet<string>;
};

/** Whether what a body issued of the kind holds for its parts: a policy, a commitment being one, or a law; no standard,
 *  and nothing that a court or an agency decided. */
// canon:nyrt0k — A policy holds for the whole of the body that issued it, its departments included
// canon:kbbgga — A law that a body passed and a standard that it adopted hold for its departments too, on the same terms as its policies
export const isCarried = ({ kind }: Pick<Norm, "kind">): boolean => kind !== "standard" && !isDecision(kind);

/** A body that issued a norm or adopted it: whether the norm holds for its parts by that on the day, or that can't be told;
 *  neither where the adoption starts later. */
type Holder = {
  readonly body: EntityId;
  readonly by: { readonly issued: true } | { readonly adoption: C.BindingFactId };
  readonly row: Row | null;
  readonly started: boolean;
  readonly unsure: boolean;
};

/** Each that issued or adopted a norm; that a standard was issued by one is told by `issuer` alone. */
function holdersOf(state: BindingState, ctx: CallContext, norm: Norm, asked: AskedOf) {
  const { readAs, date, without } = asked;
  const by = "entity" in norm.issuer && !without.has(norm.issuer.entity) ? readAs(norm.issuer.entity) : null;
  const issued: readonly Holder[] =
    by !== null && isCarried(norm) ? [{ body: by, by: { issued: true }, row: null, started: true, unsure: false }] : [];
  const adopted = isDecision(norm.kind)
    ? []
    : standing(state, ctx, "adoption", norm.id, null)
        .filter((row) => ![text(row.id), text(row.body), ...adoptionEvents(row)].some((one) => without.has(one)))
        .map((row): Holder => {
          const adoption = { adoption: text(row.id) as C.BindingFactId };
          return { body: readAs(text(row.body)), by: adoption, row, ...startedBy(state, ctx, row, date) };
        });
  return { issuer: by, holders: [...issued, ...adopted] };
}

/** A standing record that an office is outside the norm on the day: outside what every body holds of it, or `of` one. */
type Outside = { readonly fact: C.BindingFactId; readonly office: EntityId; readonly of: EntityId | null };

// canon:3va9ag — An office outside a body's policies, laws or adopted standards is recorded once, with the passage that shows it
function outsideOn(
  state: BindingState,
  ctx: CallContext,
  norm: Norm,
  asked: AskedOf,
  { issuer, holders }: ReturnType<typeof holdersOf>,
): readonly Outside[] {
  const { readAs, date, without } = asked;
  const from = new Set(holders.filter((one) => one.started || one.unsure).map(({ body }) => body));
  if (issuer !== null) from.add(issuer);
  return outsideHeldAt(state, norm, (body) => from.has(readAs(body)))
    .filter((row) => {
      const [first, last] = [textOrNull(row.first_day), textOrNull(row.last_day)];
      return (
        (first === null || first <= date) &&
        (last === null || date <= last) &&
        ![text(row.id), text(row.body)].some((one) => without.has(one)) &&
        rowSeen(state, ctx, "outside", row)
      );
    })
    .map((row) => ({
      fact: text(row.id) as C.BindingFactId,
      office: readAs(text(row.body)),
      of: row.all_of === null ? null : readAs(text(row.all_of)),
    }));
}

/** What a norm is for a body as a part of others: the grounds on which it holds so, or may, and the records of an office as
 *  outside by which it doesn't though it would else; and `outside`, whether the record shows the body to be outside the
 *  norm, or that can't be told, whatever holds it, with the grounds that show it. */
export type FromAbove = {
  readonly grounds: readonly Ground[];
  readonly outside: { readonly is: "yes" | "not_known" | "no"; readonly by: readonly Ground[] };
};

const NOTHING: FromAbove = { grounds: [], outside: { is: "no", by: [] } };

/** The bodies that hold a norm above the one asked about, each with the way there that no record of an office as outside
 *  cuts; and those records. */
function waysOf(state: BindingState, ctx: CallContext, norm: Norm, asked: AskedOf) {
  const all = holdersOf(state, ctx, norm, asked);
  const outside = outsideOn(state, ctx, norm, asked, all);
  const above = all.holders.filter(({ body }) => !asked.isAsked(body));
  const ways = above.map((holder) => {
    const cuts = outside.filter(({ of }) => of === null || of === holder.body);
    return { holder, cuts, way: wayTo(asked.walk(), holder.body, new Set(cuts.map(({ office }) => office))) };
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
  const holding = ways.flatMap(({ holder: { body, by, started, unsure }, way: { part, lines } }): readonly Ground[] => {
    if (part === "no") return [];
    const basis = { partOf: { body, lines, by } };
    if (!started && !unsure) return [{ basis, holds: false, unsure: null }];
    if (part === "not_known") return [{ basis, holds: false, unsure: "part_undetermined" }];
    return [{ basis, holds: started, unsure: unsure ? "date_undetermined" : null }];
  });
  // A record is named where some way to a body that holds the norm leads through the office.
  const cutting = outside.filter((one) =>
    ways.some(
      ({ holder, cuts }) =>
        (holder.started || holder.unsure) && cuts.includes(one) && leadsThrough(walk, one.office, holder.body),
    ),
  );
  const those = (part: "yes" | "not_known") => outside.filter((one) => told.get(one)?.part === part);
  const groundsOf = (all: readonly Outside[]) => all.flatMap((one) => told.get(one)?.ground ?? []);
  // That an office is outside all of a body doesn't show that a law or a policy which another issued, and that body only
  // adopted, doesn't bind it: whether it does by the issuer isn't told by that.
  const issuer = "entity" in norm.issuer ? asked.readAs(norm.issuer.entity) : null;
  const settles = ({ of }: Outside): boolean => of === null || !isCarried(norm) || of === issuer;
  const [shown, perhaps] = [those("yes").filter(settles), those("not_known").filter(settles)];
  return {
    grounds: [...holding, ...groundsOf(cutting)],
    outside:
      shown.length > 0
        ? { is: "yes", by: groundsOf(shown) }
        : { is: perhaps.length > 0 ? "not_known" : "no", by: groundsOf(perhaps) },
  };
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
