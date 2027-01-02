// What is named here, a record or a passage: whether a call may name it, to whom it was limited then, and at every
// reading who may see it since. `Look` is one call's reading, and the only place where any of it is judged; a
// transaction makes one of its own, since all may have changed.
import { documentsGone } from "@civicsmith/intake-withholding";
import { compareInstants, type Id, type Instant } from "@civicsmith/kernel-grammar";
import { type CallContext, joinedOf, type Sight } from "@civicsmith/kernel-ops";
import {
  bundleHeld,
  bundleHistory,
  heldAndVisible,
  limitLetsIn,
  purgedBundle,
  wholeRestriction,
} from "@civicsmith/kernel-record";
import { type Row, sql, type TableDeclaration, type Transaction } from "@civicsmith/kernel-store";
import { contentNamed, type PieceNamed } from "@civicsmith/slice-content";
import { entitySeen } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { tellingTo } from "./free-words.ts";
import { runIn, type State } from "./state.ts";
import { ACT, KEPT, LOOKED, OFFERED_PROPOSAL, PROPOSAL } from "./tables.ts";
import { textOrNull } from "./values.ts";

/** To whom a thing was limited when it was named: `null`, that everybody could see it; sets of projects, any one of
 *  which, seen whole, was enough; or `purged`, that a purge cleared it since, so that nobody may. */
export type Limited = null | "purged" | readonly (readonly string[])[];
/** What a thing is, which says who answers for it: a passage goes by its document. */
type HeldAs = "bundle" | "row" | "entity" | "piece";
export type Named = {
  readonly held: HeldAs;
  readonly record: string;
  readonly address: string | null;
  readonly limited: Limited;
  /** When it was named, of what is kept. */
  readonly at?: Instant;
};
/** What an act or a proposal names a thing as: the two joined; something else it is about; what it was worked out from;
 *  what a judgment weighs; what a leg weighed rests on; what a finding decided on rested on; and, with the number of
 *  the instance, what the finding a hypothesis was held from rested on. */
export type Role = "from" | "to" | "about" | "worked_out_from" | "weighed" | "leg" | "rests" | `finding/${number}`;
export type NamedAs = Named & { readonly role: Role };

export const mattersEqual = (a: Named, b: Named): boolean => a.record === b.record && a.address === b.address;
export const matterOf = ({ record, address }: Named): C.Matter =>
  address === null
    ? { record: record as Id<string> }
    : { piece: { document: record, address } as unknown as PieceNamed };

/** The kinds of id that nothing here is about, told by their form alone: a hypothesis, a conflict, an aspiration and a
 *  goal. The last two are kept by packages above this one. */
// canon:chgaaz — No world fact references a hypothesis, and a check at the store refuses one in a leg, a total, a check or an absence level
const NEVER_NAMED = /^(HYP|CTD|ASP|GOAL)-/;
const ENTITY = /^ENT-/;

/** What a package's document went by, until its words here are removed. */
export const GONE_FEED = "documents gone";
/** Where the consumer keeps, by position, a document whose removal here waits for a litigation hold to end. */
export const WAITING = "waiting/";

export class Look {
  readonly state: State;
  readonly ctx: CallContext;
  #gone: ReadonlyMap<string, Instant> | null = null;
  readonly #seen = new Map<string, boolean>();
  readonly #under = new Map<string, (id: string) => boolean>();
  #tells: ReturnType<typeof tellingTo> | null = null;
  constructor(state: State, ctx: CallContext) {
    this.state = state;
    this.ctx = ctx;
  }

  /** What tells the texts of a proposal to the call: what a run had read is asked once for one reading. */
  get tells(): ReturnType<typeof tellingTo> {
    this.#tells ??= tellingTo(this.state, this.ctx);
    return this.#tells;
  }

  // ---- naming something ----

