// The caller's feed, worked out anew at every call: every producer read, the items that are theirs, what each is under,
// and what they muted or a project set aside. Nothing worked out here outlives the call.
import { dayRange } from "@civicsmith/found-civil-time";
import { compareInstants, type Id, type Instant } from "@civicsmith/kernel-grammar";
import { type ExpertiseLabel, membersWithExpertise } from "@civicsmith/kernel-members";
import {
  type Addressed,
  classesRead,
  ITEMS_PAGE_MAX,
  type ItemClass,
  type ItemRef,
  itemKinds,
  itemProducers,
  judgeSetAside,
  type ProducerReading,
  type ReadItem,
  readItems,
  readItemsAfter,
} from "@civicsmith/kernel-notice";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { eachOnce } from "./asked.ts";
import { doneBy } from "./marks.ts";
import { isIn, type State } from "./state.ts";
import { ASIDE, ASIDE_ITEM, ASIDE_OVER, LOOKED, MUTED_ITEM, MUTED_KIND, SNOOZE } from "./tables.ts";
import { byText, must } from "./values.ts";

/** How long the producers are waited for, all their pages together, in milliseconds. */
const PATIENCE = 8_000;
/** The most pages one producer is read for: past them its classes say that there is more. */
const PAGES_MAX = 50;
/** How far above an item its cases are looked for. */
// canon:vm9by6 — The ancestors: every question and project reached upward by basis legs and citations, to a depth of six
const DEPTH = 6;

// ---- reading the producers ----

export type Read = {
  readonly items: readonly ReadItem[];
  readonly sources: readonly C.SourceAnswered[];
  readonly classes: C.FeedPage["classes"];
  /** The kinds of which there may be more than was read, by name: a source that raises them failed, or has more. */
  readonly unread: ReadonlySet<string>;
};

/** Reads every producer to its end, or, with a kind's catalog id, the one that raises it. Of a producer that failed on
 *  any page nothing is shown: it is named, and its classes say so. */
// canon:b0c12k — The feed says which of its sources answered, and a failed source never reads as "none"
// canon:s9eqwz — Every item carries a class and a catalogued kind of that class, or its producer's items are withheld and the producer named
export async function readProducers(state: State, ctx: CallContext, only: string | null = null): Promise<Read> {
  const { over, stop } = state.given.patience(PATIENCE);
  try {
    return await readWithin(state, ctx, only, over);
  } finally {
    stop();
  }
}
async function readWithin(
  state: State,
  ctx: CallContext,
  only: string | null,
  waited: Promise<unknown>,
): Promise<Read> {
  const { reader } = state.given;
  const kind = itemKinds(reader).find(({ id }) => id === only);
  const first: readonly ProducerReading[] =
    only === null
      ? must(await readItems(reader, ctx, ITEMS_PAGE_MAX, waited), "a reading of the items").producers
      : await Promise.all(
          itemProducers(reader)
            .filter(({ raises }) => kind !== undefined && raises.includes(kind.name))
            .map(async ({ name }) =>
              must(await readItemsAfter(reader, ctx, name, null, ITEMS_PAGE_MAX, waited), `the items of ${name}`),
            ),
        );
  const all = await Promise.all(
    first.map(async (begun) => {
      const pages = [begun];
      for (let last = begun; last.answered && last.next !== null && pages.length < PAGES_MAX; ) {
        const { name } = last.producer;
        last = must(await readItemsAfter(reader, ctx, name, last.next, ITEMS_PAGE_MAX, waited), `the items of ${name}`);
        pages.push(last);
      }
      return pages;
    }),
  );
  return {
    items: all.flatMap((pages) =>
      pages.every(({ answered }) => answered) ? pages.flatMap((page) => (page.answered ? page.items : [])) : [],
    ),
    sources: all.flatMap((pages) => {
      const last = pages.at(-1);
      if (last === undefined) return [];
      const { name, owner, raises } = last.producer;
      return [{ producer: name, owner, kinds: raises, failure: last.answered ? null : last.failure }];
    }),
    classes: classesRead(reader, all.flat()),
    unread: new Set(
      all.flatMap((pages) => {
        const last = pages.at(-1);
        return last === undefined || (last.answered && last.next === null) ? [] : last.producer.raises.map(String);
      }),
    ),
  };
}

