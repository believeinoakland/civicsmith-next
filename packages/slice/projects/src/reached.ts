// What of the team's amounts, resolutions and derived connections reaches a project's condition. A register brought in
// whole tells of very many facts at once, so each feed is read a page a firing, once for all projects, and a page is
// judged by each project whose position it passes.
import { INFORMATION_ID } from "@civicsmith/intake-capture";
import { type Id, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { questionOf } from "@civicsmith/slice-inquiry";
import { progressionsHolding } from "@civicsmith/substrate-calendar";
import {
  ENTITY_ID,
  type EntityId,
  type ResolutionFeedPosition,
  referencesIn,
  resolutionsChangedAfter,
} from "@civicsmith/substrate-entities";
import { type FactPosition, factOf, factsChangedAfter, type MoneyFact } from "@civicsmith/substrate-money";
import { type DerivationPosition, derivationsMade } from "@civicsmith/substrate-ties";
import type { NeedHeld } from "./acts.ts";
import { isCountedFor } from "./amounts.ts";
import { followed } from "./flows.ts";
import { isFlow } from "./instances.ts";
import { keptAt, once, positionOf } from "./kept.ts";
import { isOpen } from "./life.ts";
import { needsHeld } from "./objective.ts";
import type { chainRead } from "./sources.ts";
import { runIn, type State } from "./state.ts";
import { LINKED } from "./tables.ts";

/** How much of each feed one firing reads. */
const PAGE = 500;
/** The most entities kept of a condition's evidence: some 300 KB, which one value can hold. */
const LINKED_MAX = 10_000;

/** A feed of the whole team's that projects follow by what their needs ask. A position is as `KEPT` holds it. */
export type TeamFeed = {
  readonly name: "amounts" | "resolutions" | "derivations";
  readonly isFollowedBy: (project: Id<string>) => boolean;
  readonly hasMore: (after: string | null) => boolean;
  /** One page, the position it ends at, and whether anything in it touches what a project's needs are read from. */
  readonly page: (after: string | null) => {
    readonly next: number | null;
    readonly touches: (project: Id<string>) => Promise<boolean>;
  };
};

const asksAmount = (need: NeedHeld) => isFlow(need) && need.amount !== null;
export const asksConnection = (need: NeedHeld) => need.needs === "evidence" && need.connection !== null;
const isFollowing = (state: State, asks: (need: NeedHeld) => boolean) => (project: Id<string>) =>
  needsHeld(state, project).some(asks) && isOpen(state, project);

/** The facts by which an amount may come to be another: one that concerns whom a need follows, or an item that stands
 *  in its flow; and any withdrawn in its currency, since an amount may have counted by another state of the same figure
 *  or be an adjustment of it, which the fact itself doesn't name; any tied to an event or parted from one, since a fact
 *  parted from an event names it no more; and any that is answered no more, since nothing says
 *  of it then whom it concerned, or in what currency. */
function amountsFeed(state: State): TeamFeed {
  const { calendar, money } = state.given;
  const read = (after: string | null, limit: number) =>
    factsChangedAfter(money, positionOf<FactPosition>(after), limit);
  return {
    name: "amounts",
    isFollowedBy: isFollowing(state, asksAmount),
    hasMore: (after) => read(after, 1).changes.length > 0,
    page: (after) => {
      const whole = state.whole();
      const { changes, next } = read(after, PAGE);
      const changed = [...new Set(changes.map(({ fact }) => fact))];
      const facts = changed.flatMap((id) => {
        const fact = factOf(money, whole, id);
        return fact.ok ? [fact.value] : [];
      });
      const tied = new Set<string>(changes.flatMap(({ did, fact }) => (did === "tied" ? [fact] : [])));
      const mayUncount = ({ id, withdrawn }: MoneyFact) => withdrawn !== null || tied.has(id);
      const isAnyGone = facts.length < changed.length;
      const flowsOf = once((item: Id<string>) => progressionsHolding(calendar, whole, item));
      const touches = async (project: Id<string>): Promise<boolean> => {
        for (const need of needsHeld(state, project)) {
          if (!isFlow(need) || need.amount === null) continue;
          // canon:tnxf4b — The removal of cited material is never silent
          if (isAnyGone) return true;
          const { amount, progression } = need;
          if (facts.some((fact) => mayUncount(fact) && fact.figure.currency === amount.currency)) return true;
          const concerned = new Set(facts.filter((fact) => isCountedFor(amount, fact)).flatMap((one) => one.concerns));
          if (concerned.size === 0) continue;
          if ((await followed(state, whole, need)).some((entity) => concerned.has(entity))) return true;
          if ([...concerned].some((item) => !isEntity(item) && flowsOf(item).includes(progression))) return true;
        }
        return false;
      };
      return { next, touches };
    },
  };
}

const isEntity = (id: Id<string>): id is EntityId => parseId(ENTITY_ID, id).ok;
/** The entities that a reference in a document resolves to. */
const namedIn = (state: State, whole: CallContext, document: Id<string>): readonly EntityId[] =>
  referencesIn(state.given.entities, whole, document).flatMap((one) => ("entity" in one ? [one.entity] : []));

type EntitiesRead = (
  after: string | null,
  limit: number,
) => { readonly entities: readonly EntityId[]; readonly next: number | null };
/** A feed of entities by which the evidence of a condition may come to another letter on connection: those kept at the
 *  last reading, and those that the same documents name now. Where none are kept, any may. */
function connectionFeed(state: State, name: TeamFeed["name"], read: EntitiesRead): TeamFeed {
  return {
    name,
    isFollowedBy: isFollowing(state, asksConnection),
    hasMore: (after) => read(after, 1).entities.length > 0,
    page: (after) => {
      const whole = state.whole();
      const { entities, next } = read(after, PAGE);
      const moved = new Set<Id<string>>(entities);
      const isMovedIn = once((document: Id<string>) => namedIn(state, whole, document).some((one) => moved.has(one)));
      const touches = async (project: Id<string>): Promise<boolean> => {
        if (moved.size === 0) return false;
        const [row] = state.rows(project, sql`SELECT entities, documents FROM ${LINKED} WHERE project = ${project}`);
        if (row === undefined || row.entities === null) return true;
        const list = (kept: unknown) => JSON.parse(String(kept)) as readonly Id<string>[];
        return list(row.entities).some((entity) => moved.has(entity)) || list(row.documents).some(isMovedIn);
      };
      return { next, touches };
    },
  };
}

const resolutionsFeed = (state: State) =>
  connectionFeed(state, "resolutions", (after, limit) =>
    resolutionsChangedAfter(state.given.entities, positionOf<ResolutionFeedPosition>(after), limit),
  );
/** The connections between documents that name one entity are made by `substrate/ties` on its own schedule, which may
 *  come after the resolutions they follow from were read here: so many at once, or a document not yet in use. */
const derivationsFeed = (state: State) =>
  connectionFeed(state, "derivations", (after, limit) => {
    const { derivations, next } = derivationsMade(state.given.ties, positionOf<DerivationPosition>(after), limit);
    return { entities: derivations.map(({ entity }) => entity), next };
  });

export const teamFeeds = (state: State): readonly TeamFeed[] => [
  amountsFeed(state),
  resolutionsFeed(state),
  derivationsFeed(state),
];
/** The furthest that any project stands in each feed, by its name. */
export function furthestOf(state: State): Readonly<Record<TeamFeed["name"], number | null>> {
  const furthest = (name: TeamFeed["name"]) => {
    const all = state.given.everyProject().flatMap((project) => positionOf(keptAt(state, project, name)) ?? []);
    return all.length === 0 ? null : all.reduce((a, b) => Math.max(a, b));
  };
  return {
    amounts: furthest("amounts"),
    resolutions: furthest("resolutions"),
    derivations: furthest("derivations"),
  };
}

// ---- through what evidence is connected ----

/** Through what the evidence of a question, as it was read, is connected to what it and those beneath are about: a
 *  passage by an entity they are about, or by one that its document shares with a document they are about; a derived
 *  connection by one that its two ends share. */
export type Linked = { readonly entities: ReadonlySet<EntityId>; readonly documents: ReadonlySet<Id<string>> };
export function linkedBy(state: State, chains: readonly Awaited<ReturnType<typeof chainRead>>[]): Linked {
  const whole = state.whole();
  const linked = { entities: new Set<EntityId>(), documents: new Set<Id<string>>() };
  const add = (id: Id<string>) => {
    if (isEntity(id)) linked.entities.add(id);
    else if (parseId(INFORMATION_ID, id).ok) linked.documents.add(id);
  };
  for (const chain of chains)
    for (const { question, legs } of chain?.findings.values() ?? []) {
      const held = questionOf(state.given.inquiries, whole, question);
      for (const subject of held.ok ? held.value.about : [])
        add("entity" in subject ? subject.entity : subject.document);
      for (const { target } of legs)
        if (target.kind === "derived_connection") for (const end of [target.from, target.to]) add(end);
    }
  for (const document of linked.documents)
    for (const entity of namedIn(state, whole, document)) linked.entities.add(entity);
  return linked;
}
/** Keeps it for a project; of too many entities, that they were. */
export function keepLinked(tx: Transaction, project: Id<string>, { entities, documents }: Linked): void {
  const named = entities.size > LINKED_MAX ? null : JSON.stringify([...entities]);
  runIn(
    tx,
    sql`INSERT INTO ${LINKED} (project, entities, documents) VALUES (${project}, ${named}, ${JSON.stringify([...documents])})`,
  );
}