  /** Takes something named from outside, and answers it with who can see it now; `null` where it isn't held, the call may
   *  not see it, or it is of a kind that nothing here is about. */
  name(asked: C.MatterAsked): Named | null {
    if ("piece" in asked) {
      const { document, address } = asked.piece;
      const piece = { document, address } as unknown as PieceNamed;
      const at = this.#held(document);
      if (at?.held !== "bundle" || contentNamed(this.state.given.contents, this.ctx, [piece])[0] == null) return null;
      return { ...at, held: "piece", address };
    }
    return NEVER_NAMED.test(asked.record) ? null : this.#held(asked.record);
  }
  /** What a finding rests on: anything held that the call may see, of whatever kind. */
  rest(id: string): Named | null {
    return this.#held(id);
  }
  #held(id: string): Named | null {
    const { entities, record } = this.state.given;
    const here = { record: id, address: null };
    if (ENTITY.test(id)) return entitySeen(entities, this.ctx, id) ? { ...here, held: "entity", limited: null } : null;
    const held = heldAndVisible(record, this.ctx, id as Id<string>);
    if (!held.ok) return null;
    if (held.value.held === "row") return { ...here, held: "row", limited: this.#rowLimit(id) };
    const { project } = held.value;
    return { ...here, held: "bundle", limited: project === null ? null : [[project]] };
  }
  /** To whom a row is limited, which its owner tells only by how it stands for whoever sees none of some projects: each
   *  project that is enough by itself; and, where none the caller sees is, the fewest of theirs that together are, of
   *  those they have joined where these are enough. One of which that can't be told is limited to nobody. */
  #rowLimit(id: string): Limited {
    const { everyProject, stands } = this.state.given;
    const projects = everyProject() as readonly Id<string>[];
    const outside = (within: readonly Id<string>[]) => stands({ documents: [], within, projects })(id as Id<string>);
    const none = outside(projects);
    if (none === null) return [];
    if (none !== "hidden") return null;
    const enough = (some: ReadonlySet<string>) => outside(projects.filter((one) => !some.has(one))) !== "hidden";
    const alone = projects.filter((one) => enough(new Set([one])));
    const own = [joinedOf(this.ctx.sight), this.ctx.sight.projects]
      .map((some) => new Set<string>(some === "all" ? projects : some))
      .find(enough);
    if (own === undefined || alone.some((one) => own.has(one))) return alone.map((one) => [one]);
    for (const one of [...own]) if (enough(new Set([...own].filter((other) => other !== one)))) own.delete(one);
    return [...alone.map((one) => [one]), [...own]];
  }

  // ---- seeing it since ----

  /** Whether the call may see something named: as its owner answers now, and, once that is held no more, as it stood
   *  when it went (rule: what a thing names). */
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:arfayn — Purging one record item leaves its observations, withheld from every member
  sees(named: Named): boolean {
    if (named.limited === "purged") return false;
    const key = `${named.record}\n${JSON.stringify(named.limited)}\n${named.at ?? ""}`;
    const known = this.#seen.get(key);
    if (known !== undefined) return known;
    const seen = this.#judged(named);
    this.#seen.set(key, seen);
    return seen;
  }
  #judged({ held, record: id, limited, at }: Named): boolean {
    const { entities, record, whole, knewEvent } = this.state.given;
    // The registry never loses an entity; one that only purged documents named is seen by nobody, as its owner says.
    if (held === "entity") return entitySeen(entities, this.ctx, id);
    const named = id as Id<string>;
    // An event joined to another is seen by what that one's papers say, and was named by an id that not everybody knew.
    // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
    if (at !== undefined && id.startsWith("EVT-") && !knewEvent(this.ctx, named, at)) return false;
    if (heldAndVisible(record, this.ctx, named).ok) return true;
    if (held === "row")
      return !heldAndVisible(record, whole(), named).ok && this.#passes(limited, joinedOf(this.ctx.sight));
    if (bundleHeld(record, named) || isPurged(this.state, id)) return false;
    const restricted = wholeRestriction(record, named);
    // What was of a project goes by who sees that project, and to whom it was limited besides, by what the record says.
    return (
      this.#passes(limited, this.ctx.sight.projects) &&
      (restricted === null || limitLetsIn(record, this.ctx.sight, named, restricted))
    );
  }
  /** Whether projects of the call's are enough: all those it sees, or those it has joined, for a row, which may rest on
   *  what is limited in confidence. */
  #passes(limited: Limited, projects: Sight["projects"]): boolean {
    if (limited === null || limited === "purged") return limited === null;
    const { keptAway = [] } = this.ctx.sight;
    if (projects === "all") return true;
    const sight: readonly string[] = projects;
    // What is kept from a caller is out of their sight whatever else they see, wherever it is among those named.
    if (limited.some((set) => set.some((one) => (keptAway as readonly string[]).includes(one)))) return false;
    return limited.some((set) => set.every((one) => sight.includes(one)));
  }

  // ---- words that go with a document ----

  /** When a document was expunged whose words are still to be removed here, or `null`. From then on nobody is answered a
   *  word written until then on what names it. What was only deleted, and not expunged, takes no words with it. */
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  gone(named: Named): Instant | null {
    if (named.held !== "bundle" && named.held !== "piece") return null;
    return this.#goneNow().get(named.record) ?? null;
  }
  #goneNow(): ReadonlyMap<string, Instant> {
    this.#gone ??= goneSince(this.state);
    return this.#gone;
  }
  /** Whether words written at an instant on something that names these are withheld, a document among them being gone. */
  withholds(at: Instant, named: readonly Named[]): boolean {
    return named.some((one) => {
      const gone = this.gone(one);
      return gone !== null && compareInstants(at, gone) <= 0;
    });
  }
  /** The same of words on something noticed, which a document stands behind too that what it rests on was drawn from. */
  withholdsNoticed(at: Instant, rests: readonly Named[]): boolean {
    if (this.withholds(at, rests)) return true;
    return [...this.#goneNow()].some(([document, gone]) => {
      if (compareInstants(at, gone) > 0) return false;
      const isUnder = this.#under.get(document) ?? restingOn(this.state, document);
      this.#under.set(document, isUnder);
      return rests.some(({ record }) => isUnder(record));
    });
  }
}

