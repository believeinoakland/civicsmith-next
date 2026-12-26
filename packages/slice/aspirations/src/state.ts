// What goes through states, which one place answers each fact, and the state, which the handle is.
//
// The steps, `STEPS` below, stand once:
//
//   what                         from      what is done                      to         else refused as
//   an aspiration                held      revised                           held       aspiration_retired
//                                held      departed from, returned to, or a  held       aspiration_retired
//                                            goal is declared under it
//                                held      retired                           retired    aspiration_retired
//                                either    a dead end is recorded            as it was
//   a goal                       open      revised, linked, unlinked         open       goal_closed
//                                open      closed                            closed     goal_closed
//   a project and one of the     holds     departs                           departs    departure_unchanged
//     team's aspirations         departs   returns                           holds      departure_unchanged
//   a project's objective and    apart     linked                            serves     link_unchanged
//     a goal                     serves    unlinked                          apart      link_unchanged
//
// A member judges a pair again and again, and may take that back, at any time while the two meet; of a pair one of
// which is retired nothing is judged (`no_contact`). A judgment is of the projects where the two meet, if they meet by
// the order of their questions alone (`judgedIn`), and each call sees the last of those it may see.
//
// The one place that answers each fact:
//
//   may this call see it              `aspirationSeen`, `seesAct`; whose thinking, `readsThinking`; whether a project
//                                     may be learnt of, `mayLearn`
//   may the caller change it          `mayChange`; their place in a project, `placeRefused`
//   how it stands                     the acts an aspiration's or a goal's row points at (`one`, `goalHeld`); for what
//                                     goes both ways, the last act of its line (`lastOf`)
//   what is in force where            `inForce`, by `countsIn`; the departures by which, `departed`
//   does it direct work at this       `directs`, over what `targetsOf` finds
//   which objectives serve a goal     `linksOf`
//   what an act tells                 `DIDS`
import { type Id, type Instant, instantAt, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  parseActor,
  type Row,
  read,
  run,
  type Statement,
  sql,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type { ActId } from "@civicsmith/slice-understanding";
import type * as C from "../contract.ts";
import { PRODUCED_BY } from "./declare.ts";
import { ACT, CHANGED, GIVEN, KEPT, WORDS } from "./tables.ts";
import { accept, type Kept, must, type RefusedWith, refuse } from "./values.ts";

// canon:vtmew6 — An aspiration moves only from held to retired, a goal only from open to closed
export const STEPS = {
  aspiration: { revised: ["held", "held"], retired: ["held", "retired"], relied_on: ["held", "held"] },
  goal: { revised: ["open", "open"], linked: ["open", "open"], closed: ["open", "closed"] },
  departure: { departed: ["holds", "departs"], returned: ["departs", "holds"] },
  link: { linked: ["apart", "serves"], unlinked: ["serves", "apart"] },
} as const;
/** Whether the step may be taken from there. */
export const mayStep = (step: readonly [from: string, to: string], from: string): boolean => step[0] === from;

/** Every kind of act: what the feed tells of it, what its texts are kept as being on, and its line: an act is
 *  replaced by the next of the same line, on the same thing and alike in what `by` names. Nothing replaces a dead end. */
export const DIDS = {
  declared: { told: "aspiration_changed", on: "aspiration", line: "said", by: [] },
  revised: { told: "aspiration_changed", on: "aspiration", line: "said", by: [] },
  retired: { told: "aspiration_changed", on: "aspiration", line: "ended", by: [] },
  departed: { told: "aspiration_changed", on: "departure", line: "departure", by: ["project"] },
  returned: { told: "aspiration_changed", on: "departure", line: "departure", by: ["project"] },
  dead_end: { told: "aspiration_changed", on: "dead_end", line: "dead_end", by: ["act"] },
  judged: { told: "contact_judged", on: "contact", line: "judgment", by: ["other", "by"] },
  unjudged: { told: "contact_judged", on: "contact", line: "judgment", by: ["other", "by"] },
  goal_declared: { told: "goal_changed", on: "goal", line: "said", by: [] },
  goal_revised: { told: "goal_changed", on: "goal", line: "said", by: [] },
  goal_closed: { told: "goal_changed", on: "goal", line: "ended", by: [] },
  linked: { told: "goal_changed", on: "objective_link", line: "link", by: ["project"] },
  unlinked: { told: "goal_changed", on: "objective_link", line: "link", by: ["project"] },
} as const satisfies Record<
  string,
  {
    readonly told: C.AspirationChanged["did"];
    readonly on: C.AspirationWordsKept["on"];
    readonly line: string;
    readonly by: readonly ("other" | "project" | "by" | "act")[];
  }
>;
export type Did = keyof typeof DIDS;
export type TextName = C.AspirationWordsKept["text"];

/** One act as it is kept. */
export type Act = {
  readonly n: number;
  readonly act: ActId;
  readonly did: Did;
  readonly thing: C.AspirationId | C.GoalId;
  readonly other: C.AspirationId | null;
  readonly project: Id<string> | null;
  readonly by: C.Aspiration["by"];
  readonly at: Instant;
  readonly contradict: boolean | null;
  readonly texts: readonly TextName[];
};
const orNull = (value: unknown): string | null => (value === null || value === undefined ? null : String(value));
export const actOf = (row: Row): Act =>
  ({
    n: Number(row.n),
    act: String(row.act),
    did: String(row.did),
    thing: String(row.thing),
    other: orNull(row.other),
    project: orNull(row.project),
    by: String(row.by_actor),
    at: String(row.at),
    contradict: row.contradict === null ? null : Number(row.contradict) === 1,
    texts: JSON.parse(String(row.texts)),
  }) as unknown as Act;

/** Who a write is attributed to that no call makes. */
const ITSELF = must(parseActor("aspirations"), "the package's own name as an actor");
type Work = Outcome<unknown, string, object>;

/** What the composition root gave, and the slots filled at startup. It holds nothing read from storage, so nothing
 *  outlives a request. */
export class State {
  readonly given: C.AspirationsStart;
  gaps: C.OpenGapReader | null = null;
  readonly sources = new Map<string, C.PursuitSource>();
  constructor(given: C.AspirationsStart) {
    this.given = given;
  }
  static of(handle: C.Aspiring | State): State {
    if (!(handle instanceof State)) throw new TypeError("aspirations: the handle was not made by startAspirations");
    return handle;
  }

  instant(): Instant {
    return instantAt(this.given.clock.now(), "millisecond");
  }
  /** Rows a read answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return must(read(this.given.store, statement), "a statement");
  }
  /** Runs the work as one transaction, attributed to the caller; a refusal it returns undoes it. */
  transact<R extends Work>(ctx: CallContext | null, work: (tx: Transaction) => R): R {
    return transact(this.given.store, { producedBy: PRODUCED_BY, actor: ctx?.caller ?? ITSELF }, work) as R;
  }
  kept(name: string): string | null {
    const [row] = this.rows(sql`SELECT value FROM ${KEPT} WHERE name = ${name}`);
    return row === undefined ? null : String(row.value);
  }
  /** An id that tells nothing, of an act or an expunging. */
  drawn(): string {
    const bytes = new Uint8Array(32);
    this.given.randomness.fill(bytes);
    return sha256(bytes);
  }
  /** The secret positions are sealed under, drawn where none is held: at the first page, and in a copy put back. */
  secret(): string {
    const held = this.kept("secret");
    if (held !== null) return held;
    const made = this.drawn();
    this.transact(null, (tx) => accept(keep(tx, "secret", made)));
    return made;
  }
}

/** Runs a statement in a transaction. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => must(run(tx, statement), "a statement");
export const keep = (tx: Transaction, name: string, value: string): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${KEPT} (name, value) VALUES (${name}, ${value}) ON CONFLICT (name) DO UPDATE SET value = excluded.value`,
  );
/** The next position of a feed, above every one it ever gave, whatever was purged since. */
export function nextOf(tx: Transaction, feed: "changed" | "under_hold"): number {
  const [row] = runIn(
    tx,
    sql`INSERT INTO ${GIVEN} (feed, last) VALUES (${feed}, 1) ON CONFLICT (feed) DO UPDATE SET last = last + 1 RETURNING last`,
  );
  return Number(must(row === undefined ? refuse("nothing") : accept(row.last), "a position"));
}

/** Writes an act with its texts and what the feed tells of it: the one door by which anything done here is kept. */
export function write(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  one: {
    readonly did: Did;
    readonly thing: string;
    readonly other?: string;
    readonly project: string | null;
    readonly contradict?: boolean;
    readonly texts: Partial<Record<TextName, Kept | null>>;
  },
): ActId {
  const act = state.drawn() as string as ActId;
  const texts = Object.entries(one.texts).flatMap(([name, kept]) => (kept ? [{ name, kept }] : []));
  const contradict = one.contradict === undefined ? null : Number(one.contradict);
  runIn(
    tx,
    sql`INSERT INTO ${ACT} (act, did, thing, other, project, by_actor, at, contradict, texts) VALUES (${act}, ${one.did}, ${one.thing}, ${one.other ?? null}, ${one.project}, ${ctx.caller}, ${state.instant()}, ${contradict}, ${JSON.stringify(texts.map(({ name }) => name))})`,
  );
  for (const { name, kept } of texts)
    runIn(
      tx,
      sql`INSERT INTO ${WORDS} (act, text, words, drafted, project) VALUES (${act}, ${name}, ${kept.words}, ${kept.drafted === null ? null : JSON.stringify(kept.drafted)}, ${one.project})`,
    );
  runIn(
    tx,
    sql`INSERT INTO ${CHANGED} (position, act, project) VALUES (${nextOf(tx, "changed")}, ${act}, ${one.project})`,
  );
  return act;
}

/** The act of an id, or `null`. */
export function actHeld(state: State, act: string): Act | null {
  const [row] = state.rows(sql`SELECT * FROM ${ACT} WHERE act = ${act}`);
  return row === undefined ? null : actOf(row);
}
/** What an act wrote as one of its texts, as it can be shown now: its words are `null` once they were expunged. */
export function writtenBy(state: State, act: ActId, text: TextName): C.Goal["statement"] {
  const [row] = state.rows(sql`SELECT words, drafted FROM ${WORDS} WHERE act = ${act} AND text = ${text}`);
  if (row === undefined) return { act, words: null, drafted: null };
  return { act, words: String(row.words), drafted: row.drafted === null ? null : JSON.parse(String(row.drafted)) };
}
export const writtenIf = (state: State, act: Act, text: TextName): C.Goal["statement"] | null =>
  act.texts.includes(text) ? writtenBy(state, act.act, text) : null;

/** The acts of a kind on a thing, the last one first of each line, and nothing of those it replaced. */
export function lastOf(acts: readonly Act[]): readonly Act[] {
  const last = new Map<string, Act>();
  for (const act of [...acts].sort((a, b) => b.n - a.n)) {
    const line = lineOf(act);
    if (!last.has(line)) last.set(line, act);
  }
  return [...last.values()];
}
/** What an act replaces the last of, or is replaced in by the next. */
export const lineOf = (act: Act): string => {
  const { line, by } = DIDS[act.did];
  return JSON.stringify([line, act.thing, ...by.map((part) => act[part])]);
};

// ---- who may do what, and see what ----

/** A member's own signed-in session, which every act asks for. */
export const sessionRefused = (ctx: CallContext): NotASession | null =>
  ctx.class !== "interface" || ctx.session === null || ctx.away ? "not_a_session" : null;
type NotASession = "not_a_session";
/** Why a call may not make an act of a contributing member's. */
export const actRefused = (state: State, ctx: CallContext): NotASession | "capability_missing" | null =>
  sessionRefused(ctx) ?? (state.given.contribute(ctx) ? null : "capability_missing");

/** Whether the call is somebody's of the team or the system's own: the team's aspirations and goals are for them. */
export const isInside = (ctx: CallContext): boolean => ctx.class !== "stranger";
/** Whether the call may read a project's own thinking, hidden or not. */
// canon:f0w48t — A non-participant asking about a discoverable project is told only that
export const readsThinking = (ctx: CallContext, project: Id<string>): boolean =>
  ctx.sight.projects === "all" || ctx.sight.projects.includes(project);
/** Whether the call may learn that there is such a project. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const mayLearn = (state: State, ctx: CallContext, project: Id<string>): boolean =>
  state.given.fence(ctx, project) === "open";

type Place = "project_absent" | "not_a_participant" | "not_joined";
/** Why a caller has no place in a project from which to act there. An act asks for the position, never the sight. */
// canon:f0w48t — A non-participant asking about a discoverable project is told only that
export function placeRefused(state: State, ctx: CallContext, project: string): RefusedWith<Place> | null {
  const position = state.given.position(ctx, project as Id<string>);
  if (position === "joined" || position === "owner") return null;
  return unread(state, ctx, project, position);
}
/** Why a call that may not read a project's thinking is told nothing of it. */
export function thinkingRefused(state: State, ctx: CallContext, project: string): RefusedWith<Place> | null {
  if (isInside(ctx) && readsThinking(ctx, project as Id<string>)) return null;
  return unread(state, ctx, project, state.given.position(ctx, project as Id<string>));
}
function unread(state: State, ctx: CallContext, project: string, position: string | null): RefusedWith<Place> {
  const items = [project as Id<string>];
  if (position === "invited") return refuse("not_joined", { items });
  // One the caller may not learn of is not even named back.
  return mayLearn(state, ctx, project as Id<string>)
    ? refuse("not_a_participant", { items })
    : refuse("project_absent");
}

// ---- positions of a page ----

/** An opaque position: the order of the last thing answered, sealed, so that it tells no count of what was passed
 *  over. It is good for the list it was made for alone. One read back is of as many `parts`, or of any for `null`. */
// canon:m3nb22 — A count is a disclosure
export function positionAt(state: State, list: string, order: readonly number[]): string {
  const plain = order.map((part) => part.toString(16).padStart(14, "0")).join("");
  const secret = state.secret();
  const mark = sha256(`${secret}\n${list}\n${plain}`).slice(0, 16);
  return `${mark}${crossed(secret, mark, plain)}`;
}
export function orderAfter(
  state: State,
  list: string,
  position: string,
  parts: number | null,
): Outcome<readonly number[], "position_malformed"> {
  const holds = (position.length - 16) / 14;
  if (!/^[0-9a-f]+$/.test(position) || !Number.isInteger(holds) || holds < 1) return refuse("position_malformed");
  if (parts !== null && holds !== parts) return refuse("position_malformed");
  const plain = crossed(state.secret(), position.slice(0, 16), position.slice(16));
  const order = Array.from({ length: holds }, (_, i) => Number.parseInt(plain.slice(14 * i, 14 * (i + 1)), 16));
  if (!order.every(Number.isSafeInteger)) return refuse("position_malformed");
  return positionAt(state, list, order) === position ? accept(order) : refuse("position_malformed");
}
/** Hexadecimal text crossed with a stream that only the secret gives. */
function crossed(secret: string, mark: string, hex: string): string {
  const blocks = Array.from({ length: Math.ceil(hex.length / 64) }, (_, i) => sha256(`${secret}\n${mark}\n${i}`));
  const stream = blocks.join("");
  return [...hex]
    .map((digit, i) => (Number.parseInt(digit, 16) ^ Number.parseInt(stream[i] ?? "0", 16)).toString(16))
    .join("");
}
/** A page of what a read found, in the order it is answered: past the position given, at most the limit, and the
 *  position to read on from where more follows. */
export function pageOf<T>(
  state: State,
  list: string,
  asked: { readonly after: string | null; readonly limit: number },
  found: readonly T[],
  order: (one: T) => readonly number[],
  parts: number,
): Outcome<{ readonly items: readonly T[]; readonly next: string | null }, "position_malformed"> {
  let from = 0;
  if (asked.after !== null) {
    const after = orderAfter(state, list, asked.after, parts);
    if (!after.ok) return after;
    // The last thing answered may be gone, or out of sight, since: what comes after its place is what follows it.
    const at = found.findIndex((one) => compare(order(one), after.value) > 0);
    from = at < 0 ? found.length : at;
  }
  const items = found.slice(from, from + asked.limit);
  const last = items.at(-1);
  const next = found.length > from + asked.limit && last !== undefined ? positionAt(state, list, order(last)) : null;
  return accept({ items, next });
}
const compare = (a: readonly number[], b: readonly number[]): number => {
  for (const [i, part] of a.entries()) if (part !== b[i]) return part - (b[i] ?? 0);
  return 0;
};
/** The place of a row in a list told newest first: numbers that rise as the list goes on. */
export const NEWEST_FIRST = 2 ** 48;
