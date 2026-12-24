// Where two aspirations in force meet, which is shown, and whether they contradict, which only a member judges.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { aspirationSeen, entitiesOf, inForceFor, progressionsOf, shownOf } from "./aspirations.ts";
import { questionsAbout } from "./findings.ts";
import type { ActRefused } from "./hypotheses.ts";
import { newAct } from "./ids.ts";
import { TEXT_MAX, UNDERSTANDING_PAGE_MAX } from "./limits.ts";
import { type Answer, accept, type Judged, refuse } from "./outcome.ts";
import { pageOf, readAfter } from "./positions.ts";
import { Eyes } from "./sight.ts";
import { actRefused, runIn, tell, type UnderstandingState } from "./state.ts";
import { ASPIRATION, JUDGED } from "./tables.ts";
import { bit, compared, json, limitOf } from "./values.ts";
import { keepWords, wordingOrLeft, writtenOrNone } from "./wording.ts";

const shared = (a: readonly string[], b: readonly string[]): readonly string[] => a.filter((one) => b.includes(one));

/** For each project the call may learn of, the questions it draws on that an aspiration puts first there: those about
 *  an entry it names. */
function putFirst(eyes: Eyes, aspiration: Row): ReadonlyMap<string, ReadonlySet<string>> {
  return eyes.once("first", String(aspiration.aspiration), () => {
    const first = new Map<string, Set<string>>();
    // A member's own orders that member's list and no project's.
    if (aspiration.scope === "member") return first;
    for (const { id } of questionsAbout(eyes, entitiesOf(aspiration)))
      for (const { project } of eyes.drawings(id)) {
        if (!eyes.learnsOf(project)) continue;
        const inForce = inForceFor(eyes.state, project, () => false);
        if (!inForce.some((one) => one.aspiration === aspiration.aspiration)) continue;
        first.set(project, (first.get(project) ?? new Set()).add(id));
      }
    return first;
  });
}
/** The projects in which each of two puts first a question the other does not. */
function orderedDifferently(eyes: Eyes, a: Row, b: Row): readonly Id<string>[] {
  const [ofA, ofB] = [putFirst(eyes, a), putFirst(eyes, b)];
  const isMore = (one: ReadonlySet<string>, other: ReadonlySet<string>) => [...one].some((id) => !other.has(id));
  return [...ofA]
    .filter(([project, first]) => {
      const other = ofB.get(project);
      return other !== undefined && isMore(first, other) && isMore(other, first);
    })
    .map(([project]) => project as Id<string>)
    .sort();
}

/** Two aspirations that meet, `null` where they do not. */
// canon:rjpqyc — Contact between aspirations is detected and shown; whether it is a contradiction is a member's judgment
function contactOf(eyes: Eyes, a: Row, b: Row): C.Contact | null {
  const { state } = eyes;
  if (a.state === "retired" || b.state === "retired") return null;
  const entities = shared(entitiesOf(a), entitiesOf(b));
  const progressions = shared(progressionsOf(a), progressionsOf(b));
  const projects = orderedDifferently(eyes, a, b);
  if (entities.length + progressions.length + projects.length === 0) return null;
  const judged = state.rows(
    sql`SELECT * FROM ${JUDGED} WHERE a = ${String(a.aspiration)} AND b = ${String(b.aspiration)} AND ended = 0 ORDER BY n`,
  );
  return {
    a: shownOf(state, a),
    b: shownOf(state, b),
    entities: entities as C.Contact["entities"],
    progressions: progressions as C.Contact["progressions"],
    orderedDifferently: projects,
    judged: judged.map((row) => ({
      contradict: bit(row.contradict),
      by: String(row.by_actor) as Actor,
      at: String(row.at) as Instant,
      why: writtenOrNone(state, row.act, "why"),
    })),
  };
}
/** Whether the call sees that two aspirations met when a member judged them: by what they name, by the order of a project
 *  it may learn of, or since. */
// canon:m3nb22 — A count is a disclosure
export function judgmentSeen(eyes: Eyes, row: Row): boolean {
  const [a, b] = [eyes.aspiration(String(row.a)), eyes.aspiration(String(row.b))];
  if (a === null || b === null) return false;
  const met = row.met == null ? null : json<readonly string[]>(row.met);
  return met === null || met.some((project) => eyes.learnsOf(project)) || contactOf(eyes, a, b) !== null;
}
/** Two in the one order a pair has: the earlier declared first. */
const inOrder = (a: Row, b: Row): readonly [Row, Row] => (Number(a.n) < Number(b.n) ? [a, b] : [b, a]);