// ---- what one call asks more than once ----

/** What the calls of one reading asked and were answered, so that each is asked once however many items need it. */
class Asked {
  readonly #state: State;
  readonly #ctx: CallContext;
  readonly #above = new Map<string, ReturnType<C.AboveReader>>();
  readonly #named = new Map<string, Promise<C.Named | null>>();
  readonly #declared = new Map<string, Promise<boolean>>();
  constructor(state: State, ctx: CallContext) {
    this.#state = state;
    this.#ctx = ctx;
  }
  above(of: ItemRef): ReturnType<C.AboveReader> {
    const held = this.#above.get(of.id) ?? this.#state.given.above(this.#ctx, of);
    this.#above.set(of.id, held);
    return held;
  }
  named(id: string): Promise<C.Named | null> {
    const held = this.#named.get(id) ?? this.#state.given.named(this.#ctx, id);
    this.#named.set(id, held);
    return held;
  }
  /** Whether the caller declared an expertise. Authority says so, since it alone judges which labels are the same one. */
  declared(label: string): Promise<boolean> {
    const asked = { label: label as ExpertiseLabel };
    const held =
      this.#declared.get(label) ??
      call(this.#state.given.ops, this.#ctx, membersWithExpertise, asked).then(
        (said) => said.ok && said.value.includes(this.#ctx.caller),
      );
    this.#declared.set(label, held);
    return held;
  }
}

/** A question or a project as the call may see it, or `null`. */
export async function caseNamed(
  state: State,
  ctx: CallContext,
  id: string,
): Promise<Omit<C.CaseShown, "depth"> | null> {
  const named = await state.given.named(ctx, id);
  return named === null || named.kind === "document" ? null : { ...named, id: id as Id<string> };
}

// ---- what an item is under ----

/** The cases an item is under: the one it names and what it is about, and all that is above them. */
// canon:09f9kk — A queue change reaches every ancestor question, and one member's resolution settles it for all
async function homesOf(asked: Asked, item: ReadItem): Promise<C.ItemHomes> {
  const unknown = new Set<C.CasesUnknown>();
  const cases = new Map<string, C.CaseShown>();
  if (item.case === "installation") return { cases: [], installation: true, unknown: [] };
  const roots = new Map<string, ItemRef>(
    [...(item.case === null ? [] : [item.case]), item.subject, ...item.instances].map((ref) => [String(ref.id), ref]),
  );
  for (const { kind, id } of roots.values()) {
    if (kind !== "question" && kind !== "project") continue;
    const named = await asked.named(id);
    // canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
    if (named === null) unknown.add("out_of_sight");
    else if (named.kind !== "document") cases.set(id, { ...named, id: id as Id<string>, depth: 0 });
  }
  const seen = new Set(roots.keys());
  let edge: readonly ItemRef[] = [...roots.values()];
  for (let depth = 1; edge.length > 0; depth += 1) {
    const next: ItemRef[] = [];
    for (const { above, leftOut } of await Promise.all(edge.map((ref) => asked.above(ref)))) {
      if (leftOut) unknown.add("out_of_sight");
      for (const one of above) {
        if (seen.has(one.id)) continue;
        seen.add(one.id);
        // canon:kv0wer — An ancestor walk that cannot be completed is stated as undetermined, never silently shortened
        if (depth > DEPTH) unknown.add("depth_reached");
        else {
          cases.set(one.id, { ...one, depth });
          next.push({ kind: one.kind, id: one.id });
        }
      }
    }
    edge = next;
  }
  const near = (one: C.CaseShown, other: C.CaseShown): number =>
    one.depth - other.depth || byText(one.title, other.title) || byText(one.id, other.id);
  return { cases: [...cases.values()].sort(near), installation: false, unknown: [...unknown].sort() };
}

// ---- whose it is ----

/** Whose a to-do is for the caller, or `undefined` where it is another's. */
async function whoseOf(state: State, ctx: CallContext, asked: Asked, to: Addressed): Promise<C.Whose | undefined> {
  if (to === "nobody_yet" || to === "all_who_see") return "nobody_yet";
  for (const one of to) {
    const isTheirs =
      one.to === "member"
        ? one.member === ctx.caller
        : one.to === "administrators"
          ? ctx.sight.administers
          : one.to === "owners"
            ? state.given.position(ctx, one.project) === "owner"
            : await asked.declared(one.label);
    if (isTheirs) return to.length === 1 && one.to === "member" ? "mine" : "shared";
  }
  return undefined;
}

/** Whether a to-do is the caller's to end: theirs or nobody's, or, for an administrator, one that they see. */
// canon:7e02jj — Who decides a Noticed item, and who resolves a To-do; a machine credential may not resolve
export const mayEnd = async (state: State, ctx: CallContext, { kind, addressed }: ReadItem): Promise<boolean> =>
  kind.class !== "to_do" ||
  ctx.sight.administers ||
  (await whoseOf(state, ctx, new Asked(state, ctx), addressed)) !== undefined;

// ---- what the caller did with items ----

export type Quiet = {
  readonly items: ReadonlyMap<string, Instant>;
  /** The kinds muted, by case. */
  readonly kinds: ReadonlyMap<string, ReadonlyMap<string, Instant>>;
  readonly snoozed: ReadonlyMap<string, Instant>;
  readonly looked: ReadonlyMap<string, Instant>;
};
export function quietOf(state: State, ctx: CallContext): Quiet {
  const { caller } = ctx;
  const kinds = new Map<string, Map<string, Instant>>();
  for (const row of state.rows(sql`SELECT * FROM ${MUTED_KIND} WHERE member = ${caller}`)) {
    const of = kinds.get(String(row.case_id)) ?? new Map<string, Instant>();
    kinds.set(String(row.case_id), of.set(String(row.kind), String(row.since) as Instant));
  }
  const pairs = (rows: ReturnType<State["rows"]>, key: string, at: string) =>
    new Map(rows.map((row) => [String(row[key]), String(row[at]) as Instant]));
  const now = state.instant();
  return {
    kinds,
    items: pairs(state.rows(sql`SELECT item, since FROM ${MUTED_ITEM} WHERE member = ${caller}`), "item", "since"),
    // The latest of a case is read last, and so is the one kept; one whose time has come is over.
    snoozed: new Map(
      [
        ...pairs(
          state.rows(sql`SELECT case_id, until FROM ${SNOOZE} WHERE member = ${caller} AND ended = 0 ORDER BY n`),
          "case_id",
          "until",
        ),
      ].filter(([, until]) => compareInstants(until, now) > 0),
    ),
    looked: pairs(state.rows(sql`SELECT case_id, at FROM ${LOOKED} WHERE member = ${caller}`), "case_id", "at"),
  };
}

/** The decision that sets an item aside for a project now, or `null`. The latest stands, unless it took one back. */
export function standingAside(state: State, project: string, item: string): string | null {
  const [row] = state.rows(
    sql`SELECT a.decision, a.did FROM ${ASIDE} a JOIN ${ASIDE_ITEM} i ON i.decision = a.decision WHERE i.item = ${item} AND a.project = ${project} ORDER BY a.write_order DESC LIMIT 1`,
  );
  return row === undefined || row.did === "taken_back" ? null : String(row.decision);
}
/** Whether a project set an item aside with everything it holds now: an instance found since was decided by nobody. */
// canon:nqwfa8 — A Noticed item marking a stage of a declared flow is decided instance by instance, keeping the flow's version
function isAside(state: State, project: string, item: ReadItem): boolean {
  const decision = standingAside(state, project, item.id);
  if (decision === null || item.instances.length === 0) return decision !== null;
  const decided = new Set(
    state
      .rows(sql`SELECT kind, id FROM ${ASIDE_OVER} WHERE decision = ${decision} AND part = 'instance'`)
      .map((row) => `${String(row.kind)} ${String(row.id)}`),
  );
  return item.instances.every(({ kind, id }) => decided.has(`${kind} ${id}`));
}

// ---- the feed ----

/** An item of the caller's, before their mutes: `mutedBy` names what of theirs keeps it out. */
export type Mine = {
  readonly item: ReadItem;
  readonly homes: C.ItemHomes;
  readonly whose: C.Whose | null;
  readonly mutedBy: readonly (
    | { readonly by: "item" }
    | { readonly by: "kind"; readonly case: string; readonly kind: string }
  )[];
};

const projectsIn = ({ cases }: C.ItemHomes): readonly Id<string>[] =>
  cases.flatMap(({ kind, id }) => (kind === "project" ? [id] : []));

/** The caller's items among those read: what is another's to do is left out, and so is what was marked done and what
 *  every project it is under set aside. A project that set one aside is no longer one it is under. */
// canon:v9v6gc — Nothing is taken up automatically, and setting a Noticed item aside is one project's decision
export async function mineOf(
  state: State,
  ctx: CallContext,
  items: readonly ReadItem[],
  quiet: Quiet,
): Promise<readonly Mine[]> {
  const asked = new Asked(state, ctx);
  const all = await Promise.all(
    (await eachOnce(state, ctx, items)).map(async (item): Promise<Mine | null> => {
      const isToDo = item.kind.class === "to_do";
      if (doneBy(state, item) !== null) return null;
      const whose = isToDo ? await whoseOf(state, ctx, asked, item.addressed) : null;
      if (whose === undefined) return null;
      const homes = await homesOf(asked, item);
      const projects = item.kind.setAside ? projectsIn(homes) : [];
      const aside = new Set(projects.filter((project) => isAside(state, project, item)));
      if (projects.length > 0 && aside.size === projects.length) return null;
      const cases = homes.cases.filter(({ id }) => !aside.has(id));
      return {
        item,
        homes: { ...homes, cases },
        whose,
        // canon:x3vv2s — A mute is personal, per item or per kind within a case, and a To-do cannot be muted
        mutedBy: isToDo
          ? []
          : [
              ...(quiet.items.has(item.id) ? [{ by: "item" as const }] : []),
              ...cases.flatMap(({ id }) =>
                quiet.kinds.get(id)?.has(item.kind.name) === true
                  ? [{ by: "kind" as const, case: String(id), kind: String(item.kind.name) }]
                  : [],
              ),
            ],
      };
    }),
  );
  return all.filter((one) => one !== null);
}

/** Whether the caller may set an item aside, and for which projects. */
// canon:dn2z24 — Which Noticed items cannot be set aside, and what they offer instead
export function setAsideShown(state: State, ctx: CallContext, { item, homes }: Mine): C.SetAsideShown {
  const projects = projectsIn(homes);
  const judged = judgeSetAside(item, projects);
  if (!judged.ok) return { may: false, why: judged.code };
  if (!state.given.contribute(ctx)) return { may: false, why: "capability_missing" };
  const theirs = projects.filter((project) => isIn(state, ctx, project));
  return theirs.length > 0 ? { may: true, projects: theirs } : { may: false, why: "not_joined" };
}

/** Until when the caller put off a case the item is under, the last of several, or `null`. */
export const snoozedUntil = ({ homes }: Mine, { snoozed }: Quiet): Instant | null =>
  homes.cases.reduce<Instant | null>((last, { id }) => {
    const until = snoozed.get(id) ?? null;
    return until !== null && (last === null || compareInstants(until, last) > 0) ? until : last;
  }, null);

/** Whether an item was raised after the caller last looked at any case it is under. */
function isNew({ item, homes }: Mine, { looked }: Quiet): boolean {
  if (item.raised.at === null) return false;
  const raised = item.raised.at;
  const at = homes.cases.length === 0 ? [""] : homes.cases.map(({ id }) => String(id));
  return at.every((one) => {
    const last = looked.get(one);
    return last === undefined || compareInstants(raised, last) > 0;
  });
}

// canon:mx7hf5 — Every item carries a kind, class, subject, case, summary, detail, basis, options, when raised and any deadline
export function shown(state: State, ctx: CallContext, mine: Mine, quiet: Quiet): C.FeedItem {
  const { item, homes, whose } = mine;
  const { kind, raised } = item;
  return {
    id: item.id,
    kind: kind.name,
    class: kind.class,
    machineWork: kind.machineWork,
    subject: item.subject,
    instances: item.instances,
    case: item.case,
    homes,
    summary: item.summary,
    detail: item.detail,
    basis: item.basis,
    door: item.door,
    options: item.options,
    raised: raised.at,
    raisedUnknown: raised.at === null ? raised.why : null,
    deadline: item.deadline,
    addressed: item.addressed,
    whose,
    setAside: setAsideShown(state, ctx, mine),
    new: isNew(mine, quiet),
    snoozed: snoozedUntil(mine, quiet),
  };
}

// ---- its order ----

/** The instant a day begins in the team's zone, or `null` for what is no day. */
export function dayBegins(state: State, day: string): Instant | null {
  const range = dayRange(day, day, state.given.zone(), "2000-01-01T00:00:00Z");
  return "start" in range ? (range.start as Instant) : null;
}

const RANK: Readonly<Record<ItemClass, number>> = { to_do: 0, noticed: 1, status: 2 };
type Compare = (one: Mine, other: Mine) => number;
/** Orders by a value, what has none coming last. */
const by =
  <T>(value: (mine: Mine) => T | null, compare: (one: T, other: T) => number): Compare =>
  (one, other) => {
    const [first, second] = [value(one), value(other)];
    if (first === null || second === null) return first === second ? 0 : first === null ? 1 : -1;
    return compare(first, second);
  };
const byRaised: Compare = by(
  ({ item }) => item.raised.at,
  (one, other) => compareInstants(other, one),
);
/** By the nearest case, so that all of one case stand together; then the team's own Civicsmith; then what has no case. */
const byCase: Compare = by(
  ({ homes }) => {
    const [nearest] = homes.cases;
    if (nearest !== undefined) return [0, nearest.title, nearest.id] as const;
    return homes.installation ? ([1, "", ""] as const) : null;
  },
  (one, other) => one[0] - other[0] || byText(one[1], other[1]) || byText(one[2], other[2]),
);
const byClass: Compare = by(
  ({ item }) => RANK[item.kind.class],
  (one, other) => one - other,
);
// canon:cdawe7 — The queue's default order, re-sorting and folding
const usual: readonly Compare[] = [byCase, byClass, byRaised, (one, other) => byText(one.item.id, other.item.id)];

export function ordered(state: State, items: readonly Mine[], order: C.FeedOrder): readonly Mine[] {
  const due = new Map(
    items.map(({ item: { id, deadline } }) => [
      id,
      deadline === null ? null : "at" in deadline ? deadline.at : dayBegins(state, deadline.day),
    ]),
  );
  const first: Readonly<Record<C.FeedOrder, readonly Compare[]>> = {
    usual: [],
    case: [],
    raised: [byRaised],
    due: [by(({ item }) => due.get(item.id) ?? null, compareInstants)],
    kind: [byClass, by(({ item }) => String(item.kind.name), byText)],
  };
  const all = [...first[order], ...usual];
  return [...items].sort((one, other) => {
    for (const compare of all) {
      const said = compare(one, other);
      if (said !== 0) return said;
    }
    return 0;
  });
}