/** Whether something rests on a document, in whole or in part, as its owner tells, though the document is gone: asked of it
 *  with no project named, nothing else that the thing rests on is limited or gone in the answer (`StandsOutside` of
 *  `kernel/passages`). What its owner can't tell rests on none that is known. */
export function restingOn(state: State, document: string): (id: string) => boolean {
  const { everyProject, stands } = state.given;
  const projects = everyProject() as readonly Id<string>[];
  const how = stands({ documents: [document as Id<string>], within: [], projects });
  const told = new Map<string, boolean>();
  return (id) => {
    let rests = told.get(id);
    if (rests === undefined) {
      const stood = id === document ? "goes" : ENTITY.test(id) ? "apart" : how(id as Id<string>);
      rests = stood === "goes" || stood === "loses";
      told.set(id, rests);
    }
    return rests;
  };
}

/** Whether a bundle named here was purged: the record says so where the purge ran, and in a copy put back, that it has
 *  no history at all of something which was held when it was named. */
export function isPurged(state: State, bundle: string): boolean {
  const { record, whole } = state.given;
  const id = bundle as Id<string>;
  if (bundleHeld(record, id)) return false;
  return purgedBundle(record, id) || !bundleHistory(record, whole(), id, 0, 1).ok;
}

/** The documents expunged whose words here are still to go: those the consumer has not come to, and those that wait
 *  for a litigation hold to end. */
function goneSince(state: State): ReadonlyMap<string, Instant> {
  const gone = new Map<string, Instant>();
  for (const { value } of state.rows(sql`SELECT value FROM ${KEPT} WHERE name LIKE ${`${WAITING}%`}`)) {
    const { document, at } = JSON.parse(String(value)) as { readonly document: string; readonly at: Instant };
    gone.set(document, at);
  }
  type Position = Parameters<typeof documentsGone>[1];
  const read = state.kept(GONE_FEED);
  let after = (read === null ? null : Number(read)) as Position;
  for (;;) {
    const page = documentsGone(state.given.withholding, after, 200);
    for (const { document, at } of page.gone) gone.set(document, at);
    const last = page.gone.at(-1)?.position;
    if (last === undefined || last === after) return gone;
    after = last;
  }
}

// ---- keeping what is named ----

/** Writes what an act or a proposal names, in the order given, once; and has the consumer look at it from a day on. */
export function writeNamed(
  state: State,
  tx: Transaction,
  into: TableDeclaration,
  owner: string,
  bundle: string | null,
  things: readonly NamedAs[],
): void {
  things.forEach(({ role, held, record, address, limited }, place) => {
    runIn(
      tx,
      sql`INSERT INTO ${into} (owner, place, role, held, record, address, limited, bundle) VALUES (${owner}, ${place}, ${role}, ${held}, ${record}, ${address}, ${JSON.stringify(limited)}, ${bundle})`,
    );
  });
  willLook(tx, bundle, state.instant());
}
/** Has the consumer look, a day from then on, for what was purged among all that is held under a bundle. */
export const willLook = (tx: Transaction, bundle: string | null, at: Instant): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${LOOKED} (name, bundle, at) VALUES (${bundle ?? ""}, ${bundle}, ${at}) ON CONFLICT (name) DO NOTHING`,
  );
export const namedIn = (row: Row): NamedAs & { readonly owner: string; readonly place: number } => ({
  owner: String(row.owner),
  place: Number(row.place),
  role: String(row.role) as Role,
  held: String(row.held) as HeldAs,
  record: String(row.record),
  address: textOrNull(row.address),
  limited: JSON.parse(String(row.limited)) as Limited,
  ...(row.at === null ? {} : { at: String(row.at) as Instant }),
});
/** What an act or a proposal names, by its places, each with when that was. */
export const namedBy = (state: State, from: TableDeclaration, owner: string) =>
  state
    .rows(
      sql`SELECT *, (SELECT at FROM ${ACT} WHERE act = owner UNION ALL SELECT at FROM ${PROPOSAL} WHERE proposal = owner UNION ALL SELECT at FROM ${OFFERED_PROPOSAL} WHERE proposal = owner) AS at FROM ${from} WHERE owner = ${owner} ORDER BY place`,
    )
    .map(namedIn);

/** The things of a hypothesis or a proposal as it is read: the two joined, and what else it is about. */
export function mattersOf(things: readonly NamedAs[]): {
  readonly joins: C.Joined<C.Matter> | null;
  readonly about: readonly C.Matter[];
} {
  const as = (role: Role) => things.filter((one) => one.role === role).map(matterOf);
  const [from] = as("from");
  const [to] = as("to");
  return { joins: from === undefined || to === undefined ? null : { from, to }, about: as("about") };
}
/** The entities among things named. */
export const entitiesIn = (things: readonly Named[]): readonly string[] =>
  things.flatMap(({ held, record }) => (held === "entity" ? [record] : []));