export async function listRun(
  state: UnderstandingState,
  ctx: CallContext,
  args: { readonly aspiration: string | null; readonly after: string | null; readonly limit: number },
): Answer<C.UnderstandingPage<C.Contact>, C.AspirationUnknown | C.PositionMalformed> {
  const eyes = new Eyes(state, ctx);
  const one = args.aspiration === null ? null : aspirationSeen(eyes, args.aspiration);
  if (args.aspiration !== null && one === null) return refuse("aspiration_unknown");
  type Pair = readonly [number, number];
  const list = ["contacts", args.aspiration];
  const from = readAfter<Pair>(state, list, args.after);
  if (!from.ok) return from;
  const all = state
    .rows(sql`SELECT * FROM ${ASPIRATION} WHERE state = 'held' ORDER BY n`)
    .filter((row) => eyes.aspiration(String(row.aspiration)) !== null);
  const [x, y] = from.value ?? [0, 0];
  function* pairs(): Generator<readonly [Row, Row]> {
    for (const [i, a] of all.entries())
      for (const b of all.slice(i + 1)) {
        if (one !== null && a.n !== one.n && b.n !== one.n) continue;
        if ((compared(Number(a.n), x) || compared(Number(b.n), y)) > 0) yield [a, b];
      }
  }
  const most = limitOf(args.limit, UNDERSTANDING_PAGE_MAX);
  const order = ([a, b]: readonly [Row, Row]) => [Number(a.n), Number(b.n)];
  return accept(await pageOf(state, list, pairs(), most, order, ([a, b]) => contactOf(eyes, a, b)));
}

// canon:yhmvfc — A contradiction between aspirations is a different construct, and its rule is never carried over to claims
export async function judgeRun(
  state: UnderstandingState,
  ctx: CallContext,
  args: {
    readonly a: string;
    readonly b: string;
    readonly contradict: boolean | null;
    readonly why: C.Wording | null;
  },
): Answer<{ readonly contact: C.Contact }, ActRefused | C.AspirationUnknown | C.NoContact | C.TextMalformed> {
  return state.transact(
    ctx,
    (tx): Judged<{ readonly contact: C.Contact }, ActRefused | C.AspirationUnknown | C.NoContact | C.TextMalformed> => {
      const refused = actRefused(state, ctx);
      if (refused !== null) return refuse(refused);
      const eyes = new Eyes(state, ctx);
      const [one, other] = [aspirationSeen(eyes, args.a), aspirationSeen(eyes, args.b)];
      if (one === null || other === null) return refuse("aspiration_unknown");
      const [a, b] = inOrder(one, other);
      const found = a.n === b.n ? null : contactOf(eyes, a, b);
      if (found === null) return refuse("no_contact");
      const met = found.entities.length + found.progressions.length > 0 ? null : found.orderedDifferently;
      const why = wordingOrLeft(args.why, TEXT_MAX.reason);
      if (why === undefined) return refuse("text_malformed");
      const [first, second] = [String(a.aspiration), String(b.aspiration)];
      runIn(
        tx,
        sql`UPDATE ${JUDGED} SET ended = 1 WHERE a = ${first} AND b = ${second} AND by_actor = ${ctx.caller} AND ended = 0`,
      );
      const act = newAct(state);
      const { contradict } = args;
      runIn(
        tx,
        sql`INSERT INTO ${JUDGED} (act, a, b, contradict, by_actor, at, met, ended) VALUES (${act}, ${first}, ${second}, ${contradict ? 1 : 0}, ${ctx.caller}, ${state.instant()}, ${met === null ? null : JSON.stringify(met)}, ${contradict === null ? 1 : 0})`,
      );
      if (why !== null) keepWords(tx, { act, field: "why", kind: "contact", thing: first, bundle: null }, why);
      tell(state, tx, { did: "contact_judged", by: ctx.caller, of: first });
      return accept({ contact: contactOf(eyes, a, b) as C.Contact });
    },
  );
}
